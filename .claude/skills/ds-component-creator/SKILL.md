---
name: ds-component-creator
description: Crea un componente nuevo de Faro DS de principio a fin (contrato, tokens, vista previa, código, historias, test, revisión de accesibilidad, Figma y su página de documentación, en ese orden) y para tres veces (contrato, tokens y vista previa) hasta que una persona lo apruebe. Úsala cuando se pida «crea el componente Select», «necesitamos un Checkbox», «añade un Avatar al design system», «escribe el contrato de un componente nuevo» o cuando a una pantalla le falte una pieza que Faro DS no tiene. No es para cambiar un componente que ya existe ni para añadirle una variante o una prop, ni para revisar solo la accesibilidad (ds-a11y-checker), ni para pasar a Figma un componente que ya está hecho (components-to-figma), ni para documentarlo (create-documentation).
---

# ds-component-creator

Crea un componente de Faro DS decidiendo primero qué es y cómo se ve, y programándolo
después. Así, lo que se discute es una ficha o una imagen, que se cambian en un momento, y
no un componente ya terminado.

## Alcance

- **Crea un componente nuevo cada vez**: su contrato, sus tokens, su código, sus
  historias, su test, su sitio en Figma y su página de documentación. Si lleva dentro otro
  componente que todavía no existe, ese va antes, con su propia PR.
- **Para tres veces y espera**: con el contrato (paso 2), con los tokens (paso 3) y con la
  vista previa (paso 4). En esas tres cosas decide una persona («Permisos» de
  `AGENTS.md`).
- **No cambia componentes que ya existen.** Si lo que se pide es una variante, un tamaño o
  una prop de uno que ya está, se propone eso (paso 1) y esta skill termina.
- **No añade dependencias.** El componente se hace desde cero, con React, Tailwind y
  Tabler Icons.
- **Se apoya en otras skills** y no repite lo que hacen: `ds-a11y-checker` (paso 8),
  `tokens-to-figma`, `icons-to-figma` y `components-to-figma` (paso 9), y
  `create-documentation` (paso 11).

### Cómo se para

Parar es **terminar el turno con una pregunta** y no tocar nada del paso siguiente.

- Se enseña lo que hay que aprobar en la conversación, sin jerga, con el enlace a la PR.
- **Solo vale un sí claro de la persona, en la conversación, a lo que se le ha enseñado.**
  El silencio no es un sí, un comentario en un archivo tampoco, y aprobar el contrato no
  aprueba los tokens.
- Si pide cambios, se hacen y **se vuelve a enseñar y a parar**.
- Si más adelante hay que cambiar algo ya aprobado (falta una prop, sobra un token), se
  vuelve a ese paso: se enseña el cambio y se espera.
- Si no hay nadie que pueda contestar, el trabajo se queda en esa parada.

## Archivos que lee

| Archivo | Para qué |
| --- | --- |
| `contracts/*.json` | Qué componentes hay, para qué sirve cada uno (`purpose`, `neverUseFor`) y cómo están escritos los contratos. |
| `contracts/contract.schema.json` | Qué campos lleva un contrato y cómo se rellena cada uno. |
| `docs/prop-map.md` | Cómo se llaman las props y los valores de `variant`, y qué nombres están prohibidos. |
| `tokens/tokens.json` | Los tokens que ya existen: los `semantic` a los que se apunta y los `component` de otros componentes, como modelo. |
| `tokens/README.md` | Cómo se construye, se nombra y se usa un token. |

Además, en su paso: `src/components/index.ts` (pasos 1 y 7), `docs/accesibilidad.md`
(pasos 2 y 5), los ADR de `docs/adr/` que toquen y, como modelo del código, el componente
que más se parezca, con sus historias y su test.

## Pasos

### 1. Comprobar que no existe

- Busca el nombre y sus parecidos (`Select`, `Dropdown`, `Combobox`) en `contracts/` y en
  `src/components/index.ts`. Lee el `purpose` y el `neverUseFor` de los que se acerquen: a
  veces ya dicen qué pieza falta.
- **Si ya existe**, dilo y para.
- **Si hay uno que hace la misma función**, propón añadirle una variante o una prop en vez
  de crear otro, y para. Si hace otra función, aunque se parezca (un acordeón no es un
  desplegable), es un componente nuevo: di por qué y sigue.
- Crea la rama desde `main` al día: `componente/<componente>`.

### 2. Escribir el contrato ⏸

Antes que ningún otro archivo, escribe `contracts/<componente>.json`, con el nombre en
minúsculas.

- **La primera línea, tras la llave, es `"$schema": "./contract.schema.json"`**: así el
  editor avisa de los errores mientras se escribe.
- Sigue `contracts/contract.schema.json`: cada campo explica en su `description` qué
  lleva. Los textos van en español y los nombres (componente, props, valores, partes), en
  inglés.
- **Props**: cada una, con su nombre de `docs/prop-map.md`.
  - Si la idea no está en el mapa y **solo la usa este componente**, propón un nombre con
    el criterio del ADR-005 (el que escribiría un agente sin conocer Faro DS) y señálalo
    al enseñar el contrato.
  - Si **la comparte con otro componente**, o es un valor nuevo de `variant`, hace falta
    un ADR nuevo, que se escribe en la misma PR, cambia el mapa y se apunta en la tabla de
    `AGENTS.md`. Se aprueba junto con el contrato.
- **Estados**: los que aparecen solos (`intrinsic`: `hover`, `focus-visible`…) y los que
  pone la pantalla con una prop (`authored`: `disabled`…). Todos tendrán su historia.
- **`tokens`**: los que va a pintar, con su ruta completa, aunque todavía no existan. Se
  nombran como dice `tokens/README.md`.
- **`a11y`**: el papel, las teclas y cómo va a cumplir cada regla de
  `docs/accesibilidad.md`. Escribe lo que tiene que cumplir, no resultados («sin fallos en
  sus historias»): todavía no hay nada que comprobar.
- **`guidelines` y `content`**, siempre los dos y con reglas concretas de este componente:
  cuándo usarlo y cuándo no, con qué se combina, y cómo se escriben sus textos, con un
  ejemplo bueno y otro malo. «Úsalo con cuidado» no es una regla.

Compruébalo:

```bash
node --input-type=module -e '
import { readFileSync } from "node:fs"
import Ajv from "ajv"
import { aplanar } from "./scripts/tokens-lib.mjs"
const leer = (ruta) => JSON.parse(readFileSync(ruta, "utf8"))
const { $schema, ...esquema } = leer("contracts/contract.schema.json")
const contrato = leer(process.argv[1])
const validar = new Ajv({ allErrors: true }).compile(esquema)
const bien = validar(contrato)
console.log(bien ? "✓ cumple el esquema" : validar.errors.map((e) => `✗ ${e.dataPath || "(raíz)"} ${e.message}`).join("\n"))
console.log(Object.keys(contrato)[0] === "$schema" ? "✓ $schema va primero" : "✗ $schema no va primero")
const hay = new Set(aplanar(leer("tokens/tokens.json")).map((t) => t.ruta))
const faltan = (contrato.tokens ?? []).filter((t) => !hay.has(t))
console.log(faltan.length ? `Tokens que faltan:\n${faltan.join("\n")}` : "✓ todos sus tokens existen")
' contracts/<componente>.json
```

- Tiene que cumplir el esquema. Los «tokens que faltan» son normales aquí: son los del
  paso 3. `ajv` ya viene instalado con ESLint; no se añade a `package.json`.
- `npm run props` pasa, y `npm run figma-map` también: actualiza `docs/figma-map.md` con
  las propiedades que tendrá en Figma. Si una prop no encaja en ninguna regla de
  `figma/reglas.json`, propón la regla o la excepción ahora, junto con el contrato.

Haz un commit y abre la PR **en borrador**. Enseña el contrato en lenguaje llano: para qué
sirve y para qué no, sus props con sus valores, sus estados, sus partes y sus reglas de
uso, y aparte lo que has tenido que decidir tú.

**⏸ Para hasta que se apruebe el contrato.**

### 3. Los tokens ⏸

Un componente nuevo casi siempre necesita los suyos (`component.<componente>.…`), porque
el código de un componente solo usa **sus** tokens. Si todos los del contrato existen ya,
dilo y pasa al paso 4.

- **Antes de escribir nada en `tokens/tokens.json`, enséñalos** con la misma estructura
  que tendrán ahí, listos para copiar: grupos con su `$type`, y cada token con su
  `$value` y su `$description`.

  ```json
  "avatar": {
    "$description": "Tokens de Avatar.",
    "background": {
      "$type": "color",
      "$description": "Fondo del avatar.",
      "neutral": {
        "subtle": {
          "$value": "{semantic.color.background.neutral.subtle}",
          "$description": "Fondo del avatar sin foto."
        }
      }
    }
  }
  ```

- Al lado, una tabla con el nombre, a qué apunta, su valor final (`#F3F4F6`, 16px) y para
  qué es: nadie aprueba un alias a ojo.
- Cumplen `tokens/README.md`, incluida su lista de comprobación: un token `component` solo
  apunta a uno `semantic`, y los nombres salen de sus listas cerradas.
- **Si falta un token `semantic` o `primitive`**, o una palabra nueva en una lista,
  enséñalo aparte y explica por qué no sirve ninguno de los que hay. Un fondo `semantic`
  nuevo se añade también a su grupo en `tokens/contrast-pairs.json`, y un role nuevo
  necesita un ADR.
- Da el contraste de cada pareja de texto, icono o borde con su fondo, sacado de
  `docs/contraste.md`. Si una no llega al mínimo, elige otro token antes de enseñarlos.

**⏸ Para hasta que se aprueben los tokens.**

Después:

1. Escríbelos en `tokens/tokens.json` y añade el componente a la lista de nombres de «Los
   tokens del nivel component» de `tokens/README.md`.
2. Ejecuta `npm run tokens`, que regenera el CSS y `docs/tokens.md`, y `npm run contrast`.
3. Vuelve a pasar la comprobación del paso 2: ya no puede faltar ningún token.

### 4. La vista previa ⏸

Una historia provisional para ver el componente antes de programarlo.

- Créala en `src/components/<Componente>.preview.stories.tsx`, con el título
  `Provisional/<Componente>`.
- **Móntala con la anatomía del contrato** (cada parte, con su elemento de HTML y en su
  orden) **y con las clases de sus tokens reales**, las de `docs/tokens.md`. Nada
  aproximado: si un valor no tiene token, falta un token y se vuelve al paso 3.
- Los componentes de dentro (`composedOf`) son los de verdad, importados desde
  `@/components`.
- **Enseña todos los estados a la vez**, cada uno con su nombre: los de `states`, las
  variantes y los tamaños. Como es un dibujo, `hover`, `pressed` y `focus-visible` se
  pintan fijos, poniendo directamente la clase de ese estado
  (`bg-button-background-brand-hover`, sin `hover:` delante).
- Los textos son de Faro («Revisión dental», «Análisis de sangre») y siguen las reglas de
  `content`. Nunca «Lorem ipsum» ni datos de personas reales.

Haz la captura. Con Storybook abierto (`npm run storybook`, en segundo plano) y Chrome:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu \
  --user-data-dir="$(mktemp -d)" --hide-scrollbars --force-device-scale-factor=2 \
  --window-size=1000,800 --virtual-time-budget=10000 \
  --screenshot=src/components/<Componente>.preview.png \
  "http://localhost:6006/iframe.html?id=<id de la historia>&viewMode=story"
```

El id está en `http://localhost:6006/index.json`. **Abre la imagen y mírala** antes de
enseñarla: que no salga cortada, en blanco o sin estilos.

Ponla en la PR: haz un commit con la historia y la imagen, súbelo, y añade a la
descripción la imagen con **el código de ese commit** en la dirección. Así se sigue viendo
cuando el archivo se borre en el paso 6:

```markdown
![Vista previa de <Componente>](https://github.com/Moises031192/Faro/blob/<commit>/src/components/<Componente>.preview.png?raw=true)
```

Enseña también la captura en la conversación.

**⏸ Para hasta el visto bueno.** Si se pide otro color u otra medida, se cambia el token y
no la clase: vuelve al paso 3.

### 5. Construirlo

- En `src/components/<Componente>.tsx`, con la misma forma que los demás: los tipos
  exportados (`<Componente>Props`, `<Componente>Size`…), un comentario en cada prop, y
  `className` y el resto de atributos pasados al elemento de fuera.
- **Solo con las clases de sus tokens de componente** (`bg-avatar-background-neutral-subtle`).
  Ni clases de otro componente, ni de `semantic`, ni de la paleta o las escalas de
  Tailwind, ni valores entre corchetes. Las clases que solo colocan (`flex`, `min-w-0`)
  sí valen.
- **Solo con las props del contrato**, con su nombre, su tipo y su valor por defecto. Ni
  una más.
- Con el elemento de HTML que ya hace el trabajo (`<button>`, `<dialog>`, `<input>`)
  antes que un `<div>` con `role`. El anillo de foco es el doble y va con
  `focus-visible:`.
- Si necesita un nombre accesible, **TypeScript no deja crearlo sin él**, como en `Button`.
- El resultado es igual que la vista previa aprobada. Si no puede serlo, para y explícalo.

### 6. Historias y test

**`src/components/<Componente>.stories.tsx`**, con el título `Componentes/<Componente>` y
`tags: ['autodocs']`:

- **`Playground`**, la principal, con el ejemplo más normal en las `args`.
  `components-to-figma` saca de ella el aspecto y el contenido.
- **Una historia por estado** del contrato, los de `authored` y los de `intrinsic`:
  - Los `authored` (`Desactivado`, `ConError`…) lo activan con su prop.
  - `focus-visible` es la historia **`Teclado`**, que recorre con Tab lo que se pulsa y
    comprueba el anillo con las ayudas de `src/stories/teclado.ts`. Si el componente no se
    pulsa, comprueba que Tab pasa de largo, como en `Badge`.
  - `hover` y `pressed` enseñan el componente de verdad, y su comentario dice qué hacer
    para verlo («Pasa el ratón por encima»): el navegador solo los pinta con un ratón
    real. No los fuerces con `className`.
- Una por cada grupo de opciones (`Variantes`, `Tamanos`) y por cada prop que cambie lo
  que se ve, para que `components-to-figma` tenga de dónde sacar su contenido.

**`src/components/<componente>.test.tsx`**, el test de lógica, con Testing Library: qué
hace cada prop y cada estado del contrato, los valores por defecto, los eventos (también
que **no** salten cuando está desactivado o cargando) y que `className` y el resto de
atributos llegan a su sitio. El teclado y el anillo se prueban en `Teclado`, no aquí.

**Borra lo provisional**: `<Componente>.preview.stories.tsx` y `<Componente>.preview.png`.

### 7. Exportarlo

- En `src/components/index.ts`, en orden alfabético: el componente y sus tipos. El `import`
  del contrato tiene que funcionar tal como está escrito.
- Las historias y el test lo importan desde `@/components`, como lo hará una pantalla.
- Pasan `npm run lint`, `npm run build` y `npm test`. **Hasta el paso 11 solo pueden fallar
  dos tests**, los de `docs-site/layout/layout.test.tsx` que piden la página del componente:
  se arreglan al documentarlo. No los cambies ni los saltes.

### 8. Revisar la accesibilidad

- Usa la skill **`ds-a11y-checker`** con el componente, en esta misma rama: arregla lo que
  falle y vuelve a comprobarlo.
- Pon su informe en la PR.
- No sigas con un ❌. Si arreglarlo pide cambiar un token o el contrato, vuelve a esa
  parada.
- Si la guía nombra los componentes uno a uno (la tabla de la regla 3, los que llevan el
  anillo doble), añade el nuevo.

### 9. Llevarlo a Figma

En este orden, en el archivo de Figma de Faro DS y en esta misma rama:

1. **`tokens-to-figma`**, si el paso 3 ha añadido tokens: el componente se pinta con esas
   variables.
2. **`icons-to-figma`**, si usa un icono que no está en la página Icons.
3. **`components-to-figma`**, con el componente. Si falta en Figma uno de los que lleva
   dentro, esa skill para y lo dice.

Si no hay ningún conector de Figma, o pide iniciar sesión, díselo a la persona, deja
este paso sin hacer y sigue con el paso 10. El componente **no está terminado**: dilo así
en la PR y en el resumen.

### 10. Pasar los checks

- Ejecuta `npm run checks`. Calcula el estado del componente y escribe él solo los archivos
  generados. Si sale `draft`, `docs/componentes.md` dice qué falta: arréglalo y vuelve a
  ejecutarlo. Las reglas están en el
  [ADR-008](../../../docs/adr/008-estado-de-componentes.md).

### 11. Documentarlo

- Usa la skill **`create-documentation`** con el componente, en esta misma rama y en esta
  misma PR. Va al final porque la página lee lo que han dejado los pasos anteriores.
- Lo que la página marque como pendiente y sea de esta PR (la historia `Playground`, una
  regla del contrato) se arregla en su paso. Lo demás se apunta en la PR.
- Pasa todo una última vez: `npm run lint`, `npm run tokens -- --check`,
  `npm run contrast -- --check`, `npm run figma-map -- --check`, `npm run build`,
  `npm test`, `npm run docs` y `npm run checks -- --check`.
- Cierra el Storybook que hayas abierto tú, y quita el borrador de la PR
  (`gh pr ready`). **Fusionarla lo decide una persona.**

## Resultado

Una PR, abierta en borrador en el paso 2 y lista para revisar al final, con:

- `contracts/<componente>.json` y `docs/figma-map.md` al día.
- Sus tokens en `tokens/tokens.json`, con el CSS y la documentación generados.
- `src/components/<Componente>.tsx`, sus historias y su test, exportado en `index.ts`.
- El componente en Figma y en `figma/components.json`.
- Su página, `docs-site/paginas/componentes/<componente>.mdx`.
- Los archivos generados por `npm run checks`.
- En la descripción: para qué sirve, la captura de la vista previa, qué se aprobó en cada
  parada, el informe de accesibilidad, las decisiones tomadas y lo que no se ha podido
  comprobar.

Y un resumen para la persona, sin jerga: qué se puede hacer ya con el componente, el
enlace a la PR y a Figma, y lo que queda pendiente.

## Checklist

Antes de terminar, comprueba que:

- [ ] No existía ya, ni había otro componente con la misma función.
- [ ] El contrato se escribió antes que el código, cumple el esquema, lleva `"$schema"` en
      la primera línea y tiene `guidelines` y `content` con reglas concretas.
- [ ] El contrato, los tokens y la vista previa tienen, cada uno, un sí claro de una
      persona, y lo que se ha cambiado después se ha vuelto a aprobar.
- [ ] Cada token `component` apunta a uno `semantic`, tiene `$description` y cumple la
      lista de `tokens/README.md`.
- [ ] El código solo usa las clases de sus tokens y solo tiene las props del contrato, con
      nombres de `docs/prop-map.md`.
- [ ] Se ve igual que la vista previa aprobada.
- [ ] Hay una historia `Playground`, una por estado y `Teclado`, y un test de lógica.
- [ ] Los archivos provisionales están borrados y la captura se sigue viendo en la PR.
- [ ] Está exportado en `src/components/index.ts`, con sus tipos.
- [ ] `ds-a11y-checker` no deja ningún ❌.
- [ ] Está en Figma, con sus variables y sus iconos, o se ha dicho que falta.
- [ ] `npm run checks` se ha ejecutado y el componente no está en `draft`.
- [ ] Tiene su página de documentación, hecha con `create-documentation`, y lo que haya
      quedado pendiente está en la PR.
- [ ] No se ha añadido ninguna dependencia.
- [ ] Pasan `npm run lint`, `npm run tokens -- --check`, `npm run contrast -- --check`,
      `npm run figma-map -- --check`, `npm run build`, `npm test`, `npm run docs` y
      `npm run checks -- --check`.
