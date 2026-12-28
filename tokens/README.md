# Cómo se construye un token

Este es el manual para crear o cambiar un token de Faro DS. Un **token** es un valor
visual con nombre propio: en vez de escribir «#0F766E» se escribe «el fondo de los
botones principales». Todos viven en un solo archivo, [`tokens.json`](tokens.json), y
todo token nuevo sigue las reglas de este manual.

Las decisiones de fondo están en tres ADR (registros de decisión):
[ADR-001](../docs/adr/001-alcance.md), donde está el principio «todo valor visual sale de
un token»; [ADR-002](../docs/adr/002-tokens-tres-niveles.md), que fija los tres niveles
y la fórmula para nombrar los colores; y [ADR-003](../docs/adr/003-roles-brand-error.md),
que da a los roles sus nombres actuales. Si este manual y un ADR dicen cosas distintas,
manda el ADR.

---

## 1. Los tres niveles

`tokens.json` tiene tres bloques, uno por nivel, y cada uno se apoya en el de abajo:

```
component   →   semantic   →   primitive
(dónde)         (para qué)      (cuánto)
```

| Nivel | Qué guarda | Su `$value` es… | Ejemplo |
| --- | --- | --- | --- |
| **primitive** | Los valores en bruto, sin significado: la paleta, la escala de espacios… | Un valor real (un color, una medida) | `primitive.color.brand.700` = #0F766E |
| **semantic** | El papel de un valor en la interfaz, sin saber en qué componente se usa | Siempre un alias a un token **primitive** | `semantic.color.background.brand.default` → `{primitive.color.brand.700}` |
| **component** | Qué valor usa cada parte de un componente concreto | Siempre un alias a un token **semantic** | `component.button.background.brand.default` → `{semantic.color.background.brand.default}` |

Un **alias** es un token que no guarda un valor propio: apunta a otro token y toma su
valor. Si cambia el token al que apunta, el alias cambia con él.

### La regla: cada nivel solo apunta al de abajo

- **primitive** no apunta a nada. Es el único nivel con valores reales.
- **semantic** solo apunta a **primitive**. Nunca a otro semantic ni a un component.
- **component** solo apunta a **semantic**. Nunca a primitive (no se salta niveles) ni a
  otro component.
- **Nunca se apunta hacia arriba.** Un primitive no puede depender de un semantic.

Así, para cambiar el color de marca se toca un primitive; para que los botones
principales usen otro color se toca un semantic; y para que solo cambie un botón se toca
su component. Cada cambio tiene un único sitio.

### Quién usa cada nivel

- El código de un componente (`src/components/`) solo usa **sus** tokens de component.
- Los niveles primitive y semantic no se usan en el código: sirven para construir el
  nivel de encima.
- La única excepción es `primitive.font-family.sans` (Inter), la letra de toda la página:
  `npm run tokens` se la da a Tailwind como letra por defecto y la heredan todos los
  componentes. Por eso ningún componente tiene un token de `font-family`.
- Las pantallas no usan tokens directamente: usan componentes (ADR-001, principio 2).
  Solo las clases de colocación (`gap-4`, `p-4`…) leen la escala de espacios.

---

## 2. El formato: DTCG

`tokens.json` sigue el formato **DTCG** (el estándar de design tokens del W3C, que
también entienden Figma y otras herramientas). Lo que cuenta de este formato:

- Un **grupo** es un objeto que contiene tokens u otros grupos (`color`, `brand`…).
- Un **token** es un objeto con `$value`. Las claves que empiezan por `$` son propiedades
  del formato. Las demás son nombres de grupos o de tokens.
- El nombre completo de un token es su **ruta**: los nombres desde la raíz del archivo
  separados por puntos, por ejemplo `primitive.color.brand.700`.

### Las reglas de Faro DS

1. **Cada token lleva `$value` y `$description`.**
   - `$value` es el valor real en primitive y un alias en semantic y en component.
   - `$description` dice, en español y en una frase, para qué sirve: «Fondo de los
     botones principales al pasar el ratón por encima».
2. **El `$type` va en el grupo, no en cada token.** Lo declara el grupo más cercano que
   solo contiene un tipo de token (`color`, `dimension`, `fontFamily`…), y todos los
   tokens de dentro lo heredan. En el nivel component, donde un mismo componente mezcla
   colores y medidas, se declara en el grupo de cada parte (`background`, `padding`…).
3. **Los alias se escriben `"{ruta.del.token}"`**: la ruta completa desde la raíz,
   empezando por el nivel y entre llaves, como un texto.
   - Bien: `"{primitive.color.brand.700}"`
   - Mal: `"{color.brand.700}"` (falta el nivel), `"primitive.color.brand.700"` (faltan
     las llaves), `"{primitive.color.brand}"` (apunta a un grupo, no a un token).
4. **Un alias apunta a un token del mismo tipo.** Un color apunta a un color y una medida
   a una medida.
5. **Un nombre es un token o un grupo, nunca las dos cosas.** Si un grupo necesita un
   valor «normal» además de sus variantes, ese valor es un token hijo llamado `default`.
6. **Un token compuesto se monta con alias.** Algunos tipos de DTCG, como `shadow`,
   tienen un `$value` con varias piezas (`color`, `offsetX`, `offsetY`, `blur`,
   `spread`). En semantic y en component, cada pieza es un alias del nivel de abajo, del
   tipo que le toca: el `color`, a un color; las medidas, a una medida.

### Así se ve en el archivo

```json
{
  "primitive": {
    "color": {
      "$type": "color",
      "brand": {
        "700": {
          "$value": { "colorSpace": "oklch", "components": [0.5109, 0.0861, 186.391], "hex": "#0F766E" },
          "$description": "Verde azulado de la marca Faro. Es el color principal."
        }
      }
    }
  },
  "semantic": {
    "color": {
      "$type": "color",
      "background": {
        "brand": {
          "default": {
            "$value": "{primitive.color.brand.700}",
            "$description": "Fondo de los elementos principales, como el botón de la acción más importante."
          }
        }
      }
    }
  },
  "component": {
    "button": {
      "background": {
        "$type": "color",
        "brand": {
          "default": {
            "$value": "{semantic.color.background.brand.default}",
            "$description": "Fondo del botón primary en reposo."
          }
        }
      }
    }
  }
}
```

Cómo se escribe el `$value` en primitive según el tipo:

| `$type` | Forma del `$value` |
| --- | --- |
| `color` | `{ "colorSpace": "oklch", "components": [L, C, H], "hex": "#RRGGBB" }`. El `hex` es la conversión a sRGB, para herramientas que no leen oklch. Un color con transparencia añade `"alpha"` (de 0 a 1), como los de `primitive.shadow.color` |
| `dimension` | `{ "value": 0.25, "unit": "rem" }` |
| `fontFamily` | Una lista de nombres: `["Inter", "sans-serif"]` |
| `fontWeight` | Un número: `600` |
| `number` | Un número sin unidad: `2` (el grosor de línea de un icono, en píxeles) |

---

## 3. Cómo se nombra un color

Los tokens de color del nivel semantic se nombran con esta fórmula:

```
[category].[element].[role].[modifier].[state]
```

Cada parte sale de una **lista cerrada**. Las listas no comparten palabras, así que al
leer un nombre siempre se sabe qué es cada parte. Todas van en inglés y en minúsculas,
como los nombres que usa el código (ADR-001, «Idioma»).

| Parte | Responde a… | ¿Obligatoria? | Valores |
| --- | --- | --- | --- |
| **category** | ¿Qué tipo de token es? | Sí | `color` |
| **element** | ¿Qué se pinta? | Sí | `background` (fondos), `text` (textos), `icon` (iconos), `border` (bordes y anillo de foco), `backdrop` (velo transparente que apaga la página detrás de un diálogo) |
| **role** | ¿Qué significa? | Sí | `neutral`, `brand`, `info`, `success`, `warning`, `error` |
| **modifier** | ¿Con qué intensidad? | No | `subtle` (más suave), `strong` (más intenso), `inverted` (para usar sobre un fondo intenso o del color contrario) |
| **state** | ¿En qué momento de la interacción? | No | `hover` (ratón encima), `pressed` (pulsado), `focus` (con el foco del teclado), `disabled` (desactivado), `selected` (elegido) |

**Qué significa cada role.** Los cuatro de estado tienen el significado fijo del
principio 5 del ADR-001: `success` (algo ha ido bien o está en rango), `info` (un dato
neutro), `warning` (hay que atenderlo pronto) y `error` (un problema o una acción que no
se puede deshacer). `brand` es el color de marca para la acción más importante, y
`neutral` es todo lo demás: fondos de página, textos normales, bordes.

**El velo, `backdrop`, es el único color transparente.** Apaga la página detrás de un
diálogo abierto y no lleva texto ni iconos encima (encima va el panel, con su propio
fondo), así que no entra en las reglas de contraste: `npm run contrast` lo deja fuera.
Se añadió como element y no como fondo porque no es una superficie donde se pinte nada.

**La única excepción: `color.border.focus`.** El anillo de foco (el borde que marca el
elemento activo al navegar con el teclado) no tiene role, porque es el mismo en todos
los elementos (ADR-003).

**Cuándo se escribe `default`.** Si no hay modificador ni estado, o si hace falta el
valor «normal» al lado de sus variantes, el último segmento es `default`. Así un nombre
nunca es a la vez token y grupo (regla 5 del formato), y todo color tiene al menos
cuatro partes, salvo la excepción de `color.border.focus`.

### Ejemplos

| Token | Para qué |
| --- | --- |
| `semantic.color.background.neutral.default` | Fondo de la página |
| `semantic.color.text.neutral.default` | Texto normal |
| `semantic.color.text.neutral.subtle` | Texto secundario, como una fecha o una ayuda |
| `semantic.color.background.brand.default` | Fondo de la acción principal |
| `semantic.color.background.brand.hover` | El mismo fondo con el ratón encima |
| `semantic.color.text.brand.inverted` | Texto sobre el fondo `brand` |
| `semantic.color.background.error.subtle` | Fondo suave de un aviso de error |
| `semantic.color.border.focus` | Anillo de foco al navegar con el teclado |

Incumplen la fórmula:

- `semantic.color.brand`: le faltan `element` y el último segmento.
- `semantic.color.button-background`: un nombre de componente no va en semantic.
- `semantic.color.background.green.default`: `green` es un color, no un significado. Los
  colores van en primitive.
- `semantic.color.background.available.default`: «Disponible» no es un role. Usa
  `neutral` (ADR-001, principio 5).

### Los tokens del nivel component

El nivel component se nombra igual que semantic, con el nombre del componente delante y
sin la categoría `color`:

```
component.[component].[element].[role].[modifier].[state]
component.[component].[propiedad].[talla | parte | default]
```

- `component` es el nombre del componente en minúsculas: `button`, `input`, `card`,
  `badge`, `textarea`, `dialog`, `toast`, `switch`.
- **Colores**: `element`, `role`, `modifier` y `state` usan las listas de semantic.
  Ejemplo: `component.button.background.brand.hover` →
  `{semantic.color.background.brand.hover}`.
- **Medidas, tipografía y sombras**: la propiedad (`padding-x`, `padding`, `gap`,
  `padding-y`, `radius`, `border-width`, `font-size`, `line-height`, `font-weight`,
  `elevation`, `height`, `width`, `content-width`, `icon-size`, `icon-stroke`, `icon-box`) y
  después:
  - la **talla** del componente si cambia con ella (`sm`, `md`, `lg`):
    `component.button.padding-x.md` → `{semantic.space.lg}`;
  - el nombre de la **parte** si es de una parte concreta (`label`, `message`, `title`,
    `description`, `footer`, `icon`, `header`, `body`, `action`, `viewport`):
    `component.input.font-size.label`;
  - `default` si solo hay un valor: `component.button.radius.default`.

  Así cada propiedad es un grupo con un solo `$type` (regla 2 del formato).

  `width` es el ancho fijo de una pieza que no crece con su contenido, como la pista de
  `Switch`, y apunta a `size`. No sirve `content-width`, que es el ancho máximo de una
  columna de contenido.
- **El role es el del semántico, no la variante del componente.** La variante `primary`
  usa los tokens `brand`, la variante `error` usa los `error` (ADR-005), y variantes como
  `secondary` o `ghost` usan los `neutral`. La descripción de cada token dice qué
  variante lo usa.
- **El estado puede ser del componente.** Si el componente cambia en un estado que el
  semántico no tiene, el token lleva el estado del componente y apunta al semántico que
  toca: `component.card.border.brand.hover` → `{semantic.color.border.brand.default}`.
- Solo hay token para lo que **cambia algo**: si el botón ghost no tiene fondo en
  reposo, no hay token para ese fondo.

### Ampliar una lista

Si un color nuevo no encaja en ninguna palabra de las listas, no se inventa un nombre:
se añade la palabra a la lista de este manual en la misma PR, explicando por qué no
servía ninguna. Un role nuevo cambia el significado de los colores de estado, así que
necesita un ADR nuevo.

---

## 4. Cómo se nombran los demás tokens semantic

| Grupo | Forma del nombre | Valores | Apunta a |
| --- | --- | --- | --- |
| **Tipografía** | `typography.[propiedad].[estilo]` | propiedad: `font-size`, `line-height`, `font-weight`. estilo: `display`, `heading`, `title`, `body`, `label`, `caption` | `primitive.font-size`, `primitive.line-height` y `primitive.font-weight` |
| **Espaciado** | `space.[talla]` | `none`, `2xs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `4xl` | `primitive.spacing` |
| **Radio** | `radius.[talla]` | `none`, `sm`, `md`, `lg`, `xl`, `full` | `primitive.radius` |
| **Grosor de borde** | `border-width.[uso]` | `default`, `strong`, `focus` | `primitive.border-width` |
| **Sombra** | `elevation.[talla]`, o `elevation.focus` para el aro blanco del anillo de foco | `sm`, `md`, `lg`, `focus` | Las piezas de `primitive.shadow` (regla 6 del formato) |
| **Alto de pieza** (y ancho, si es fijo) | `size.[talla]` | `xs` (20px), `sm` (24px), `md` (32px), `lg` (40px), `xl` (48px) | `primitive.spacing` |
| **Ancho máximo de contenido** | `content-width.[talla]` | `sm` (384px), `md` (448px), `lg` (512px) | `primitive.container` |
| **Tamaño de icono** | `icon-size.[talla]` | `xs` (12px), `sm` (14px), `md` (16px), `lg` (18px), `xl` (20px) | `primitive.icon-size` |
| **Grosor de icono** | `icon-stroke.[uso]` | `light`, `default`, `strong` | `primitive.stroke-width` |

Detalles:

- **Cada estilo de texto tiene sus tres tokens**, uno en cada propiedad:
  `typography.font-size.body`, `typography.line-height.body` y
  `typography.font-weight.body`. Van agrupados por propiedad, y no por estilo, para que
  cada grupo tenga un solo `$type` (regla 2 del formato).
- **La altura de renglón siempre es una medida** de la escala `primitive.line-height`,
  nunca una proporción como `1.5`.
- **El único token de layout es `content-width`**, el ancho máximo de un bloque de
  contenido (un formulario, una tarjeta suelta, un texto). No hay tokens de anchos de
  columna, rejillas ni breakpoints en semantic.
- Las tallas van siempre en este orden, de menor a mayor: `none`, `2xs`, `xs`, `sm`,
  `md`, `lg`, `xl`, `2xl`, `3xl`, `4xl`, `full`.

---

## 5. Un solo modo

Faro solo tiene modo claro (ADR-002), así que cada token tiene **un único `$value`**. No
hay variantes por modo ni valores para el modo oscuro.

---

## 6. Del JSON al código

Después de cambiar `tokens.json`, ejecuta:

```bash
npm run tokens
```

Genera tres archivos que no se editan a mano (ADR-004):

- `src/styles/tokens.css`: una variable CSS por token (`--semantic-space-md`…).
- `src/styles/theme.css`: las clases de Tailwind de los tokens semantic y component.
- `docs/tokens.md`: la tabla de cada token con su clase.

La clase es la utilidad de Tailwind más el nombre del token, sin el nivel, sin la
categoría y sin el `default` final: `bg-background-brand`, `text-heading`, `p-space-md`,
`bg-button-background-brand`. Para comprobar que los archivos están al día sin
escribirlos: `npm run tokens -- --check`.

---

## 7. Reglas de uso

Qué token se elige para cada cosa. Un script comprueba que un componente solo usa tokens,
pero no que use **el que toca**: estas reglas se miran al revisar la PR.

- **Texto secundario, nunca para el texto principal.** `text.neutral.subtle` es para lo
  que acompaña (una fecha, una ayuda, una hora). Lo que la persona viene a leer va en
  `text.neutral.default`.
- **Un role de estado solo con su significado.** `success`, `info`, `warning` y `error`
  solo dicen lo del principio 5 del ADR-001. Lo que no es un estado, como «Disponible» o
  «Nuevo», va en `neutral`, aunque otro color «se parezca más».
- **`brand` solo para la acción más importante y para marcar que un control está
  activado**, como la pista de `Switch`. No es un color de adorno: si todo es `brand`,
  nada destaca. **La única excepción es `Card`**: el icono de su cabecera va en `brand` sobre
  un recuadro `brand.subtle`, y el borde de la que es pulsable pasa a `brand` con el ratón
  encima.
- **`error` solo para problemas y acciones que no se pueden deshacer.** Cancelar o
  cerrar no es un error.
- **`inverted` solo sobre su fondo intenso.** `text.brand.inverted` va sobre
  `background.brand.default`, y así con cada role. Sobre otro fondo no está comprobado
  el contraste.
- **`border.neutral.default` para separar zonas; `border.neutral.strong` para el borde
  de un control.** El primero es decorativo y no se comprueba su contraste; el borde de un
  campo tiene que verse para poder usarlo, y llega a 3:1.
- **`disabled` solo en controles desactivados.** No sirve como gris de texto o de icono
  secundario: para eso está `subtle`.
- **Un solo estilo de texto por papel.** El titular de una pantalla es `heading`, el de
  una tarjeta o sección `title`, el párrafo `body`. No se inventa un tamaño intermedio.
- **Anchos de lectura con `content-width`.** Un bloque de contenido usa `sm`, `md` o
  `lg`, siempre el mismo para el mismo tipo de bloque, en vez de un `max-w-*` elegido a
  ojo.
- **El grosor de los iconos sale de `icon-stroke`** según su tamaño: `strong` para los
  pequeños, `default` para los normales, `light` para los grandes o decorativos. Nunca un
  número suelto.

---

## 8. Lista de comprobación para un token nuevo

Antes de abrir la PR, revisa que el token:

- [ ] Está en el bloque de su nivel: `primitive`, `semantic` o `component`.
- [ ] Tiene `$value` y `$description`, y la descripción dice para qué sirve.
- [ ] No repite el `$type`: lo hereda de su grupo.
- [ ] Si es primitive, su `$value` es un valor real con la forma de la tabla de la
      sección 2.
- [ ] Si es semantic, su `$value` es un alias a un token primitive.
- [ ] Si es component, su `$value` es un alias a un token semantic.
- [ ] Los alias tienen la forma `"{ruta.completa.del.token}"`, apuntan a un token (no a
      un grupo) y del mismo tipo.
- [ ] Si es compuesto (como una sombra), cada pieza es un alias del nivel de abajo.
- [ ] Si es un color, su nombre sigue la fórmula y usa solo palabras de las listas.
- [ ] Si es semantic y no es un color, su nombre sigue la tabla de la sección 4.
- [ ] Si es component, su nombre sigue «Los tokens del nivel component» (sección 3) y su
      descripción dice para qué sirve en el componente.
- [ ] Su nombre no es también el de un grupo: si hacía falta, se ha usado `default`.
- [ ] Se ha ejecutado `npm run tokens` y `npm run tokens -- --check` pasa.
