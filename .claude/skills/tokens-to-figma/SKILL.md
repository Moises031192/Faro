---
name: tokens-to-figma
description: Pasa todos los tokens de Faro DS a Figma como variables, estilos de texto y una página Fundamentos, con el conector de Figma que esté conectado (el MCP de Figma o figma-cli). Úsala cuando se pida «pasa los tokens a Figma», «sincroniza las variables con Figma», «actualiza Figma con los tokens», «monta los Fundamentos en Figma», o después de cambiar tokens/tokens.json y ejecutar npm run tokens, para que Figma diga lo mismo que el código. No es para los iconos (eso es icons-to-figma) ni para los componentes (eso es components-to-figma).
---

# tokens-to-figma

Lleva los tokens de Faro DS (los valores visuales con nombre propio: colores, espacios,
tipografía…) a un archivo de Figma, para que quien diseña use exactamente los mismos
valores y los mismos nombres que el código.

## Alcance

- **Pasa a Figma los tokens**: las variables de los tres niveles (primitive, semantic y
  component), los estilos de texto y la página **Fundamentos**, que enseña los tokens de
  forma visual.
- **No pasa los iconos**: eso lo hace la skill `icons-to-figma`.
- **No pasa los componentes**: eso lo hace la skill `components-to-figma`, que se apoya
  en las variables que crea esta skill. Por eso esta va primero.
- **No cambia los tokens.** Si algo no cuadra en `tokens/tokens.json`, avisa y para:
  los tokens se cambian en el código (con su PR) y luego se vuelven a pasar.

## Archivos que lee

| Archivo | Para qué |
| --- | --- |
| `tokens/tokens.json` | La fuente de verdad: cada token con su `$value`, su `$type` (heredado del grupo) y su `$description`. |
| `tokens/*.json` (el resto, como `contrast-pairs.json`) | Contexto: las parejas de contraste se pueden enseñar en Fundamentos. No crean variables. |
| `tokens/README.md` | Las reglas de nombres y de niveles. Si algo de esta skill choca con el manual, manda el manual (y por encima de él, los ADR de `docs/adr/`). |
| `src/styles/tokens.css` | El nombre CSS de cada token (`--semantic-color-background-brand-default`) y su valor ya calculado. |
| `src/styles/theme.css` | El nombre CSS que usan los componentes y las clases de Tailwind (`--color-background-brand`). Hace falta para la sintaxis de código (paso 4). |

Antes de empezar, ejecuta `npm run tokens -- --check`. Si falla, los CSS no están al día
con el JSON: avisa al usuario y no sigas hasta que se ejecute `npm run tokens`.

## Pasos

### 1. Elegir el conector y el archivo

- Mira qué conector de Figma hay:
  - **MCP de Figma** (herramientas `use_figma`, `create_session`…): carga antes la skill
    `figma:figma-use` y, como guía de orden, `figma:figma-generate-library`. Abre una
    sesión con `create_session` para el archivo y reutilízala en todas las llamadas.
  - **figma-cli**: compruébalo con `figma-cli --help` (o `npx figma-cli --help`) y usa
    sus comandos de variables, estilos y nodos.
  - Si no hay ninguno conectado, o pide iniciar sesión, díselo al usuario y para.
- Pide el archivo de Figma (enlace o `fileKey`) si no viene en la petición. Si
  `figma/variables.json` ya existe, propón el `fileKey` que guarda.
- Lee lo que ya hay en el archivo (colecciones, variables, estilos y páginas) antes de
  tocar nada. **Esta skill actualiza, no duplica**: si una colección, variable, estilo o
  página ya existe con el mismo nombre, se actualiza en su sitio para no romper los
  diseños que ya la usan.

#### Buscar cambios hechos en Figma

Si el archivo ya tenía los tokens, busca lo que alguien ha cambiado a mano en Figma **antes
de escribir nada**: al actualizar se perdería, y el check `drift` no lo ve porque no abre
Figma.

- **Con qué se compara**: con los tokens de hoy y con los de la última vez que se pasaron.
  Estos están en el commit que escribió el `syncedAt` de `figma/variables.json`:

  ```bash
  git log -1 --format=%H -S'"syncedAt": "<syncedAt>"' -- figma/variables.json
  git show <commit>:tokens/tokens.json
  ```

- **Qué se compara**: el nombre, el valor o el alias, la descripción, el alcance y la
  sintaxis de código de cada variable, y las propiedades de cada estilo de texto y de
  efecto, escritos como dicen los pasos 3 a 5. Se buscan por su ID, para reconocer los que
  han cambiado de nombre. Mira también las variables, los estilos y las colecciones que
  faltan o que no están en el registro.
- **Cómo se lee**:

  | Lo que hay en Figma | Qué es | Qué se hace |
  | --- | --- | --- |
  | Es igual que los tokens de hoy | Está al día | Nada |
  | Es igual que los tokens de la última vez | Figma se ha quedado atrás | Se actualiza solo |
  | No es igual que ninguno de los dos | Un cambio hecho en Figma | Decide una persona |

- **Si hay algún cambio hecho en Figma, para**: no escribas nada. Enseña una lista con el
  nombre, lo que dice Figma y lo que dice el código, y pregunta por cada uno si se lleva al
  código, con su PR, o se descarta. Sigue cuando esté decidido
  ([ADR-009](../../../docs/adr/009-autorreparacion.md)).
- Si no se puede saber cómo eran los tokens la última vez, trata cada diferencia con los de
  hoy como un cambio hecho en Figma.

### 2. Crear las tres colecciones

Una colección por nivel, cada una con un solo modo (Faro solo tiene modo claro,
ADR-002):

| Colección | Nivel de `tokens.json` | Su valor es… |
| --- | --- | --- |
| **Primitives** | `primitive` | El valor real |
| **Semantic** | `semantic` | Siempre un **alias** a una variable de Primitives |
| **Component** | `component` | Siempre un **alias** a una variable de Semantic |

Un **alias** es una variable que no guarda un valor propio: apunta a otra y toma su
valor. Así, si cambia el color de marca en Primitives, cambia en todo Figma, igual que en
el código.

### 3. Crear las variables, con los nombres del código y en carpetas

- **El nombre** es la ruta del token sin el nivel (lo dice ya la colección) y sin el
  `default` final, con `/` en vez de puntos. Figma convierte cada `/` en una carpeta:

  | Token | Colección | Variable en Figma |
  | --- | --- | --- |
  | `primitive.color.brand.700` | Primitives | `color/brand/700` |
  | `semantic.color.background.brand.default` | Semantic | `color/background/brand` |
  | `semantic.color.text.neutral.subtle` | Semantic | `color/text/neutral/subtle` |
  | `semantic.space.md` | Semantic | `space/md` |
  | `component.button.background.brand.hover` | Component | `button/background/brand/hover` |

- **La descripción** de cada variable es el `$description` del token.
- **Los breakpoints no se pasan** (`primitive.breakpoint`): en Figma no sirven para nada,
  el ancho de cada marco ya lo decide quien diseña.
- **El tipo de cada variable**:

  | `$type` del token | Tipo en Figma | Cómo se escribe el valor |
  | --- | --- | --- |
  | `color` | Color | El `hex` del token (Figma no lee oklch). Si lleva `alpha`, con esa opacidad. |
  | `dimension` en `rem` | Número | En píxeles: 1rem son 16px (0,5rem son 8px; 1,5rem son 24px). |
  | `dimension` en `px` | Número | El número tal cual. |
  | `fontFamily` | Texto | Solo el nombre de la familia, el primero de la lista: `Inter`, no toda la pila. |
  | `fontWeight` | Número | El peso: 400, 500, 600 o 700. |
  | `number` | Número | El número tal cual (el grosor de los iconos). |

  En Semantic y en Component el valor es el alias, no el número: el tipo lo hereda de la
  variable a la que apunta, y tiene que ser el mismo.

- **Las sombras** (`semantic.elevation`, `component.*.elevation`) son tokens compuestos
  de varias piezas y Figma no tiene variables de ese tipo. Sus piezas (color,
  desplazamiento, desenfoque) son variables de Primitives (`shadow/color/10`,
  `shadow/offset/200`…), y cada sombra se crea como **estilo de efecto** con el mismo
  nombre que tendría la variable (`elevation/md`, `button/elevation/…`) y cada pieza
  enlazada a su variable.

- **Dónde se ofrece cada variable** (el «alcance» de Figma: en qué menús aparece). Cada
  variable solo aparece donde tiene sentido, para que nadie ponga por error un color de
  texto en un fondo:

  | Variables | Se ofrecen en |
  | --- | --- |
  | Todas las de Primitives | En ningún menú: solo sirven para que las de Semantic apunten a ellas, como en el código. |
  | `…/background/…` | Relleno de marcos y de formas |
  | `…/text/…` | Relleno de texto |
  | `…/icon/…` | **Solo el trazo** (en los iconos de Tabler el dibujo es el trazo de los vectores, no el relleno) |
  | `…/border/…` | Trazo |
  | `space`, `padding…`, `gap` | Separación y márgenes interiores (auto layout) |
  | `size`, `height`, `icon-size` | Ancho y alto |
  | `radius` | Radio de las esquinas |
  | `border-width`, `icon-stroke` | Grosor del trazo |
  | `font-size` | Tamaño de letra |
  | `line-height` | Altura de línea |
  | `font-weight` | Peso de la letra |
  | `font-family` | Familia tipográfica |

### 4. Guardar en cada variable su nombre del código

Cada variable guarda en la **sintaxis de código** de Figma, para la plataforma web (CSS),
la variable CSS que usa el código, escrita como `var(--…)`. Así quien la inspecciona en
Figma (en Dev Mode) ve el mismo nombre que encontrará en el código.

- Busca en `src/styles/tokens.css` la variable del token (`--semantic-color-background-brand-default`).
- Busca en `src/styles/theme.css` la variable que apunta a ella. Si hay una, esa es la
  sintaxis de código, porque es la que usan los componentes y las clases de Tailwind:
  `color/background/brand` → `var(--color-background-brand)`.
  Si hay varias (una altura de línea aparece en `--text-body--line-height` y en
  `--leading-body`), usa la que no lleva `--` en medio del nombre (`--leading-body`).
- Si no hay ninguna en `theme.css` (las de Primitives, y las que el tema no expone), usa
  la de `tokens.css`: `color/brand/700` → `var(--primitive-color-brand-700)`.

### 5. Crear los estilos de texto

Un estilo de texto por cada estilo de `semantic.typography` (`display`, `heading`,
`title`, `body`, `label`, `caption`), con ese nombre. Cada propiedad va **enlazada a su
variable**, no escrita a mano:

| Propiedad del estilo | Variable enlazada | Tipo y valor |
| --- | --- | --- |
| Familia (font-family) | `font-family/sans` (Primitives) | Texto: `Inter` |
| Tamaño (font-size) | `typography/font-size/<estilo>` (Semantic) | Número en píxeles: 1rem → 16 |
| Peso (font-weight) | `typography/font-weight/<estilo>` (Semantic) | Número: 400, 500, 600 o 700 |
| Altura de línea (line-height) | `typography/line-height/<estilo>` (Semantic) | Número en píxeles: 1.5rem → 24 |

Figma solo deja enlazar el tamaño y la altura de línea si la variable está en píxeles; por
eso los rem del código se pasan a píxeles en el paso 3. Si la fuente Inter no está
disponible en Figma, avisa al usuario antes de crear los estilos.

### 6. Montar la página Fundamentos

Una página llamada **Fundamentos** que enseña los tokens de forma visual. Todo lo que se
pinta en ella va enlazado a las variables y estilos de los pasos anteriores, así que se
actualiza sola cuando cambian. Una sección por grupo, cada una con su título y una frase
que diga para qué sirve:

- **Color · Primitives**: cada paleta en una fila de muestras, con su nombre y su hex.
- **Color · Semantic**: agrupado por elemento (background, text, icon, border) y por
  role. Cada muestra con su nombre en Figma, su sintaxis de código y su descripción. Los
  de texto e icono, pintados sobre el fondo con el que se usan.
- **Contraste**: si sirve, las parejas de `tokens/contrast-pairs.json` con su resultado
  (sale de `docs/contraste.md`).
- **Tipografía**: una línea de muestra con cada estilo de texto, y al lado su tamaño,
  altura de línea y peso en píxeles.
- **Espaciado, alto de pieza y tamaño de icono**: barras o cuadrados del tamaño de cada
  token, con su nombre y su valor en píxeles.
- **Radio y grosor de borde**: cajas con cada radio y cada grosor aplicado.
- **Grosor de icono**: el mismo icono con cada grosor.
- **Sombras**: tarjetas con cada estilo de efecto.
- **Component**: una tabla por componente (`button`, `input`, `card`, `badge`) con cada
  variable, a qué variable de Semantic apunta y su muestra.

Si la página ya existe, se rehace su contenido; no se crea otra.

### 7. Guardar el registro

Escribe `figma/variables.json` en el repositorio:

```json
{
  "syncedAt": "2026-12-14T10:30:00Z",
  "fileKey": "…",
  "connector": "figma-mcp",
  "collections": {
    "Primitives": { "id": "…", "variables": 0 },
    "Semantic": { "id": "…", "variables": 0 },
    "Component": { "id": "…", "variables": 0 }
  },
  "variables": {
    "semantic.color.background.brand.default": {
      "collection": "Semantic",
      "name": "color/background/brand",
      "id": "VariableID:…",
      "codeSyntax": "var(--color-background-brand)"
    }
  },
  "textStyles": { "body": "S:…" },
  "effectStyles": { "elevation/md": "S:…" },
  "fundamentosPageId": "…"
}
```

- `syncedAt` es la fecha y hora del paso, en formato ISO y en UTC.
- `connector` es `figma-mcp` o `figma-cli`.
- `variables` va por la ruta del token, para que las otras skills (como
  `components-to-figma`) encuentren el ID de Figma de cada token.

## Resultado

- En Figma: las colecciones **Primitives**, **Semantic** y **Component** con sus
  variables; los estilos de texto y de efecto; y la página **Fundamentos**.
- En el repositorio: `figma/variables.json` con la fecha en `syncedAt`.
- Un resumen para el usuario, sin jerga: cuántas variables se han creado, cambiado o
  dejado igual en cada colección, qué estilos hay, el enlace a la página Fundamentos y lo
  que no se ha podido pasar y por qué.
- Si en Figma había variables que ya no existen en el código, **no las borres**:
  enuméralas y pregunta al usuario, porque puede haber diseños que las usen.

## Checklist

Antes de terminar, comprueba que:

- [ ] `npm run tokens -- --check` pasaba antes de empezar.
- [ ] Antes de escribir se han buscado cambios hechos en Figma, y los que había los ha
      decidido una persona.
- [ ] Hay exactamente tres colecciones, **Primitives**, **Semantic** y **Component**,
      cada una con un solo modo.
- [ ] Cada token de `tokens.json` tiene su variable (o su estilo de efecto, si es una
      sombra), salvo los de `primitive.breakpoint`, que no están.
- [ ] Los nombres siguen la ruta del token sin el nivel ni el `default` final, en
      carpetas con `/`.
- [ ] Todas las variables de Semantic son alias de Primitives, y todas las de Component
      son alias de Semantic. Ninguna tiene un valor escrito a mano ni se salta un nivel.
- [ ] Cada variable tiene su descripción y su sintaxis de código web, `var(--…)`, que
      existe en `src/styles/theme.css` o en `src/styles/tokens.css`.
- [ ] Ningún color de Primitives aparece en los menús; las variables de `icon` solo se
      ofrecen en el trazo; las de `text`, solo en el relleno de texto; las de
      `background`, solo en rellenos de marcos y formas.
- [ ] Las medidas en rem están en píxeles (1rem = 16px), `font-family` es un texto con
      `Inter` y `font-weight` es un número (400, 500, 600 o 700).
- [ ] Hay un estilo de texto por cada estilo de `semantic.typography`, con familia,
      tamaño, peso y altura de línea enlazados a sus variables.
- [ ] La página **Fundamentos** existe, tiene una sección por grupo y sus muestras usan
      las variables y estilos, no valores escritos a mano. Revísala con una captura.
- [ ] No hay colecciones, variables, estilos ni páginas duplicados.
- [ ] `figma/variables.json` existe, es JSON válido y su `syncedAt` es la fecha de hoy.
- [ ] Se ha dado al usuario el resumen y la lista de variables sobrantes, si las hay.
