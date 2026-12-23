---
name: components-to-figma
description: Pasa un componente de Faro DS del código a Figma, en su propia página, con las propiedades que dice docs/figma-map.md, el aspecto de su historia principal de Storybook, sus variantes en una cuadrícula agrupada por niveles y todo enlazado a variables, estilos de texto e iconos, con el conector de Figma que esté conectado (el MCP de Figma o figma-cli). Úsala cuando se pida «pasa el Button a Figma», «crea el componente Card en Figma», «sincroniza el Input con Figma», «actualiza el componente de Figma» o después de cambiar un componente, su contrato o su historia para que Figma diga lo mismo que el código. Requiere haber ejecutado antes tokens-to-figma e icons-to-figma. No es para los tokens (tokens-to-figma), ni para los iconos (icons-to-figma), ni para crear el contrato de un componente (ds-component-creator).
---

# components-to-figma

Dibuja en Figma un componente de Faro DS para que quien diseña use exactamente lo mismo
que el código: las mismas propiedades, los mismos valores, los mismos textos de ejemplo y
los mismos colores y medidas.

## Alcance

- **Pinta en Figma un componente**: el componente (o su *component set*, el conjunto de
  todas sus variantes), en su propia página y dentro de un marco con su cuadrícula.
- **Las propiedades las decide [`docs/figma-map.md`](../../../docs/figma-map.md)**:
  nombres, tipos, valores y orden.
- **Cómo se ve lo decide su historia principal de Storybook** (`Playground`): el
  contenido de ejemplo, los iconos y qué está visible por defecto.
- **La skill no cambia ninguna de las dos cosas.** Si el mapa o la historia no
  cuadran con lo que hace falta, se para y se pregunta; se cambian en el código, con su
  PR, y luego se vuelve a usar la skill.
- **Requisitos**: `tokens-to-figma` e `icons-to-figma` ya ejecutadas en el mismo archivo,
  y en Figma los componentes que lleva dentro (`composedOf` del contrato).
- **No cubre crear el contrato** de un componente: eso es `ds-component-creator`.

## Archivos que lee

| Archivo | Para qué |
| --- | --- |
| `docs/figma-map.md` | Las propiedades de Figma del componente, con su tipo, sus valores y su orden, y los nombres de las capas. Antes de leerlo, ejecuta `npm run figma-map`, para que esté al día con los contratos. |
| `contracts/<componente>.json` | `composedOf` (los componentes que lleva dentro), `anatomy` (las capas), `states` (qué booleanas son estados), `tokens` (las variables que pinta cada parte) y las props con su valor por defecto. |
| `src/components/<Componente>.stories.tsx` | Las `args` de la historia principal y de las demás: los valores por defecto y el contenido de ejemplo. La historia principal es `Playground`, con las `args` del `meta` (las de arriba del archivo) más las suyas. |
| `figma/variables.json` | El `fileKey` del archivo y el ID de cada variable, por la ruta de su token. |
| `figma/components.json` | Los componentes que ya están en Figma, con su clave y sus propiedades. |

Si `figma/variables.json` no existe, o le falta una variable que nombra el contrato, avisa
de que hay que ejecutar antes `tokens-to-figma`, y para. Usa siempre el `fileKey` de
`figma/variables.json`; si la petición trae otro archivo, pregunta cuál vale.

## Antes de dibujar

1. **Los componentes de dentro.** Si el contrato tiene `composedOf`, comprueba en
   `figma/components.json` que cada uno ya está en Figma (y que su clave sigue existiendo
   en el archivo). Si falta alguno, **para y di cuál hay que pasar antes**. Nunca se dibuja
   a mano un componente que ya existe.
2. **El modelo.** Abre la historia principal en Storybook (`npm run storybook`, en
   segundo plano, y luego
   `http://localhost:6006/iframe.html?id=componentes-<componente>--playground&viewMode=story`
   en el navegador) y haz una captura. Es el modelo: el componente en Figma tiene que
   verse igual. Haz también una captura de cada historia que vayas a usar como fuente de
   una variante (paso «Valores por defecto y contenido»).
3. **El conector.** Con el MCP de Figma (herramientas `use_figma`, `create_session`…),
   carga antes las skills `figma:figma-use` y `figma:figma-generate-library`, y abre una
   sesión con `create_session` que reutilizas en todas las llamadas. Con figma-cli,
   compruébalo con `figma-cli --help`. Si no hay ninguno conectado, o pide iniciar
   sesión, díselo al usuario y para.
4. **Lo que ya hay.** Si la página del componente ya existe, léela antes de tocar nada.
   **Esta skill actualiza, no duplica**: el component set se actualiza en su sitio
   (mismo nodo, misma clave) para no romper los diseños que ya lo usan; si hay que
   rehacerlo entero, pregunta antes.
5. **Los cambios hechos en Figma.** Si el componente ya estaba en Figma, busca lo que
   alguien ha cambiado allí a mano **antes de escribir nada**: al actualizar se perdería, y
   el check `drift` no lo ve porque no abre Figma.
   - **Las propiedades**: compara las que hay en Figma con las que guarda
     `figma/components.json`. Lo que no coincide se ha cambiado en Figma.
   - **Lo que se ve**: compara las variantes, las capas, los textos, los iconos y las
     variables y estilos enlazados con lo que decía el código la última vez que se pasó.
     Ese código está en el commit que escribió el `syncedAt` del componente:

     ```bash
     git log -1 --format=%H -S'"syncedAt": "<syncedAt>"' -- figma/components.json
     git diff <commit> -- src/components/<Componente>.tsx src/components/<Componente>.stories.tsx contracts/<componente>.json tokens/tokens.json
     ```

     Una diferencia que explica ese `git diff` es que Figma se ha quedado atrás, y se
     actualiza sola. Una que no explica es un cambio hecho en Figma. Si ya es igual que el
     código de hoy, no hay nada que decidir.
   - **Si hay algún cambio hecho en Figma, para**: no escribas nada. Enseña una lista con lo
     que dice Figma y lo que dice el código, y pregunta por cada uno si se lleva al código,
     con su PR, o se descarta. Sigue cuando esté decidido
     ([ADR-009](../../../docs/adr/009-autorreparacion.md)). Ante la duda, pregunta.

## Pasos

### Nombres

- **Todo lo que se crea en Figma se nombra en inglés**: páginas, marcos, capas,
  propiedades, valores y etiquetas.
- **Solo el contenido de ejemplo** (los textos que salen de las historias) va en el idioma
  de la historia: «Guardar», «Cambiar la cita».
- **Las capas del componente** se llaman como las partes de `anatomy` del contrato, en
  camelCase como las props: `container`, `label`, `icon-start` → `iconStart`,
  `close-button` → `closeButton`. Una capa que no está en `anatomy` (un marco que solo
  agrupa para el auto layout) se nombra en inglés por lo que hace y se apunta en la PR.

### Propiedades

- **Exactamente como dice el mapa**: los mismos nombres, tipos y valores, en el mismo
  orden, y ninguna más. Figma pone siempre las `VARIANT` detrás de las demás: el orden del
  mapa se respeta dentro de cada grupo. La única que no sale de una prop es `state`, y solo si el mapa
  la pone.
- Cada propiedad hace lo que dice su regla en el mapa: una `BOOLEAN` con punto
  (`hint.`) enseña u oculta la capa de su texto, una `BOOLEAN` de hueco (`footer`)
  enseña u oculta la capa del hueco, una `INSTANCE_SWAP` (`iconStart`) cambia la
  instancia del icono y una `TEXT` cambia el texto de su capa.

### Valores por defecto y contenido

- **El valor por defecto de cada propiedad y el contenido de ejemplo** (textos, iconos,
  lo que va en `children`, `action` o `footer`) **salen de las `args` de la historia
  principal**. Nunca se inventan.
  - `VARIANT`: el valor de la `arg` (`true`/`false` pasan a `"true"`/`"false"`); si la
    historia no lo pone, el valor por defecto del contrato. `state` empieza en `default`.
  - `BOOLEAN` con punto o de hueco: `true` si la historia principal pasa esa prop y
    `false` si no.
  - `TEXT`: el texto de la historia principal.
  - `INSTANCE_SWAP`: el icono de la historia principal.
- **Si una variante necesita otro texto u otro icono** (la historia principal no tiene
  icono, o una variante enseña un texto que la principal no pasa), sale de **su propia
  historia**: la primera del archivo, por orden, que use esa prop o ese valor. Si
  ninguna historia lo tiene, **para y pregunta**.
- **Lo que lleva dentro otro componente** (el botón de cerrar de `Dialog`, los botones
  del `footer`) **es una instancia de ese componente**, con sus propiedades puestas como
  en el código (las de la historia o, si no las dice, las que pone el componente por
  dentro: el botón de cerrar es un `Button` `ghost` `sm` con su icono).

### Iconos

- Cada icono es una **instancia de un componente de la página Icons**, nunca un vector
  copiado. Para las `INSTANCE_SWAP`, pon como instancias preferidas los iconos de la
  página Icons.
- Si un icono que hace falta todavía no está en la página Icons, **di cuál falta** y
  añádelo usando `icons-to-figma`, con su nombre, su dibujo y su checklist. Dile qué
  icono es y de qué historia sale (`Plus` ← `Button`, historia `IconoDelante`): así lo
  añade aunque ningún componente lo importe.

### Textos

- Cada texto usa el **estilo de texto de Figma** al que apunta su token: si el token de
  letra del componente (`component.button.font-size`…) es un alias de
  `semantic.typography.font-size.label`, el estilo es `label`.
- **Solo si no hay estilo**, enlaza las variables sueltas (tamaño, altura de línea, peso y
  familia) y avisa al usuario de que falta un estilo de tipografía, para que elija si
  crearlo (en los tokens, con `tokens-to-figma`) o dejarlo sin estilo.

### Colores y medidas

- **Colores, espacios, radios, sombras y grosores de borde, enlazados a variables**:
  la variable de la colección **Component** que nombra el contrato en `tokens`
  (`button/background/brand`), y su estilo de efecto para las sombras. Nunca un valor
  suelto.
- **Las medidas que no tienen token** (el ancho de un `fullWidth=true`, el ancho de un
  texto) no se inventan: salen de la historia, medidas en su captura.

### Estructura

- **Auto layout** en el componente y en cada parte que agrupa a otras, como en el código
  (dirección, alineación, separación y rellenos enlazados a sus variables).
- **Cada componente en su propia página**, que se llama como el componente: `Button`.

## La cuadrícula de variantes

Una cuadrícula que sirve para cualquier componente.

### El marco

- Todo va dentro de **un único marco blanco** con esquinas redondeadas y margen por
  dentro, que se llama como el componente (`Button`). El blanco, el radio y el margen se
  enlazan a variables de Semantic (`color/background/neutral`, `radius/…`, `space/…`).
- Dentro, de arriba abajo, en auto layout vertical:
  1. **`Title`**: el nombre del componente, como título grande en negrita, con el estilo
     de texto más grande del archivo (`display` o `heading`). **Sin descripción.**
  2. **`Divider`**: una línea fina gris de lado a lado (`color/border/neutral`,
     `border-width/…`).
  3. **`Grid`**: la cuadrícula. Es un marco sin auto layout, porque dentro hay que colocar
     cada pieza en su sitio: el component set, las etiquetas, los corchetes y los
     separadores.
- **Nada queda fuera del marco.**
- **Si el componente no tiene variantes** (en el mapa no hay ninguna `VARIANT`), es un
  solo componente dentro del marco, en lugar de `Grid`, sin cuadrícula ni etiquetas.

### El component set

- **El component set es la propia cuadrícula**: las variantes van dentro, ordenadas en
  filas y columnas. Las etiquetas, los corchetes y los separadores van **fuera del
  component set**, pero dentro de `Grid` (en un component set solo puede haber
  variantes).
- **Solo existen las variantes que tienen casilla.** Un estado del contrato (`disabled:
  true`) solo se combina con `state=default`, como dice la cuadrícula; no se crean
  combinaciones que no se ven.

### Filas y columnas

Las filas y las columnas se agrupan de la misma forma, en **niveles**, uno por propiedad.
Para repartirlas, separa las `VARIANT` del mapa en tres grupos:

- **Estados**: `state` y las booleanas que son un estado del contrato
  (`states.authored`, como `disabled`, `isLoading` o `invalid`).
- **De filas**: las dos primeras `VARIANT` del mapa, en su orden, que no son estados.
- **De columnas**: las demás `VARIANT` que no son estados, en su orden.

Y colócalas así:

- **Filas**: la primera de filas es el grupo de fuera y la segunda, el de dentro. Por
  ejemplo, en `Button`, `variant` agrupa a `primary`, `secondary`, `ghost` y `error`, y
  dentro de cada una van los tamaños. **El valor por defecto va siempre el primero** (`md`,
  `sm`, `lg`): Figma toma como valor inicial la variante de arriba a la izquierda. Con una
  sola, hay un nivel; con ninguna, una
  fila sin etiqueta.
- **Columnas**: cada una de columnas es un nivel de grupo, en su orden (por ejemplo,
  `fullWidth`: `fullWidth: false` y `fullWidth: true`). En el **último nivel**, una
  columna por cada valor de `state`, y después una columna por cada booleana que es un
  estado, en `true` y con `state` en `default`. En `Button`: `default`, `hover`,
  `focus`, `pressed`, `isLoading: true`, `disabled: true`. Si no hay ningún estado, el
  último nivel es el último de columnas; si no hay nada, una columna sin etiqueta.
- **Todos los grupos de un mismo nivel tienen las mismas columnas** (y las mismas filas),
  salvo por la regla de los estados que solo existen con otro valor, más abajo.
- **Las propiedades `TEXT`, `BOOLEAN` e `INSTANCE_SWAP` no crean filas ni columnas**:
  en todas las casillas tienen su valor por defecto.
- **Un estado que solo existe con otro valor no se dibuja donde no existe**, aunque así ese
  grupo tenga menos columnas que los demás. En `Card`, `interactive: false` lleva solo
  `default`; `interactive: true` lleva `default`, `hover` y `focus`.
- Si un caso no encaja en estas reglas y cambia lo que se ve, **para y pregunta**.

### Etiquetas

- Capas **`Label`**: texto pequeño en lila, con el estilo de texto más pequeño
  (`caption`), centrado con su fila, su columna o su grupo.
- **El nombre de la propiedad no aparece nunca solo**: ni como título de un nivel ni de
  una fila o columna. Cada etiqueta lleva **solo el valor**: «primary», «sm», «md»,
  «hover».
- **Si los valores son `false` y `true`**, la etiqueta lleva el nombre de la propiedad,
  dos puntos y el valor, porque solos no se entienden: «fullWidth: false», «disabled:
  true», «isLoading: true».

### Corchetes y separadores

- Cada grupo tiene una línea lila en forma de corchete (capa **`Bracket`**) que abarca
  todo lo que contiene: **horizontal y encima** en las columnas, **vertical y a la
  izquierda** en las filas. Su etiqueta va centrada junto al corchete (encima en las
  columnas, a la izquierda en las filas). Las columnas y filas del último nivel también
  son grupos: cada una lleva su corchete.
- Una línea discontinua lila (capa **`Separator`**) separa cada casilla de la siguiente,
  en horizontal y en vertical.
- **El lila** es `#9747FF`, el violeta con el que Figma marca los componentes. Es el único
  color sin variable, porque no es parte del componente ni de Faro DS: solo anota la
  cuadrícula.

### Casillas

- **Cada variante, centrada en su casilla.**
- Las casillas de una misma columna tienen el mismo ancho y las de una misma fila, el
  mismo alto: el de la variante más grande que contienen, más el mismo margen alrededor.
- Las casillas de `fullWidth=true` son más anchas, con el ancho que tiene el componente
  en su historia (`AnchoCompleto` en `Button`).

## Al acabar

1. **Cada variante principal, al lado de su historia.** Haz una captura en Figma de cada
   variante principal (la de la historia principal y una por cada valor de las
   propiedades de filas) y ponla al lado de la captura de su historia de Storybook. Si no
   se parecen (contenido, tamaño, color, texto, qué se ve y qué no), **arréglalo antes de
   seguir**.
2. **La cuadrícula.** Haz una captura del marco entero y comprueba que el título y la
   línea están dentro del marco, que no hay casillas vacías ni variantes fuera de su
   sitio, y que cada grupo tiene su corchete y su etiqueta.
3. **Los registros.**
   - **`figma/components.json`**: añade o actualiza el componente:

     ```json
     {
       "fileKey": "…",
       "components": {
         "Button": {
           "file": "src/components/Button.tsx",
           "key": "…",
           "nodeId": "…",
           "pageId": "…",
           "syncedAt": "2026-12-14T10:30:00Z",
           "properties": [
             { "name": "variant", "type": "VARIANT", "values": ["primary", "secondary", "ghost", "error"], "default": "primary" },
             { "name": "iconStart", "type": "INSTANCE_SWAP", "values": null, "default": "Plus", "id": "iconStart#12:3" }
           ]
         }
       }
     }
     ```

     `key` es la clave del component set (o del componente, si no tiene variantes), la que
     sirve para usarlo desde otro archivo. `properties` va en el orden en que han quedado
     en Figma, con su valor por defecto; `id` es el nombre interno que Figma da a las
     `BOOLEAN`, `TEXT` e `INSTANCE_SWAP` (con `#` y un número).
   - **`figma/variables.json`**: si algún ID que guarda ya no coincide con el de Figma
     (porque una variable se rehízo), corrígelo y pon la fecha en `syncedAt`.
   - **`npm run checks`**: escribe `docs/componentes.md`, que no se edita a mano. El check
     `drift` no puede dar ningún fallo de este componente.
4. **Rama y PR**, con una lista **«Decisiones que he tomado»**: todo lo que has decidido
   tú y no cambia cómo se ve el componente (el orden de una etiqueta, un margen de la
   cuadrícula, el nombre de una capa que no está en `anatomy`).

**Si algo no está resuelto en el mapa y cambia cómo se ve el componente, para y
pregunta.** Solo decides tú lo que no cambia cómo se ve, y lo apuntas en la PR.

## Resultado

- En Figma: la página del componente, con su marco, su título, su línea y su cuadrícula
  de variantes.
- En el repositorio, en una PR: `figma/components.json` con la clave, el archivo de
  código y las propiedades tal como han quedado en Figma; `figma/variables.json`
  actualizado, si hacía falta; y lo que haya escrito `npm run checks`.
- Un resumen para el usuario, sin jerga: el enlace a la página, las capturas comparadas
  con Storybook, los iconos que se han añadido y lo que no se ha podido resolver.

## Checklist

Antes de terminar, comprueba que:

- [ ] Si ya estaba en Figma, antes de escribir se han buscado cambios hechos allí, y los que
      había los ha decidido una persona.
- [ ] Se ve igual que su historia de Storybook (capturas una al lado de la otra).
- [ ] Todos los nombres en Figma están en inglés: página, marcos, capas, propiedades,
      valores y etiquetas.
- [ ] Cada propiedad es igual que en el mapa (nombre, tipo, valores y orden), con el
      valor por defecto de la historia principal.
- [ ] Ningún texto ni contenido es inventado: todo sale de una historia.
- [ ] Los componentes de dentro son instancias, y los iconos, instancias de la página
      Icons.
- [ ] Los textos usan su estilo de texto (o se ha avisado de que falta).
- [ ] Ningún valor suelto: colores, espacios, radios, sombras y bordes enlazados a
      variables.
- [ ] Las capas tienen los nombres de `anatomy`, en inglés y en camelCase.
- [ ] La cuadrícula está dentro de un marco con `Title` y `Divider`, sin descripción.
- [ ] Las filas y las columnas están agrupadas por niveles, y cada grupo tiene su
      `Bracket` y su `Label` lila.
- [ ] Ningún nombre de propiedad suelto: solo el valor, salvo en las de `false` y `true`,
      que llevan «nombre: valor».
- [ ] Hay una línea discontinua lila (`Separator`) entre cada casilla.
- [ ] No hay casillas vacías ni variantes fuera de su sitio.
- [ ] `figma/components.json` está al día y el check `drift` no da fallos de este componente.
