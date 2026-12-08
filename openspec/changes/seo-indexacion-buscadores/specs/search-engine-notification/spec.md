# Spec Delta

## Purpose

Mantiene informados a los buscadores de las páginas publicadas del sitio: notificación IndexNow automática tras cada
despliegue y un sitemap con fechas de modificación exactas por página.

## ADDED Requirements

### Requirement: Clave IndexNow publicada
El sitio SHALL servir en `https://portafolio-renzoramos.com/<KEY>.txt` un archivo cuyo contenido, sin espacios iniciales
ni finales, es exactamente `<KEY>`, donde `<KEY>` es una cadena fija de 32 caracteres hexadecimales en minúscula. La clave
es pública por diseño y la usada en el envío MUST coincidir con la del archivo.

#### Scenario: Clave coherente
- **WHEN** se compara el contenido del archivo de clave con la clave enviada a IndexNow
- **THEN** ambos valores son idénticos y cumplen el formato `^[0-9a-f]{32}$`

### Requirement: Envío IndexNow tras el despliegue
Tras cada despliegue correcto de `main`, el sistema SHALL enviar una única petición `POST https://api.indexnow.org/indexnow`
con `Content-Type: application/json; charset=utf-8` y el cuerpo `{ host, key, keyLocation, urlList }`, donde `urlList`
contiene todas las URLs `<loc>` de `<url>` del sitemap generado y ninguna `<image:loc>`.

#### Scenario: Envío aceptado
- **GIVEN** un sitemap con 6 entradas `<url>`
- **WHEN** se ejecuta la notificación y el endpoint responde 202
- **THEN** se registra éxito indicando 6 URLs y el proceso termina con código 0

#### Scenario: Cuerpo del envío
- **GIVEN** el sitemap publicado con `/`, `/personal.html`, las tres páginas de fotos y `/licencia-imagenes.html`
- **WHEN** se construye el cuerpo de la petición
- **THEN** es `{"host":"portafolio-renzoramos.com","key":"<KEY>","keyLocation":"https://portafolio-renzoramos.com/<KEY>.txt","urlList":[...]}` con esas 6 URLs absolutas en el orden del sitemap, sin ninguna URL de imagen

### Requirement: El envío nunca rompe el despliegue
Si el endpoint responde con un estado distinto de 200/202, falla la red, falta el sitemap o no contiene URLs, el sistema
SHALL mostrar un aviso y terminar con código 0. Sin URLs, MUST NOT enviar ninguna petición.

#### Scenario: Endpoint rechaza
- **WHEN** el endpoint responde 403 o la petición falla por red
- **THEN** se muestra un aviso con el estado o el error y el proceso termina con código 0

#### Scenario: Sitemap ausente o vacío
- **GIVEN** `dist/sitemap.xml` no existe o no tiene entradas `<url>`
- **WHEN** se ejecuta la notificación
- **THEN** no se envía ninguna petición, se muestra un aviso y el proceso termina con código 0

### Requirement: Solo en despliegues de main
La notificación SHALL ejecutarse únicamente después de que el despliegue a GitHub Pages termine con éxito y MUST NOT
ejecutarse en pull requests.

#### Scenario: Despliegue fallido
- **WHEN** el job de despliegue falla
- **THEN** no se ejecuta la notificación IndexNow

### Requirement: lastmod exacto por página
Cada `<lastmod>` del sitemap construido en CI SHALL ser la fecha del último commit que modificó los archivos de esa página.

#### Scenario: Páginas con historias distintas
- **GIVEN** `/licencia-imagenes.html` no se modificó en el último commit
- **WHEN** el CI genera el sitemap
- **THEN** su `<lastmod>` es la fecha de su propio último commit, no la del commit más reciente del repositorio
