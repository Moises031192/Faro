# AGENTS.md

Manual para agentes de IA que trabajan en este repositorio. Léelo antes de cada tarea.

## Qué es

Este repositorio es **Faro DS**, el design system de Faro: la librería de componentes, tokens y patrones con la que se construye **Faro**, la app de salud. En Faro cada persona entra en su portal y ve sus recetas y medicación, sus análisis y chequeos, y sus citas; puede grabar consultas y tomar notas, hablar con un agente de IA sobre cómo se siente y fijarse objetivos anuales de revisiones, con un panel de datos y métricas.

Todo lo que se haga aquí debe servir a esa app: interfaces claras, accesibles y calmadas para información sensible.

## Tecnología

- **React con TypeScript** y **Vite** como base del proyecto.
- **Tailwind** para los estilos.
- **Tabler Icons** para los iconos.
- **Storybook** para ver y documentar los componentes, y **Vitest** con Testing Library para los tests.
- **Ninguna librería de componentes**: los componentes se crean desde cero. No añadas dependencias como MUI, Chakra, Radix, shadcn, etc., salvo en `docs-site/`, según el [ADR-010](docs/adr/010-shadcn-en-la-documentacion.md).

## Cómo trabajamos

- **Idioma**: todo en español (conversación, commits, PRs, documentación).
- **Ramas y PR**: siempre en una rama propia y con una PR. No se sube directamente a `main`, salvo que el usuario lo pida de forma expresa para una tarea concreta.
- **Explicaciones sin jerga**: explica los cambios en lenguaje sencillo, pensando en alguien que no es técnico. Si usas un término técnico, aclara qué significa.
- **Dependencias**: si cambias `package.json`, actualiza `package-lock.json` en la misma PR.

## Antes de escribir código

1. **Lee primero [`docs/indice.json`](docs/indice.json).**
2. **Lee entero el contrato** de cada componente que vas a usar o cambiar, en `contracts/`. No te quedes en las props: las reglas de uso (`guidelines` y `content`) están al final del archivo.
3. **Usa los nombres de [`docs/prop-map.md`](docs/prop-map.md)** para cada prop y cada valor de `variant` (ADR-005).
4. **Pasa el checklist de [`docs/accesibilidad.md`](docs/accesibilidad.md)** de cada regla que toque lo que vas a hacer.
5. **Antes de crear un componente nuevo, busca uno parecido** en `src/components/`. Si hace la misma función, añade una variante o una prop al que existe. Si hace otra función, aunque se parezca (un acordeón no es un desplegable), crea uno nuevo.

## Reglas críticas

Se comprueban con `npm run checks`, que tiene un check por regla. Si una falla, se corrige el código; no se apunta como excepción.

1. **Sin valores escritos a mano**: todo color, medida, radio, letra, sombra o icono sale de un token (ADR-001, principio 1). Lo resume la columna «Solo tokens» de [`docs/componentes.md`](docs/componentes.md).
2. **Solo nombres de [`docs/prop-map.md`](docs/prop-map.md)**, nunca uno de su columna «Prohibido». Lo comprueba `npm run props`.
3. **Cada componente tiene su contrato** en `contracts/`, que cumple [`contracts/contract.schema.json`](contracts/contract.schema.json).
4. **Accesibilidad según [`docs/accesibilidad.md`](docs/accesibilidad.md)**: cumple sus reglas comprobadas y el panel de accesibilidad de Storybook no marca fallos.
5. **Tokens y Figma sin diferencias, y las skills antes que el código**: cada token de `tokens/tokens.json` tiene en Figma su variable con el mismo nombre y valor. Si no coinciden, se actualiza Figma con la skill `tokens-to-figma`, nunca los tokens (ADR-007). Antes de escribir código, usa las skills de `.claude/skills/` que cubran la tarea.
6. **shadcn/ui y Radix, solo en `docs-site/`**, y solo cuando ningún componente de Faro DS sirva (ADR-010). En `src/` están prohibidos, y tampoco se importa nada de `docs-site/`.

## Reglas de uso

Las que un script no puede comprobar del todo están en `guidelines` y `content` del contrato de cada componente, y en «Reglas de uso» de [`tokens/README.md`](tokens/README.md).

## Antes de terminar

Todo lo nuevo, sea un componente, una pantalla o un prototipo, cumple esto antes de darlo por terminado:

- [ ] Solo usa componentes de Faro DS, importados desde `@/components`.
- [ ] Solo usa tokens y nombres de `docs/prop-map.md` (`npm run lint` pasa).
- [ ] Cumple las cuatro reglas comprobadas de `docs/accesibilidad.md`: contraste, teclado, nombre accesible y lector de pantalla.
- [ ] Pasan `npm run tokens -- --check`, `npm run paquete -- --check`, `npm run build` y `npm test`.
- [ ] Pasa `npm run checks`, y lo que escribe va en la misma PR.

## Permisos

- **Claude decide**, y lo hace solo:
  - arreglar un fallo sin cambiar cómo se usa un componente; si lo que falla es un check o sale de `docs/auditoria.md`, repara solo lo que dice el ADR-009;
  - añadir tests e historias;
  - montar pantallas y prototipos con lo que ya existe;
  - actualizar la documentación;
  - abrir ramas y PR.
- **Una persona decide**: Claude lo propone y espera a que se apruebe.
  - Un token nuevo.
  - Un contraste que falla.
  - Un cambio de contrato o de la API de un componente (también un componente, una prop o una variante nuevos).
  - Un nombre que no está en el mapa de props.
  - Un cambio hecho en Figma que no está en el código.
  - Borrar un componente o marcarlo como `deprecated`; antes, Claude enseña dónde se usa según `docs/relaciones.json`.
  - Un ADR nuevo.
  - Fusionar a `main`.

El detalle está en [`docs/adr/009-autorreparacion.md`](docs/adr/009-autorreparacion.md).

## Dónde está cada cosa

Todo está en [`docs/indice.json`](docs/indice.json), que se lee primero. Estas son sus partes:

<!-- partes:inicio · esta lista la escribe npm run checks; no se edita a mano -->
- `places`: cada carpeta y cada archivo, y para qué sirve.
- `components`: cada componente, con su archivo, su contrato, sus historias, su test, cómo se importa, su estado y su clave de Figma.
- `tokens`: los tokens, por nivel y por grupo, con la descripción de cada grupo.
- `skills`: las skills y cuándo se usa cada una.
- `checks`: los checks, qué mira cada uno y el número de la regla crítica que comprueba.
- `documents`: los documentos de `docs/`, con su título.
- `commands`: los comandos y qué hace cada uno.
- `mcp`: las herramientas del servidor MCP y cuándo se usa cada una.
<!-- partes:fin -->

## Comandos

- `npm run dev`: abre la app de prueba.
- `npm run storybook`: abre Storybook.
- `npm run docs:dev`: abre a la vez Storybook y la web de documentación, siempre en http://localhost:4000.
- `npm run docs`: genera la web de documentación en `docs-web/`.
- `npm test`: pasa los tests.
- `npm run build`: comprueba los tipos y construye la app.
- `npm run lint`: revisa el código y ejecuta `npm run props` y `npm run screens`.
- `npm run checks`: ejecuta los seis checks, calcula el estado de cada componente y escribe los archivos generados (con `-- --check`, no los escribe: falla si no están al día). Necesita Google Chrome.
- `npm run historico`: rellena los días que faltan en el histórico, pasando los checks de hoy sobre el código de cada día (con `-- --todo`, vuelve a calcular los reconstruidos).
- `npm run props`: compara las props con el mapa de props.
- `npm run screens`: avisa si el componente de una pantalla se llama igual que su archivo.
- `npm run tokens`: genera el CSS y `docs/tokens.md` (con `-- --check`, solo comprueba).
- `npm run mcp`: arranca el servidor MCP, con el que un agente consulta Faro DS y abre tickets. Claude Code lo arranca solo, con `.mcp.json`.
- `npm run mcp:test`: arranca el servidor MCP y llama a cada herramienta para ver que contesta bien, sin abrir ningún ticket de verdad.
- `npm run paquete`: genera en `paquete/` los componentes que importan otros proyectos (con `-- --check`, solo comprueba). Se pasa al cambiar un componente.
- `npm run contrast`: genera `docs/contraste.md` (con `-- --check`, solo comprueba).
- `npm run figma-map`: genera `docs/figma-map.md` (con `-- --check`, solo comprueba).

## Errores típicos

1. Copiar el aspecto de un componente con clases (una burbuja que imita a `Button`, una barra que imita el pie de `Card`) en vez de usarlo o pedir uno nuevo.
2. Escribir colores o tamaños de Tailwind en una pantalla (`bg-teal-600`, `text-2xl`) porque «es solo aquí».
3. Inventar un titular o un ancho de lectura (`max-w-lg` aquí, `max-w-md` allí) en vez de usar los tokens de tipografía y de `content-width`.
4. Elegir un color de estado por parecido: «Disponible» no es `success`, es `neutral`.
5. Cambiar el aspecto de un componente con `className`: `cn` no resuelve conflictos y gana el orden del CSS, así que funciona en uno y falla en otro.
6. Pasar números sueltos a los iconos (`size={18}`, `stroke={1.8}`) en vez de dejar que el componente los tome de sus tokens.
7. Usar `focus:` en vez de `focus-visible:` para el anillo de foco: aparece también al hacer clic.
8. Nombrar en español los componentes, las props o sus valores de una pantalla (`Burbuja`, `onElegir`, `'asistente'`): van en inglés (ADR-001, «Idioma»).

## Mantenimiento

- Cuando crees o cambies algo, actualiza en la misma PR su propio archivo: el contrato, los tokens, la skill o el ADR.
- Una carpeta o un archivo nuevo se añade, con su descripción, a la lista del índice (`LUGARES`, en `scripts/checks/indice.mjs`), no a AGENTS.md.
- En AGENTS.md solo se añade una fila en «Decisiones» si hay un ADR nuevo. Nunca se copia lo que ya está en otro archivo.

## Decisiones

- Las decisiones del design system viven en `docs/adr/`, cada una en un ADR (registro de decisión: un documento corto que explica qué se decidió, por qué y qué implica).
- **Léelas antes de proponer cualquier cambio** que afecte al alcance o a los principios del design system.
- **Nunca se contradicen sin escribir un ADR nuevo.** Si una tarea choca con un ADR, no la hagas a medias: avisa al usuario y propón un ADR nuevo que sustituya o amplíe al anterior. Un ADR aceptado no se edita.
- **Cada ADR nuevo se apunta en la lista de abajo en la misma PR** que lo crea.

| ADR | Qué decide | Estado |
| --- | --- | --- |
| [ADR-001 · Alcance y principios](docs/adr/001-alcance.md) | Qué es Faro DS, qué queda fuera y sus principios | Aceptado (lo cambian el ADR-002, el ADR-004, el ADR-005 y el ADR-010) |
| [ADR-002 · Tokens en tres niveles, nombre de los colores y solo modo claro](docs/adr/002-tokens-tres-niveles.md) | Cómo se organizan y se nombran los tokens, y que no hay modo oscuro | Aceptado (lo cambia el ADR-003) |
| [ADR-003 · Roles `brand` y `error`, y el anillo de foco sin role](docs/adr/003-roles-brand-error.md) | Los nombres de dos roles de color y del token del anillo de foco | Aceptado (lo cambia el ADR-005) |
| [ADR-004 · El CSS generado y las clases de Tailwind de los tokens](docs/adr/004-css-generado.md) | Qué archivos genera `npm run tokens` y cómo se forman las clases | Aceptado |
| [ADR-005 · Nombres de props y variantes](docs/adr/005-api.md) | Que las props se nombran según `docs/prop-map.md` y quién decide un nombre nuevo | Aceptado (lo amplía el ADR-006) |
| [ADR-006 · Props compartidas de Card, Dialog y Toast](docs/adr/006-props-de-superficies.md) | Qué props compartidas de las superficies entran en el mapa de props | Aceptado |
| [ADR-007 · La fuente de verdad](docs/adr/007-fuente-de-verdad.md) | Los tokens y los contratos mandan; Figma y Storybook son reflejos y, si no coinciden, se actualiza Figma | Aceptado (lo amplía el ADR-009) |
| [ADR-008 · El estado de cada componente se calcula](docs/adr/008-estado-de-componentes.md) | Los estados `draft`, `beta`, `stable` y `deprecated`, qué pide cada uno y que solo `deprecated` se pone a mano | Aceptado |
| [ADR-009 · Qué repara Claude solo y qué decide una persona](docs/adr/009-autorreparacion.md) | Qué arregla Claude solo cuando falla un check o la auditoría encuentra algo, y qué decide siempre una persona | Aceptado |
| [ADR-010 · shadcn/ui y Radix, solo en la web de documentación](docs/adr/010-shadcn-en-la-documentacion.md) | Que `docs-site/` puede usar shadcn/ui y Radix cuando falta un componente en Faro DS, y que está prohibido en cualquier otro sitio | Aceptado |
| [ADR-011 · Faro DS se puede usar desde otros proyectos](docs/adr/011-usar-faro-ds-en-otros-proyectos.md) | Que otros proyectos instalan Faro DS desde GitHub con las mismas reglas, y que lo que hay en él lo sigue decidiendo Faro | Propuesto (cambiaría el ADR-001) |
