# Proposal

## Why

Bing Webmaster Tools muestra las tres páginas de fotos de identidad (`/renzo-ramos-ingeniero-de-software.html`,
`/renzo-ramos-ingeniero-inteligencia-artificial-madrid.html`, `/renzo-ramos-junior-ai-engineer-madrid.html`) como
"Discovered but not crawled" desde el 26 Oct 2026, mientras que las páginas enlazadas desde la portada sí están
indexadas. La portada no contiene ningún `<a href>` hacia ellas (solo aparecen en el JSON-LD y en el sitemap), así que
los buscadores las tratan como huérfanas. Como ChatGPT obtiene imágenes del índice de Bing, la foto de Renzo no aparece
allí. Además, cada publicación depende de pedir la indexación a mano, y el `<lastmod>` del sitemap no es fiable porque el
CI hace un checkout superficial y todas las páginas reciben la misma fecha.

## What Changes

- El pie de página compartido (portada y `/personal.html`) incluye un bloque de enlaces rastreables, presentes en el HTML
  pre-renderizado, hacia las tres páginas de fotos y la página de licencia.
- Se sirve un archivo de clave IndexNow en la raíz del sitio.
- Tras cada despliegue correcto en `main`, GitHub Actions envía a IndexNow (Bing, Yandex, Seznam, Naver…) todas las URLs
  `<loc>` del sitemap generado. Un fallo del envío nunca hace fallar el despliegue.
- El job de build hace checkout con historial completo, de modo que cada `<lastmod>` del sitemap refleja el último commit
  real de esa página (señal que Google sí usa; Google no admite IndexNow y su Indexing API no aplica a este contenido).

## Capabilities

### New Capabilities
- `photo-pages-discoverability`: las páginas de fotos de identidad y la de licencia son alcanzables mediante enlaces
  internos rastreables desde las páginas indexadas del sitio.
- `search-engine-notification`: el despliegue notifica a los buscadores las URLs del sitio (IndexNow) y publica un sitemap
  con fechas de modificación exactas por página.

### Modified Capabilities
<!-- No existen specs previas en openspec/specs/. -->

## Impact

- Código: `src/sections/footer.js`, `src/styles/sections/footer.css`, nuevo `scripts/indexnow.mjs`, nuevo archivo de clave
  en `public/`, tests nuevos en `tests/`.
- CI: workflow de despliegue en `.github/workflows/` (nuevo job `indexnow`, `fetch-depth: 0` en el checkout del build).
- Sistemas externos: endpoint público `https://api.indexnow.org/indexnow` (sin credenciales; la clave es pública por diseño).
- Fuera de alcance: automatizar Google Search Console o la Indexing API de Google, cambiar contenido/metadatos de las
  páginas de fotos, nuevas fotos visibles en la portada, redirecciones de URLs antiguas y Cloudflare.
- Sin cambios incompatibles.
