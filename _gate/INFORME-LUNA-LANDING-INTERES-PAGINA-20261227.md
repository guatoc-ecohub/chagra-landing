# Informe LUNA · formulario de interés

## Pronóstico
El formulario valida los campos antes de enviar, conserva el identificador en memoria si hay error y muestra el mensaje de recibido solo ante HTTP 201. La función limita el cuerpo a 4 KiB, valida el contrato, atiende la trampa sin reenvío y pasa la solicitud al servicio con un límite de ocho segundos. Estos son resultados esperados por diseño, no sustituyen la verificación visual en Chromium.

## Mediciones
- `node --test tests/interes.test.mjs`: 12 pruebas pasaron. Se cubrieron las respuestas de servicio 201, 400, 401, 413, 429, 503 y una respuesta inesperada; las cuatro variables ausentes; trampa; tiempo agotado; validación; y consola sin escrituras.
- `node --check` para el script de página y la función: pasó.
- `git diff --check`: pasó.
- Workflow local: `tests/smoke-css-coverage.sh` pasó. La diferencia entre CSS local y el servido fue 1 byte.
- Workflow local: `tests/check-site.py` terminó con código 1 y el mensaje esperado: `FAIL: falta el teléfono público del responsable: [TELÉFONO PENDIENTE]`.

## No verificado
- No se hizo captura, conforme a la instrucción del operador. Tampoco se verificó el flujo real con Chromium: el control previo encontró 29 procesos Chromium activos, así que no se inició otra captura concurrente.
- No se verificó el formulario a 360 px con teclado y lector de pantalla.
- El texto legal y la autorización quedan como borrador para revisión legal. La publicación requiere completar el teléfono pendiente.
- No se hizo una prueba con el servicio real; se usaron respuestas simuladas.
