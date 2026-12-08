# site-output-parity Specification

## Purpose

Garantiza que el sitio publicado (lo que genera `npm run build` en `dist/`) no cambia en comportamiento, aspecto ni
SEO cuando se limpia el repositorio, tomando como referencia una línea base construida antes de la limpieza.

## Requirements

### Requirement: Línea base previa a la limpieza
Antes de cualquier modificación, `npm run build` y `npm test` SHALL ejecutarse con éxito sobre el estado actual y una
copia de `dist/` SHALL guardarse fuera del repositorio como referencia. Si la línea base falla, MUST NOT modificarse
ningún fichero.

#### Scenario: Línea base correcta
- **WHEN** `npm run build` y `npm test` terminan con código 0 antes de los cambios
- **THEN** existe una copia de `dist/` en un directorio temporal fuera del repositorio

#### Scenario: Línea base rota
- **GIVEN** el estado actual del repositorio
- **WHEN** `npm run build` o `npm test` fallan antes de cualquier cambio
- **THEN** no se modifica nada y se informa del fallo

### Requirement: Build y tests en verde
Tras la limpieza, `npm run build` (incluidos `prebuild` de imágenes y `postbuild` `seo:check`) y `npm test` SHALL
terminar con código 0, y `npm test` MUST NOT omitir ningún test que la línea base ejecutaba.

#### Scenario: Validación final
- **WHEN** se ejecutan `npm run build` y `npm test` tras todos los cambios
- **THEN** ambos terminan con código 0 y el número de tests ejecutados es igual o mayor que en la línea base

### Requirement: Mismo conjunto de ficheros publicados
El `dist/` nuevo SHALL contener las mismas rutas que el de la línea base; solo pueden diferir los nombres con hash de
los assets JS/CSS.

#### Scenario: Comparación de rutas
- **WHEN** se compara la lista de ficheros de ambos `dist/` normalizando los hashes de assets
- **THEN** las listas son idénticas

### Requirement: Ficheros SEO y públicos idénticos
`sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt` y todo fichero copiado de `public/` MUST ser byte a byte
idénticos a los de la línea base.

#### Scenario: Comparación byte a byte
- **WHEN** se compara cada uno de esos ficheros entre la línea base y el `dist/` nuevo
- **THEN** no hay ninguna diferencia

### Requirement: HTML publicado equivalente
En cada `.html` de `dist/`, el contenido de `<head>` (title, meta, canonical/alternate, Open Graph, Twitter, JSON-LD),
los headings H1–H6, los `href` de enlaces, los `alt` de imágenes y el texto visible MUST ser idénticos a la línea base.
Solo se permiten diferencias en nombres de assets con hash y en CSS/JS eliminado por ser código muerto.

#### Scenario: Diferencia SEO detectada
- **GIVEN** los cambios aplicados
- **WHEN** la comparación detecta cualquier diferencia en `<head>`, headings, enlaces, `alt`, texto visible,
  `sitemap.xml`, `robots.txt`, `llms*.txt` o ficheros de `public/`
- **THEN** se revierte el cambio que la causa y la limpieza no se da por terminada hasta que la comparación esté limpia

#### Scenario: Solo diferencias permitidas
- **WHEN** se comparan los `.html` de ambos `dist/`
- **THEN** las únicas diferencias son nombres de assets con hash y reglas CSS/JS eliminadas por estar sin uso
