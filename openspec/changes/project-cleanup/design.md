# Design

## Context

- Entradas reales del sitio: `index.html` → `src/main.js`, `personal.html` → `src/personal.js`; build con
  `vite.config.ts` y plugins propios en `vite/` (`prerender`, `sitemap`, `inline-css`, `security-meta`, `llms`).
- Scripts de `package.json`: `images` (pre-dev/pre-build), `build`, `postbuild` → `seo:check`, `test` →
  `node --test "tests/**/*.test.mjs"`. Tests actuales: `footer-photo-links`, `indexnow`, `person-image-order`,
  `social-links`.
- Evidencia de auditoría en HEAD `d5b0c5d`:
  - `grep -rnE "from ['\"](react|framer-motion|lucide-react)|tailwind|@tailwind" src vite scripts index.html personal.html` → 0 resultados.
  - `vite.config.ts` importa `@vitejs/plugin-react` y registra `react()` en `plugins`; `postcss.config.js` declara
    `{ tailwindcss: {}, autoprefixer: {} }`; `tsconfig.json` solo referencia `tsconfig.app.json`/`tsconfig.node.json`.
  - `c.c`, `java.java`, `lua.lua`, `scala.scala` → 0 bytes; `cmp renzo.md info-renzo-md.md` → idénticos.
  - Menciones al chatbot fuera de `chatbot/`: `.gitignore` (bloque `# Chatbot (Python)`), `README.md` (sección
    `## Asistente de IA` ~l.205 y excepción de licencia ~l.216), `LICENSE` (l.16–17), `.claude/CLAUDE.md`.
  - `README.md` l.104 contiene `"stack": ["React", "Node.js"]` como **ejemplo de datos** del perfil (tecnologías que
    Renzo conoce), no como tecnología del proyecto: se conserva.
- Restricción dura: el `dist/` resultante debe ser equivalente al de la línea base (ver `specs/site-output-parity`).

## Goals / Non-Goals

**Goals:**
- Eliminación verificable: cada bloque tiene una comprobación automática que falla antes y pasa después.
- Validación de paridad del build reproducible y sin tocar el repositorio (script temporal fuera de él).

**Non-Goals:**
- Introducir herramientas de análisis de código muerto (knip, ts-prune, PurgeCSS) como dependencia.
- Reorganizar módulos, renombrar ficheros o consolidar código que no sea duplicado exacto.
- Automatizar la comparación de `dist/` en CI.

## Decisions

1. **Test de higiene en `tests/repository-hygiene.test.mjs` (node:test, solo `node:fs`)**
   - Comprueba ausencias: `chatbot/`, ficheros raíz y de config retirados, paquetes en `package.json`, cadenas
     `react`/`tailwindcss` en `vite.config.ts`/`postcss.config.js`, patrón del chatbot en `README.md`, `LICENSE`,
     `.gitignore`, `.claude/CLAUDE.md`, y términos retirados en `.claude/CLAUDE.md`. Presencia: `renzo.md`, texto de la
     excepción de contenido personal, `autoprefixer` en PostCSS.
   - Se amplía por bloque (rojo → eliminación → verde) y se commitea con ese bloque.
   - Alternativa descartada: test que recorre todo el repo con el grep completo → lento y frágil (depende de
     `node_modules`, `dist`, carpetas locales). El grep completo queda como comprobación de validación final.
   - El código muerto JS/CSS no se testea con aserciones nuevas: su red de seguridad es `npm test` + `seo:check` +
     la comparación de `dist/`.

2. **Comparación de `dist/` con un script desechable fuera del repo**
   - Script Node en el mismo directorio temporal de la línea base. Compara: lista de rutas (normalizando
     `-[A-Za-z0-9_-]{8}\.(js|css)`), igualdad byte a byte de `sitemap.xml`, `robots.txt`, `llms*.txt` y de cada fichero
     presente en `public/`; y por cada `.html`, extracción por regex de `<head>` sin `<style>`/`<script type=module>`
     inline de assets, H1–H6, `href`, `alt` y texto visible (HTML sin etiquetas, `<style>` ni `<script>` no JSON-LD).
   - Alternativa descartada: `diff -r` crudo → el CSS inline en `<head>` (plugin `inline-css`) cambia legítimamente al
     borrar CSS muerto y daría falsos positivos.

3. **Detección de código muerto manual y conservadora**
   - JS: por cada export, `grep` del identificador en `src/ vite/ scripts/ tests/ index.html personal.html
     vite.config.ts`; por cada módulo, búsqueda de su ruta (import estático, `import()` y cadenas). Uso solo interno →
     se quita el `export`, no la función.
   - CSS: por cada selector de clase/id en `src/styles/`, búsqueda del nombre en `src/`, `vite/`, `index.html`,
     `personal.html` y `dist/*.html` de la línea base, incluidas plantillas y concatenaciones (`` `x-${...}` ``,
     `classList`). Duda → se conserva. Duplicados: mismo selector + mismas declaraciones + mismo `@media`; se conserva
     la última aparición (la que fija la cascada).
   - Plugins SEO de `vite/` y `seo/`: solo imports/variables muertos.

4. **`tsconfig.json`**: se elimina junto a los otros `tsconfig*` y se confirma con `npm run build`; Vite empaqueta
   `vite.config.ts` con su propio transformador sin necesitarlo. Si el build falla, se restaura como fichero mínimo y
   se documenta.

5. **Restos locales de TypeScript**: `tsconfig.app.tsbuildinfo` y `tsconfig.node.tsbuildinfo` (no versionados) se
   borran y se quita `*.tsbuildinfo` de `.gitignore` junto con el bloque del chatbot, al no quedar TypeScript.

6. **Dependencias**: `npm uninstall <lista>` en un solo comando (regenera el lock sin tocar versiones restantes);
   se verifica con `git diff package.json` que solo desaparecen esas claves.

7. **Commits**: rama `chore/project-cleanup`; un commit Conventional por bloque: `chore(chatbot)`,
   `chore(deps)`, `chore(root)`, `refactor(js)`, `refactor(css)` (incluye código comentado en su commit
   correspondiente o `chore(comments)` si es transversal), `docs`.

## Risks / Trade-offs

- [Clase CSS usada solo en HTML generado o en cadenas dinámicas] → se busca también en `dist/*.html` de la línea base
  y en plantillas JS; ante duda se conserva.
- [Borrar CSS duplicado altera la cascada] → se conserva la última aparición dentro del mismo contexto y la
  comparación de `dist/` + revisión visual a 375 px y escritorio lo detectan.
- [`npm uninstall` actualiza transitivas] → se revisa `git diff package-lock.json` por cambios de versión en paquetes
  restantes; si los hay se regenera con `npm install` sobre el lock previo.
- [Comparación por regex del HTML imperfecta] → se complementa con `diff` textual de cada `.html` revisado a mano para
  confirmar que las diferencias son solo CSS inline/hashes.
- [El test de higiene no cubre todo el repo] → el grep completo es criterio obligatorio de la validación final.

## Migration Plan

- Sin migración de datos ni de despliegue: el workflow de GitHub Pages ejecuta `npm ci` + `npm run build`, que siguen
  funcionando con el lock regenerado.
- Rollback: revertir commits individuales de la rama (son atómicos por bloque) o descartar la rama antes del merge.
