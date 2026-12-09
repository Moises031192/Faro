# AGENTS.md

Manual para agentes de IA que trabajan en este repositorio. Léelo antes de cada tarea.

## Qué es

Este repositorio es **Faro DS**, el design system de Faro: la librería de componentes, tokens y patrones con la que se construye **Faro**, la app de salud. En Faro cada persona entra en su portal y ve sus recetas y medicación, sus análisis y chequeos, y sus citas; puede grabar consultas y tomar notas, hablar con un agente de IA sobre cómo se siente y fijarse objetivos anuales de revisiones, con un panel de datos y métricas.

Todo lo que se haga aquí debe servir a esa app: interfaces claras, accesibles y calmadas para información sensible.

Dónde está cada cosa (léela allí; este archivo no la repite):

- **Componentes**: `src/components/`, cada uno con su historia de Storybook y sus tests. Se importan siempre desde `@/components`. Su estado está en [`docs/componentes.md`](docs/componentes.md).
- **Contratos**: `contracts/`, una ficha por componente que cumple [`contracts/contract.schema.json`](contracts/contract.schema.json).
- **Tokens**: [`tokens/tokens.json`](tokens/tokens.json). Cómo se construyen y se nombran: [`tokens/README.md`](tokens/README.md). Las parejas de contraste: `tokens/contrast-pairs.json`.
- **Archivos generados, que no se editan a mano**: `src/styles/tokens.css`, `src/styles/theme.css` y [`docs/tokens.md`](docs/tokens.md) (salen de `npm run tokens`), y [`docs/contraste.md`](docs/contraste.md) (sale de `npm run contrast`).
- **Nombres de props**: [`docs/prop-map.md`](docs/prop-map.md).
- **Accesibilidad**: [`docs/accesibilidad.md`](docs/accesibilidad.md).
- **Comandos**: los `scripts` de [`package.json`](package.json).

## Tecnología

- **React con TypeScript** y **Vite** como base del proyecto.
- **Tailwind** para los estilos.
- **Tabler Icons** para los iconos.
- **Storybook** para ver y documentar los componentes, y **Vitest** con Testing Library para los tests.
- **Ninguna librería de componentes**: los componentes se crean desde cero. No añadas dependencias como MUI, Chakra, Radix, shadcn, etc.

## Cómo trabajamos

- **Idioma**: todo en español (conversación, commits, PRs, documentación).
- **Ramas y PR**: siempre en una rama propia y con una PR. No se sube directamente a `main`, salvo que el usuario lo pida de forma expresa para una tarea concreta.
- **Explicaciones sin jerga**: explica los cambios en lenguaje sencillo, pensando en alguien que no es técnico. Si usas un término técnico, aclara qué significa.
- **Dependencias**: si cambias `package.json`, actualiza `package-lock.json` en la misma PR.
- **Antes de cada PR**: `npm run lint`, `npm test` y `npm run build`. Si cambias los tokens, también `npm run tokens` y `npm run contrast`.

## Nombres de props

- **Antes de crear o cambiar un componente, lee [`docs/prop-map.md`](docs/prop-map.md).** Es obligatorio (ADR-005): cada prop y cada valor de `variant` se llaman como dice el mapa, y nunca con un nombre de su columna «Prohibido».
- **Ejecuta `npm run props` antes de cada PR** que toque `src/components/` o `contracts/` (también lo ejecuta `npm run lint`). Si falla, se corrige el componente, no se apunta como excepción.
- Si necesitas una idea que no está en el mapa y se repite en varios componentes, no inventes el nombre: avisa al usuario y propón un ADR que la añada.

## Decisiones

- Las decisiones del design system viven en `docs/adr/`, cada una en un ADR (registro de decisión: un documento corto que explica qué se decidió, por qué y qué implica).
- **Léelas antes de proponer cualquier cambio** que afecte al alcance o a los principios del design system.
- **Nunca se contradicen sin escribir un ADR nuevo.** Si una tarea choca con un ADR, no la hagas a medias: avisa al usuario y propón un ADR nuevo que sustituya o amplíe al anterior. Un ADR aceptado no se edita.
- **Cada ADR nuevo se apunta en la lista de abajo en la misma PR** que lo crea.

| ADR | Qué decide | Estado |
| --- | --- | --- |
| [ADR-001 · Alcance y principios](docs/adr/001-alcance.md) | Qué es Faro DS, qué queda fuera y sus principios | Aceptado (lo cambian el ADR-002, el ADR-004 y el ADR-005) |
| [ADR-002 · Tokens en tres niveles, nombre de los colores y solo modo claro](docs/adr/002-tokens-tres-niveles.md) | Cómo se organizan y se nombran los tokens, y que no hay modo oscuro | Aceptado (lo cambia el ADR-003) |
| [ADR-003 · Roles `brand` y `error`, y el anillo de foco sin role](docs/adr/003-roles-brand-error.md) | Los nombres de dos roles de color y del token del anillo de foco | Aceptado (lo cambia el ADR-005) |
| [ADR-004 · El CSS generado y las clases de Tailwind de los tokens](docs/adr/004-css-generado.md) | Qué archivos genera `npm run tokens` y cómo se forman las clases | Aceptado |
| [ADR-005 · Nombres de props y variantes](docs/adr/005-api.md) | Que las props se nombran según `docs/prop-map.md` y quién decide un nombre nuevo | Aceptado (lo amplía el ADR-006) |
| [ADR-006 · Props compartidas de Card, Dialog y Toast](docs/adr/006-props-de-superficies.md) | Qué props compartidas de las superficies entran en el mapa de props | Aceptado |
