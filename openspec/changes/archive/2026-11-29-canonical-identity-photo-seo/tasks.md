# Tasks

## 1. Reorder the Person entity's canonical photo

- [x] 1.1 In `index.html`, inside the JSON-LD `<script type="application/ld+json">` block, within
      the `Person` entity (`@id: https://portafolio-renzoramos.com/#renzo`), reorder the `image`
      array so the `ImageObject` with `contentUrl:
      "https://portafolio-renzoramos.com/img/renzo-ramos.jpg"` is the first element, followed by
      the existing `renzo-ramos-linkedin.jpg` and `renzo-ramos-desarrollador-de-software.jpg`
      `ImageObject` entries in their current relative order, each entry's own fields (`@type`,
      `contentUrl`, `url`, `width`, `height`) left byte-for-byte unchanged. Verify by reading back
      the edited block and confirming only element order changed, not element content.

## 2. Validate the change

- [x] 2.1 Extract the `application/ld+json` block from `index.html` and parse it (e.g. `node -e`
      with `JSON.parse`) to verify it is syntactically valid JSON, the `@graph` array contains
      exactly one object with `@type: "Person"` and `@id:
      "https://portafolio-renzoramos.com/#renzo"`, and that object's `image` array has exactly
      three entries with no duplicate `contentUrl` values.
- [x] 2.2 Diff `index.html` against its prior committed state and verify the only change is the
      order of the three `ImageObject` entries inside `Person.image` — confirm `og:image`,
      `twitter:image`, `og:image:alt`, `twitter:image:alt`, every other `Person` field
      (`name`, `alternateName`, `jobTitle`, `worksFor`, `sameAs`, `address`, etc.), the
      `Organization` entity, and all other JSON-LD entities are untouched, and that
      `public/og-image.jpg` was not modified.
- [x] 2.3 Run `npm run build` and verify it completes with no errors.
- [x] 2.4 Confirm no CSS, component, or section file changed in the diff (only `index.html`'s
      JSON-LD block), so mobile layout and all existing functionality remain exactly as before.

## Workflow follow-up

- No production deployment (GitHub Pages / real domain) and no Google Search Console indexing
  request are part of this change; these remain manual steps for the user to perform later if
  they choose to.
- Archive this change once the above verification has been reviewed and accepted.
