# Tokens y clases de Tailwind

<!--
Archivo generado por scripts/build-tokens.mjs a partir de tokens/tokens.json.
No lo edites a mano: cambia el JSON y ejecuta «npm run tokens».
-->

Esta tabla dice qué clase de Tailwind corresponde a cada token de
[`tokens/tokens.json`](../tokens/tokens.json). Cómo se construyen los tokens está en
[`tokens/README.md`](../tokens/README.md).

## Cómo se forma cada clase

La clase es **la utilidad de Tailwind + el nombre del token**. El nombre del token es su
ruta sin el nivel, sin la categoría (`color`, `typography`) y sin el `default` del
final: `semantic.color.background.brand.default` se llama `background-brand`.

| Tipo de token | Utilidad | Ejemplo |
| --- | --- | --- |
| Color de fondo | `bg-` | `bg-background-brand`, `bg-button-background-brand` |
| Color de texto | `text-` | `text-text-neutral` |
| Color de icono | `text-` (los iconos de Tabler usan el color del texto) | `text-icon-neutral` |
| Color de borde | `border-` (`outline-` para el anillo de foco) | `border-border-neutral`, `outline-border-focus` |
| Estilo de texto | `text-` (pone tamaño, altura de renglón y grosor a la vez) | `text-heading` |
| Altura de renglón | `leading-` | `leading-heading` |
| Grosor de letra | `font-` | `font-heading` |
| Espacio | `p-`, `px-`, `py-`, `gap-`… | `p-space-md`, `gap-space-sm`, `px-button-padding-x-md` |
| Radio | `rounded-` | `rounded-radius-md`, `rounded-button-radius` |
| Grosor de borde | `border-` (`outline-` y `outline-offset-` para el foco) | `border-border-width`, `outline-border-width-focus` |
| Sombra | `shadow-` | `shadow-elevation-md` |
| Alto de una pieza | `h-` (y `w-` o `size-` para ancho y alto) | `h-size-lg`, `h-button-height-md` |
| Ancho máximo de contenido | `max-w-` (y `w-` para un ancho fijo) | `max-w-content-width-sm` |
| Tamaño de icono | `size-` (ancho y alto a la vez) | `size-icon-size-md`, `size-button-icon-size-md` |
| Grosor de línea de icono | `stroke-` | `stroke-icon-stroke`, `stroke-button-icon-stroke` |

La tabla de abajo enseña la utilidad más habitual, pero el mismo nombre sirve con otras
utilidades del mismo tipo: un color también funciona con `text-`, `border-` o `fill-`,
y un espacio con `m-`, `gap-`, `w-` o `top-`. Por ejemplo, `mt-input-gap-message`.

Ninguna de estas clases existe en Tailwind, y las escalas de Tailwind (`p-4`,
`text-sm`, `bg-red-500`…) no cambian: el script lo comprueba cada vez.

Los primitivos no tienen clase, porque no se usan directamente; solo tienen su variable
CSS en `src/styles/tokens.css`. La excepción es `font-family.sans` (Inter), que es la
letra de toda la página: la heredan todos los componentes, sin ninguna clase.

## Semánticos

| Token | Clase de Tailwind | Apunta a | Para qué sirve |
| --- | --- | --- | --- |
| `color.background.neutral.default` | `bg-background-neutral` | `primitive.color.white` | Fondo de la página y de las superficies normales, como una tarjeta. |
| `color.background.neutral.subtle` | `bg-background-neutral-subtle` | `primitive.color.gray.100` | Fondo secundario, para separar una zona del fondo de la página. |
| `color.background.neutral.strong` | `bg-background-neutral-strong` | `primitive.color.gray.200` | Fondo neutro más marcado, como la pista de una barra de progreso. |
| `color.background.neutral.inverted` | `bg-background-neutral-inverted` | `primitive.color.gray.900` | Fondo oscuro para destacar algo sobre la página, como un aviso flotante. |
| `color.background.neutral.hover` | `bg-background-neutral-hover` | `primitive.color.gray.100` | Fondo de un elemento neutro con el ratón encima. |
| `color.background.neutral.pressed` | `bg-background-neutral-pressed` | `primitive.color.gray.200` | Fondo de un elemento neutro mientras se pulsa. |
| `color.background.neutral.disabled` | `bg-background-neutral-disabled` | `primitive.color.gray.100` | Fondo de un control desactivado. |
| `color.background.brand.default` | `bg-background-brand` | `primitive.color.brand.700` | Fondo de la acción principal, como el botón más importante de la pantalla. |
| `color.background.brand.subtle` | `bg-background-brand-subtle` | `primitive.color.brand.50` | Fondo suave de la marca, para destacar una zona sin llamar mucho la atención. |
| `color.background.brand.hover` | `bg-background-brand-hover` | `primitive.color.brand.800` | Fondo de la acción principal con el ratón encima. |
| `color.background.brand.pressed` | `bg-background-brand-pressed` | `primitive.color.brand.900` | Fondo de la acción principal mientras se pulsa. |
| `color.background.info.default` | `bg-background-info` | `primitive.color.blue.700` | Fondo intenso informativo: un dato neutro que no pide ninguna acción. |
| `color.background.info.subtle` | `bg-background-info-subtle` | `primitive.color.blue.50` | Fondo suave informativo: un dato neutro que no pide ninguna acción, como el de un aviso o una etiqueta. |
| `color.background.success.default` | `bg-background-success` | `primitive.color.green.700` | Fondo intenso de éxito: algo ha ido bien o un valor está en rango. |
| `color.background.success.subtle` | `bg-background-success-subtle` | `primitive.color.green.50` | Fondo suave de éxito: algo ha ido bien o un valor está en rango, como el de un aviso o una etiqueta. |
| `color.background.warning.default` | `bg-background-warning` | `primitive.color.orange.700` | Fondo intenso de aviso: hay que atender algo pronto, pero no es urgente. |
| `color.background.warning.subtle` | `bg-background-warning-subtle` | `primitive.color.orange.50` | Fondo suave de aviso: hay que atender algo pronto, pero no es urgente, como el de un aviso o una etiqueta. |
| `color.background.error.default` | `bg-background-error` | `primitive.color.red.700` | Fondo intenso de error: un problema que atender o una acción que no se puede deshacer. |
| `color.background.error.subtle` | `bg-background-error-subtle` | `primitive.color.red.50` | Fondo suave de error: un problema que atender o una acción que no se puede deshacer, como el de un aviso o una etiqueta. |
| `color.background.error.hover` | `bg-background-error-hover` | `primitive.color.red.800` | Fondo de una acción de error, como «Borrar», con el ratón encima. |
| `color.background.error.pressed` | `bg-background-error-pressed` | `primitive.color.red.900` | Fondo de una acción de error, como «Borrar», mientras se pulsa. |
| `color.text.neutral.default` | `text-text-neutral` | `primitive.color.gray.900` | Texto normal, sobre los fondos neutros. |
| `color.text.neutral.subtle` | `text-text-neutral-subtle` | `primitive.color.gray.600` | Texto secundario, como una fecha o una ayuda. |
| `color.text.neutral.inverted` | `text-text-neutral-inverted` | `primitive.color.gray.50` | Texto sobre el fondo neutro invertido (oscuro). |
| `color.text.neutral.disabled` | `text-text-neutral-disabled` | `primitive.color.gray.500` | Texto de un control desactivado. |
| `color.text.brand.default` | `text-text-brand` | `primitive.color.brand.800` | Texto de la marca, para la acción más importante, sobre un fondo neutro o suave. |
| `color.text.brand.inverted` | `text-text-brand-inverted` | `primitive.color.brand.50` | Texto sobre el fondo intenso de la marca. |
| `color.text.info.default` | `text-text-info` | `primitive.color.blue.700` | Texto informativo: un dato neutro que no pide ninguna acción, sobre un fondo neutro o suave. |
| `color.text.info.inverted` | `text-text-info-inverted` | `primitive.color.blue.50` | Texto sobre el fondo intenso informativo. |
| `color.text.success.default` | `text-text-success` | `primitive.color.green.800` | Texto de éxito: algo ha ido bien o un valor está en rango, sobre un fondo neutro o suave. |
| `color.text.success.inverted` | `text-text-success-inverted` | `primitive.color.green.50` | Texto sobre el fondo intenso de éxito. |
| `color.text.warning.default` | `text-text-warning` | `primitive.color.orange.800` | Texto de aviso: hay que atender algo pronto, pero no es urgente, sobre un fondo neutro o suave. |
| `color.text.warning.inverted` | `text-text-warning-inverted` | `primitive.color.orange.50` | Texto sobre el fondo intenso de aviso. |
| `color.text.error.default` | `text-text-error` | `primitive.color.red.700` | Texto de error: un problema que atender o una acción que no se puede deshacer, sobre un fondo neutro o suave. |
| `color.text.error.inverted` | `text-text-error-inverted` | `primitive.color.red.50` | Texto sobre el fondo intenso de error. |
| `color.icon.neutral.default` | `text-icon-neutral` | `primitive.color.gray.900` | Icono normal, sobre los fondos neutros. |
| `color.icon.neutral.subtle` | `text-icon-neutral-subtle` | `primitive.color.gray.600` | Icono secundario, como una fecha o una ayuda. |
| `color.icon.neutral.inverted` | `text-icon-neutral-inverted` | `primitive.color.gray.50` | Icono sobre el fondo neutro invertido (oscuro). |
| `color.icon.neutral.disabled` | `text-icon-neutral-disabled` | `primitive.color.gray.500` | Icono de un control desactivado. |
| `color.icon.brand.default` | `text-icon-brand` | `primitive.color.brand.700` | Icono de la marca, para la acción más importante, sobre un fondo neutro o suave. |
| `color.icon.brand.inverted` | `text-icon-brand-inverted` | `primitive.color.brand.50` | Icono sobre el fondo intenso de la marca. |
| `color.icon.info.default` | `text-icon-info` | `primitive.color.blue.700` | Icono informativo: un dato neutro que no pide ninguna acción, sobre un fondo neutro o suave. |
| `color.icon.info.inverted` | `text-icon-info-inverted` | `primitive.color.blue.50` | Icono sobre el fondo intenso informativo. |
| `color.icon.success.default` | `text-icon-success` | `primitive.color.green.700` | Icono de éxito: algo ha ido bien o un valor está en rango, sobre un fondo neutro o suave. |
| `color.icon.success.inverted` | `text-icon-success-inverted` | `primitive.color.green.50` | Icono sobre el fondo intenso de éxito. |
| `color.icon.warning.default` | `text-icon-warning` | `primitive.color.orange.700` | Icono de aviso: hay que atender algo pronto, pero no es urgente, sobre un fondo neutro o suave. |
| `color.icon.warning.inverted` | `text-icon-warning-inverted` | `primitive.color.orange.50` | Icono sobre el fondo intenso de aviso. |
| `color.icon.error.default` | `text-icon-error` | `primitive.color.red.700` | Icono de error: un problema que atender o una acción que no se puede deshacer, sobre un fondo neutro o suave. |
| `color.icon.error.inverted` | `text-icon-error-inverted` | `primitive.color.red.50` | Icono sobre el fondo intenso de error. |
| `color.border.neutral.default` | `border-border-neutral` | `primitive.color.gray.200` | Borde que separa zonas, como el de una tarjeta. Es decorativo. |
| `color.border.neutral.strong` | `border-border-neutral-strong` | `primitive.color.gray.500` | Borde de los controles que hay que ver para usarlos, como un campo de texto. |
| `color.border.brand.default` | `border-border-brand` | `primitive.color.brand.600` | Borde de la marca, para la acción más importante. |
| `color.border.info.default` | `border-border-info` | `primitive.color.blue.600` | Borde informativo: un dato neutro que no pide ninguna acción. |
| `color.border.success.default` | `border-border-success` | `primitive.color.green.700` | Borde de éxito: algo ha ido bien o un valor está en rango. |
| `color.border.warning.default` | `border-border-warning` | `primitive.color.orange.700` | Borde de aviso: hay que atender algo pronto, pero no es urgente. |
| `color.border.error.default` | `border-border-error` | `primitive.color.red.600` | Borde de error: un problema que atender o una acción que no se puede deshacer. |
| `color.border.focus` | `outline-border-focus` | `primitive.color.brand.700` | Anillo de foco que marca el elemento activo al navegar con el teclado. Es el mismo para todos los roles. |
| `color.backdrop.neutral.default` | `bg-backdrop-neutral` | `primitive.color.black.40` | Velo detrás de un diálogo modal: apaga la página para que la atención vaya al diálogo. |
| `typography.font-size.display` | `text-display` | `primitive.font-size.4xl` | Tamaño de letra de «display»: cifra o titular grande, como el dato principal del panel de métricas. |
| `typography.font-size.heading` | `text-heading` | `primitive.font-size.2xl` | Tamaño de letra de «heading»: titular de una pantalla. |
| `typography.font-size.title` | `text-title` | `primitive.font-size.lg` | Tamaño de letra de «title»: título de una sección o de una tarjeta. |
| `typography.font-size.body` | `text-body` | `primitive.font-size.base` | Tamaño de letra de «body»: texto de párrafo, el que más se lee. |
| `typography.font-size.label` | `text-label` | `primitive.font-size.sm` | Tamaño de letra de «label»: etiquetas de botones, campos y pestañas. |
| `typography.font-size.caption` | `text-caption` | `primitive.font-size.xs` | Tamaño de letra de «caption»: texto pequeño de apoyo, como una fecha o una nota al pie. |
| `typography.line-height.display` | `leading-display` | `primitive.line-height.1000` | Altura de renglón de «display». |
| `typography.line-height.heading` | `leading-heading` | `primitive.line-height.800` | Altura de renglón de «heading». |
| `typography.line-height.title` | `leading-title` | `primitive.line-height.700` | Altura de renglón de «title». |
| `typography.line-height.body` | `leading-body` | `primitive.line-height.600` | Altura de renglón de «body». |
| `typography.line-height.label` | `leading-label` | `primitive.line-height.500` | Altura de renglón de «label». |
| `typography.line-height.caption` | `leading-caption` | `primitive.line-height.400` | Altura de renglón de «caption». |
| `typography.font-weight.display` | `font-display` | `primitive.font-weight.700` | Grosor de letra de «display». |
| `typography.font-weight.heading` | `font-heading` | `primitive.font-weight.600` | Grosor de letra de «heading». |
| `typography.font-weight.title` | `font-title` | `primitive.font-weight.600` | Grosor de letra de «title». |
| `typography.font-weight.body` | `font-body` | `primitive.font-weight.400` | Grosor de letra de «body». |
| `typography.font-weight.label` | `font-label` | `primitive.font-weight.500` | Grosor de letra de «label». |
| `typography.font-weight.caption` | `font-caption` | `primitive.font-weight.400` | Grosor de letra de «caption». |
| `space.none` | `p-space-none` | `primitive.spacing.0` | Sin espacio. |
| `space.2xs` | `p-space-2xs` | `primitive.spacing.050` | El espacio más pequeño, entre piezas casi pegadas. |
| `space.xs` | `p-space-xs` | `primitive.spacing.100` | Espacio muy pequeño, como entre un icono y su texto. |
| `space.sm` | `p-space-sm` | `primitive.spacing.200` | Espacio pequeño, entre elementos de un mismo grupo. |
| `space.md` | `p-space-md` | `primitive.spacing.300` | Espacio medio, el relleno habitual de un control. |
| `space.lg` | `p-space-lg` | `primitive.spacing.400` | Espacio grande, el relleno de una tarjeta. |
| `space.xl` | `p-space-xl` | `primitive.spacing.600` | Espacio muy grande, entre bloques de una pantalla. |
| `space.2xl` | `p-space-2xl` | `primitive.spacing.800` | Espacio entre secciones. |
| `space.3xl` | `p-space-3xl` | `primitive.spacing.1200` | Espacio amplio entre partes muy distintas de una pantalla. |
| `space.4xl` | `p-space-4xl` | `primitive.spacing.1600` | El espacio más grande, para márgenes de página en pantallas anchas. |
| `radius.none` | `rounded-radius-none` | `primitive.radius.0` | Esquinas rectas. |
| `radius.sm` | `rounded-radius-sm` | `primitive.radius.100` | Redondeo pequeño, para piezas pequeñas como una etiqueta. |
| `radius.md` | `rounded-radius-md` | `primitive.radius.200` | Redondeo medio, el de los campos. |
| `radius.lg` | `rounded-radius-lg` | `primitive.radius.300` | Redondeo grande, el de las tarjetas. |
| `radius.xl` | `rounded-radius-xl` | `primitive.radius.400` | Redondeo muy grande, para paneles y diálogos. |
| `radius.full` | `rounded-radius-full` | `primitive.radius.full` | Extremos redondos por completo, para píldoras, como un botón o una etiqueta, y avatares. |
| `border-width.default` | `border-border-width` | `primitive.border-width.1` | Grosor normal de los bordes. |
| `border-width.strong` | `border-border-width-strong` | `primitive.border-width.2` | Borde más grueso, para destacar un elemento elegido. |
| `border-width.focus` | `outline-border-width-focus` | `primitive.border-width.2` | Grosor del anillo de foco. |
| `size.xs` | `h-size-xs` | `primitive.spacing.500` | 20px. Alto de las piezas más pequeñas, como una etiqueta pequeña. |
| `size.sm` | `h-size-sm` | `primitive.spacing.600` | 24px. Alto de una etiqueta mediana. Es también el mínimo de una zona pulsable. |
| `size.md` | `h-size-md` | `primitive.spacing.800` | 32px. Alto de un control pequeño. |
| `size.lg` | `h-size-lg` | `primitive.spacing.1000` | 40px. Alto de un control mediano, el habitual. |
| `size.xl` | `h-size-xl` | `primitive.spacing.1200` | 48px. Alto de un control grande. |
| `content-width.sm` | `max-w-content-width-sm` | `primitive.container.100` | 384px. Columna estrecha: un formulario corto o una lista de botones. |
| `content-width.md` | `max-w-content-width-md` | `primitive.container.200` | 448px. Columna de una tarjeta suelta. |
| `content-width.lg` | `max-w-content-width-lg` | `primitive.container.300` | 512px. Columna de lectura cómoda para un texto corto. |
| `icon-size.xs` | `size-icon-size-xs` | `primitive.icon-size.300` | Icono muy pequeño, dentro de una etiqueta pequeña. |
| `icon-size.sm` | `size-icon-size-sm` | `primitive.icon-size.350` | Icono pequeño, dentro de una etiqueta mediana. |
| `icon-size.md` | `size-icon-size-md` | `primitive.icon-size.400` | Icono de los controles pequeños. |
| `icon-size.lg` | `size-icon-size-lg` | `primitive.icon-size.450` | Icono de los controles medianos. |
| `icon-size.xl` | `size-icon-size-xl` | `primitive.icon-size.500` | Icono de los controles grandes y de las cabeceras. |
| `icon-stroke.light` | `stroke-icon-stroke-light` | `primitive.stroke-width.175` | Línea fina, para iconos grandes o decorativos. |
| `icon-stroke.default` | `stroke-icon-stroke` | `primitive.stroke-width.200` | Línea normal de los iconos. |
| `icon-stroke.strong` | `stroke-icon-stroke-strong` | `primitive.stroke-width.225` | Línea gruesa, para que los iconos pequeños se lean bien. |
| `elevation.sm` | `shadow-elevation-sm` | varias piezas | Elevación pequeña, para tarjetas sobre la página. |
| `elevation.md` | `shadow-elevation-md` | varias piezas | Elevación media, para menús y elementos que se despliegan. |
| `elevation.lg` | `shadow-elevation-lg` | varias piezas | Elevación grande, para diálogos y paneles que tapan la pantalla. |
| `elevation.focus` | `shadow-elevation-focus` | varias piezas | Aro blanco del anillo de foco doble: rodea el anillo de color por fuera para que se vea sobre cualquier fondo. |

## Componentes

| Token | Clase de Tailwind | Apunta a | Para qué sirve |
| --- | --- | --- | --- |
| `button.background.brand.default` | `bg-button-background-brand` | `semantic.color.background.brand.default` | Fondo del botón primary en reposo. |
| `button.background.brand.hover` | `bg-button-background-brand-hover` | `semantic.color.background.brand.hover` | Fondo del botón primary con el ratón encima. |
| `button.background.brand.pressed` | `bg-button-background-brand-pressed` | `semantic.color.background.brand.pressed` | Fondo del botón primary mientras se pulsa. |
| `button.background.neutral.default` | `bg-button-background-neutral` | `semantic.color.background.neutral.default` | Fondo del botón secondary en reposo. El botón ghost no tiene fondo en reposo. |
| `button.background.neutral.hover` | `bg-button-background-neutral-hover` | `semantic.color.background.neutral.hover` | Fondo de los botones secondary y ghost con el ratón encima. |
| `button.background.neutral.pressed` | `bg-button-background-neutral-pressed` | `semantic.color.background.neutral.pressed` | Fondo de los botones secondary y ghost mientras se pulsan. |
| `button.background.neutral.disabled` | `bg-button-background-neutral-disabled` | `semantic.color.background.neutral.disabled` | Fondo de cualquier botón desactivado o cargando. |
| `button.background.error.default` | `bg-button-background-error` | `semantic.color.background.error.default` | Fondo del botón error en reposo. |
| `button.background.error.hover` | `bg-button-background-error-hover` | `semantic.color.background.error.hover` | Fondo del botón error con el ratón encima. |
| `button.background.error.pressed` | `bg-button-background-error-pressed` | `semantic.color.background.error.pressed` | Fondo del botón error mientras se pulsa. |
| `button.text.brand.inverted` | `text-button-text-brand-inverted` | `semantic.color.text.brand.inverted` | Etiqueta del botón primary, sobre su fondo de marca. |
| `button.text.neutral.default` | `text-button-text-neutral` | `semantic.color.text.neutral.default` | Etiqueta de los botones secondary y ghost. |
| `button.text.neutral.disabled` | `text-button-text-neutral-disabled` | `semantic.color.text.neutral.disabled` | Etiqueta de cualquier botón desactivado. |
| `button.text.error.inverted` | `text-button-text-error-inverted` | `semantic.color.text.error.inverted` | Etiqueta del botón error, sobre su fondo de error. |
| `button.icon.brand.inverted` | `text-button-icon-brand-inverted` | `semantic.color.icon.brand.inverted` | Iconos del botón primary, sobre su fondo de marca. |
| `button.icon.neutral.default` | `text-button-icon-neutral` | `semantic.color.icon.neutral.default` | Iconos de los botones secondary y ghost. |
| `button.icon.neutral.disabled` | `text-button-icon-neutral-disabled` | `semantic.color.icon.neutral.disabled` | Iconos de cualquier botón desactivado. |
| `button.icon.error.inverted` | `text-button-icon-error-inverted` | `semantic.color.icon.error.inverted` | Iconos del botón error, sobre su fondo de error. |
| `button.border.neutral.strong` | `border-button-border-neutral-strong` | `semantic.color.border.neutral.strong` | Borde del botón secondary, que lo separa del fondo de la página. |
| `button.border.focus` | `outline-button-border-focus` | `semantic.color.border.focus` | Anillo de foco de cualquier botón al llegar con el teclado. |
| `button.border-width.default` | `border-button-border-width` | `semantic.border-width.default` | Grosor del borde del botón secondary. |
| `button.border-width.focus` | `outline-button-border-width-focus` | `semantic.border-width.focus` | Grosor del anillo de foco. |
| `button.padding-x.sm` | `px-button-padding-x-sm` | `semantic.space.md` | Relleno lateral del botón sm. |
| `button.padding-x.md` | `px-button-padding-x-md` | `semantic.space.lg` | Relleno lateral del botón md. |
| `button.padding-x.lg` | `px-button-padding-x-lg` | `semantic.space.xl` | Relleno lateral del botón lg. |
| `button.height.sm` | `h-button-height-sm` | `semantic.size.md` | Alto del botón sm. |
| `button.height.md` | `h-button-height-md` | `semantic.size.lg` | Alto del botón md. |
| `button.height.lg` | `h-button-height-lg` | `semantic.size.xl` | Alto del botón lg. |
| `button.gap.sm` | `gap-button-gap-sm` | `semantic.space.xs` | Hueco entre icono y etiqueta del botón sm. |
| `button.gap.md` | `gap-button-gap-md` | `semantic.space.sm` | Hueco entre icono y etiqueta del botón md. |
| `button.gap.lg` | `gap-button-gap-lg` | `semantic.space.sm` | Hueco entre icono y etiqueta del botón lg. |
| `button.radius.default` | `rounded-button-radius` | `semantic.radius.full` | Redondeo del botón: extremos redondos, en forma de píldora. |
| `button.font-size.sm` | `text-button-font-size-sm` | `semantic.typography.font-size.label` | Tamaño de letra del botón sm. |
| `button.font-size.md` | `text-button-font-size-md` | `semantic.typography.font-size.label` | Tamaño de letra del botón md. |
| `button.font-size.lg` | `text-button-font-size-lg` | `semantic.typography.font-size.body` | Tamaño de letra del botón lg. |
| `button.line-height.sm` | `leading-button-line-height-sm` | `semantic.typography.line-height.label` | Altura de renglón del botón sm. |
| `button.line-height.md` | `leading-button-line-height-md` | `semantic.typography.line-height.label` | Altura de renglón del botón md. |
| `button.line-height.lg` | `leading-button-line-height-lg` | `semantic.typography.line-height.body` | Altura de renglón del botón lg. |
| `button.font-weight.default` | `font-button-font-weight` | `semantic.typography.font-weight.label` | Grosor de letra de la etiqueta en todos los tamaños. |
| `button.icon-size.sm` | `size-button-icon-size-sm` | `semantic.icon-size.md` | Iconos del botón sm. |
| `button.icon-size.md` | `size-button-icon-size-md` | `semantic.icon-size.lg` | Iconos del botón md. |
| `button.icon-size.lg` | `size-button-icon-size-lg` | `semantic.icon-size.xl` | Iconos del botón lg. |
| `button.icon-stroke.default` | `stroke-button-icon-stroke` | `semantic.icon-stroke.default` | Grosor de línea de los iconos del botón. |
| `button.elevation.focus` | `shadow-button-elevation-focus` | `semantic.elevation.focus` | Aro blanco por fuera del anillo de foco del botón al llegar con el teclado. |
| `input.background.neutral.default` | `bg-input-background-neutral` | `semantic.color.background.neutral.default` | Fondo del campo. |
| `input.background.neutral.disabled` | `bg-input-background-neutral-disabled` | `semantic.color.background.neutral.disabled` | Fondo del campo desactivado. |
| `input.text.neutral.default` | `text-input-text-neutral` | `semantic.color.text.neutral.default` | Texto escrito en el campo y etiqueta de encima. |
| `input.text.neutral.subtle` | `text-input-text-neutral-subtle` | `semantic.color.text.neutral.subtle` | Texto de ejemplo (placeholder) y mensaje de ayuda. |
| `input.text.neutral.disabled` | `text-input-text-neutral-disabled` | `semantic.color.text.neutral.disabled` | Texto del campo desactivado. |
| `input.text.error.default` | `text-input-text-error` | `semantic.color.text.error.default` | Mensaje de error bajo el campo. |
| `input.icon.neutral.subtle` | `text-input-icon-neutral-subtle` | `semantic.color.icon.neutral.subtle` | Icono del campo. |
| `input.icon.error.default` | `text-input-icon-error` | `semantic.color.icon.error.default` | Icono del campo cuando hay un error. |
| `input.border.neutral.strong` | `border-input-border-neutral-strong` | `semantic.color.border.neutral.strong` | Borde del campo en reposo. Tiene que verse para saber dónde escribir. |
| `input.border.error.default` | `border-input-border-error` | `semantic.color.border.error.default` | Borde del campo cuando hay un error. |
| `input.border.focus` | `outline-input-border-focus` | `semantic.color.border.focus` | Anillo de foco del campo mientras se escribe en él. |
| `input.border-width.default` | `border-input-border-width` | `semantic.border-width.default` | Grosor del borde del campo. |
| `input.border-width.focus` | `outline-input-border-width-focus` | `semantic.border-width.focus` | Grosor del anillo de foco. |
| `input.padding-x.default` | `px-input-padding-x` | `semantic.space.md` | Relleno lateral del campo en todos los tamaños. También separa el icono del borde. |
| `input.height.sm` | `h-input-height-sm` | `semantic.size.md` | Alto del campo sm. |
| `input.height.md` | `h-input-height-md` | `semantic.size.lg` | Alto del campo md. |
| `input.height.lg` | `h-input-height-lg` | `semantic.size.xl` | Alto del campo lg. |
| `input.gap.default` | `gap-input-gap` | `semantic.space.sm` | Hueco entre el icono y el texto escrito. |
| `input.gap.label` | `gap-input-gap-label` | `semantic.space.xs` | Hueco entre la etiqueta y el campo. |
| `input.gap.message` | `gap-input-gap-message` | `semantic.space.xs` | Hueco entre el campo y el mensaje de ayuda o de error. |
| `input.radius.sm` | `rounded-input-radius-sm` | `semantic.radius.sm` | Redondeo del campo sm. |
| `input.radius.md` | `rounded-input-radius-md` | `semantic.radius.md` | Redondeo del campo md. |
| `input.radius.lg` | `rounded-input-radius-lg` | `semantic.radius.md` | Redondeo del campo lg. |
| `input.font-size.sm` | `text-input-font-size-sm` | `semantic.typography.font-size.label` | Tamaño de letra del texto escrito en el campo sm. |
| `input.font-size.md` | `text-input-font-size-md` | `semantic.typography.font-size.label` | Tamaño de letra del texto escrito en el campo md. |
| `input.font-size.lg` | `text-input-font-size-lg` | `semantic.typography.font-size.body` | Tamaño de letra del texto escrito en el campo lg. |
| `input.font-size.label` | `text-input-font-size-label` | `semantic.typography.font-size.label` | Tamaño de letra de la etiqueta. |
| `input.font-size.message` | `text-input-font-size-message` | `semantic.typography.font-size.caption` | Tamaño de letra del mensaje de ayuda o de error. |
| `input.line-height.sm` | `leading-input-line-height-sm` | `semantic.typography.line-height.label` | Altura de renglón del campo sm. |
| `input.line-height.md` | `leading-input-line-height-md` | `semantic.typography.line-height.label` | Altura de renglón del campo md. |
| `input.line-height.lg` | `leading-input-line-height-lg` | `semantic.typography.line-height.body` | Altura de renglón del campo lg. |
| `input.line-height.label` | `leading-input-line-height-label` | `semantic.typography.line-height.label` | Altura de renglón de la etiqueta. |
| `input.line-height.message` | `leading-input-line-height-message` | `semantic.typography.line-height.caption` | Altura de renglón del mensaje. |
| `input.font-weight.default` | `font-input-font-weight` | `semantic.typography.font-weight.body` | Grosor de letra del texto escrito en el campo. |
| `input.font-weight.label` | `font-input-font-weight-label` | `semantic.typography.font-weight.label` | Grosor de letra de la etiqueta. |
| `input.font-weight.message` | `font-input-font-weight-message` | `semantic.typography.font-weight.caption` | Grosor de letra del mensaje. |
| `input.icon-size.sm` | `size-input-icon-size-sm` | `semantic.icon-size.md` | Icono del campo sm. |
| `input.icon-size.md` | `size-input-icon-size-md` | `semantic.icon-size.lg` | Icono del campo md. |
| `input.icon-size.lg` | `size-input-icon-size-lg` | `semantic.icon-size.xl` | Icono del campo lg. |
| `input.icon-stroke.default` | `stroke-input-icon-stroke` | `semantic.icon-stroke.default` | Grosor de línea del icono del campo. |
| `input.elevation.focus` | `shadow-input-elevation-focus` | `semantic.elevation.focus` | Aro blanco por fuera del anillo de foco del campo mientras se escribe en él. |
| `card.background.neutral.default` | `bg-card-background-neutral` | `semantic.color.background.neutral.default` | Fondo de la tarjeta. |
| `card.background.brand.subtle` | `bg-card-background-brand-subtle` | `semantic.color.background.brand.subtle` | Fondo del recuadro del icono de la cabecera. |
| `card.text.neutral.default` | `text-card-text-neutral` | `semantic.color.text.neutral.default` | Título de la tarjeta. |
| `card.text.neutral.subtle` | `text-card-text-neutral-subtle` | `semantic.color.text.neutral.subtle` | Descripción bajo el título. |
| `card.icon.brand.default` | `text-card-icon-brand` | `semantic.color.icon.brand.default` | Icono de la cabecera, sobre su recuadro de marca. |
| `card.border.neutral.default` | `border-card-border-neutral` | `semantic.color.border.neutral.default` | Borde de la tarjeta y línea que separa el pie. |
| `card.border.brand.hover` | `border-card-border-brand-hover` | `semantic.color.border.brand.default` | Borde de la tarjeta pulsable con el ratón encima. |
| `card.border.focus` | `outline-card-border-focus` | `semantic.color.border.focus` | Anillo de foco de la tarjeta pulsable al llegar con el teclado. |
| `card.border-width.default` | `border-card-border-width` | `semantic.border-width.default` | Grosor del borde de la tarjeta y de la línea del pie. |
| `card.border-width.focus` | `outline-card-border-width-focus` | `semantic.border-width.focus` | Grosor del anillo de foco de la tarjeta pulsable. |
| `card.padding.default` | `p-card-padding` | `semantic.space.lg` | Relleno de la cabecera y del cuerpo, y relleno lateral del pie. |
| `card.padding.footer` | `p-card-padding-footer` | `semantic.space.md` | Relleno de arriba y abajo del pie. |
| `card.gap.default` | `gap-card-gap` | `semantic.space.md` | Hueco entre el icono, el título y la acción de la cabecera. |
| `card.gap.description` | `gap-card-gap-description` | `semantic.space.2xs` | Hueco entre el título y la descripción. |
| `card.radius.default` | `rounded-card-radius` | `semantic.radius.lg` | Redondeo de las esquinas de la tarjeta. |
| `card.radius.icon` | `rounded-card-radius-icon` | `semantic.radius.md` | Redondeo del recuadro del icono de la cabecera. |
| `card.icon-box.default` | `size-card-icon-box` | `semantic.size.lg` | Ancho y alto del recuadro del icono de la cabecera. |
| `card.font-size.title` | `text-card-font-size-title` | `semantic.typography.font-size.title` | Tamaño de letra del título. |
| `card.font-size.description` | `text-card-font-size-description` | `semantic.typography.font-size.body` | Tamaño de letra de la descripción. |
| `card.line-height.title` | `leading-card-line-height-title` | `semantic.typography.line-height.title` | Altura de renglón del título. |
| `card.line-height.description` | `leading-card-line-height-description` | `semantic.typography.line-height.body` | Altura de renglón de la descripción. |
| `card.font-weight.title` | `font-card-font-weight-title` | `semantic.typography.font-weight.title` | Grosor de letra del título. |
| `card.font-weight.description` | `font-card-font-weight-description` | `semantic.typography.font-weight.body` | Grosor de letra de la descripción. |
| `card.icon-size.default` | `size-card-icon-size` | `semantic.icon-size.xl` | Icono de la cabecera. |
| `card.icon-stroke.default` | `stroke-card-icon-stroke` | `semantic.icon-stroke.light` | Línea fina, porque el icono es grande. |
| `card.elevation.default` | `shadow-card-elevation` | `semantic.elevation.sm` | Sombra de la tarjeta en reposo. |
| `card.elevation.hover` | `shadow-card-elevation-hover` | `semantic.elevation.md` | Sombra de la tarjeta pulsable con el ratón encima. |
| `card.elevation.focus` | `shadow-card-elevation-focus` | `semantic.elevation.focus` | Aro blanco por fuera del anillo de foco de la tarjeta pulsable al llegar con el teclado. |
| `badge.background.neutral.subtle` | `bg-badge-background-neutral-subtle` | `semantic.color.background.neutral.subtle` | Fondo de la etiqueta neutral. |
| `badge.background.info.subtle` | `bg-badge-background-info-subtle` | `semantic.color.background.info.subtle` | Fondo de la etiqueta info. |
| `badge.background.success.subtle` | `bg-badge-background-success-subtle` | `semantic.color.background.success.subtle` | Fondo de la etiqueta success. |
| `badge.background.warning.subtle` | `bg-badge-background-warning-subtle` | `semantic.color.background.warning.subtle` | Fondo de la etiqueta warning. |
| `badge.background.error.subtle` | `bg-badge-background-error-subtle` | `semantic.color.background.error.subtle` | Fondo de la etiqueta error. |
| `badge.text.neutral.default` | `text-badge-text-neutral` | `semantic.color.text.neutral.default` | Texto de la etiqueta neutral. |
| `badge.text.info.default` | `text-badge-text-info` | `semantic.color.text.info.default` | Texto de la etiqueta info. |
| `badge.text.success.default` | `text-badge-text-success` | `semantic.color.text.success.default` | Texto de la etiqueta success. |
| `badge.text.warning.default` | `text-badge-text-warning` | `semantic.color.text.warning.default` | Texto de la etiqueta warning. |
| `badge.text.error.default` | `text-badge-text-error` | `semantic.color.text.error.default` | Texto de la etiqueta error. |
| `badge.icon.neutral.default` | `text-badge-icon-neutral` | `semantic.color.icon.neutral.default` | Icono de la etiqueta neutral. |
| `badge.icon.info.default` | `text-badge-icon-info` | `semantic.color.icon.info.default` | Icono de la etiqueta info. |
| `badge.icon.success.default` | `text-badge-icon-success` | `semantic.color.icon.success.default` | Icono de la etiqueta success. |
| `badge.icon.warning.default` | `text-badge-icon-warning` | `semantic.color.icon.warning.default` | Icono de la etiqueta warning. |
| `badge.icon.error.default` | `text-badge-icon-error` | `semantic.color.icon.error.default` | Icono de la etiqueta error. |
| `badge.border.neutral.default` | `border-badge-border-neutral` | `semantic.color.border.neutral.default` | Borde de la etiqueta neutral. |
| `badge.border.info.default` | `border-badge-border-info` | `semantic.color.border.info.default` | Borde de la etiqueta info. |
| `badge.border.success.default` | `border-badge-border-success` | `semantic.color.border.success.default` | Borde de la etiqueta success. |
| `badge.border.warning.default` | `border-badge-border-warning` | `semantic.color.border.warning.default` | Borde de la etiqueta warning. |
| `badge.border.error.default` | `border-badge-border-error` | `semantic.color.border.error.default` | Borde de la etiqueta error. |
| `badge.border-width.default` | `border-badge-border-width` | `semantic.border-width.default` | Grosor del borde de la etiqueta. |
| `badge.padding-x.sm` | `px-badge-padding-x-sm` | `semantic.space.sm` | Relleno lateral de la etiqueta sm. |
| `badge.padding-x.md` | `px-badge-padding-x-md` | `semantic.space.md` | Relleno lateral de la etiqueta md. |
| `badge.height.sm` | `h-badge-height-sm` | `semantic.size.xs` | Alto de la etiqueta sm. |
| `badge.height.md` | `h-badge-height-md` | `semantic.size.sm` | Alto de la etiqueta md. |
| `badge.gap.sm` | `gap-badge-gap-sm` | `semantic.space.xs` | Hueco entre icono y texto de la etiqueta sm. |
| `badge.gap.md` | `gap-badge-gap-md` | `semantic.space.xs` | Hueco entre icono y texto de la etiqueta md. |
| `badge.radius.default` | `rounded-badge-radius` | `semantic.radius.full` | Redondeo de la etiqueta: extremos redondos, en forma de píldora. |
| `badge.font-size.sm` | `text-badge-font-size-sm` | `semantic.typography.font-size.caption` | Tamaño de letra de la etiqueta sm. |
| `badge.font-size.md` | `text-badge-font-size-md` | `semantic.typography.font-size.label` | Tamaño de letra de la etiqueta md. |
| `badge.line-height.sm` | `leading-badge-line-height-sm` | `semantic.typography.line-height.caption` | Altura de renglón de la etiqueta sm. |
| `badge.line-height.md` | `leading-badge-line-height-md` | `semantic.typography.line-height.label` | Altura de renglón de la etiqueta md. |
| `badge.font-weight.default` | `font-badge-font-weight` | `semantic.typography.font-weight.label` | Grosor de letra de la etiqueta en todos los tamaños. |
| `badge.icon-size.sm` | `size-badge-icon-size-sm` | `semantic.icon-size.xs` | Icono de la etiqueta sm. |
| `badge.icon-size.md` | `size-badge-icon-size-md` | `semantic.icon-size.sm` | Icono de la etiqueta md. |
| `badge.icon-stroke.default` | `stroke-badge-icon-stroke` | `semantic.icon-stroke.strong` | Línea gruesa, para que el icono pequeño se lea bien. |
| `textarea.background.neutral.default` | `bg-textarea-background-neutral` | `semantic.color.background.neutral.default` | Fondo del campo. |
| `textarea.background.neutral.disabled` | `bg-textarea-background-neutral-disabled` | `semantic.color.background.neutral.disabled` | Fondo del campo desactivado. |
| `textarea.text.neutral.default` | `text-textarea-text-neutral` | `semantic.color.text.neutral.default` | Texto escrito en el campo y etiqueta de encima. |
| `textarea.text.neutral.subtle` | `text-textarea-text-neutral-subtle` | `semantic.color.text.neutral.subtle` | Texto de ejemplo (placeholder) y mensaje de ayuda. |
| `textarea.text.neutral.disabled` | `text-textarea-text-neutral-disabled` | `semantic.color.text.neutral.disabled` | Texto del campo desactivado. |
| `textarea.text.error.default` | `text-textarea-text-error` | `semantic.color.text.error.default` | Mensaje de error bajo el campo. |
| `textarea.border.neutral.strong` | `border-textarea-border-neutral-strong` | `semantic.color.border.neutral.strong` | Borde del campo en reposo. Tiene que verse para saber dónde escribir. |
| `textarea.border.error.default` | `border-textarea-border-error` | `semantic.color.border.error.default` | Borde del campo cuando hay un error. |
| `textarea.border.focus` | `outline-textarea-border-focus` | `semantic.color.border.focus` | Anillo de foco del campo mientras se escribe en él. |
| `textarea.border-width.default` | `border-textarea-border-width` | `semantic.border-width.default` | Grosor del borde del campo. |
| `textarea.border-width.focus` | `outline-textarea-border-width-focus` | `semantic.border-width.focus` | Grosor del anillo de foco. |
| `textarea.padding-x.default` | `px-textarea-padding-x` | `semantic.space.md` | Relleno lateral del campo en todos los tamaños. |
| `textarea.padding-y.sm` | `py-textarea-padding-y-sm` | `semantic.space.xs` | Relleno de arriba y abajo del campo sm. |
| `textarea.padding-y.md` | `py-textarea-padding-y-md` | `semantic.space.sm` | Relleno de arriba y abajo del campo md. |
| `textarea.padding-y.lg` | `py-textarea-padding-y-lg` | `semantic.space.md` | Relleno de arriba y abajo del campo lg. |
| `textarea.gap.label` | `gap-textarea-gap-label` | `semantic.space.xs` | Hueco entre la etiqueta y el campo. |
| `textarea.gap.message` | `gap-textarea-gap-message` | `semantic.space.xs` | Hueco entre el campo y el mensaje de ayuda o de error. |
| `textarea.radius.sm` | `rounded-textarea-radius-sm` | `semantic.radius.sm` | Redondeo del campo sm. |
| `textarea.radius.md` | `rounded-textarea-radius-md` | `semantic.radius.md` | Redondeo del campo md. |
| `textarea.radius.lg` | `rounded-textarea-radius-lg` | `semantic.radius.md` | Redondeo del campo lg. |
| `textarea.font-size.sm` | `text-textarea-font-size-sm` | `semantic.typography.font-size.label` | Tamaño de letra del texto escrito en el campo sm. |
| `textarea.font-size.md` | `text-textarea-font-size-md` | `semantic.typography.font-size.label` | Tamaño de letra del texto escrito en el campo md. |
| `textarea.font-size.lg` | `text-textarea-font-size-lg` | `semantic.typography.font-size.body` | Tamaño de letra del texto escrito en el campo lg. |
| `textarea.font-size.label` | `text-textarea-font-size-label` | `semantic.typography.font-size.label` | Tamaño de letra de la etiqueta. |
| `textarea.font-size.message` | `text-textarea-font-size-message` | `semantic.typography.font-size.caption` | Tamaño de letra del mensaje de ayuda o de error. |
| `textarea.line-height.sm` | `leading-textarea-line-height-sm` | `semantic.typography.line-height.label` | Altura de renglón del campo sm. |
| `textarea.line-height.md` | `leading-textarea-line-height-md` | `semantic.typography.line-height.label` | Altura de renglón del campo md. |
| `textarea.line-height.lg` | `leading-textarea-line-height-lg` | `semantic.typography.line-height.body` | Altura de renglón del campo lg. |
| `textarea.line-height.label` | `leading-textarea-line-height-label` | `semantic.typography.line-height.label` | Altura de renglón de la etiqueta. |
| `textarea.line-height.message` | `leading-textarea-line-height-message` | `semantic.typography.line-height.caption` | Altura de renglón del mensaje. |
| `textarea.font-weight.default` | `font-textarea-font-weight` | `semantic.typography.font-weight.body` | Grosor de letra del texto escrito en el campo. |
| `textarea.font-weight.label` | `font-textarea-font-weight-label` | `semantic.typography.font-weight.label` | Grosor de letra de la etiqueta. |
| `textarea.font-weight.message` | `font-textarea-font-weight-message` | `semantic.typography.font-weight.caption` | Grosor de letra del mensaje. |
| `textarea.elevation.focus` | `shadow-textarea-elevation-focus` | `semantic.elevation.focus` | Aro blanco por fuera del anillo de foco del campo mientras se escribe en él. |
| `dialog.background.neutral.default` | `bg-dialog-background-neutral` | `semantic.color.background.neutral.default` | Fondo del panel del diálogo. |
| `dialog.backdrop.neutral.default` | `bg-dialog-backdrop-neutral` | `semantic.color.backdrop.neutral.default` | Velo detrás del diálogo abierto. |
| `dialog.text.neutral.default` | `text-dialog-text-neutral` | `semantic.color.text.neutral.default` | Título y texto del cuerpo. |
| `dialog.text.neutral.subtle` | `text-dialog-text-neutral-subtle` | `semantic.color.text.neutral.subtle` | Descripción bajo el título. |
| `dialog.padding.default` | `p-dialog-padding` | `semantic.space.xl` | Relleno del panel por los cuatro lados. |
| `dialog.padding.viewport` | `p-dialog-padding-viewport` | `semantic.space.lg` | Margen mínimo entre el panel y el borde de la pantalla, para que en el móvil no toque los bordes. |
| `dialog.gap.default` | `gap-dialog-gap` | `semantic.space.lg` | Hueco entre la cabecera, el cuerpo y el pie. |
| `dialog.gap.header` | `gap-dialog-gap-header` | `semantic.space.md` | Hueco entre el título y el botón de cerrar. |
| `dialog.gap.description` | `gap-dialog-gap-description` | `semantic.space.xs` | Hueco entre el título y la descripción. |
| `dialog.gap.footer` | `gap-dialog-gap-footer` | `semantic.space.sm` | Hueco entre los botones del pie. |
| `dialog.radius.default` | `rounded-dialog-radius` | `semantic.radius.xl` | Redondeo de las esquinas del panel. |
| `dialog.content-width.sm` | `max-w-dialog-content-width-sm` | `semantic.content-width.sm` | Ancho máximo del diálogo sm: una confirmación corta. |
| `dialog.content-width.md` | `max-w-dialog-content-width-md` | `semantic.content-width.md` | Ancho máximo del diálogo md: un formulario corto. |
| `dialog.content-width.lg` | `max-w-dialog-content-width-lg` | `semantic.content-width.lg` | Ancho máximo del diálogo lg: un texto o un formulario más largo. |
| `dialog.font-size.title` | `text-dialog-font-size-title` | `semantic.typography.font-size.title` | Tamaño de letra del título. |
| `dialog.font-size.description` | `text-dialog-font-size-description` | `semantic.typography.font-size.body` | Tamaño de letra de la descripción. |
| `dialog.font-size.body` | `text-dialog-font-size-body` | `semantic.typography.font-size.body` | Tamaño de letra del cuerpo. |
| `dialog.line-height.title` | `leading-dialog-line-height-title` | `semantic.typography.line-height.title` | Altura de renglón del título. |
| `dialog.line-height.description` | `leading-dialog-line-height-description` | `semantic.typography.line-height.body` | Altura de renglón de la descripción. |
| `dialog.line-height.body` | `leading-dialog-line-height-body` | `semantic.typography.line-height.body` | Altura de renglón del cuerpo. |
| `dialog.font-weight.title` | `font-dialog-font-weight-title` | `semantic.typography.font-weight.title` | Grosor de letra del título. |
| `dialog.font-weight.description` | `font-dialog-font-weight-description` | `semantic.typography.font-weight.body` | Grosor de letra de la descripción. |
| `dialog.font-weight.body` | `font-dialog-font-weight-body` | `semantic.typography.font-weight.body` | Grosor de letra del cuerpo. |
| `dialog.elevation.default` | `shadow-dialog-elevation` | `semantic.elevation.lg` | Sombra del panel: lo separa de la página que tapa. |
| `toast.background.neutral.default` | `bg-toast-background-neutral` | `semantic.color.background.neutral.default` | Fondo del aviso en todas las variantes. El significado lo da el icono, no el fondo. |
| `toast.text.neutral.default` | `text-toast-text-neutral` | `semantic.color.text.neutral.default` | Título del aviso. |
| `toast.text.neutral.subtle` | `text-toast-text-neutral-subtle` | `semantic.color.text.neutral.subtle` | Descripción bajo el título. |
| `toast.icon.neutral.subtle` | `text-toast-icon-neutral-subtle` | `semantic.color.icon.neutral.subtle` | Icono de la variante neutral. |
| `toast.icon.info.default` | `text-toast-icon-info` | `semantic.color.icon.info.default` | Icono de la variante info. |
| `toast.icon.success.default` | `text-toast-icon-success` | `semantic.color.icon.success.default` | Icono de la variante success. |
| `toast.icon.warning.default` | `text-toast-icon-warning` | `semantic.color.icon.warning.default` | Icono de la variante warning. |
| `toast.icon.error.default` | `text-toast-icon-error` | `semantic.color.icon.error.default` | Icono de la variante error. |
| `toast.border.neutral.default` | `border-toast-border-neutral` | `semantic.color.border.neutral.default` | Borde del aviso: lo separa de lo que tiene debajo. |
| `toast.border-width.default` | `border-toast-border-width` | `semantic.border-width.default` | Grosor del borde del aviso. |
| `toast.padding.default` | `p-toast-padding` | `semantic.space.md` | Relleno del aviso por los cuatro lados. |
| `toast.gap.default` | `gap-toast-gap` | `semantic.space.md` | Hueco entre el icono, el texto y el botón de cerrar. |
| `toast.gap.description` | `gap-toast-gap-description` | `semantic.space.2xs` | Hueco entre el título y la descripción. |
| `toast.gap.action` | `gap-toast-gap-action` | `semantic.space.sm` | Hueco entre el texto y la acción. |
| `toast.radius.default` | `rounded-toast-radius` | `semantic.radius.lg` | Redondeo de las esquinas del aviso. |
| `toast.content-width.default` | `max-w-toast-content-width` | `semantic.content-width.sm` | Ancho máximo del aviso: se lee de un vistazo. |
| `toast.font-size.title` | `text-toast-font-size-title` | `semantic.typography.font-size.label` | Tamaño de letra del título. |
| `toast.font-size.description` | `text-toast-font-size-description` | `semantic.typography.font-size.label` | Tamaño de letra de la descripción. |
| `toast.line-height.title` | `leading-toast-line-height-title` | `semantic.typography.line-height.label` | Altura de renglón del título. |
| `toast.line-height.description` | `leading-toast-line-height-description` | `semantic.typography.line-height.label` | Altura de renglón de la descripción. |
| `toast.font-weight.title` | `font-toast-font-weight-title` | `semantic.typography.font-weight.label` | Grosor de letra del título. |
| `toast.font-weight.description` | `font-toast-font-weight-description` | `semantic.typography.font-weight.body` | Grosor de letra de la descripción. |
| `toast.icon-size.default` | `size-toast-icon-size` | `semantic.icon-size.xl` | Icono de la variante, a la altura del renglón del título. |
| `toast.icon-stroke.default` | `stroke-toast-icon-stroke` | `semantic.icon-stroke.default` | Grosor de línea del icono de la variante. |
| `toast.elevation.default` | `shadow-toast-elevation` | `semantic.elevation.md` | Sombra del aviso: flota sobre la pantalla. |
| `switch.background.neutral.default` | `bg-switch-background-neutral` | `semantic.color.background.neutral.default` | Fondo de la pista sin activar. |
| `switch.background.neutral.hover` | `bg-switch-background-neutral-hover` | `semantic.color.background.neutral.hover` | Fondo de la pista sin activar con el ratón encima. |
| `switch.background.neutral.disabled` | `bg-switch-background-neutral-disabled` | `semantic.color.background.neutral.disabled` | Fondo de la pista desactivada (disabled), con la opción activada o no. |
| `switch.background.brand.default` | `bg-switch-background-brand` | `semantic.color.background.brand.default` | Fondo de la pista activada. |
| `switch.background.brand.hover` | `bg-switch-background-brand-hover` | `semantic.color.background.brand.hover` | Fondo de la pista activada con el ratón encima. |
| `switch.text.neutral.default` | `text-switch-text-neutral` | `semantic.color.text.neutral.default` | Texto de la opción. |
| `switch.text.neutral.disabled` | `text-switch-text-neutral-disabled` | `semantic.color.text.neutral.disabled` | Texto de la opción desactivada (disabled). |
| `switch.icon.neutral.subtle` | `text-switch-icon-neutral-subtle` | `semantic.color.icon.neutral.subtle` | Bolita sin activar. |
| `switch.icon.neutral.disabled` | `text-switch-icon-neutral-disabled` | `semantic.color.icon.neutral.disabled` | Bolita desactivada (disabled), con la opción activada o no. |
| `switch.icon.brand.inverted` | `text-switch-icon-brand-inverted` | `semantic.color.icon.brand.inverted` | Bolita activada, sobre la pista de la marca. |
| `switch.border.neutral.strong` | `border-switch-border-neutral-strong` | `semantic.color.border.neutral.strong` | Borde de la pista sin activar o desactivada (disabled). Tiene que verse para saber dónde pulsar. |
| `switch.border.focus` | `outline-switch-border-focus` | `semantic.color.border.focus` | Anillo de foco alrededor de la pista al llegar con el teclado. |
| `switch.border-width.default` | `border-switch-border-width` | `semantic.border-width.default` | Grosor del borde de la pista. |
| `switch.border-width.focus` | `outline-switch-border-width-focus` | `semantic.border-width.focus` | Grosor del anillo de foco. |
| `switch.padding.default` | `p-switch-padding` | `semantic.space.2xs` | Hueco entre la bolita y el borde de la pista. |
| `switch.gap.default` | `gap-switch-gap` | `semantic.space.sm` | Hueco entre la pista y el texto. |
| `switch.width.default` | `w-switch-width` | `semantic.size.lg` | Ancho de la pista. |
| `switch.height.default` | `h-switch-height` | `semantic.size.sm` | Alto de la pista. Es el mínimo de una zona pulsable. |
| `switch.radius.default` | `rounded-switch-radius` | `semantic.radius.full` | Extremos redondos de la pista y de la bolita. |
| `switch.icon-size.default` | `size-switch-icon-size` | `semantic.icon-size.lg` | Ancho y alto de la bolita. |
| `switch.font-size.label` | `text-switch-font-size-label` | `semantic.typography.font-size.label` | Tamaño de letra del texto. |
| `switch.line-height.label` | `leading-switch-line-height-label` | `semantic.typography.line-height.label` | Altura de renglón del texto. |
| `switch.font-weight.label` | `font-switch-font-weight-label` | `semantic.typography.font-weight.label` | Grosor de letra del texto. |
| `switch.elevation.focus` | `shadow-switch-elevation-focus` | `semantic.elevation.focus` | Aro blanco por fuera del anillo de foco de la pista. |
