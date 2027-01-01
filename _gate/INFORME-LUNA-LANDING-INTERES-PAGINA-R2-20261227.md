# Informe LUNA · página de interés · segunda ronda

## Pronóstico

La página normaliza las tres entradas telefónicas aceptadas a un formato sin espacios. La función valida ese formato y rechaza el número con espacio. Los errores quedan junto a sus campos; el envío tiene un límite de 15 segundos, conserva el identificador para reintentar y da alternativa a `randomUUID`. El HTML usa POST y deja el botón deshabilitado hasta cargar el script.

## Mediciones

- Sobre la base recibida, la nueva prueba ejecutó `form.js` con un DOM simulado y pasó el cuerpo a la función. Salida: `# tests 13`, `# pass 12`, `# fail 1`; esperado `201`, recibido `400`. El fallo reprodujo el desacuerdo entre la página y la función.
- Con los cambios: `node --test tests/interes.test.mjs` terminó con `# tests 13`, `# pass 13`, `# fail 0`. Las tres entradas se normalizan al mismo formato; la variante con espacio es rechazada por la prueba de función.
- La suite conserva las 12 pruebas previas y añade la integración de página y función.
- `git diff --check`: sin errores.
- `tests/check-site.py` conserva el control `[TELÉFONO PENDIENTE]`; no se retiró ni se alteró el texto legal.

## No verificado

- No se midió ni capturó Chromium. Según el encargo, esa comprobación corresponde a quien revisa.
- No se verificaron el diseño a 360 × 640, el orden de foco, el área táctil ni la visibilidad de mensajes en un navegador real.
- No se probó el servicio de solicitudes real.
- El workflow modificado quedó revisado en el diff, pero no se ejecutó en GitHub.
