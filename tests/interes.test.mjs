import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { onRequestPost } from '../functions/api/interes.js';

const env = { INTERES_URL: 'https://service.invalid/solicitudes', INTERES_SECRETO: 'test-secret', CF_ACCESS_CLIENT_ID: 'test-id', CF_ACCESS_CLIENT_SECRET: 'test-secret' };
const valid = { id: '123e4567-e89b-42d3-a456-426614174000', nombre: 'Persona de prueba', municipio: 'Municipio de prueba', cultivos: 'Maíz', whatsapp: '+573000000000', autoriza: true, version_texto: '2026-12-27.1' };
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
