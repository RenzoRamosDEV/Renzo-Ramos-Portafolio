# Proposal

## Why

El portfolio se reescribió a JavaScript vanilla + Vite (módulos en `src/components`, `src/sections`, `src/pages`;
plugins de build en `vite/`), pero el repositorio conserva restos de la versión anterior: el backend del chatbot
(`chatbot/`), dependencias de React/Tailwind/TypeScript que ya no se importan, ficheros vacíos o duplicados en la raíz y
documentación que describe una arquitectura inexistente. Esto confunde a quien mantiene el proyecto e instala
dependencias inútiles. Se elimina todo ello **sin cambiar el comportamiento, el aspecto visual ni el SEO** del sitio
publicado.

## What Changes

- **Chatbot**: se elimina `chatbot/` completo (`*.py`, `knowledge/`, `.env.example`, `requirements.txt`,
  `__pycache__/` local); el bloque `# Chatbot (Python)` de `.gitignore` (`chatbot/.env`, `chatbot/.venv`,
  `__pycache__/`, `*.pyc`); la sección `## Asistente de IA (`chatbot/`)` y toda mención al asistente en `README.md`;
  en `LICENSE` y en la excepción de contenido personal de `README.md`, solo la referencia a `chatbot/knowledge/`
  (el resto del texto de la excepción se conserva).
- **Dependencias npm sin uso** (ninguna se importa desde `src/`, `vite/`, `scripts/`, `tests/`, `index.html` ni
  `personal.html`): `react`, `react-dom`, `framer-motion`, `lucide-react`, `@types/react`, `@types/react-dom`,
  `@vitejs/plugin-react`, `tailwindcss`, `typescript`. Se regenera `package-lock.json` sin cambiar versiones de las
  que quedan. Si alguna resulta usada, se conserva y se documenta dónde.
- **Configuración residual**: se quita `react()` y su import de `vite.config.ts`; se quita `tailwindcss` de
  `postcss.config.js` (se conserva `autoprefixer`); se eliminan `tailwind.config.js`, `tsconfig.app.json`,
  `tsconfig.node.json` y `tsconfig.json` (este último solo si el build funciona sin él). `postcss` y `autoprefixer`
  se conservan porque modifican el CSS generado.
- **Ficheros raíz**: se eliminan `c.c`, `java.java`, `lua.lua`, `scala.scala` (0 bytes, sin referencias) e
  `info-renzo-md.md` (copia byte a byte de `renzo.md`, que se conserva).
- **Código muerto**: módulos JS, exports, funciones, variables e imports sin uso en `src/`, `vite/` y `scripts/`;
  reglas CSS de `src/styles/` que no pueden coincidir con ningún elemento y reglas duplicadas idénticas; bloques de
  código comentado (no comentarios explicativos).
- **Documentación**: `.claude/CLAUDE.md` se reescribe para describir la arquitectura real; `README.md` deja de
  mencionar tecnologías retiradas.
- Sin cambios **BREAKING** para visitantes: el HTML publicado, `sitemap.xml`, `robots.txt`, `llms*.txt` y los
  ficheros de `public/` quedan idénticos.

Fuera de alcance: todo `public/`; `seo/` y los plugins SEO de `vite/` (`prerender.js`, `sitemap.js`,
`structured-data.js`, `security-meta.js`, `llms.js`, `inline-css.js`, `text.js`) salvo imports/variables muertos que
no cambien su salida; `docs/`, `openspec/`, `.claude/` (salvo `CLAUDE.md`), `.agents/`, `.serena/`, `apm*`,
`opencode.json`, `.mcp.json`; `scripts/smoke-textures.mjs` (herramienta manual para regenerar
`public/media/humo/*.png`); actualizar versiones, cambiar clases usadas, rutas, textos, headings o estructura HTML;
refactorizaciones que no eliminen código muerto o duplicado.

## Capabilities

### New Capabilities
- `site-output-parity`: invariantes del sitio publicado que una limpieza del repositorio no puede alterar (rutas,
  `<head>`, headings, enlaces, `alt`, texto visible, ficheros SEO y de `public/`).
- `repository-hygiene`: el repositorio solo contiene código, dependencias, configuración y documentación que el
  sitio actual usa o describe (sin backend del chatbot, sin dependencias sin importar, sin ficheros vacíos o
  duplicados en la raíz, documentación alineada con la arquitectura real).

### Modified Capabilities
<!-- Ninguna: no hay specs principales en openspec/specs/. -->

## Impact

- **Código**: `vite.config.ts`, `postcss.config.js`, módulos de `src/`, `vite/`, `scripts/` y hojas de
  `src/styles/` con código muerto.
- **Dependencias**: 9 paquetes fuera de `package.json`; `package-lock.json` regenerado; `node_modules` más ligero.
- **Ficheros eliminados**: `chatbot/`, `tailwind.config.js`, `tsconfig*.json`, `c.c`, `java.java`, `lua.lua`,
  `scala.scala`, `info-renzo-md.md`.
- **Docs**: `README.md`, `LICENSE` (solo la referencia al chatbot), `.claude/CLAUDE.md`, `.gitignore`.
- **Tests**: nuevo test ligero `tests/repository-hygiene.test.mjs` ejecutado por `npm test` (`node --test`).
- **Despliegue/SEO**: sin impacto esperado; se valida comparando `dist/` con una línea base previa.
