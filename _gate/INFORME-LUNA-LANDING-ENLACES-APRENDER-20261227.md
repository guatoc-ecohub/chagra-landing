# Informe LUNA · portada y acceso

## Cambio

- El CTA principal de la portada abre `/aprender/` y dice «Aprender con Chagra» / “Learn with Chagra”.
- Debajo, un enlace secundario abre `https://chagra.app` y dice «Ya tengo cuenta» / “I already have an account”. Tiene altura mínima de 44 px, estilo de texto discreto y foco visible por teclado.
- El enlace del pie a `https://chagra.app` usa «Ya tengo cuenta» / “I already have an account”.
- La única clave nueva `btn-login` tiene traducción inglesa y un único uso.

## Medición

- Chromium ejecutó el cambio de idioma de la página. En español e inglés verificó el destino del CTA, los dos destinos `https://chagra.app`, sus etiquetas, el pie y el tamaño del enlace secundario.
- A 360, 390 y 1280 px: sin desborde horizontal de la página ni del área de controles; el texto de los enlaces cabe y el enlace secundario mide al menos 44 px de alto. Las nueve comprobaciones de idioma y zona dieron PASS.
- `python3 tests/prepare-preview.py`: PASS.
- `python3 tests/check-site.py http://localhost:8080`: PASS; 8 documentos, 159 referencias y 57 redirecciones antiguas, 0 fallos.
- `bash tests/smoke-css-coverage.sh http://localhost:8080`: PASS. El comparador reportó 48 239 bytes locales y 48 238 servidos; la verificación de clases, referencias y SVGs pasó.
- Pronóstico antes de probar: la etiqueta secundaria cabría en los tres anchos y mantendría 44 px de alto. Medición que se debe citar: las nueve comprobaciones de Chromium pasaron en esos anchos.

## No verificado

- No se hicieron capturas para el operador, según la instrucción; quien revisa las hará.
- La revisión visual por captura no se evaluó. Las medidas de geometría y los textos sí se comprobaron en Chromium.
