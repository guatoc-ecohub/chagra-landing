# Informe LUNA · tarjeta de portada en tableta · R3

## Cambio

Contra `d3346618afd3e32d2cf5c7b1c45e4eba53c25ef0`, `index.html` cambia una sola línea: en el bloque de 641–900 px, `#frase` pasa de `bottom: calc(var(--gut) + 56px)` a `bottom: calc(var(--gut) + 100px)`. No cambié otras líneas de `index.html`.

## Workflow de PR

Ejecuté localmente los pasos del job `preview-smoke` del workflow, con el preview Pages local:

- Preparar preview: PASS (`Árbol público preparado para Wrangler.`)
- Verificar enlaces, anclas y redirecciones: PASS (`HTML: 8; referencias: 159; redirecciones antiguas: 57; destinos educativos: 7; fallos: 0`)
- Verificar cobertura CSS: PASS (`smoke-css-coverage OK`; CSS local 48 239 bytes, servido 48 238 bytes, diferencia 1 byte)
- `git diff --check`: PASS

Esto verifica los pasos equivalentes en este entorno; no es la salida de una corrida remota de GitHub Actions.

## Chromium y capturas

No hice mediciones ni capturas, tal como pide el encargo. `./_gate/herramientas/gate-x-estado.sh` no está disponible en este worktree y `pgrep -c chromium` devolvió 19; por tanto no afirmo medidas geométricas ni una inspección visual. La revisión hará esas capturas con su medidor.

## Pronóstico y límites

El pronóstico es que elevar `#frase` 44 px deja más espacio sobre los controles en tabletas de 641–900 px. No es una medición. No verifiqué la posición real de la tarjeta en Chromium ni su lectura visual en los cinco pasos y dos idiomas.
