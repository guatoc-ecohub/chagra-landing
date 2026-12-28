# Informe — LUNA formulario de interés, ronda 3

## Cambios realizados

- Actualicé el texto de autorización y la presentación inicial del formulario; añadí el aviso para mayores de edad.
- Los fallos inciertos comunican que el envío pudo quedar guardado e indican cómo reintentar sin duplicar o pedir borrado. Un `400` con campo conocido muestra la corrección junto al campo y mueve allí el foco.
- La página y la función usan `version_texto: 2026-12-28.1`; la función elimina `website` cuando llega vacío antes de reenviar.
- En legal añadí los datos pendientes del responsable en las secciones 1 y 5, marqué la vigencia v0.2 como pendiente, añadí el plazo de vigencia de la base, la transmisión por Cloudflare y las finalidades y artículos solicitados.
- Subí `.field-error` a `#fca5a5`, moví `<noscript>` dentro de la tarjeta, justo antes del formulario, y amplié la guarda de `check-site.py` a los tres textos pendientes en `probar/` y `legal/`.

## Verificaciones medidas

`node --test tests/interes.test.mjs`: 17 pruebas, 17 aprobadas, 0 fallidas. Incluye comparación de textos, rechazo de la versión anterior, descarte de `website: ""`, error 400 de `municipio` con foco y cálculo de contraste.

Contraste calculado de `#fca5a5` sobre el fondo de tarjeta `#111c33`: **8.94:1**.

Salida solicitada de `check-site.py`:

```text
FAIL: quedan textos legales pendientes: [DIRECCIÓN PENDIENTE], [FECHA PENDIENTE], [TELÉFONO PENDIENTE]
```

Ese fallo es esperado mientras sigan pendientes esos tres valores. El guardián los detecta en los archivos públicos antes de recorrer enlaces.

## No verificado

No hice capturas ni comprobación visual en Chromium; el encargo reserva esa revisión a quien revisa. Por la misma razón no afirmo un resultado visual del render. No se envió ninguna captura al operador.

## Pronóstico y medición

- Pronóstico: la nueva copia cubre respuestas inciertas sin afirmar que los datos no se guardaron; el `400` de un campo de formulario conocido queda asociado a ese campo.
- Medición: las pruebas locales confirman esos casos, la versión, el honeypot, el contraste y los marcadores pendientes. Para citar, use los resultados medidos de las pruebas y el fallo literal de `check-site.py` de arriba.
