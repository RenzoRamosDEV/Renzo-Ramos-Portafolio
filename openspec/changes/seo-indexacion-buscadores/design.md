# Design

## Context

- `renderFooter(nav)` (`src/sections/footer.js`) se usa en la portada y en `/personal.html`, y su HTML se pre-renderiza
  en el build (`vite/prerender.js`). Es el único punto compartido por ambas páginas indexadas.
- `src/styles/sections/footer.css` aplica `.footer nav { … }` y, en ≥ 1001 px, `position: absolute; left: 50%` a **todo**
  `nav` dentro del pie. Un segundo `<nav>` heredaría ese posicionamiento.
- `vite/sitemap.js` calcula `lastmod` con `git log -1 --format=%cs -- <files>`. El workflow usa `actions/checkout@v4`
  sin `fetch-depth` (por defecto 1), así que solo existe el último commit y todas las páginas comparten fecha.
- Workflow: `build` (checkout, `npm ci`, `npm run build`, `upload-pages-artifact` de `dist`) → `deploy`
  (`deploy-pages`). Trigger: `push` a `main` y `workflow_dispatch`.
- Tests: `node --test` sobre `tests/**/*.test.mjs`, importando módulos de `src/` y `vite/` directamente.

## Goals / Non-Goals

**Goals:**
- Enlaces rastreables a las páginas de fotos sin alterar la navegación principal del pie.
- Notificación IndexNow sin dependencias nuevas ni secretos.
- Lógica de IndexNow testeable sin red.

**Non-Goals:**
- Enviar solo URLs modificadas (diffs de sitemap entre despliegues).
- Integración con APIs de Google.

## Decisions

1. **Bloque en `.bottom` del pie con clase propia `photos`.** Se renderiza un
   `<nav class="photos" aria-label="Fotos de Renzo Ramos">` dentro de `.bottom`. Para no heredar el centrado absoluto,
   las reglas existentes se acotan a `.footer .top nav` (que es la navegación original). Alternativa descartada: enlazar
   desde una sección visible de la portada (más cambio visual y de contenido). Los enlaces se definen como datos
   (`PHOTO_LINKS` en `src/data/site.js`) para que el test compare con una sola fuente.
2. **`href` absolutos a la raíz (`/…`).** El sitio vive en la raíz del dominio propio (`CNAME`), así que funcionan igual
   desde `/` y `/personal.html` y coinciden con las URLs canónicas.
3. **Script Node sin dependencias (`scripts/indexnow.mjs`).** Usa `fetch` nativo (Node 20). Exporta funciones puras
   `extractUrls(sitemapXml)` (regex sobre `<url>…<loc>`, excluyendo `<image:loc>`) y `buildPayload(urls)`, más la
   constante `INDEXNOW_KEY`. El bloque principal solo se ejecuta cuando el archivo es el punto de entrada. Cualquier
   fallo → `console.warn` y `exit 0`. Alternativa descartada: acción de terceros del Marketplace (dependencia externa
   para ~40 líneas).
4. **Endpoint `api.indexnow.org`.** Reparte a todos los buscadores participantes; un único envío.
5. **Job `indexnow` con el sitemap como artefacto.** El job `build` sube `dist/sitemap.xml` con
   `actions/upload-artifact` (retención 1 día). El job `indexnow` (`needs: deploy`,
   `if: github.event_name != 'pull_request'`) hace un checkout disperso de `scripts/`, descarga el artefacto en `dist/`
   y ejecuta `node scripts/indexnow.mjs`. Como el script no tiene dependencias, no hace falta `npm ci` ni reconstruir.
   Alternativas descartadas: extraer el artefacto de Pages (tar dentro de zip, frágil) y regenerar el sitemap en el
   job (requiere `npm ci` e historial completo otra vez).
6. **`fetch-depth: 0` en el build.** El repositorio es pequeño; el coste de historial completo es despreciable.
7. **Clave generada una vez** (32 hex en minúscula, `crypto.randomBytes(16)`), escrita en `public/<KEY>.txt` y en la
   constante del script; un test verifica que coinciden.

## Risks / Trade-offs

- [El primer envío llega antes de que el archivo de clave esté servido por la caché de Cloudflare/Pages] → el job se
  ejecuta después de `deploy`; si aun así responde 403, se avisa sin fallar y el siguiente despliegue lo reintenta.
- [Bloque de enlaces visible en el pie cambia ligeramente el diseño] → mismo estilo tipográfico que `.bottom`, tamaño 11 px.
- [Enviar todas las URLs en cada despliegue] → son 6; muy por debajo de los límites de IndexNow (10.000 por envío).
- [Un artefacto extra por ejecución] → se conserva 1 día y pesa unos KB.

## Migration Plan

Despliegue normal con push a `main`. Rollback: revertir el commit; el archivo de clave puede quedarse sin efectos.
