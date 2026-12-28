(() => {
  const form = document.getElementById('interest-form');
  const status = document.getElementById('form-status');
  const button = form.querySelector('button[type="submit"]');
  button.disabled = false;
  let pendingId = null;
  const received = 'Recibimos sus datos. Estamos abriendo cupos por grupos; cuando haya uno para usted, le escribimos por WhatsApp.';
  const failed = 'No pudimos enviar sus datos. No quedaron guardados. Intente de nuevo en un momento.';
  const labels = { nombre: 'Escriba su nombre (1 a 80 caracteres).', municipio: 'Escriba su municipio (1 a 80 caracteres).', cultivos: 'Cuéntenos qué cultiva (1 a 200 caracteres).', whatsapp: 'Escriba un celular colombiano de 10 dígitos que empiece por 3.', autoriza: 'Debe autorizar el uso de estos datos para enviar la solicitud.' };
  const setError = (name, message) => {
    const field = form.elements[name];
    const error = document.getElementById(`${name}-error`);
    field.setAttribute('aria-invalid', String(Boolean(message)));
    error.textContent = message || '';
  };
  const uuid = () => {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  };

  for (const name of Object.keys(labels)) {
    form.elements[name].addEventListener('input', () => setError(name, ''));
    form.elements[name].addEventListener('change', () => setError(name, ''));
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    try {
      const names = ['nombre', 'municipio', 'cultivos', 'whatsapp', 'autoriza'];
      let invalid = null;
      for (const name of names) {
        const element = form.elements[name];
        const value = typeof element.value === 'string' ? element.value.trim() : '';
        const valid = name === 'autoriza' ? element.checked : name === 'whatsapp'
          ? /^3\d{9}$/.test(value.replace(/[\s()-]/g, '').replace(/^\+57/, ''))
          : value.length >= 1 && value.length <= (name === 'cultivos' ? 200 : 80);
        setError(name, valid ? '' : labels[name]);
        if (!valid && !invalid) invalid = name;
      }
      if (invalid) {
        status.textContent = '';
        form.elements[invalid].focus();
        form.elements[invalid].scrollIntoView({ block: 'center' });
        return;
      }

      status.textContent = '';
      button.disabled = true;
      if (!pendingId) pendingId = uuid();
      const phone = form.elements.whatsapp.value.trim().replace(/[\s()-]/g, '').replace(/^\+57/, '');
      const body = { id: pendingId, nombre: form.elements.nombre.value.trim(), municipio: form.elements.municipio.value.trim(), cultivos: form.elements.cultivos.value.trim(), whatsapp: '+57' + phone, autoriza: true, version_texto: '2026-12-27.1' };
      if (form.elements.website.value) body.website = form.elements.website.value;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const response = await fetch(new URL('/api/interes', location.origin), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal });
        if (response.status === 201) {
          status.textContent = received;
          form.reset();
          pendingId = null;
        } else status.textContent = failed;
      } finally {
        clearTimeout(timeout);
      }
    } catch {
      status.textContent = failed;
    } finally {
      button.disabled = false;
      if (status.textContent) status.scrollIntoView({ block: 'center' });
    }
  });
})();
