# Informe LUNA · controles y tarjeta de portada · R2

## Cambio realizado

- Los botones de `#controles` y el enlace «Ya tengo cuenta» / “I already have an account” tienen `height: 44px` y `box-sizing: border-box`; el contenedor alinea sus elementos arriba.
- En celular, la tarjeta `#frase` se eleva 44 px adicionales: su separación inferior pasa de 56 a 100 px sobre `--gut`. Se conservaron el texto y los tamaños de letra.
- No se cambiaron textos, enlaces, traducciones ni el orden de los controles. No se hicieron capturas.

## Validación ejecutada

- Worktree recibido en `073a539905bf4c4c1d1433e12b0a7470d5142d3d`. `git fetch origin feat/aprender-login-landing` y la integración del SHA solicitado terminaron en fast-forward.
- `git diff --check`: PASS.
- Pasos locales equivalentes a `preview-smoke` del workflow, contra Wrangler Pages en `http://localhost:18844/` (servidor detenido por el mismo comando):
  - `python3 tests/prepare-preview.py _gate/preview-r2b`: PASS.
  - `python3 tests/check-site.py http://localhost:18844`: PASS; 8 documentos, 159 referencias, 57 redirecciones antiguas, 7 destinos educativos, 0 fallos.
  - `bash tests/smoke-css-coverage.sh http://localhost:18844 "$PWD"`: PASS; CSS remoto local de 48 238 bytes frente a 48 239 locales (diferencia 1 byte), referencias con cache-bust y SVG dimensionados.
- El PR #31 ya figura como borrador, con base `main` y rama `feat/aprender-login-landing` en el SHA esperado.

## Medición de geometría: no verificada

No pude obtener las mediciones solicitadas ni las dos salidas comparativas. `./_gate/herramientas/gate-x-estado.sh` no existe en este worktree, y el conteo `pgrep -c chromium` devolvió 44. Por la regla de medición de la casa no inicié otra sonda/captura ni atribuí esos procesos a esta corrida.

Por ello no afirmo resultados de `getBoundingClientRect` para 360×640, 360×740, 390×844, 768×1024 o 1280×800, en español o inglés; tampoco para los cinco pasos, desborde horizontal, cruce con título/entradilla/tablero ni la prueba de control sobre `073a539`. No hay salidas de medidor que pegar: el medidor requerido no está disponible. La elevación de la tarjeta es el ajuste implementado, no una medición confirmada de separación o de colisiones a 360×640.

## Pronóstico

El CSS fija en 44 px las cajas de los botones y del enlace de acceso. En celular, el bloque de controles conserva la fila adicional del enlace de acceso; elevar la tarjeta 44 px busca dejarla completa arriba de ese bloque. Este pronóstico no sustituye la medición Chromium indicada arriba.

## No verificado

- Las mediciones DOM en los diez escenarios idioma/tamaño y cinco pasos, incluida la comparación control contra el SHA base.
- El workflow remoto completo de GitHub Actions; sí pasaron localmente sus tres pasos `preview-smoke`.
- La revisión visual por capturas, que se omitió según la instrucción.
