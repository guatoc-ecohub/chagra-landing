const VERSION = '2026-12-28.1';
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}

function validString(value, max) {
  return typeof value === 'string' && value.trim().length >= 1 && value.trim().length <= max;
}

export async function onRequestPost({ request, env }) {
  const config = ['INTERES_URL', 'INTERES_SECRETO', 'CF_ACCESS_CLIENT_ID', 'CF_ACCESS_CLIENT_SECRET'];
  if (config.some((key) => typeof env[key] !== 'string' || !env[key])) return json(503, { ok: false });

  const declaredLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > 4096) return json(413, { ok: false });
  let raw = '';
  if (request.body) {
    const reader = request.body.getReader();
    const chunks = [];
    let size = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 4096) { await reader.cancel(); return json(413, { ok: false }); }
        chunks.push(value);
      }
    } catch { return json(400, { ok: false, campo: 'cuerpo' }); }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    try { raw = new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { return json(400, { ok: false, campo: 'cuerpo' }); }
  }

  let data;
  try { data = JSON.parse(raw); } catch { return json(400, { ok: false, campo: 'cuerpo' }); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return json(400, { ok: false, campo: 'cuerpo' });
  // Campo trampa: se responde como recibido sin reenviar ni guardar el contenido.
  if (typeof data.website === 'string' && data.website.length > 0) return json(201, { ok: true });

  const expected = ['id', 'nombre', 'municipio', 'cultivos', 'whatsapp', 'autoriza', 'version_texto', 'website'];
  if (Object.keys(data).some((key) => !expected.includes(key))) return json(400, { ok: false, campo: 'cuerpo' });
  if (typeof data.id !== 'string' || !UUID_V4.test(data.id)) return json(400, { ok: false, campo: 'id' });
  for (const [key, max] of [['nombre', 80], ['municipio', 80], ['cultivos', 200]]) {
    if (!validString(data[key], max)) return json(400, { ok: false, campo: key });
  }
  if (typeof data.whatsapp !== 'string' || !/^\+573\d{9}$/.test(data.whatsapp)) return json(400, { ok: false, campo: 'whatsapp' });
  if (data.autoriza !== true) return json(400, { ok: false, campo: 'autoriza' });
  if (data.version_texto !== VERSION) return json(400, { ok: false, campo: 'version_texto' });
  if (data.website === '') delete data.website;

  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return json(503, { ok: false });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const upstream = await fetch(env.INTERES_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.INTERES_SECRETO}`,
        'X-Origen-IP': ip,
        'CF-Access-Client-Id': env.CF_ACCESS_CLIENT_ID,
        'CF-Access-Client-Secret': env.CF_ACCESS_CLIENT_SECRET
      },
      body: JSON.stringify(data),
      signal: controller.signal
    });
    if (upstream.status === 201) return json(201, { ok: true });
    if ([400, 401, 413, 429, 503].includes(upstream.status)) {
      if (upstream.status === 400) {
        let response;
        try { response = await upstream.json(); } catch { return json(503, { ok: false }); }
        if (response && response.ok === false && typeof response.campo === 'string') return json(400, { ok: false, campo: response.campo });
        return json(503, { ok: false });
      }
      return json(upstream.status, { ok: false });
    }
    return json(503, { ok: false });
  } catch {
    return json(503, { ok: false });
  } finally {
    clearTimeout(timeout);
  }
}
