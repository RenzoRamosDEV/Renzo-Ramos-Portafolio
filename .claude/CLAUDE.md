# Portfolio Renzo — Documentación Claude

## 📋 Descripción General

Portfolio personal de Renzo Ramos: sitio estático en español con una página principal (`index.html`) y una página
personal (`personal.html`), más páginas SEO estáticas en `public/`. Se publica en GitHub Pages bajo
[portafolio-renzoramos.com](https://portafolio-renzoramos.com).

**Stack**: HTML, CSS y JavaScript vanilla (módulos ES nativos, sin frameworks) + **Vite** para desarrollo y build.
Canvas 2D (humo, trama de puntos) y SVG con animaciones SMIL (aros, mini mapa, sellos). Fuentes autoalojadas.

## 🏗️ Arquitectura

```
index.html        → página principal: <head> SEO y un marcador <div data-mount="…"> por sección → src/main.js
personal.html     → página personal, misma estructura → src/personal.js
vite.config.ts    → build de las dos páginas + plugins propios de vite/
postcss.config.js → autoprefixer
src/
├── main.js / personal.js → puntos de entrada: importan estilos y llaman a los init…() en orden fijo
├── pages/        → qué sección va en cada marcador (home-page.js, personal-page.js); lo usa el prerender
├── sections/     → una por sección: render…() devuelve markup, init…() añade comportamiento
├── components/   → piezas reutilizables: reciben datos y devuelven markup
├── data/         → contenido editable (projects, experience, education, certificates, personal, profile, site)
├── svg/          → generadores de SVG (aros, mini mapa, texto circular, iconos)
├── canvas/       → animaciones canvas (smoke.js, halftone.js)
├── utils/        → helpers (DOM, formato, cssVar/tema, movimiento reducido, viewport, menú, anclas)
└── styles/       → main.css importa base/, animations/, layout/, components/, sections/, pages/
vite/             → plugins de build
public/           → estáticos copiados tal cual a dist/ (media, img, fuentes, páginas SEO, robots, CNAME)
scripts/          → images.mjs (WebP en public/opt/), seo-check.mjs, indexnow.mjs, smoke-textures.mjs (manual)
tests/            → *.test.mjs ejecutados con node --test
seo/, docs/       → documentación SEO y del proyecto
```

**Arranque**: el plugin `vite/prerender.js` sustituye cada marcador `data-mount` por el markup de su sección
(generado en Node con las mismas funciones `render…()`), así el contenido llega ya en el HTML. Después
`src/main.js` / `src/personal.js` ejecutan los `init…()`. Las funciones `render…()` no pueden usar `document` ni
`window`; los colores se leen con `cssVar()` (`src/utils/theme.js`). No cambiar el orden de los `init…()`.

**Plugins de `vite/`**:

| Plugin | Qué hace |
|---|---|
| `prerender.js` | Mete el markup de cada sección en el HTML (build y dev). |
| `structured-data.js` | Genera el JSON-LD de la portada desde `src/data/` (lo inserta el prerender). |
| `sitemap.js` | Genera `dist/sitemap.xml` con todas las páginas e imágenes. |
| `llms.js` | Genera `llms.txt` y `llms-full.txt` desde `src/data/`. |
| `inline-css.js` | En el build, el CSS va inline en un `<style>` de cada HTML. |
| `security-meta.js` | En el build, añade CSP y Referrer-Policy como `<meta>`. |
| `text.js` | Helpers de texto compartidos por los plugins. |

## 🔧 Cómo añadir / editar

| Quiero…                         | Toco…                                                                 |
| ------------------------------- | --------------------------------------------------------------------- |
| Editar textos / contenido       | `src/data/*.js`                                                       |
| Añadir un proyecto              | `src/data/projects.js` (imágenes en `public/img/`)                    |
| Editar experiencia / formación  | `src/data/experience.js`, `src/data/education.js`                     |
| Añadir certificado              | `src/data/certificates.js` (PDF en `public/media/`)                   |
| Enlaces, logo, navegación       | `src/data/site.js`                                                    |
| Editar una sección              | `src/sections/*.js` + su CSS en `src/styles/sections/`                |
| Colores                         | `src/styles/base/variables.css`                                       |
| Añadir una página al sitemap    | `vite/sitemap.js`                                                     |

Las clases, ids y atributos existentes no se renombran (el CSS y el JS dependen de ellos). Ficheros nuevos en kebab-case.

## 🚀 Comandos

```bash
npm install
npm run dev        # servidor de desarrollo (Vite, http://localhost:5173); antes ejecuta images
npm run build      # build a dist/; antes ejecuta images y después seo:check
npm run preview    # sirve dist/
npm run images     # genera las versiones WebP en public/opt/ (no versionadas)
npm run seo:check  # comprueba el SEO de dist/ (falla el build si algo no cumple)
npm test           # tests con node --test "tests/**/*.test.mjs"
```

## 🚢 Despliegue

GitHub Actions (`.github/workflows/deploy.yml`) en cada push a `main`: `npm ci` + `npm run build`, publica `dist/` en
GitHub Pages (dominio en `public/CNAME`) y después ejecuta `node scripts/indexnow.mjs` para notificar a IndexNow.

## 👤 Autor

- Renzo Ramos · renzoramosivan@gmail.com
- GitHub: RenzoRamosDEV · LinkedIn: renzoinv04
