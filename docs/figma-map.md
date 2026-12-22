# Props del código en Figma

<!--
Archivo generado por scripts/figma-map.mjs a partir de contracts/ y figma/reglas.json.
No lo edites a mano: cambia las reglas o los contratos y ejecuta «npm run figma-map».
-->

Esta página dice qué **propiedad de componente de Figma** le toca a cada prop de cada
componente de Faro DS. Sale de los contratos de [`contracts/`](../contracts/) y de las
reglas de [`figma/reglas.json`](../figma/reglas.json). Todo lo que acaba en Figma
(nombres, tipos, valores y capas) va en inglés, igual que en el código.

El valor **por defecto** sale de la historia principal de Storybook (`Playground`); si no lo
dice, del contrato, y los textos e iconos, de la primera historia que los usa. Un guion quiere
decir que no se puede saber leyendo el código: se mira en Storybook.

Las propiedades van en el mismo orden que las props del contrato. Lo que no encaja en
ninguna regla es una **excepción** del contrato del componente, aprobada por una persona.

## Reglas

| Regla | Qué decide |
| --- | --- |
| `not-in-figma` | Eventos (on…), atributos de HTML, id, ref, className y datos (data-*): no pasan a Figma. |
| `icon` | Icono, con los nombres de docs/prop-map.md: INSTANCE_SWAP con su nombre y, si es opcional, un BOOLEAN con el nombre y un punto al final. |
| `visual-boolean` | true/false que cambia cómo se ve el componente (color, tamaño o ancho): VARIANT con el mismo nombre y los valores false y true. |
| `toggle-boolean` | true/false que solo enseña u oculta una parte: BOOLEAN con el mismo nombre. Cada prop se apunta aquí a mano, porque desde el tipo no se distingue de una que cambia el aspecto. |
| `list` | Lista de elementos (como options): VARIANT con su nombre y los valores 2, 3, 4, 5, 6 y 7, cuántos elementos se ven. |
| `fixed-values` | Valores fijos: VARIANT con el mismo nombre y los mismos valores. |
| `text` | Texto obligatorio: TEXT con el nombre de la prop. |
| `optional-text` | Texto opcional: BOOLEAN con el nombre y un punto al final (hint.) y TEXT con el nombre. |
| `slot` | Hueco para otro contenido (ReactNode): BOOLEAN con su nombre que enseña u oculta el hueco. |
| `state` | La única propiedad que existe solo en Figma: la VARIANT state, con los estados que pone el navegador. Lleva default y los de la lista que el componente tiene en states.intrinsic de su contrato; si no tiene ninguno, no lleva state. Va detrás de las propiedades que salen de las props. |

## Badge

Contrato: [`contracts/badge.json`](../contracts/badge.json).

| Prop del código | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
| --- | --- | --- | --- | --- | --- | --- |
| `variant` | `variant` | `VARIANT` | `neutral`, `info`, `success`, `warning`, `error` | `neutral` | `fixed-values` | Tiene una lista cerrada de valores: en Figma es una variante con esos mismos valores. |
| `size` | `size` | `VARIANT` | `sm`, `md` | `sm` | `fixed-values` | Tiene una lista cerrada de valores: en Figma es una variante con esos mismos valores. |
| `iconStart` | `iconStart`<br>`iconStart.` | `INSTANCE_SWAP`<br>`BOOLEAN` | —<br>— | `Check`<br>`false` | `icon` | Es un icono de Tabler: en Figma se elige con el cambio de instancia y, si se puede quitar, se enseña u oculta con la booleana del punto (docs/prop-map.md, sección 3). |
| `children` | `children` | `TEXT` | — | `Al día` | `text` | Es un texto que siempre aparece: en Figma es una propiedad de texto. |
| `className` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |

**Capas:** `container`, `icon-start`, `label`.

## Button

Contrato: [`contracts/button.json`](../contracts/button.json).

| Prop del código | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
| --- | --- | --- | --- | --- | --- | --- |
| `variant` | `variant` | `VARIANT` | `primary`, `secondary`, `ghost`, `error` | `primary` | `fixed-values` | Tiene una lista cerrada de valores: en Figma es una variante con esos mismos valores. |
| `size` | `size` | `VARIANT` | `sm`, `md`, `lg` | `md` | `fixed-values` | Tiene una lista cerrada de valores: en Figma es una variante con esos mismos valores. |
| `iconStart` | `iconStart`<br>`iconStart.` | `INSTANCE_SWAP`<br>`BOOLEAN` | —<br>— | `Trash`<br>`false` | `icon` | Es un icono de Tabler: en Figma se elige con el cambio de instancia y, si se puede quitar, se enseña u oculta con la booleana del punto (docs/prop-map.md, sección 3). |
| `iconEnd` | `iconEnd`<br>`iconEnd.` | `INSTANCE_SWAP`<br>`BOOLEAN` | —<br>— | `ChevronRight`<br>`false` | `icon` | Es un icono de Tabler: en Figma se elige con el cambio de instancia y, si se puede quitar, se enseña u oculta con la booleana del punto (docs/prop-map.md, sección 3). |
| `isLoading` | `isLoading` | `VARIANT` | `false`, `true` | `false` | `visual-boolean` | Es un true/false que cambia el color, el tamaño o el ancho del componente: en Figma tiene que haber una variante para cada aspecto. |
| `fullWidth` | `fullWidth` | `VARIANT` | `false`, `true` | `false` | `visual-boolean` | Es un true/false que cambia el color, el tamaño o el ancho del componente: en Figma tiene que haber una variante para cada aspecto. |
| `children` | `children.`<br>`children` | `BOOLEAN`<br>`TEXT` | —<br>— | `true`<br>`Guardar` | `optional-text` | Es un texto que puede no estar: en Figma, la booleana del punto lo enseña u oculta y la propiedad de texto lo cambia. |
| `aria-label` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `aria-labelledby` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `type` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `disabled` | `disabled` | `VARIANT` | `false`, `true` | `false` | `visual-boolean` | Es un true/false que cambia el color, el tamaño o el ancho del componente: en Figma tiene que haber una variante para cada aspecto. |
| `onClick` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `className` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| — (solo en Figma) | `state` | `VARIANT` | `default`, `hover`, `focus`, `pressed` | `default` | `state` | Solo existe en Figma: dibuja los estados que pone el navegador al pasar el ratón, al recibir el foco o al pulsar, que en el código no son props. |

**Capas:** `container`, `icon-start`, `spinner`, `label`, `loading-text`, `icon-end`.

## Card

Contrato: [`contracts/card.json`](../contracts/card.json).

| Prop del código | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
| --- | --- | --- | --- | --- | --- | --- |
| `title` | `title.`<br>`title` | `BOOLEAN`<br>`TEXT` | —<br>— | `true`<br>`Omeprazol 20 mg` | `optional-text` | Es un texto que puede no estar: en Figma, la booleana del punto lo enseña u oculta y la propiedad de texto lo cambia. |
| `description` | `description.`<br>`description` | `BOOLEAN`<br>`TEXT` | —<br>— | `true`<br>`1 comprimido en ayunas` | `optional-text` | Es un texto que puede no estar: en Figma, la booleana del punto lo enseña u oculta y la propiedad de texto lo cambia. |
| `headingLevel` | `headingLevel` | `VARIANT` | `2`, `3`, `4`, `5`, `6` | `3` | `fixed-values` | Tiene una lista cerrada de valores: en Figma es una variante con esos mismos valores. |
| `iconStart` | `iconStart`<br>`iconStart.` | `INSTANCE_SWAP`<br>`BOOLEAN` | —<br>— | `Pill`<br>`false` | `icon` | Es un icono de Tabler: en Figma se elige con el cambio de instancia y, si se puede quitar, se enseña u oculta con la booleana del punto (docs/prop-map.md, sección 3). |
| `action` | `action` | `BOOLEAN` | — | `false` | `slot` | Es un hueco para otro contenido: en Figma la booleana enseña u oculta el hueco, y lo de dentro se cambia en el diseño. |
| `footer` | `footer` | `BOOLEAN` | — | `false` | `slot` | Es un hueco para otro contenido: en Figma la booleana enseña u oculta el hueco, y lo de dentro se cambia en el diseño. |
| `interactive` | `interactive` | `VARIANT` | `false`, `true` | `false` | `visual-boolean` | Es un true/false que cambia el color, el tamaño o el ancho del componente: en Figma tiene que haber una variante para cada aspecto. |
| `onClick` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `href` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `children` | `children` | `BOOLEAN` | — | `true` | `slot` | Es un hueco para otro contenido: en Figma la booleana enseña u oculta el hueco, y lo de dentro se cambia en el diseño. |
| `className` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| — (solo en Figma) | `state` | `VARIANT` | `default`, `hover`, `focus` | `default` | `state` | Solo existe en Figma: dibuja los estados que pone el navegador al pasar el ratón, al recibir el foco o al pulsar, que en el código no son props. |

**Capas:** `container`, `header`, `icon-start`, `title`, `description`, `action`, `body`, `footer`.

## Dialog

Contrato: [`contracts/dialog.json`](../contracts/dialog.json).

| Prop del código | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
| --- | --- | --- | --- | --- | --- | --- |
| `open` | — | — | — | — | excepción del contrato | open no enseña ni oculta una parte del diálogo, sino el diálogo entero, y no cambia cómo se ve: no encaja en ninguna regla. No pasa a Figma: allí el diálogo se dibuja siempre abierto, que es lo único que hay que diseñar. |
| `onClose` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `title` | `title` | `TEXT` | — | `Cambiar la cita` | `text` | Es un texto que siempre aparece: en Figma es una propiedad de texto. |
| `description` | `description.`<br>`description` | `BOOLEAN`<br>`TEXT` | —<br>— | `true`<br>`Revisión dental · Jueves 12, a las 17:30` | `optional-text` | Es un texto que puede no estar: en Figma, la booleana del punto lo enseña u oculta y la propiedad de texto lo cambia. |
| `size` | `size` | `VARIANT` | `sm`, `md`, `lg` | `md` | `fixed-values` | Tiene una lista cerrada de valores: en Figma es una variante con esos mismos valores. |
| `children` | `children` | `BOOLEAN` | — | — | `slot` | Es un hueco para otro contenido: en Figma la booleana enseña u oculta el hueco, y lo de dentro se cambia en el diseño. |
| `footer` | `footer` | `BOOLEAN` | — | — | `slot` | Es un hueco para otro contenido: en Figma la booleana enseña u oculta el hueco, y lo de dentro se cambia en el diseño. |
| `className` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |

**Capas:** `dialog`, `panel`, `title`, `description`, `close-button`, `body`, `footer`.

## Input

Contrato: [`contracts/input.json`](../contracts/input.json).

| Prop del código | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
| --- | --- | --- | --- | --- | --- | --- |
| `label` | `label.`<br>`label` | `BOOLEAN`<br>`TEXT` | —<br>— | `true`<br>`Nombre` | `optional-text` | Es un texto que puede no estar: en Figma, la booleana del punto lo enseña u oculta y la propiedad de texto lo cambia. |
| `hint` | `hint.`<br>`hint` | `BOOLEAN`<br>`TEXT` | —<br>— | `false`<br>`Lo usamos para avisarte de tus citas.` | `optional-text` | Es un texto que puede no estar: en Figma, la booleana del punto lo enseña u oculta y la propiedad de texto lo cambia. |
| `invalid` | `invalid` | `VARIANT` | `false`, `true` | `false` | `visual-boolean` | Es un true/false que cambia el color, el tamaño o el ancho del componente: en Figma tiene que haber una variante para cada aspecto. |
| `errorMessage` | `errorMessage.`<br>`errorMessage` | `BOOLEAN`<br>`TEXT` | —<br>— | `false`<br>`El teléfono debe tener 9 cifras.` | `optional-text` | Es un texto que puede no estar: en Figma, la booleana del punto lo enseña u oculta y la propiedad de texto lo cambia. |
| `iconStart` | `iconStart`<br>`iconStart.` | `INSTANCE_SWAP`<br>`BOOLEAN` | —<br>— | `Search`<br>`false` | `icon` | Es un icono de Tabler: en Figma se elige con el cambio de instancia y, si se puede quitar, se enseña u oculta con la booleana del punto (docs/prop-map.md, sección 3). |
| `size` | `size` | `VARIANT` | `sm`, `md`, `lg` | `md` | `fixed-values` | Tiene una lista cerrada de valores: en Figma es una variante con esos mismos valores. |
| `aria-label` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `aria-labelledby` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `id` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `type` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `placeholder` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `value` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `defaultValue` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `onChange` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `disabled` | `disabled` | `VARIANT` | `false`, `true` | `false` | `visual-boolean` | Es un true/false que cambia el color, el tamaño o el ancho del componente: en Figma tiene que haber una variante para cada aspecto. |
| `className` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| — (solo en Figma) | `state` | `VARIANT` | `default`, `focus` | `default` | `state` | Solo existe en Figma: dibuja los estados que pone el navegador al pasar el ratón, al recibir el foco o al pulsar, que en el código no son props. |

**Capas:** `container`, `label`, `field`, `icon-start`, `input`, `message`.

## Switch

Contrato: [`contracts/switch.json`](../contracts/switch.json).

| Prop del código | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
| --- | --- | --- | --- | --- | --- | --- |
| `label` | `label` | `TEXT` | — | `Recordatorios de medicación` | `text` | Es un texto que siempre aparece: en Figma es una propiedad de texto. |
| `checked` | `checked` | `VARIANT` | `false`, `true` | `true` | `visual-boolean` | Es un true/false que cambia el color, el tamaño o el ancho del componente: en Figma tiene que haber una variante para cada aspecto. |
| `onChange` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `disabled` | `disabled` | `VARIANT` | `false`, `true` | `false` | `visual-boolean` | Es un true/false que cambia el color, el tamaño o el ancho del componente: en Figma tiene que haber una variante para cada aspecto. |
| `id` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `name` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `className` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| — (solo en Figma) | `state` | `VARIANT` | `default`, `hover`, `focus` | `default` | `state` | Solo existe en Figma: dibuja los estados que pone el navegador al pasar el ratón, al recibir el foco o al pulsar, que en el código no son props. |

**Capas:** `container`, `track`, `input`, `thumb`, `label`.

## Textarea

Contrato: [`contracts/textarea.json`](../contracts/textarea.json).

| Prop del código | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
| --- | --- | --- | --- | --- | --- | --- |
| `label` | `label.`<br>`label` | `BOOLEAN`<br>`TEXT` | —<br>— | `true`<br>`Notas de la consulta` | `optional-text` | Es un texto que puede no estar: en Figma, la booleana del punto lo enseña u oculta y la propiedad de texto lo cambia. |
| `hint` | `hint.`<br>`hint` | `BOOLEAN`<br>`TEXT` | —<br>— | `false`<br>`Te responderá en un plazo de 48 horas.` | `optional-text` | Es un texto que puede no estar: en Figma, la booleana del punto lo enseña u oculta y la propiedad de texto lo cambia. |
| `invalid` | `invalid` | `VARIANT` | `false`, `true` | `false` | `visual-boolean` | Es un true/false que cambia el color, el tamaño o el ancho del componente: en Figma tiene que haber una variante para cada aspecto. |
| `errorMessage` | `errorMessage.`<br>`errorMessage` | `BOOLEAN`<br>`TEXT` | —<br>— | `false`<br>`Cuéntanos un poco más: al menos 20 letras.` | `optional-text` | Es un texto que puede no estar: en Figma, la booleana del punto lo enseña u oculta y la propiedad de texto lo cambia. |
| `size` | `size` | `VARIANT` | `sm`, `md`, `lg` | `md` | `fixed-values` | Tiene una lista cerrada de valores: en Figma es una variante con esos mismos valores. |
| `rows` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `aria-label` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `aria-labelledby` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `id` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `placeholder` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `value` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `defaultValue` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `onChange` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `maxLength` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `required` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `disabled` | `disabled` | `VARIANT` | `false`, `true` | `false` | `visual-boolean` | Es un true/false que cambia el color, el tamaño o el ancho del componente: en Figma tiene que haber una variante para cada aspecto. |
| `className` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| — (solo en Figma) | `state` | `VARIANT` | `default`, `focus` | `default` | `state` | Solo existe en Figma: dibuja los estados que pone el navegador al pasar el ratón, al recibir el foco o al pulsar, que en el código no son props. |

**Capas:** `container`, `label`, `field`, `message`.

## Toast

Contrato: [`contracts/toast.json`](../contracts/toast.json).

| Prop del código | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |
| --- | --- | --- | --- | --- | --- | --- |
| `open` | — | — | — | — | excepción del contrato | open no enseña ni oculta una parte del aviso, sino el aviso entero, y no cambia cómo se ve: no encaja en ninguna regla. No pasa a Figma: allí el aviso se dibuja siempre abierto, que es lo único que hay que diseñar. |
| `onClose` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |
| `variant` | `variant` | `VARIANT` | `neutral`, `info`, `success`, `warning`, `error` | `success` | `fixed-values` | Tiene una lista cerrada de valores: en Figma es una variante con esos mismos valores. |
| `title` | `title` | `TEXT` | — | `Nota guardada` | `text` | Es un texto que siempre aparece: en Figma es una propiedad de texto. |
| `description` | `description.`<br>`description` | `BOOLEAN`<br>`TEXT` | —<br>— | `true`<br>`La encontrarás en tus notas de la consulta.` | `optional-text` | Es un texto que puede no estar: en Figma, la booleana del punto lo enseña u oculta y la propiedad de texto lo cambia. |
| `action` | `action` | `BOOLEAN` | — | `false` | `slot` | Es un hueco para otro contenido: en Figma la booleana enseña u oculta el hueco, y lo de dentro se cambia en el diseño. |
| `duration` | — | — | — | — | excepción del contrato | duration es un tiempo (milisegundos hasta que el aviso se cierra solo), no un texto, un icono ni una lista de valores fijos: no encaja en ninguna regla. No pasa a Figma porque no cambia nada de lo que se ve. |
| `className` | — | — | — | — | `not-in-figma` | Es un evento, un atributo de HTML o un dato del código: no cambia lo que se ve en el diseño. |

**Capas:** `live-region`, `container`, `icon`, `title`, `description`, `action`, `close-button`.
