# Identity Metadata Specification

## Purpose

Defines how the homepage's structured data presents Renzo Ramos's identity so that search engines
and AI systems resolving "who is Renzo Ramos" (the person) receive a clear canonical photograph
signal, separate from the portfolio/brand's own social-preview representation.

## Requirements

### Requirement: Canonical photograph in the Person entity's image array
The JSON-LD `Person` entity (`@id: https://portafolio-renzoramos.com/#renzo`) in `index.html`
SHALL list the `ImageObject` whose `contentUrl` is
`https://portafolio-renzoramos.com/img/renzo-ramos.jpg` as the first element of its `image` array.

#### Scenario: Search engine or AI system extracts the Person entity's primary photo
- **GIVEN** a search engine or AI system parses the JSON-LD `@graph` of `index.html`
- **WHEN** it extracts the `Person` entity (`@id: https://portafolio-renzoramos.com/#renzo`) and
  reads its `image` property
- **THEN** the first element of the `image` array has `contentUrl:
  https://portafolio-renzoramos.com/img/renzo-ramos.jpg`

### Requirement: Secondary photographs preserved without duplication
The `Person.image` array SHALL retain the two other existing `ImageObject` entries (`contentUrl`
ending in `renzo-ramos-linkedin.jpg` and `renzo-ramos-desarrollador-de-software.jpg`) as secondary
entries, each appearing exactly once, with no new `Person` entity created.

#### Scenario: Secondary images remain present after reorder
- **GIVEN** the JSON-LD `@graph` of `index.html` after the `image` array is reordered
- **WHEN** a consumer reads the `Person` entity's `image` array in full
- **THEN** it contains exactly three `ImageObject` entries — `renzo-ramos.jpg` first, followed by
  `renzo-ramos-linkedin.jpg` and `renzo-ramos-desarrollador-de-software.jpg` in either order
  relative to each other — with no duplicate entries and no second `Person` entity anywhere in the
  `@graph`

### Requirement: Portfolio/brand social preview stays unchanged
The homepage's `og:image`, `twitter:image`, `og:image:alt`, and `twitter:image:alt` meta tags in
`index.html`, and the binary content of `public/og-image.jpg`, SHALL remain exactly as they are
today (the "RR" logotype), independent of any change to the `Person.image` array.

#### Scenario: Social preview of the portfolio link is unaffected
- **GIVEN** a social media bot or link-unfurler requests `https://portafolio-renzoramos.com/`
- **WHEN** it reads the `og:image`/`twitter:image` meta tags of `index.html`
- **THEN** it receives the same "RR" logotype (`public/og-image.jpg`) and the same alt text as
  before this capability existed, unchanged by the `Person.image` reorder

### Requirement: No new visible UI photograph
No visible page section (including `Hero` or any other rendered component) SHALL display a new
photograph as a result of this capability; the canonical-photo signal is expressed only through
the JSON-LD `Person.image` array.

#### Scenario: Rendered site has no new visible photo
- **GIVEN** the site is built and rendered in a browser
- **WHEN** a user views any section of the page
- **THEN** no photograph appears that was not already visible before this capability was added
