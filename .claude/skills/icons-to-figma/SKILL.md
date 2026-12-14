---
name: icons-to-figma
description: Pasa a una página Icons de Figma, como componentes de 24 × 24 px, los iconos de Tabler Icons que usan los componentes de Faro DS (src/components) y los de sus historias que pida components-to-figma como contenido de ejemplo, y solo esos, en versión outline, con el conector de Figma que esté conectado (el MCP de Figma o figma-cli). Úsala cuando se pida «pasa los iconos a Figma», «monta la página Icons», «sincroniza los iconos con Figma», cuando un componente empiece a usar un icono nuevo, cuando components-to-figma diga que le falta un icono de una historia, o antes de components-to-figma, que necesita los iconos para el intercambio de instancia. Requiere haber ejecutado antes tokens-to-figma. No es para los tokens (eso es tokens-to-figma) ni para los componentes (eso es components-to-figma).
---

# icons-to-figma

Lleva a Figma los iconos de Tabler Icons que usan los componentes de Faro DS, para que
quien diseña tenga exactamente los mismos dibujos que el código y pueda cambiar un icono
por otro dentro de un componente.

## Alcance

- **Pasa a Figma solo los iconos que usan los componentes**, no toda la librería de
  Tabler Icons (tiene miles).
- **Y los de las historias que pida `components-to-figma`**: el icono de ejemplo de una
  propiedad de intercambio de instancia (`iconStart`, `iconEnd`) sale de una historia de
  Storybook (`IconPlus` en `Button`), aunque ningún componente lo importe. Solo se añaden
  los que `components-to-figma` nombra porque los necesita; nunca todos los de las
  historias.
- **Solo la versión outline** (el dibujo de línea). Nunca la filled (el dibujo relleno),
  aunque exista con el mismo nombre.
- **Va antes de `components-to-figma`**, que usa estos iconos para el intercambio de
  instancia (cambiar en un componente un icono por otro desde un menú).
- **Requisito: `tokens-to-figma` ya ejecutada** en el mismo archivo de Figma. Los iconos
  se enlazan a variables que crea esa skill.
- **No pasa los tokens** (eso lo hace `tokens-to-figma`) **ni los componentes** (eso lo
  hace `components-to-figma`).

## Archivos que lee

| Archivo | Para qué |
| --- | --- |
| `src/components/*.tsx` | Qué iconos importa cada componente de `@tabler/icons-react`. Aquí no se leen las historias (`*.stories.tsx`) ni los tests (`*.test.tsx`), que usan iconos de ejemplo. Tampoco cuenta `TablerIcon`, que es un tipo (la forma que tiene un icono), no un icono. |
| `src/components/<Componente>.stories.tsx` | Solo cuando `components-to-figma` pide un icono: para comprobar que la historia que nombra lo importa de verdad. |
| `figma/components.json` | Qué iconos de historias ya se usan en Figma: los que son el valor por defecto (`default`) de una propiedad `INSTANCE_SWAP` de un componente. |
| `node_modules/@tabler/icons-react/dist/esm/icons/Icon<Nombre>.mjs` | El dibujo de cada icono: la lista `__iconNode`, con sus paths (y, si los hay, `circle`, `rect` o `line`). Hay que comprobar que la llamada a `createReactComponent` dice `"outline"`. |
| `node_modules/@tabler/icons-react/dist/esm/defaultAttributes.mjs` | Cómo se pinta un icono outline: lienzo de 24 × 24, sin relleno, trazo de 2 px, puntas y esquinas redondeadas (`round`). |
| `figma/variables.json` | El `fileKey` del archivo y el ID de Figma de las variables a las que se enlazan los iconos: `semantic.color.icon.neutral.default` (`color/icon/neutral`) y `semantic.border-width.strong` (`border-width/strong`). |

Si `node_modules` no existe, ejecuta `npm install` antes de empezar. Si
`figma/variables.json` no existe o le falta alguna de esas dos variables, avisa al
usuario de que hay que ejecutar antes `tokens-to-figma`, y para.

## Pasos

### 0. Elegir el conector y hacer la lista de iconos

- Mira qué conector de Figma hay:
  - **MCP de Figma** (herramientas `use_figma`, `create_session`…): carga antes la skill
    `figma:figma-use`. Abre una sesión con `create_session` para el archivo y
    reutilízala en todas las llamadas.
  - **figma-cli**: compruébalo con `figma-cli --help` (o `npx figma-cli --help`).
  - Si no hay ninguno conectado, o pide iniciar sesión, díselo al usuario y para.
- Usa el `fileKey` de `figma/variables.json`. Si la petición trae otro archivo, pregunta
  cuál vale: los iconos tienen que estar en el mismo archivo que las variables.
- Busca en cada `src/components/*.tsx` (sin historias ni tests) los nombres importados
  de `@tabler/icons-react` que empiezan por `Icon`, quita los repetidos y apunta, para
  cada uno, qué componentes lo usan (solo para el resumen final, no para Figma).
- Añade a la lista los iconos que pida `components-to-figma`, apuntando de qué componente
  y de qué historia salen (`Plus` ← `Button`, historia `IconoDelante`). Comprueba que esa
  historia importa el icono de `@tabler/icons-react`; si no, avisa y no lo añadas.

### 1. Mirar lo que ya hay y crear solo lo que falta

- Busca la página **Icons**. Si no existe, créala.
- Lee los componentes que ya tiene. Un icono ya existe si hay un componente con su
  nombre (paso 2) en la página.
- **Crea solo los que falten.** Los que ya existen se dejan como están: no se borran ni
  se vuelven a crear, porque los componentes que los usan perderían el enlace. Así,
  cuando un componente empiece a usar un icono nuevo, basta con volver a usar esta
  skill.
- Si uno que ya existe no cumple el checklist (otro tamaño, otro dibujo, sin enlazar a
  las variables), no lo rehagas: avisa al usuario en el resumen.
- Si en la página hay iconos que ya no usa ningún componente ni son el valor por
  defecto de una propiedad en `figma/components.json`, **no los borres**: enuméralos en
  el resumen y pregunta, porque puede haber diseños que los usen.

### 2. El nombre

El nombre del código sin el prefijo `Icon`:

| En el código | En Figma |
| --- | --- |
| `IconPlus` | `Plus` |
| `IconAlertCircle` | `AlertCircle` |
| `IconLoader2` | `Loader2` |

Nunca `IconPlus`, ni `tabler/Plus`, ni el nombre en minúsculas o con guiones.

### 3. Un componente de 24 × 24 px

Cada icono es un **componente nativo de Figma** (no un marco ni un grupo) de 24 × 24 px,
sin relleno ni borde propios, listo para intercambiarse dentro de otros componentes.

### 4. El dibujo, tal cual

- Monta un SVG con el dibujo de Tabler Icons **sin cambiar nada**: el lienzo de
  `defaultAttributes.mjs` (`viewBox="0 0 24 24"`, `fill="none"`, `stroke-width="2"`,
  `stroke-linecap="round"`, `stroke-linejoin="round"`) y, dentro, cada elemento de
  `__iconNode` con sus atributos exactos. Ni redondear números, ni simplificar paths, ni
  quitar ninguno.
- Impórtalo en Figma (con el MCP, `figma.createNodeFromSvg`) y **junta todos sus paths
  en un único vector** (con el MCP, `figma.flatten`). Ese vector es la **única capa**
  dentro del componente y se llama siempre **`SVG`**. Sigue siendo un trazo, con su
  grosor: no uses «Outline stroke», que lo convierte en relleno y ya no se podría
  enlazar el grosor.
- **El color del trazo** se enlaza a la variable `color/icon/neutral` (el token
  `color.icon.neutral`), no a un hex. El vector no tiene relleno.
- **Tamaño y posición naturales**: el vector queda donde lo pone el `viewBox` dentro de
  los 24 px. `Plus` ocupa de 5 a 19 en los dos ejes, así que su vector está en x = 5,
  y = 5 y mide 14 × 14. No se centra, no se estira y no se ajusta a los 24 px.
  Comprueba después de juntar los paths que la posición y el tamaño siguen siendo esos.
- **Escala con el componente**: pon las restricciones del vector en **Scale** en
  horizontal y en vertical, para que al cambiar el tamaño del icono el dibujo crezca en
  proporción, sin deformarse.

### 5. El grosor del trazo

Enlaza el grosor del trazo del vector a la variable **`border-width/strong`** (2 px), no
lo escribas a mano. Con el MCP: `setBoundVariable('strokeWeight', variable)`.

### 6. La descripción

La descripción de cada componente dice que es un icono outline de Tabler Icons, su
nombre completo del código y su trazo, separados por `·`:

> Icono outline de Tabler Icons · IconPlus · trazo 2px

No pone qué componentes lo usan: esa lista cambia y la descripción se quedaría vieja.

### 7. La cuadrícula

- Los iconos van **directamente en la página**, sin marcos, secciones ni grupos que los
  agrupen.
- En una cuadrícula con **24 px entre uno y otro** (cada icono empieza 48 px después del
  anterior), en filas de 8, por orden alfabético del nombre.
- Los que se añaden en una pasada posterior van detrás del último, en el siguiente hueco
  libre, sin mover los que ya estaban.

### 8. Devolver la lista nombre → componente

Al terminar, devuelve la lista de todos los iconos de la página (los nuevos y los que ya
estaban), para que `components-to-figma` la use en el intercambio de instancia:

| Icono | ID del nodo | Clave del componente | Lo usan |
| --- | --- | --- | --- |
| `X` | `12:34` | `a1b2c3…` | Dialog, Toast |
| `Plus` | `12:40` | `d4e5f6…` | Button (historia `IconoDelante`) |

La clave (`key`) es la que sirve para importar el componente desde otro archivo; el ID
del nodo, para usarlo en el mismo archivo.

## Resultado

- En Figma: la página **Icons**, con un componente por icono.
- Un resumen para el usuario, sin jerga: cuántos iconos se han creado y cuántos ya
  estaban, la lista del paso 8, el enlace a la página, y los iconos que no cumplen el
  checklist o que ya no usa ningún componente ni ninguna propiedad de Figma.

## Checklist

Antes de terminar, comprueba que:

- [ ] Los nombres no llevan prefijo: `Plus`, no `IconPlus` ni `tabler/Plus`.
- [ ] Cada icono es un componente de 24 × 24 px.
- [ ] Dentro de cada componente hay una sola capa, llamada `SVG`, con un único trazo
      vectorizado (todos los paths juntos, sin convertir a relleno).
- [ ] El dibujo es igual que el de Tabler Icons, en su versión outline. Revísalo con una
      captura al lado del icono del código.
- [ ] Ningún icono está deformado: el vector conserva el tamaño y la posición del
      `viewBox` y sus restricciones son Scale.
- [ ] El grosor del trazo está enlazado a la variable `border-width/strong` y el color
      al token `color.icon.neutral` (`color/icon/neutral`).
- [ ] La descripción tiene el nombre completo y el trazo: «Icono outline de Tabler Icons
      · IconPlus · trazo 2px».
- [ ] No hay ningún icono duplicado.
- [ ] Solo están los iconos que usan los componentes y los de las historias que ha
      pedido `components-to-figma`; los que sobran se han enumerado al usuario, no
      borrado.
- [ ] Los iconos están directamente en la página, en cuadrícula, con 24 px entre ellos.
- [ ] Se ha devuelto la lista nombre → componente.
