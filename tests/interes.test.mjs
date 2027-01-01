import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { onRequestPost } from '../functions/api/interes.js';

const env = { INTERES_URL: 'https://service.invalid/solicitudes', INTERES_SECRETO: 'test-secret', CF_ACCESS_CLIENT_ID: 'test-id', CF_ACCESS_CLIENT_SECRET: 'test-secret' };
const valid = { id: '123e4567-e89b-42d3-a456-426614174000', nombre: 'Persona de prueba', municipio: 'Municipio de prueba', cultivos: 'Maíz', whatsapp: '+573000000000', autoriza: true, version_texto: '2026-12-28.1' };
const request = (body = valid) => new Request('https://site.invalid/api/interes', { method: 'POST', headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': 'ip-de-prueba' }, body: JSON.stringify(body) });
const call = (body, overrides = {}) => onRequestPost({ request: request(body), env: { ...env, ...overrides } });
const read = async (response) => ({ status: response.status, body: await response.json() });

for (const code of [201, 400, 401, 413, 429, 503, 502]) {
  test(`resuelve respuesta de servicio ${code} sin repetir datos`, async () => {
    globalThis.fetch = async () => new Response(JSON.stringify(code === 400 ? { ok: false, campo: 'nombre' } : { ok: code === 201 }), { status: code });
    const result = await read(await call(valid));
    assert.equal(result.status, code === 502 ? 503 : code);
    assert.deepEqual(result.body, code === 201 ? { ok: true } : code === 400 ? { ok: false, campo: 'nombre' } : { ok: false });
    assert.equal(JSON.stringify(result.body).includes(valid.nombre), false);
  });
}

test('cada variable ausente produce 503 y no llama al servicio', async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls++; return new Response(null, { status: 201 }); };
  for (const key of Object.keys(env)) assert.deepEqual(await read(await call(valid, { [key]: '' })), { status: 503, body: { ok: false } });
  assert.equal(calls, 0);
});

test('la trampa responde recibido sin reenviar', async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls++; return new Response(null, { status: 503 }); };
  assert.deepEqual(await read(await call({ ...valid, website: 'filled' })), { status: 201, body: { ok: true } });
  assert.equal(calls, 0);
});

test('quita website vacío antes de reenviar y rechaza la versión anterior', async () => {
  let forwarded;
  globalThis.fetch = async (_url, options) => { forwarded = JSON.parse(options.body); return new Response(null, { status: 201 }); };
  assert.equal((await call({ ...valid, website: '' })).status, 201);
  assert.equal(Object.hasOwn(forwarded, 'website'), false);
  assert.deepEqual(await read(await call({ ...valid, version_texto: '2026-12-27.1' })), { status: 400, body: { ok: false, campo: 'version_texto' } });
});

test('la versión nueva coincide en página, función y prueba, y el texto legal coincide', async () => {
  const page = await readFile(new URL('../probar/index.html', import.meta.url), 'utf8');
  const form = await readFile(new URL('../probar/form.js', import.meta.url), 'utf8');
  const fn = await readFile(new URL('../functions/api/interes.js', import.meta.url), 'utf8');
  const legal = await readFile(new URL('../legal/index.html', import.meta.url), 'utf8');
  assert.match(form, /version_texto: '2026-12-28\.1'/);
  assert.match(fn, /const VERSION = '2026-12-28\.1'/);
  assert.equal(valid.version_texto, '2026-12-28.1');
  const authorization = 'Autorizo a Miguel Guerrero, responsable de Chagra, a guardar y usar mi nombre, municipio, cultivos y WhatsApp solo para escoger los grupos de prueba de Chagra y escribirme por WhatsApp sobre los cupos. Si no entro a la prueba, se borran a los seis meses de enviarlos; si entro, a los seis meses de terminarla. Puedo conocer, actualizar, corregir o borrar mis datos, pedir prueba de esta autorización o retirarla, escribiendo a dpo@chagra.bio. Responsable: Miguel Guerrero, Choachí, Cundinamarca, Colombia, dpo@chagra.bio, [TELÉFONO PENDIENTE]. Política: chagra.bio/legal.';
  assert.ok(page.includes(authorization));
  assert.ok(page.includes('Este formulario es para mayores de 18 años.'));
  assert.ok(page.includes('Cuéntenos un poco de su finca. Usaremos estos datos solo para escoger los grupos de prueba y escribirle por WhatsApp sobre los cupos.'));
  const responsible = 'Miguel Guerrero. Domicilio: Choachí, Cundinamarca, Colombia. Dirección para notificaciones: [DIRECCIÓN PENDIENTE]. Correo: dpo@chagra.bio. Teléfono: [TELÉFONO PENDIENTE].';
  assert.equal((legal.match(new RegExp(responsible.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length, 2);
  for (const phrase of ['Vigencia desde [FECHA PENDIENTE]', 'La base de datos de solicitudes estará vigente mientras haya cupos de prueba y hasta que se cumpla el último de estos plazos.', 'Solo el responsable consulta las solicitudes. Para recibirlas usamos a Cloudflare, Inc., que transmite los datos por cuenta nuestra y puede procesarlos fuera de Colombia. Las solicitudes se guardan en un servidor propio.', 'También, escoger los grupos de prueba y escribir por WhatsApp a quienes soliciten un cupo.', 'artículos 14 y 15']) assert.ok(legal.includes(phrase), phrase);
});

test('el aviso del formulario es incierto y el error 400 de municipio enfoca ese campo', async () => {
  const source = await readFile(new URL('../probar/form.js', import.meta.url), 'utf8');
  assert.match(source, /No pudimos confirmar el envío\. Es posible que sus datos hayan quedado guardados\./);
  assert.doesNotMatch(source, /No quedaron guardados/);
  let submit;
  let focused;
  const elements = Object.fromEntries(['nombre', 'municipio', 'cultivos', 'whatsapp', 'autoriza'].map((name) => [name, {
    value: name === 'whatsapp' ? '3000000001' : 'valor de prueba', checked: true,
    setAttribute() {}, focus() { focused = name; }, scrollIntoView() {}, addEventListener() {}
  }]));
  elements.website = { value: '' };
  const button = { disabled: true };
  const form = { elements, addEventListener(_name, handler) { submit = handler; }, querySelector() { return button; } };
  const context = { document: { getElementById(id) { return id === 'interest-form' ? form : { textContent: '', scrollIntoView() {} }; } }, crypto: { randomUUID: () => valid.id }, location: { origin: 'https://site.invalid' }, AbortController, setTimeout, clearTimeout, URL, fetch: async () => new Response(JSON.stringify({ ok: false, campo: 'municipio' }), { status: 400 }) };
  vm.runInNewContext(source, context);
  await submit({ preventDefault() {} });
  assert.equal(focused, 'municipio');
});

test('el color del error alcanza contraste 4.5 sobre la tarjeta', async () => {
  const page = await readFile(new URL('../probar/index.html', import.meta.url), 'utf8');
  const rgb = (hex) => [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const luminance = (hex) => {
    const channels = rgb(hex).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  const foreground = page.match(/\.field-error\{color:(#[0-9a-f]{6})/i)?.[1];
  const background = '#111c33';
  assert.ok(foreground);
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  assert.ok((values[0] + 0.05) / (values[1] + 0.05) >= 4.5);
});

test('tiempo agotado responde 503', async () => {
  globalThis.fetch = (_url, options) => new Promise((resolve, reject) => options.signal.addEventListener('abort', () => reject(new Error('aborted'))));
  const result = await read(await onRequestPost({ request: request(), env }));
  assert.deepEqual(result, { status: 503, body: { ok: false } });
});

test('rechaza campos extra y valida formato sin reenviar', async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls++; return new Response(null, { status: 201 }); };
  assert.deepEqual(await read(await call({ ...valid, extra: 1 })), { status: 400, body: { ok: false, campo: 'cuerpo' } });
  assert.deepEqual(await read(await call({ ...valid, whatsapp: '3000000000' })), { status: 400, body: { ok: false, campo: 'whatsapp' } });
  assert.deepEqual(await read(await call({ ...valid, whatsapp: '+57 3000000001' })), { status: 400, body: { ok: false, campo: 'whatsapp' } });
  assert.equal(calls, 0);
});

test('la función no escribe en console', async () => {
  const original = { log: console.log, info: console.info, warn: console.warn, error: console.error };
  let writes = 0;
  for (const key of Object.keys(original)) console[key] = () => { writes++; };
  globalThis.fetch = async () => new Response(null, { status: 201 });
  try { await call(valid); } finally { Object.assign(console, original); }
  assert.equal(writes, 0);
});

test('el formulario real normaliza teléfonos y la función acepta el cuerpo enviado', async () => {
  const source = await readFile(new URL('../probar/form.js', import.meta.url), 'utf8');
  for (const input of ['300 000 0001', '+57 300 000 0001', '3000000001']) {
    let submit;
    let sent;
    let result;
    const elements = {
      nombre: { value: 'Nombre de prueba', setAttribute() {}, removeAttribute() {}, focus() {}, addEventListener() {} },
      municipio: { value: 'Municipio de prueba', setAttribute() {}, removeAttribute() {}, focus() {}, addEventListener() {} },
      cultivos: { value: 'Cultivo de prueba', setAttribute() {}, removeAttribute() {}, focus() {}, addEventListener() {} },
      whatsapp: { value: input, setAttribute() {}, removeAttribute() {}, focus() {}, addEventListener() {} },
      autoriza: { checked: true, setAttribute() {}, removeAttribute() {}, focus() {}, addEventListener() {} },
      website: { value: '' }
    };
    const button = { disabled: true };
    const form = { elements, addEventListener(_name, handler) { submit = handler; }, querySelector() { return button; }, reset() {} };
    const context = {
      document: { getElementById(id) { return id === 'interest-form' ? form : { textContent: '', scrollIntoView() {} }; } },
      crypto: { randomUUID: () => valid.id },
      location: { origin: 'https://site.invalid' },
      AbortController,
      setTimeout,
      clearTimeout,
      URL,
      fetch: async (_url, options) => {
        sent = JSON.parse(options.body);
        result = await onRequestPost({ request: request(sent), env });
        return result;
      }
    };
    vm.runInNewContext(source, context);
    await submit({ preventDefault() {} });
    assert.equal(sent.whatsapp, '+573000000001');
    assert.equal(result.status, 201);
  }
});
