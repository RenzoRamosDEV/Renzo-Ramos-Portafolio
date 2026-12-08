# Tasks

## 1. Línea base y rama

- [x] 1.1 Ejecutar `npm run build` y `npm test` en el estado actual; si alguno falla, detenerse sin modificar nada e informar del fallo. Verificar: ambos terminan con código 0 y anotar el número de tests ejecutados (`# pass`)
- [x] 1.2 Copiar `dist/` a un directorio temporal fuera del repositorio (p. ej. `$TMPDIR/project-cleanup-baseline/dist`). Verificar: la copia existe y su número de ficheros coincide con `dist/`
- [x] 1.3 Crear la rama `chore/project-cleanup` desde `main`. Verificar: `git branch --show-current` devuelve `chore/project-cleanup`

## 2. Eliminación del chatbot

- [x] 2.1 Crear `tests/repository-hygiene.test.mjs` (node:test + `node:fs`, sin dependencias) con aserciones: `chatbot/` no existe; `README.md`, `LICENSE`, `.gitignore` y `.claude/CLAUDE.md` no casan `/chatbot|useChat|chat-widget|pf-chat|localhost:8000/i`; `README.md` no contiene la sección `## Asistente de IA`; `LICENSE` y `README.md` conservan la excepción de contenido personal. Verificar: `npm test` falla en estas aserciones (rojo)
- [x] 2.2 Eliminar `chatbot/` completo (incluidos `knowledge/`, `.env.example`, `requirements.txt`, `*.py`, `__pycache__/` local); quitar de `.gitignore` el bloque `# Chatbot (Python)` (`chatbot/.env`, `chatbot/.venv`, `__pycache__/`, `*.pyc`); quitar de `README.md` la sección `## Asistente de IA (`chatbot/`)` y toda otra mención al asistente; en `LICENSE` quitar solo `(chatbot/knowledge/)` y en `README.md` solo "la base de conocimiento del asistente (`chatbot/knowledge/`)", conservando el resto de la excepción. Las aserciones sobre `.claude/CLAUDE.md` siguen en rojo hasta el grupo 8 (marcarlas con `{ todo: true }` hasta entonces). Verificar: el resto de aserciones del 2.1 pasan con `npm test`
- [x] 2.3 Commit `chore(chatbot): remove obsolete chatbot backend and references`. Verificar: `git show --stat HEAD` solo incluye `chatbot/`, `.gitignore`, `README.md`, `LICENSE` y el test

## 3. Dependencias y configuración residual

- [x] 3.1 Ampliar `tests/repository-hygiene.test.mjs`: `package.json` no declara `react`, `react-dom`, `framer-motion`, `lucide-react`, `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `tailwindcss`, `typescript`; `vite.config.ts` no contiene `plugin-react` ni `react()`; `postcss.config.js` no contiene `tailwindcss` y sí `autoprefixer`; no existen `tailwind.config.js`, `tsconfig.app.json`, `tsconfig.node.json`. Verificar: `npm test` falla en ellas (rojo)
- [x] 3.2 Confirmar por paquete con `grep -rnE` (import estático, `import(`, `require(` y nombre en ficheros de config) en `src/ vite/ scripts/ tests/ index.html personal.html vite.config.ts postcss.config.js` que no hay uso; si alguno se usa, conservarlo, retirarlo del test y anotar dónde se usa para el informe. Verificar: salida de cada búsqueda revisada
- [x] 3.3 `npm uninstall` de los paquetes confirmados; quitar `import react from '@vitejs/plugin-react'` y `react()` de `vite.config.ts`; quitar `tailwindcss` de `postcss.config.js`. Verificar: `git diff package.json` solo elimina esas claves y `git diff package-lock.json` no cambia la versión de ningún paquete restante (`vite`, `sharp`, `postcss`, `autoprefixer`)
- [x] 3.4 Eliminar `tailwind.config.js`, `tsconfig.app.json`, `tsconfig.node.json` y `tsconfig.json`; borrar los `*.tsbuildinfo` locales y la línea `*.tsbuildinfo` de `.gitignore`. Verificar: `npm run build` termina con 0 (si falla por `tsconfig.json`, restaurarlo como mínimo, añadir la excepción al test y documentarlo) y `npm test` pasa (verde)
- [x] 3.5 Commit `chore(deps): drop unused react, tailwind and typescript tooling`. Verificar: `git show --stat HEAD` solo incluye `package*.json`, configs, `.gitignore` y el test

## 4. Ficheros raíz vacíos o duplicados

- [x] 4.1 Ampliar el test: no existen `c.c`, `java.java`, `lua.lua`, `scala.scala`, `info-renzo-md.md`; existe `renzo.md`. Verificar: `npm test` falla (rojo)
- [x] 4.2 Confirmar `cmp renzo.md info-renzo-md.md` idénticos, tamaño 0 de los cuatro vacíos y que ninguno se referencia (`grep -rn` del nombre en `src/ vite/ scripts/ tests/ package.json README.md`); eliminarlos. Verificar: `npm test` pasa (verde)
- [x] 4.3 Commit `chore(root): remove empty and duplicate root files`. Verificar: `git show --stat HEAD`

## 5. Código JS sin uso

- [x] 5.1 Inventariar en `src/`, `vite/` y `scripts/` los módulos no alcanzables desde `index.html`, `personal.html` (`src/main.js`, `src/personal.js`), `vite.config.ts`, scripts de `package.json` y `tests/`, más exports nunca importados, funciones nunca llamadas, variables nunca leídas e imports sin usar o duplicados; un módulo solo cuenta como sin uso si no aparece en `import`, `import()`, cadena de ruta ni configuración. Excluir `scripts/smoke-textures.mjs` y limitar `vite/` SEO y `seo/` a imports/variables muertos. Verificar: lista escrita (fichero → símbolo → evidencia de búsqueda) en las notas de trabajo
- [x] 5.2 Eliminar lo inventariado (export usado solo internamente → quitar solo `export`) y los bloques de código comentado (código desactivado, no comentarios explicativos) de los ficheros JS tocados. Verificar: `npm test` y `npm run build` terminan con 0
- [x] 5.3 Commit `refactor(js): remove unused modules, exports and imports`. Verificar: `git show --stat HEAD` sin ficheros de `public/` ni plugins SEO con cambios de salida

## 6. CSS sin uso y duplicado

- [x] 6.1 Inventariar en `src/styles/` las reglas cuyo selector no puede coincidir (clases/ids buscados en `src/`, `vite/`, `index.html`, `personal.html` y `dist/*.html` de la línea base, incluidas clases construidas en JS con plantillas o `classList`) y las reglas duplicadas idénticas (mismo selector, declaraciones y `@media`). Ante duda, conservar. Verificar: lista escrita con la evidencia por selector
- [x] 6.2 Eliminar las reglas sin uso y, en duplicados, conservar la aparición que fija la cascada efectiva (la última); eliminar CSS comentado desactivado. Verificar: `npm run build` termina con 0 y revisión visual con `npm run preview` a 375 px y escritorio de `/` y `/personal.html` sin cambios
- [x] 6.3 Commit `refactor(css): remove unused and duplicate rules`. Verificar: `git show --stat HEAD` solo incluye `src/styles/`

## 7. Comentarios de código restantes

- [x] 7.1 Revisar `src/`, `vite/` y `scripts/` en busca de bloques de código comentado no cubiertos en 5.2/6.2 y eliminarlos (conservar comentarios explicativos). Verificar: `npm test` y `npm run build` con 0; si no hay ninguno, anotarlo y no crear commit
- [x] 7.2 Commit `chore(comments): remove commented-out code` (solo si 7.1 cambió algo). Verificar: `git show --stat HEAD`

## 8. Documentación

- [x] 8.1 Ampliar el test: `.claude/CLAUDE.md` no casa `/react|tailwind|typescript|chatbot/i` y menciona cada script de `package.json` (`dev`, `build`, `preview`, `test`, `images`, `seo:check`); quitar el `{ todo: true }` de las aserciones del 2.2. Verificar: `npm test` falla (rojo)
- [x] 8.2 Reescribir `.claude/CLAUDE.md` con la arquitectura real: Vite + JS vanilla, puntos de entrada (`index.html`/`personal.html` → `src/main.js`/`src/personal.js`), estructura de `src/` (`canvas`, `components`, `data`, `pages`, `sections`, `styles`, `svg`, `utils`), plugins de `vite/`, `scripts/`, tests con `node --test`, comandos y despliegue; sin React, Tailwind, TypeScript ni chatbot. Actualizar `README.md` para quitar menciones a tecnologías retiradas como parte del proyecto (se conserva el ejemplo de datos `"stack": ["React", "Node.js"]`, que describe el perfil). Verificar: `npm test` pasa (verde) y los comandos documentados existen en `package.json`
- [x] 8.3 Commit `docs: describe vanilla vite architecture without chatbot`. Verificar: `git show --stat HEAD`

## 9. Validación final

- [x] 9.1 Ejecutar `npm run build` (incluye `prebuild` de imágenes y `postbuild` `seo:check`) y `npm test`. Verificar: ambos con código 0 y número de tests ≥ línea base, sin omitidos
- [x] 9.2 Comparar `dist/` con la línea base mediante un script Node desechable guardado en el directorio temporal (no en el repo): mismas rutas normalizando hashes de assets; `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt` y cada fichero procedente de `public/` byte a byte idénticos; en cada `.html`, `<head>` (title, meta, canonical/alternate, OG, Twitter, JSON-LD), H1–H6, `href`, `alt` y texto visible idénticos. Verificar: el script informa 0 diferencias fuera de hashes y CSS/JS eliminado; ante cualquier otra, revertir el cambio causante y repetir
- [x] 9.3 Ejecutar `grep -rniE "chatbot|useChat|chat-widget|pf-chat|localhost:8000" . --exclude-dir={node_modules,dist,.git,openspec,docs,.agents,.serena,apm_modules}` excluyendo `.claude/` salvo `.claude/CLAUDE.md` (y las carpetas locales ignoradas por git). Verificar: 0 resultados
- [x] 9.4 Confirmar `git status` limpio, `git diff main --stat -- public/ seo/` vacío y que cada commit de la rama sigue Conventional Commits (asunto < 72 caracteres, imperativo, sin punto final). Verificar: salida de los comandos
- [x] 9.5 Redactar el informe final en la respuesta al usuario (no en un fichero): ficheros eliminados, dependencias eliminadas, código/CSS muerto o duplicado eliminado por fichero, funcionalidades eliminadas, elementos conservados a propósito y por qué, y resultado de cada comprobación de 9.1–9.3
