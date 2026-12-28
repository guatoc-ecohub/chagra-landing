# Informe LUNA · planta, no mata

Base verificada: `9c77c3709d3abf35644c68aea4604a9a9ba59ad0` (`origin/main`).

## Cambios

Se reemplazó «mata» por «planta» en los seis textos visibles y los dos comentarios de `index.html` y `aprender/articulo/transicion-15-15-15.html`. No se modificaron los usos verbales de `aprender/articulo/bioseguridad.html` («mata el inóculo») ni de `aprender/articulo/transicion-15-15-15.html` («no mata la vida del suelo»). La búsqueda en HTML, JavaScript, JSON, Markdown y XML no encontró duplicados de esos textos en diccionarios de idioma ni metadatos en español.

Se añadió `tests/check-planta.py` al job `preview-smoke`, que corre para solicitudes de cambio. La guarda escanea los HTML y JS del repositorio, falla ante «mata» o «matas» y permite únicamente las dos frases verbales indicadas, en sus archivos respectivos.

## Resultados medidos

Control de la guarda sobre la base `9c77c37` (mediante `--root` sobre un archivo de esa revisión):

```text
FAIL: sustantivo «mata/matas» encontrado:
  aprender/articulo/transicion-15-15-15.html:111: mata
  aprender/articulo/transicion-15-15-15.html:113: mata
  aprender/articulo/transicion-15-15-15.html:120: mata
  index.html:315: mata
  index.html:364: mata
  index.html:415: mata
  index.html:697: mata
  index.html:788: mata
```

En la rama de trabajo, `python3 tests/check-planta.py`:

```text
OK: no se encontró el sustantivo «mata/matas»; los dos usos verbales autorizados están presentes.
```

Control negativo temporal: agregué «las matas» en un HTML de prueba, verifiqué la falla y retiré el archivo.

```text
FAIL: sustantivo «mata/matas» encontrado:
  tests/check-planta-control.html:1: matas
```

Los pasos locales del job para PR se ejecutaron juntos, con servidor local iniciado y detenido en el mismo comando. Wrangler no pudo usar el puerto 8080 porque ya estaba ocupado; repetí en el puerto 18743, sin tocar el proceso que lo ocupaba:

```text
HTML: 8; referencias: 159; redirecciones antiguas: 57; destinos educativos: 7; fallos: 0
```

`smoke-css-coverage.sh` pasó. Encontró las cinco clases requeridas; CSS local 48239 bytes y CSS servido 48238 bytes (diferencia de 1 byte); todos los SVG revisados en `aprender/index.html` tienen tamaño o clase.

No se hicieron capturas, según la instrucción del encargo.

## No verificado

No se ha medido render visual porque el encargo asigna las capturas a quien revisa. El control sobre la base usó la misma guarda con una raíz de archivos exportados desde `9c77c37`; los números de línea corresponden a esa base.

## Diff solicitado

Resultado de `git diff --numstat origin/main` tras incluir los cinco archivos de entrega:

```text
2	0	.github/workflows/smoke-deploy.yml
60	0	_gate/INFORME-LUNA-LANDING-PLANTA-NO-MATA-20261227.md
3	3	aprender/articulo/transicion-15-15-15.html
5	5	index.html
50	0	tests/check-planta.py
```
