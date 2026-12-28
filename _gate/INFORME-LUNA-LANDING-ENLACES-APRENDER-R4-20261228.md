# Informe LUNA · botón de portada en celular · R4

## Cambio

Integré `54cdf1c36f39f4e029b512e0e69a58900f06963d` sobre `main`. Contra ese SHA, `index.html` solo agrega dos reglas dentro del bloque `@media (max-width:640px)`: `.entrada-app` ocupa el ancho de su columna y el botón ocupa el ancho del contenedor. Las reglas de 641 px en adelante no cambian.

El PR #31 ya está en borrador y tiene el título convencional `feat(landing): direct visitors to Learn`.

## Workflow de PR

Ejecuté los pasos de `preview-smoke` localmente. Salida:

```text
python3 tests/prepare-preview.py
Árbol público preparado para Wrangler.

python3 tests/check-site.py http://localhost:8080
HTML: 8; referencias: 159; redirecciones antiguas: 57; destinos educativos: 7; fallos: 0

bash tests/smoke-css-coverage.sh http://localhost:8080
=== smoke-css-coverage.sh @ http://localhost:8080 ===

1. ¿styles.css en producción contiene las clases críticas?
   OK:   .aprender-grid (1 match)
   OK:   .aprender-card (10 match)
   OK:   .aprender-card-icon (3 match)
   OK:   .article-page (83 match)
   OK:   .aprender-tag (2 match)

2. ¿Local styles.css == Remote styles.css (sin cache)?
   Local:  48239 bytes
   Remote: 48238 bytes (diff 1)

3. ¿Cada HTML que use /styles.css tiene cache-bust (?v=)?

4. ¿/aprender/ index.html no tiene SVGs huérfanos (sin width/height/class/style)?
   OK:   todos los SVGs de aprender/index.html tienen tamaño/clase

smoke-css-coverage OK

git diff --check
sin salida; código de salida 0
```

La salida corresponde a los comandos locales equivalentes del job, no a una corrida remota de GitHub Actions.

## Chromium y capturas

No hice mediciones ni capturas de Chromium, según el encargo. Quedan por verificar en 360 y 390 px el inicio, ancho, alto y centrado del texto en español e inglés; no afirmo que esos criterios visuales estén medidos.

## Pronóstico y medición

El pronóstico es que estirar el contenedor y el botón hace que ambos ocupen la primera columna de la rejilla móvil, manteniendo el acceso centrado debajo. La medición de Chromium y la inspección visual corresponden a quien revisa.
