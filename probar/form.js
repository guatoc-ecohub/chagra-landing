(() => {
  const form = document.getElementById('interest-form');
  const status = document.getElementById('form-status');
  const button = form.querySelector('button[type="submit"]');
  let pendingId = null;
  const received = 'Recibimos sus datos. Estamos abriendo cupos por grupos; cuando haya uno para usted, le escribimos por WhatsApp.';
  const failed = 'No pudimos enviar sus datos. No quedaron guardados. Intente de nuevo en un momento.';
  const errorFor = (field) => {
    const errors = { nombre: 'Escriba su nombre (1 a 80 caracteres).', municipio: 'Escriba su municipio (1 a 80 caracteres).', cultivos: 'Cuéntenos qué cultiva (1 a 200 caracteres).', whatsapp: 'Escriba un celular colombiano de 10 dígitos que empiece por 3.', autoriza: 'Debe autorizar el uso de estos datos para enviar la solicitud.' };
    return errors[field];
  };
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    const fields = ['nombre', 'municipio', 'cultivos', 'whatsapp'];
    let invalid = null;
    for (const name of fields) {
      const element = form.elements[name];
      const value = element.value.trim();
      const valid = name === 'whatsapp' ? /^3\d{9}$/.test(value.replace(/[\s()-]/g, '').replace(/^\+57/, '')) : value.length >= 1 && value.length <= (name === 'cultivos' ? 200 : 80);
      element.setAttribute('aria-invalid', String(!valid));
      if (!valid && !invalid) invalid = name;
    }
    if (!form.elements.autoriza.checked) {
      form.elements.autoriza.setAttribute('aria-invalid', 'true');
      if (!invalid) invalid = 'autoriza';
    } else form.elements.autoriza.removeAttribute('aria-invalid');
    if (invalid) {
      status.textContent = errorFor(invalid);
      form.elements[invalid].focus();
      return;
    }
    status.textContent = '';
    button.disabled = true;
    if (!pendingId) pendingId = crypto.randomUUID();
    const phone = form.elements.whatsapp.value.trim().replace(/[\s()-]/g, '').replace(/^\+57/, '');
    const body = { id: pendingId, nombre: form.elements.nombre.value.trim(), municipio: form.elements.municipio.value.trim(), cultivos: form.elements.cultivos.value.trim(), whatsapp: '+57' + phone, autoriza: true, version_texto: '2026-12-27.1' };
    try {
      const response = await fetch(new URL('/api/interes', location.origin), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (response.status === 201) {
        status.textContent = received;
        form.reset();
        pendingId = null;
      } else status.textContent = failed;
    } catch {
      status.textContent = failed;
    } finally {
      button.disabled = false;
    }
  });
})();
