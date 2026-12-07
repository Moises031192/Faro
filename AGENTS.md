# AGENTS.md

Manual para agentes de IA que trabajan en este repositorio. Léelo antes de cada tarea.

## Qué es

Este repositorio es **Faro DS**, el design system de Faro: la librería de componentes, tokens y patrones con la que se construye **Faro**, la app de salud. En Faro cada persona entra en su portal y ve sus recetas y medicación, sus análisis y chequeos, y sus citas; puede grabar consultas y tomar notas, hablar con un agente de IA sobre cómo se siente y fijarse objetivos anuales de revisiones, con un panel de datos y métricas.

Todo lo que se haga aquí debe servir a esa app: interfaces claras, accesibles y calmadas para información sensible.

## Tecnología

- **React con TypeScript** y **Vite** como base del proyecto.
- **Tailwind** para los estilos.
- **Tabler Icons** para los iconos.
- **Ninguna librería de componentes**: los componentes se crean desde cero. No añadas dependencias como MUI, Chakra, Radix, shadcn, etc.

## Cómo trabajamos

- **Idioma**: todo en español (conversación, commits, PRs, documentación).
- **Ramas y PR**: a partir de ahora, siempre en una rama propia y con una PR. No se sube directamente a `main`, salvo que el usuario lo pida de forma expresa para una tarea concreta.
- **Explicaciones sin jerga**: explica los cambios en lenguaje sencillo, pensando en alguien que no es técnico. Si usas un término técnico, aclara qué significa.
- **Dependencias**: si cambias `package.json`, actualiza `package-lock.json` en la misma PR.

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
| [ADR-001 · Alcance y principios](docs/adr/001-alcance.md) | Qué es Faro DS, qué queda fuera y sus cinco principios comprobables | Aceptado (el ADR-002 cambia el principio 1 y quita el modo oscuro; el ADR-004 cambia el nombre del CSS generado; el ADR-005 sustituye el principio 4) |
| [ADR-002 · Tokens en tres niveles, nombre de los colores y solo modo claro](docs/adr/002-tokens-tres-niveles.md) | Los tokens pasan a tener tres niveles (primitive, semantic y component), los colores se nombran con una fórmula fija y el modo oscuro queda fuera del alcance | Aceptado (el ADR-003 cambia dos roles y añade una excepción a la fórmula) |
| [ADR-003 · Roles `brand` y `error`, y el anillo de foco sin role](docs/adr/003-roles-brand-error.md) | Los roles `primary` y `danger` de los tokens pasan a llamarse `brand` y `error`, y `color.border.focus` no lleva role | Aceptado (el ADR-005 cambia el punto 2: la variante pasa a ser `error`) |
| [ADR-004 · El CSS generado y las clases de Tailwind de los tokens](docs/adr/004-css-generado.md) | `npm run tokens` genera `src/styles/tokens.css`, `src/styles/theme.css` y `docs/tokens.md`, y cada clase es la utilidad de Tailwind más el nombre del token | Aceptado |
| [ADR-005 · Nombres de props y variantes](docs/adr/005-api.md) | Las props y los valores de `variant` se nombran según `docs/prop-map.md`, con el nombre que un agente usaría por defecto; los atributos de HTML no se renombran y un nombre compartido nuevo necesita un ADR | Aceptado (el ADR-006 añade cinco ideas al mapa) |
| [ADR-006 · Props compartidas de Card, Dialog y Toast](docs/adr/006-props-de-superficies.md) | `description`, `action`, `footer`, `open` y `onClose` entran en el mapa de props, y `title` es el título visible también en `Dialog` y `Toast` | Propuesto |
