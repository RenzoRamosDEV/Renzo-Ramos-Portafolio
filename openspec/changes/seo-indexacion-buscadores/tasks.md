# Tasks

## 1. Enlaces a las páginas de fotos en el pie

- [x] 1.1 Escribir `tests/footer-photo-links.test.mjs` (en rojo): `renderFooter()` y `renderFooter(otroNav)` contienen `<nav class="photos" aria-label="Fotos de Renzo Ramos">` con los 4 `href`/textos en orden, sin `nofollow` ni `target="_blank"`, y cada `href` existe en `public/`; verificar que falla con `npm test`
- [x] 1.2 Añadir `PHOTO_LINKS` en `src/data/site.js` y renderizar el bloque en `.bottom` de `src/sections/footer.js`; verificar que el test 1.1 pasa
- [x] 1.3 Acotar en `src/styles/sections/footer.css` las reglas de `.footer nav` a `.footer .top nav` y añadir estilos de `.footer .photos` (Oswald 11 px, color del pie, `flex-wrap`, `:focus-visible` con contorno); verificar con `npm run build` que `dist/index.html` y `dist/personal.html` incluyen el bloque y revisar a 375 px que no hay scroll horizontal

## 2. Clave y script IndexNow

- [x] 2.1 Escribir `tests/indexnow.test.mjs` (en rojo): `extractUrls` devuelve solo los `<loc>` de `<url>` (sin `<image:loc>`), `[]` con XML vacío o sin `<url>`; `buildPayload` produce el cuerpo exacto (host, key, keyLocation, urlList); `INDEXNOW_KEY` cumple `^[0-9a-f]{32}$` y coincide con el contenido de `public/<KEY>.txt`; `notify` con un `fetch` falso: 202 → éxito, 403 y error de red → aviso sin lanzar, sin URLs → no llama a `fetch`; verificar que falla con `npm test`
- [x] 2.2 Generar la clave, crear `public/<KEY>.txt` e implementar `scripts/indexnow.mjs` (funciones puras exportadas, `notify(urls, fetchImpl)`, bloque principal que lee `dist/sitemap.xml` y siempre sale con 0); verificar que los tests 2.1 pasan
- [x] 2.3 Verificar con `npm run build` que `dist/<KEY>.txt` existe y que `seo:check` sigue pasando

## 3. Workflow de despliegue

- [x] 3.1 Añadir `fetch-depth: 0` al checkout del job `build`; verificar en local con `git log -1 --format=%cs -- public/licencia-imagenes.html` frente a `git log -1 --format=%cs` que las fechas difieren y que el sitemap generado muestra fechas distintas por página
- [x] 3.2 Subir `dist/sitemap.xml` como artefacto en `build` y añadir el job `indexnow` (`needs: deploy`, `if: github.event_name != 'pull_request'`, checkout disperso de `scripts/`, descarga del artefacto en `dist/`, `node scripts/indexnow.mjs`); verificar que el YAML es válido y que el script sale con 0 sin sitemap
- [x] 3.3 Documentar en `README.md` (sección SEO/despliegue) qué hace IndexNow, dónde está la clave y que Google se apoya en el sitemap con `lastmod`; verificar que el texto describe los comandos reales

## 4. Verificación final

- [x] 4.1 Ejecutar `npm test` y `npm run build` completos y confirmar que todo pasa
- [x] 4.2 Ejecutar mutación manual acotada a los cambios (scripts/indexnow.mjs y el bloque del pie) y justificar mutantes supervivientes
