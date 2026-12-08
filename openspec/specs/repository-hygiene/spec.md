# repository-hygiene Specification

## Purpose

Mantiene el repositorio limitado a lo que el sitio actual usa o describe: sin backend obsoleto del asistente, sin
dependencias ni configuración sin uso, sin ficheros vacíos o duplicados y con documentación fiel a la arquitectura real.

## Requirements

### Requirement: Sin restos del chatbot
El repositorio MUST NOT contener el directorio `chatbot/` ni referencias al asistente. Una búsqueda
`grep -rniE "chatbot|useChat|chat-widget|pf-chat|localhost:8000"` que excluya `node_modules/`, `dist/`, `.git/`,
`openspec/`, `docs/`, `.claude/` (salvo `.claude/CLAUDE.md`), `.agents/`, `.serena/` y `apm_modules/` SHALL devolver
0 resultados.

#### Scenario: Búsqueda sin coincidencias
- **WHEN** se ejecuta la búsqueda con esas exclusiones
- **THEN** devuelve 0 resultados y `chatbot/` no existe

#### Scenario: Excepción de licencia conservada
- **WHEN** se leen `LICENSE` y la sección de licencia de `README.md`
- **THEN** la excepción de contenido personal sigue presente sin la referencia a `chatbot/knowledge/`

### Requirement: Solo dependencias usadas
`package.json` MUST NOT declarar `react`, `react-dom`, `framer-motion`, `lucide-react`, `@types/react`,
`@types/react-dom`, `@vitejs/plugin-react`, `tailwindcss` ni `typescript`, salvo que una búsqueda demuestre un
`import`, `import()` o uso en configuración. Las versiones de las dependencias restantes MUST NOT cambiar.

#### Scenario: Dependencia sin uso eliminada
- **WHEN** ninguna búsqueda encuentra uso de un paquete de la lista
- **THEN** el paquete no figura en `package.json` ni en `package-lock.json`

#### Scenario: Dependencia aparentemente sin uso pero referenciada
- **GIVEN** una dependencia de la lista
- **WHEN** la búsqueda encuentra un `import`, `import()` o referencia en configuración
- **THEN** la dependencia se conserva y el informe final indica dónde se usa

### Requirement: Sin configuración residual
La configuración de build MUST NOT referenciar plugins o herramientas retirados: sin plugin de React en
`vite.config.ts`, sin `tailwindcss` en `postcss.config.js` (que conserva `autoprefixer`), y sin `tailwind.config.js`,
`tsconfig.app.json` ni `tsconfig.node.json`. `tsconfig.json` SHALL existir solo si el build lo requiere.

#### Scenario: Configuración limpia
- **WHEN** se inspeccionan `vite.config.ts`, `postcss.config.js` y la raíz
- **THEN** no hay referencias a React ni a Tailwind y los ficheros listados no existen

### Requirement: Sin ficheros raíz vacíos o duplicados
La raíz MUST NOT contener `c.c`, `java.java`, `lua.lua`, `scala.scala` ni `info-renzo-md.md`; `renzo.md` SHALL
conservarse.

#### Scenario: Raíz limpia
- **WHEN** se lista la raíz del repositorio
- **THEN** esos cinco ficheros no existen y `renzo.md` sí

### Requirement: Sin código muerto
`src/`, `vite/` y `scripts/` MUST NOT contener módulos inalcanzables desde los puntos de entrada (`index.html`,
`personal.html`, `vite.config.ts`, scripts de `package.json`, `tests/`), exports sin importar, funciones sin llamar,
variables sin leer, imports sin usar, reglas CSS que no pueden coincidir con ningún elemento, reglas CSS duplicadas
idénticas ni bloques de código comentado. Ante duda sobre un selector o módulo, se conserva.

#### Scenario: Módulo referenciado solo por ruta
- **GIVEN** un módulo que no aparece en ningún `import` estático
- **WHEN** aparece en un `import()` dinámico, una cadena de ruta o una configuración
- **THEN** se considera usado y se conserva

#### Scenario: Clase construida dinámicamente
- **GIVEN** un selector CSS cuya clase solo aparece montada por concatenación en JS
- **WHEN** se audita el CSS
- **THEN** la regla se conserva

### Requirement: Documentación fiel a la arquitectura
`.claude/CLAUDE.md` SHALL describir la arquitectura real (Vite + JavaScript vanilla, estructura de `src/`, plugins de
`vite/`, scripts de `package.json`, tests con `node --test`, comandos) y MUST NOT mencionar React, Tailwind,
TypeScript ni el chatbot. `README.md` MUST NOT mencionar como parte del proyecto tecnologías retiradas en este cambio.

#### Scenario: Guía del proyecto actualizada
- **WHEN** se busca `React|Tailwind|TypeScript|chatbot` (sin distinguir mayúsculas) en `.claude/CLAUDE.md`
- **THEN** no hay coincidencias y el fichero lista los comandos reales de `package.json`
