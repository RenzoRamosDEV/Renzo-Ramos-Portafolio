# Proposal

## Why

The homepage's JSON-LD `Person` entity lists three photographs in its `image` array without
marking any as canonical. The site intentionally separates two distinct search intents: searching
for Renzo Ramos as a person should surface his real photograph, while sharing/previewing the
portfolio link as a site/brand should keep showing its logotype. The logotype side is already
correct (`og:image`/`twitter:image` in `index.html` point to `public/og-image.jpg`, by design, and
must stay that way). The person side is not yet correct: among the `Person.image` array's three
`ImageObject` entries, none is marked primary, so a search engine or AI system parsing the entity
has no signal for which photo best represents Renzo as a person. This proposal fixes only that
ordering.

## What Changes

- Reorder the `image` array inside the JSON-LD `Person` entity (`@id:
  https://portafolio-renzoramos.com/#renzo`) in `index.html` so the `ImageObject` whose
  `contentUrl` is `https://portafolio-renzoramos.com/img/renzo-ramos.jpg` appears first
  (primary/canonical position).
- Keep the other two existing `ImageObject` entries (`renzo-ramos-linkedin.jpg`,
  `renzo-ramos-desarrollador-de-software.jpg`) present, unmodified, and in place as secondary
  entries, in the same relative order they currently have relative to each other.

Explicitly not changed (stated here to bound the diff, since an earlier draft of this proposal
incorrectly included them):
- `public/og-image.jpg` binary content, and `index.html`'s `og:image`, `twitter:image`,
  `og:image:alt`, `twitter:image:alt` tags — these intentionally represent the
  portfolio/brand (the "RR" logotype) when the site link itself is shared, and stay exactly as
  they are.
- Any other `Person` field, the `Organization` entity (its `logo` stays `icon-512.png`), the
  dedicated identity pages, `public/robots.txt`, `public/sitemap.xml`, `public/llms.txt`,
  `public/humans.txt`, and any visible UI section (no new photo in `Hero` or elsewhere).
- Production deployment and Google Search Console indexing requests — out of scope; documented
  only as manual follow-up steps for the user.

No **BREAKING** changes: this is a reorder of three existing array elements inside one existing
JSON-LD entity. No identifiers, URLs, or filenames change.

## Capabilities

### New Capabilities
- `identity-metadata`: the durable behavior that the homepage's JSON-LD `Person` entity exposes
  one real photograph of Renzo Ramos as its canonical/primary `image`, while preserving the other
  existing photographs as secondary entries, so that search engines and AI systems resolving "who
  is Renzo Ramos" get a consistent primary photo signal. This is the first capability defined for
  this project (no existing specs were found via `openspec list --specs`).

### Modified Capabilities
- None (no existing capabilities in this project yet).

## Impact

- **Files changed**: `index.html` only — reordering of the three existing `ImageObject` entries
  inside the `Person.image` array in the JSON-LD `<script type="application/ld+json">` block. No
  other line in `index.html` changes.
- **Files explicitly untouched**: `public/og-image.jpg` (binary), every other meta tag in
  `index.html` (including `og:image`/`twitter:image`/their `alt` variants), `public/robots.txt`,
  `public/sitemap.xml`, `public/llms.txt`, `public/humans.txt`, the dedicated identity HTML pages,
  and `src/portfolio/sections/Hero.tsx` / any other visual component.
- **No code/API/dependency changes**: this is a static frontend (`index.html` lives at the repo
  root and is templated by Vite/SSG at build time per `prerender.js`; the JSON-LD block is static
  markup inside it). No backend (`chatbot/`) involvement, no new runtime dependency.
- **Validation surface**: `npm run build` must stay green; the JSON-LD block must remain exactly
  one valid `Person` entity (no duplicates) with the new `image` order; `og:image`/`twitter:image`
  and `public/og-image.jpg` must remain byte-for-byte/content-for-content as they are today.
