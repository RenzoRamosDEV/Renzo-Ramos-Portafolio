# Spec Delta

## Purpose

Garantiza que las páginas de fotos de identidad de Renzo Ramos y la página de licencia de imágenes sean alcanzables
mediante enlaces internos rastreables, para que los buscadores no las traten como páginas huérfanas.

## ADDED Requirements

### Requirement: Enlaces del pie a las páginas de fotos
El pie de página de la portada (`/`) y de `/personal.html` SHALL contener un `<nav aria-label="Fotos de Renzo Ramos">`
con exactamente cuatro enlaces, en este orden: `/renzo-ramos-ingeniero-de-software.html` ("Foto: ingeniero de
software"), `/renzo-ramos-ingeniero-inteligencia-artificial-madrid.html` ("Foto: ingeniero de IA en Madrid"),
`/renzo-ramos-junior-ai-engineer-madrid.html` ("Foto: Junior AI Engineer") y `/licencia-imagenes.html` ("Licencia de
las imágenes").

#### Scenario: El HTML construido incluye los enlaces
- **GIVEN** el sitio construido con `npm run build`
- **WHEN** se leen `dist/index.html` y `dist/personal.html`
- **THEN** cada uno contiene el `<nav aria-label="Fotos de Renzo Ramos">` con los cuatro `href` y textos indicados, en ese orden

### Requirement: Enlaces rastreables
Los enlaces del bloque de fotos MUST estar presentes en el HTML servido (no añadidos solo por JavaScript en el cliente)
y MUST NOT llevar `rel="nofollow"` ni `target="_blank"`.

#### Scenario: Sin nofollow ni pestaña nueva
- **WHEN** se inspecciona cualquier `<a>` del bloque de fotos en el HTML construido
- **THEN** no tiene atributo `rel` con `nofollow` ni `target="_blank"`

### Requirement: Destinos existentes
Cada destino del bloque de fotos MUST corresponder a una página publicada del sitio.

#### Scenario: Ningún enlace roto
- **WHEN** se resuelve cada `href` del bloque contra los archivos de `public/`
- **THEN** existe un archivo con ese mismo nombre para los cuatro enlaces

### Requirement: Presentación accesible del bloque
El bloque de fotos SHALL usar la misma tipografía y gama de color que el texto inferior del pie, SHALL ajustarse sin
desbordamiento horizontal en pantallas de 375 px de ancho y SHALL mostrar el foco de teclado visible.

#### Scenario: Pantalla estrecha
- **GIVEN** una ventana de 375 px de ancho
- **WHEN** se muestra el pie de página
- **THEN** los enlaces del bloque se reparten en varias líneas y la página no tiene scroll horizontal
