# Contraste de los colores

<!--
Archivo generado por scripts/contrast.mjs a partir de tokens/contrast-pairs.json y
tokens/tokens.json. No lo edites a mano: cambia las reglas o los tokens y ejecuta
«npm run contrast».
-->

Esta página comprueba que los colores semantic de [`tokens/tokens.json`](../tokens/tokens.json)
tienen contraste suficiente con los fondos en los que se usan. Las reglas están en
[`tokens/contrast-pairs.json`](../tokens/contrast-pairs.json) y los mínimos son los de
la regla 1 de [la guía de accesibilidad](accesibilidad.md): **4,5:1 para texto** y
**3:1 para iconos, bordes y anillo de foco**.

Las reglas no enumeran parejas: cruzan un patrón de nombres (por ejemplo, «todo
`color.text` que no sea inverted») con un grupo de fondos. Un color nuevo entra solo
en su regla por su nombre, y un fondo nuevo solo hay que añadirlo a su grupo. Si un
fondo no está en ningún grupo, el script falla.

## Resumen

**373 parejas, 36 no llegan al mínimo.**

| Regla | Tipo | Mínimo | Parejas | No pasan |
| --- | --- | --- | --- | --- |
| Texto normal sobre fondos claros | texto | 4,5:1 | 88 | 17 |
| Texto inverted sobre fondos fuertes | texto | 4,5:1 | 60 | 0 |
| Bordes de controles y anillo de foco sobre fondos claros | interfaz | 3:1 | 77 | 8 |
| Iconos normales sobre fondos claros | interfaz | 3:1 | 88 | 11 |
| Iconos inverted sobre fondos fuertes | interfaz | 3:1 | 60 | 0 |

## Grupos de fondos

- **`background-light`**: Fondos claros: llevan encima texto e iconos normales (los que no son inverted).
  `color.background.neutral.default`, `color.background.neutral.subtle`, `color.background.neutral.strong`, `color.background.neutral.hover`, `color.background.neutral.pressed`, `color.background.neutral.disabled`, `color.background.brand.subtle`, `color.background.info.subtle`, `color.background.success.subtle`, `color.background.warning.subtle`, `color.background.error.subtle`.
- **`background-strong`**: Fondos fuertes: llevan encima texto e iconos inverted.
  `color.background.neutral.inverted`, `color.background.brand.default`, `color.background.brand.hover`, `color.background.brand.pressed`, `color.background.info.default`, `color.background.success.default`, `color.background.warning.default`, `color.background.error.default`, `color.background.error.hover`, `color.background.error.pressed`.

## Parejas que no pasan

| Delante | Fondo | Colores | Contraste | Mínimo | Pasa |
| --- | --- | --- | --- | --- | --- |
| `color.text.neutral.disabled` | `color.background.neutral.default` | #99A1AF sobre #FFFFFF | 2,60:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.neutral.subtle` | #99A1AF sobre #F3F4F6 | 2,36:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.neutral.strong` | #99A1AF sobre #E5E7EB | 2,10:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.neutral.hover` | #99A1AF sobre #F3F4F6 | 2,36:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.neutral.pressed` | #99A1AF sobre #E5E7EB | 2,10:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.neutral.disabled` | #99A1AF sobre #F3F4F6 | 2,36:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.brand.subtle` | #99A1AF sobre #F1FDFA | 2,49:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.info.subtle` | #99A1AF sobre #EFF6FF | 2,39:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.success.subtle` | #99A1AF sobre #F0FDF4 | 2,48:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.warning.subtle` | #99A1AF sobre #FFF7ED | 2,45:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.error.subtle` | #99A1AF sobre #FEF2F2 | 2,37:1 | 4,5:1 | ✗ |
| `color.text.brand.default` | `color.background.neutral.strong` | #0F766E sobre #E5E7EB | 4,42:1 | 4,5:1 | ✗ |
| `color.text.brand.default` | `color.background.neutral.pressed` | #0F766E sobre #E5E7EB | 4,42:1 | 4,5:1 | ✗ |
| `color.text.success.default` | `color.background.neutral.strong` | #00813A sobre #E5E7EB | 4,03:1 | 4,5:1 | ✗ |
| `color.text.success.default` | `color.background.neutral.pressed` | #00813A sobre #E5E7EB | 4,03:1 | 4,5:1 | ✗ |
| `color.text.warning.default` | `color.background.neutral.strong` | #C43E00 sobre #E5E7EB | 4,20:1 | 4,5:1 | ✗ |
| `color.text.warning.default` | `color.background.neutral.pressed` | #C43E00 sobre #E5E7EB | 4,20:1 | 4,5:1 | ✗ |
| `color.border.success.default` | `color.background.neutral.subtle` | #00A447 sobre #F3F4F6 | 2,98:1 | 3:1 | ✗ |
| `color.border.success.default` | `color.background.neutral.strong` | #00A447 sobre #E5E7EB | 2,64:1 | 3:1 | ✗ |
| `color.border.success.default` | `color.background.neutral.hover` | #00A447 sobre #F3F4F6 | 2,98:1 | 3:1 | ✗ |
| `color.border.success.default` | `color.background.neutral.pressed` | #00A447 sobre #E5E7EB | 2,64:1 | 3:1 | ✗ |
| `color.border.success.default` | `color.background.neutral.disabled` | #00A447 sobre #F3F4F6 | 2,98:1 | 3:1 | ✗ |
| `color.border.success.default` | `color.background.error.subtle` | #00A447 sobre #FEF2F2 | 2,99:1 | 3:1 | ✗ |
| `color.border.warning.default` | `color.background.neutral.strong` | #EC5600 sobre #E5E7EB | 2,87:1 | 3:1 | ✗ |
| `color.border.warning.default` | `color.background.neutral.pressed` | #EC5600 sobre #E5E7EB | 2,87:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.neutral.default` | #99A1AF sobre #FFFFFF | 2,60:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.neutral.subtle` | #99A1AF sobre #F3F4F6 | 2,36:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.neutral.strong` | #99A1AF sobre #E5E7EB | 2,10:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.neutral.hover` | #99A1AF sobre #F3F4F6 | 2,36:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.neutral.pressed` | #99A1AF sobre #E5E7EB | 2,10:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.neutral.disabled` | #99A1AF sobre #F3F4F6 | 2,36:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.brand.subtle` | #99A1AF sobre #F1FDFA | 2,49:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.info.subtle` | #99A1AF sobre #EFF6FF | 2,39:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.success.subtle` | #99A1AF sobre #F0FDF4 | 2,48:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.warning.subtle` | #99A1AF sobre #FFF7ED | 2,45:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.error.subtle` | #99A1AF sobre #FEF2F2 | 2,37:1 | 3:1 | ✗ |

## Todas las parejas

### Texto normal sobre fondos claros

Colores de delante: `color.text.**` salvo `**.inverted`. Fondos: grupo `background-light`. Mínimo 4,5:1.

| Delante | Fondo | Colores | Contraste | Mínimo | Pasa |
| --- | --- | --- | --- | --- | --- |
| `color.text.neutral.default` | `color.background.neutral.default` | #101828 sobre #FFFFFF | 17,74:1 | 4,5:1 | ✓ |
| `color.text.neutral.default` | `color.background.neutral.subtle` | #101828 sobre #F3F4F6 | 16,12:1 | 4,5:1 | ✓ |
| `color.text.neutral.default` | `color.background.neutral.strong` | #101828 sobre #E5E7EB | 14,33:1 | 4,5:1 | ✓ |
| `color.text.neutral.default` | `color.background.neutral.hover` | #101828 sobre #F3F4F6 | 16,12:1 | 4,5:1 | ✓ |
| `color.text.neutral.default` | `color.background.neutral.pressed` | #101828 sobre #E5E7EB | 14,33:1 | 4,5:1 | ✓ |
| `color.text.neutral.default` | `color.background.neutral.disabled` | #101828 sobre #F3F4F6 | 16,12:1 | 4,5:1 | ✓ |
| `color.text.neutral.default` | `color.background.brand.subtle` | #101828 sobre #F1FDFA | 17,04:1 | 4,5:1 | ✓ |
| `color.text.neutral.default` | `color.background.info.subtle` | #101828 sobre #EFF6FF | 16,30:1 | 4,5:1 | ✓ |
| `color.text.neutral.default` | `color.background.success.subtle` | #101828 sobre #F0FDF4 | 16,95:1 | 4,5:1 | ✓ |
| `color.text.neutral.default` | `color.background.warning.subtle` | #101828 sobre #FFF7ED | 16,71:1 | 4,5:1 | ✓ |
| `color.text.neutral.default` | `color.background.error.subtle` | #101828 sobre #FEF2F2 | 16,22:1 | 4,5:1 | ✓ |
| `color.text.neutral.subtle` | `color.background.neutral.default` | #4A5565 sobre #FFFFFF | 7,55:1 | 4,5:1 | ✓ |
| `color.text.neutral.subtle` | `color.background.neutral.subtle` | #4A5565 sobre #F3F4F6 | 6,86:1 | 4,5:1 | ✓ |
| `color.text.neutral.subtle` | `color.background.neutral.strong` | #4A5565 sobre #E5E7EB | 6,10:1 | 4,5:1 | ✓ |
| `color.text.neutral.subtle` | `color.background.neutral.hover` | #4A5565 sobre #F3F4F6 | 6,86:1 | 4,5:1 | ✓ |
| `color.text.neutral.subtle` | `color.background.neutral.pressed` | #4A5565 sobre #E5E7EB | 6,10:1 | 4,5:1 | ✓ |
| `color.text.neutral.subtle` | `color.background.neutral.disabled` | #4A5565 sobre #F3F4F6 | 6,86:1 | 4,5:1 | ✓ |
| `color.text.neutral.subtle` | `color.background.brand.subtle` | #4A5565 sobre #F1FDFA | 7,25:1 | 4,5:1 | ✓ |
| `color.text.neutral.subtle` | `color.background.info.subtle` | #4A5565 sobre #EFF6FF | 6,94:1 | 4,5:1 | ✓ |
| `color.text.neutral.subtle` | `color.background.success.subtle` | #4A5565 sobre #F0FDF4 | 7,22:1 | 4,5:1 | ✓ |
| `color.text.neutral.subtle` | `color.background.warning.subtle` | #4A5565 sobre #FFF7ED | 7,11:1 | 4,5:1 | ✓ |
| `color.text.neutral.subtle` | `color.background.error.subtle` | #4A5565 sobre #FEF2F2 | 6,90:1 | 4,5:1 | ✓ |
| `color.text.neutral.disabled` | `color.background.neutral.default` | #99A1AF sobre #FFFFFF | 2,60:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.neutral.subtle` | #99A1AF sobre #F3F4F6 | 2,36:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.neutral.strong` | #99A1AF sobre #E5E7EB | 2,10:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.neutral.hover` | #99A1AF sobre #F3F4F6 | 2,36:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.neutral.pressed` | #99A1AF sobre #E5E7EB | 2,10:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.neutral.disabled` | #99A1AF sobre #F3F4F6 | 2,36:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.brand.subtle` | #99A1AF sobre #F1FDFA | 2,49:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.info.subtle` | #99A1AF sobre #EFF6FF | 2,39:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.success.subtle` | #99A1AF sobre #F0FDF4 | 2,48:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.warning.subtle` | #99A1AF sobre #FFF7ED | 2,45:1 | 4,5:1 | ✗ |
| `color.text.neutral.disabled` | `color.background.error.subtle` | #99A1AF sobre #FEF2F2 | 2,37:1 | 4,5:1 | ✗ |
| `color.text.brand.default` | `color.background.neutral.default` | #0F766E sobre #FFFFFF | 5,47:1 | 4,5:1 | ✓ |
| `color.text.brand.default` | `color.background.neutral.subtle` | #0F766E sobre #F3F4F6 | 4,97:1 | 4,5:1 | ✓ |
| `color.text.brand.default` | `color.background.neutral.strong` | #0F766E sobre #E5E7EB | 4,42:1 | 4,5:1 | ✗ |
| `color.text.brand.default` | `color.background.neutral.hover` | #0F766E sobre #F3F4F6 | 4,97:1 | 4,5:1 | ✓ |
| `color.text.brand.default` | `color.background.neutral.pressed` | #0F766E sobre #E5E7EB | 4,42:1 | 4,5:1 | ✗ |
| `color.text.brand.default` | `color.background.neutral.disabled` | #0F766E sobre #F3F4F6 | 4,97:1 | 4,5:1 | ✓ |
| `color.text.brand.default` | `color.background.brand.subtle` | #0F766E sobre #F1FDFA | 5,25:1 | 4,5:1 | ✓ |
| `color.text.brand.default` | `color.background.info.subtle` | #0F766E sobre #EFF6FF | 5,02:1 | 4,5:1 | ✓ |
| `color.text.brand.default` | `color.background.success.subtle` | #0F766E sobre #F0FDF4 | 5,22:1 | 4,5:1 | ✓ |
| `color.text.brand.default` | `color.background.warning.subtle` | #0F766E sobre #FFF7ED | 5,15:1 | 4,5:1 | ✓ |
| `color.text.brand.default` | `color.background.error.subtle` | #0F766E sobre #FEF2F2 | 5,00:1 | 4,5:1 | ✓ |
| `color.text.info.default` | `color.background.neutral.default` | #1447E6 sobre #FFFFFF | 6,83:1 | 4,5:1 | ✓ |
| `color.text.info.default` | `color.background.neutral.subtle` | #1447E6 sobre #F3F4F6 | 6,20:1 | 4,5:1 | ✓ |
| `color.text.info.default` | `color.background.neutral.strong` | #1447E6 sobre #E5E7EB | 5,51:1 | 4,5:1 | ✓ |
| `color.text.info.default` | `color.background.neutral.hover` | #1447E6 sobre #F3F4F6 | 6,20:1 | 4,5:1 | ✓ |
| `color.text.info.default` | `color.background.neutral.pressed` | #1447E6 sobre #E5E7EB | 5,51:1 | 4,5:1 | ✓ |
| `color.text.info.default` | `color.background.neutral.disabled` | #1447E6 sobre #F3F4F6 | 6,20:1 | 4,5:1 | ✓ |
| `color.text.info.default` | `color.background.brand.subtle` | #1447E6 sobre #F1FDFA | 6,56:1 | 4,5:1 | ✓ |
| `color.text.info.default` | `color.background.info.subtle` | #1447E6 sobre #EFF6FF | 6,27:1 | 4,5:1 | ✓ |
| `color.text.info.default` | `color.background.success.subtle` | #1447E6 sobre #F0FDF4 | 6,52:1 | 4,5:1 | ✓ |
| `color.text.info.default` | `color.background.warning.subtle` | #1447E6 sobre #FFF7ED | 6,43:1 | 4,5:1 | ✓ |
| `color.text.info.default` | `color.background.error.subtle` | #1447E6 sobre #FEF2F2 | 6,24:1 | 4,5:1 | ✓ |
| `color.text.success.default` | `color.background.neutral.default` | #00813A sobre #FFFFFF | 4,99:1 | 4,5:1 | ✓ |
| `color.text.success.default` | `color.background.neutral.subtle` | #00813A sobre #F3F4F6 | 4,54:1 | 4,5:1 | ✓ |
| `color.text.success.default` | `color.background.neutral.strong` | #00813A sobre #E5E7EB | 4,03:1 | 4,5:1 | ✗ |
| `color.text.success.default` | `color.background.neutral.hover` | #00813A sobre #F3F4F6 | 4,54:1 | 4,5:1 | ✓ |
| `color.text.success.default` | `color.background.neutral.pressed` | #00813A sobre #E5E7EB | 4,03:1 | 4,5:1 | ✗ |
| `color.text.success.default` | `color.background.neutral.disabled` | #00813A sobre #F3F4F6 | 4,54:1 | 4,5:1 | ✓ |
| `color.text.success.default` | `color.background.brand.subtle` | #00813A sobre #F1FDFA | 4,80:1 | 4,5:1 | ✓ |
| `color.text.success.default` | `color.background.info.subtle` | #00813A sobre #EFF6FF | 4,59:1 | 4,5:1 | ✓ |
| `color.text.success.default` | `color.background.success.subtle` | #00813A sobre #F0FDF4 | 4,77:1 | 4,5:1 | ✓ |
| `color.text.success.default` | `color.background.warning.subtle` | #00813A sobre #FFF7ED | 4,70:1 | 4,5:1 | ✓ |
| `color.text.success.default` | `color.background.error.subtle` | #00813A sobre #FEF2F2 | 4,56:1 | 4,5:1 | ✓ |
| `color.text.warning.default` | `color.background.neutral.default` | #C43E00 sobre #FFFFFF | 5,20:1 | 4,5:1 | ✓ |
| `color.text.warning.default` | `color.background.neutral.subtle` | #C43E00 sobre #F3F4F6 | 4,72:1 | 4,5:1 | ✓ |
| `color.text.warning.default` | `color.background.neutral.strong` | #C43E00 sobre #E5E7EB | 4,20:1 | 4,5:1 | ✗ |
| `color.text.warning.default` | `color.background.neutral.hover` | #C43E00 sobre #F3F4F6 | 4,72:1 | 4,5:1 | ✓ |
| `color.text.warning.default` | `color.background.neutral.pressed` | #C43E00 sobre #E5E7EB | 4,20:1 | 4,5:1 | ✗ |
| `color.text.warning.default` | `color.background.neutral.disabled` | #C43E00 sobre #F3F4F6 | 4,72:1 | 4,5:1 | ✓ |
| `color.text.warning.default` | `color.background.brand.subtle` | #C43E00 sobre #F1FDFA | 4,99:1 | 4,5:1 | ✓ |
| `color.text.warning.default` | `color.background.info.subtle` | #C43E00 sobre #EFF6FF | 4,78:1 | 4,5:1 | ✓ |
| `color.text.warning.default` | `color.background.success.subtle` | #C43E00 sobre #F0FDF4 | 4,97:1 | 4,5:1 | ✓ |
| `color.text.warning.default` | `color.background.warning.subtle` | #C43E00 sobre #FFF7ED | 4,90:1 | 4,5:1 | ✓ |
| `color.text.warning.default` | `color.background.error.subtle` | #C43E00 sobre #FEF2F2 | 4,75:1 | 4,5:1 | ✓ |
| `color.text.error.default` | `color.background.neutral.default` | #BF000F sobre #FFFFFF | 6,51:1 | 4,5:1 | ✓ |
| `color.text.error.default` | `color.background.neutral.subtle` | #BF000F sobre #F3F4F6 | 5,92:1 | 4,5:1 | ✓ |
| `color.text.error.default` | `color.background.neutral.strong` | #BF000F sobre #E5E7EB | 5,26:1 | 4,5:1 | ✓ |
| `color.text.error.default` | `color.background.neutral.hover` | #BF000F sobre #F3F4F6 | 5,92:1 | 4,5:1 | ✓ |
| `color.text.error.default` | `color.background.neutral.pressed` | #BF000F sobre #E5E7EB | 5,26:1 | 4,5:1 | ✓ |
| `color.text.error.default` | `color.background.neutral.disabled` | #BF000F sobre #F3F4F6 | 5,92:1 | 4,5:1 | ✓ |
| `color.text.error.default` | `color.background.brand.subtle` | #BF000F sobre #F1FDFA | 6,25:1 | 4,5:1 | ✓ |
| `color.text.error.default` | `color.background.info.subtle` | #BF000F sobre #EFF6FF | 5,98:1 | 4,5:1 | ✓ |
| `color.text.error.default` | `color.background.success.subtle` | #BF000F sobre #F0FDF4 | 6,22:1 | 4,5:1 | ✓ |
| `color.text.error.default` | `color.background.warning.subtle` | #BF000F sobre #FFF7ED | 6,13:1 | 4,5:1 | ✓ |
| `color.text.error.default` | `color.background.error.subtle` | #BF000F sobre #FEF2F2 | 5,95:1 | 4,5:1 | ✓ |

### Texto inverted sobre fondos fuertes

Colores de delante: `color.text.**.inverted`. Fondos: grupo `background-strong`. Mínimo 4,5:1.

| Delante | Fondo | Colores | Contraste | Mínimo | Pasa |
| --- | --- | --- | --- | --- | --- |
| `color.text.neutral.inverted` | `color.background.neutral.inverted` | #F9FAFB sobre #101828 | 16,98:1 | 4,5:1 | ✓ |
| `color.text.neutral.inverted` | `color.background.brand.default` | #F9FAFB sobre #0F766E | 5,23:1 | 4,5:1 | ✓ |
| `color.text.neutral.inverted` | `color.background.brand.hover` | #F9FAFB sobre #125E59 | 7,25:1 | 4,5:1 | ✓ |
| `color.text.neutral.inverted` | `color.background.brand.pressed` | #F9FAFB sobre #174E4A | 9,03:1 | 4,5:1 | ✓ |
| `color.text.neutral.inverted` | `color.background.info.default` | #F9FAFB sobre #1447E6 | 6,53:1 | 4,5:1 | ✓ |
| `color.text.neutral.inverted` | `color.background.success.default` | #F9FAFB sobre #00813A | 4,78:1 | 4,5:1 | ✓ |
| `color.text.neutral.inverted` | `color.background.warning.default` | #F9FAFB sobre #C43E00 | 4,97:1 | 4,5:1 | ✓ |
| `color.text.neutral.inverted` | `color.background.error.default` | #F9FAFB sobre #BF000F | 6,23:1 | 4,5:1 | ✓ |
| `color.text.neutral.inverted` | `color.background.error.hover` | #F9FAFB sobre #9F0712 | 7,99:1 | 4,5:1 | ✓ |
| `color.text.neutral.inverted` | `color.background.error.pressed` | #F9FAFB sobre #82181A | 9,59:1 | 4,5:1 | ✓ |
| `color.text.brand.inverted` | `color.background.neutral.inverted` | #F1FDFA sobre #101828 | 17,04:1 | 4,5:1 | ✓ |
| `color.text.brand.inverted` | `color.background.brand.default` | #F1FDFA sobre #0F766E | 5,25:1 | 4,5:1 | ✓ |
| `color.text.brand.inverted` | `color.background.brand.hover` | #F1FDFA sobre #125E59 | 7,27:1 | 4,5:1 | ✓ |
| `color.text.brand.inverted` | `color.background.brand.pressed` | #F1FDFA sobre #174E4A | 9,06:1 | 4,5:1 | ✓ |
| `color.text.brand.inverted` | `color.background.info.default` | #F1FDFA sobre #1447E6 | 6,56:1 | 4,5:1 | ✓ |
| `color.text.brand.inverted` | `color.background.success.default` | #F1FDFA sobre #00813A | 4,80:1 | 4,5:1 | ✓ |
| `color.text.brand.inverted` | `color.background.warning.default` | #F1FDFA sobre #C43E00 | 4,99:1 | 4,5:1 | ✓ |
| `color.text.brand.inverted` | `color.background.error.default` | #F1FDFA sobre #BF000F | 6,25:1 | 4,5:1 | ✓ |
| `color.text.brand.inverted` | `color.background.error.hover` | #F1FDFA sobre #9F0712 | 8,02:1 | 4,5:1 | ✓ |
| `color.text.brand.inverted` | `color.background.error.pressed` | #F1FDFA sobre #82181A | 9,62:1 | 4,5:1 | ✓ |
| `color.text.info.inverted` | `color.background.neutral.inverted` | #EFF6FF sobre #101828 | 16,30:1 | 4,5:1 | ✓ |
| `color.text.info.inverted` | `color.background.brand.default` | #EFF6FF sobre #0F766E | 5,02:1 | 4,5:1 | ✓ |
| `color.text.info.inverted` | `color.background.brand.hover` | #EFF6FF sobre #125E59 | 6,96:1 | 4,5:1 | ✓ |
| `color.text.info.inverted` | `color.background.brand.pressed` | #EFF6FF sobre #174E4A | 8,67:1 | 4,5:1 | ✓ |
| `color.text.info.inverted` | `color.background.info.default` | #EFF6FF sobre #1447E6 | 6,27:1 | 4,5:1 | ✓ |
| `color.text.info.inverted` | `color.background.success.default` | #EFF6FF sobre #00813A | 4,59:1 | 4,5:1 | ✓ |
| `color.text.info.inverted` | `color.background.warning.default` | #EFF6FF sobre #C43E00 | 4,78:1 | 4,5:1 | ✓ |
| `color.text.info.inverted` | `color.background.error.default` | #EFF6FF sobre #BF000F | 5,98:1 | 4,5:1 | ✓ |
| `color.text.info.inverted` | `color.background.error.hover` | #EFF6FF sobre #9F0712 | 7,67:1 | 4,5:1 | ✓ |
| `color.text.info.inverted` | `color.background.error.pressed` | #EFF6FF sobre #82181A | 9,21:1 | 4,5:1 | ✓ |
| `color.text.success.inverted` | `color.background.neutral.inverted` | #F0FDF4 sobre #101828 | 16,95:1 | 4,5:1 | ✓ |
| `color.text.success.inverted` | `color.background.brand.default` | #F0FDF4 sobre #0F766E | 5,22:1 | 4,5:1 | ✓ |
| `color.text.success.inverted` | `color.background.brand.hover` | #F0FDF4 sobre #125E59 | 7,23:1 | 4,5:1 | ✓ |
| `color.text.success.inverted` | `color.background.brand.pressed` | #F0FDF4 sobre #174E4A | 9,01:1 | 4,5:1 | ✓ |
| `color.text.success.inverted` | `color.background.info.default` | #F0FDF4 sobre #1447E6 | 6,52:1 | 4,5:1 | ✓ |
| `color.text.success.inverted` | `color.background.success.default` | #F0FDF4 sobre #00813A | 4,77:1 | 4,5:1 | ✓ |
| `color.text.success.inverted` | `color.background.warning.default` | #F0FDF4 sobre #C43E00 | 4,97:1 | 4,5:1 | ✓ |
| `color.text.success.inverted` | `color.background.error.default` | #F0FDF4 sobre #BF000F | 6,22:1 | 4,5:1 | ✓ |
| `color.text.success.inverted` | `color.background.error.hover` | #F0FDF4 sobre #9F0712 | 7,98:1 | 4,5:1 | ✓ |
| `color.text.success.inverted` | `color.background.error.pressed` | #F0FDF4 sobre #82181A | 9,57:1 | 4,5:1 | ✓ |
| `color.text.warning.inverted` | `color.background.neutral.inverted` | #FFF7ED sobre #101828 | 16,71:1 | 4,5:1 | ✓ |
| `color.text.warning.inverted` | `color.background.brand.default` | #FFF7ED sobre #0F766E | 5,15:1 | 4,5:1 | ✓ |
| `color.text.warning.inverted` | `color.background.brand.hover` | #FFF7ED sobre #125E59 | 7,13:1 | 4,5:1 | ✓ |
| `color.text.warning.inverted` | `color.background.brand.pressed` | #FFF7ED sobre #174E4A | 8,88:1 | 4,5:1 | ✓ |
| `color.text.warning.inverted` | `color.background.info.default` | #FFF7ED sobre #1447E6 | 6,43:1 | 4,5:1 | ✓ |
| `color.text.warning.inverted` | `color.background.success.default` | #FFF7ED sobre #00813A | 4,70:1 | 4,5:1 | ✓ |
| `color.text.warning.inverted` | `color.background.warning.default` | #FFF7ED sobre #C43E00 | 4,90:1 | 4,5:1 | ✓ |
| `color.text.warning.inverted` | `color.background.error.default` | #FFF7ED sobre #BF000F | 6,13:1 | 4,5:1 | ✓ |
| `color.text.warning.inverted` | `color.background.error.hover` | #FFF7ED sobre #9F0712 | 7,86:1 | 4,5:1 | ✓ |
| `color.text.warning.inverted` | `color.background.error.pressed` | #FFF7ED sobre #82181A | 9,44:1 | 4,5:1 | ✓ |
| `color.text.error.inverted` | `color.background.neutral.inverted` | #FEF2F2 sobre #101828 | 16,22:1 | 4,5:1 | ✓ |
| `color.text.error.inverted` | `color.background.brand.default` | #FEF2F2 sobre #0F766E | 5,00:1 | 4,5:1 | ✓ |
| `color.text.error.inverted` | `color.background.brand.hover` | #FEF2F2 sobre #125E59 | 6,92:1 | 4,5:1 | ✓ |
| `color.text.error.inverted` | `color.background.brand.pressed` | #FEF2F2 sobre #174E4A | 8,62:1 | 4,5:1 | ✓ |
| `color.text.error.inverted` | `color.background.info.default` | #FEF2F2 sobre #1447E6 | 6,24:1 | 4,5:1 | ✓ |
| `color.text.error.inverted` | `color.background.success.default` | #FEF2F2 sobre #00813A | 4,56:1 | 4,5:1 | ✓ |
| `color.text.error.inverted` | `color.background.warning.default` | #FEF2F2 sobre #C43E00 | 4,75:1 | 4,5:1 | ✓ |
| `color.text.error.inverted` | `color.background.error.default` | #FEF2F2 sobre #BF000F | 5,95:1 | 4,5:1 | ✓ |
| `color.text.error.inverted` | `color.background.error.hover` | #FEF2F2 sobre #9F0712 | 7,63:1 | 4,5:1 | ✓ |
| `color.text.error.inverted` | `color.background.error.pressed` | #FEF2F2 sobre #82181A | 9,16:1 | 4,5:1 | ✓ |

### Bordes de controles y anillo de foco sobre fondos claros

Colores de delante: `color.border.**` salvo `color.border.neutral.default`. Fondos: grupo `background-light`. Mínimo 3:1.

| Delante | Fondo | Colores | Contraste | Mínimo | Pasa |
| --- | --- | --- | --- | --- | --- |
| `color.border.neutral.strong` | `color.background.neutral.default` | #6A7282 sobre #FFFFFF | 4,83:1 | 3:1 | ✓ |
| `color.border.neutral.strong` | `color.background.neutral.subtle` | #6A7282 sobre #F3F4F6 | 4,39:1 | 3:1 | ✓ |
| `color.border.neutral.strong` | `color.background.neutral.strong` | #6A7282 sobre #E5E7EB | 3,90:1 | 3:1 | ✓ |
| `color.border.neutral.strong` | `color.background.neutral.hover` | #6A7282 sobre #F3F4F6 | 4,39:1 | 3:1 | ✓ |
| `color.border.neutral.strong` | `color.background.neutral.pressed` | #6A7282 sobre #E5E7EB | 3,90:1 | 3:1 | ✓ |
| `color.border.neutral.strong` | `color.background.neutral.disabled` | #6A7282 sobre #F3F4F6 | 4,39:1 | 3:1 | ✓ |
| `color.border.neutral.strong` | `color.background.brand.subtle` | #6A7282 sobre #F1FDFA | 4,64:1 | 3:1 | ✓ |
| `color.border.neutral.strong` | `color.background.info.subtle` | #6A7282 sobre #EFF6FF | 4,44:1 | 3:1 | ✓ |
| `color.border.neutral.strong` | `color.background.success.subtle` | #6A7282 sobre #F0FDF4 | 4,62:1 | 3:1 | ✓ |
| `color.border.neutral.strong` | `color.background.warning.subtle` | #6A7282 sobre #FFF7ED | 4,55:1 | 3:1 | ✓ |
| `color.border.neutral.strong` | `color.background.error.subtle` | #6A7282 sobre #FEF2F2 | 4,42:1 | 3:1 | ✓ |
| `color.border.brand.default` | `color.background.neutral.default` | #019488 sobre #FFFFFF | 3,75:1 | 3:1 | ✓ |
| `color.border.brand.default` | `color.background.neutral.subtle` | #019488 sobre #F3F4F6 | 3,41:1 | 3:1 | ✓ |
| `color.border.brand.default` | `color.background.neutral.strong` | #019488 sobre #E5E7EB | 3,03:1 | 3:1 | ✓ |
| `color.border.brand.default` | `color.background.neutral.hover` | #019488 sobre #F3F4F6 | 3,41:1 | 3:1 | ✓ |
| `color.border.brand.default` | `color.background.neutral.pressed` | #019488 sobre #E5E7EB | 3,03:1 | 3:1 | ✓ |
| `color.border.brand.default` | `color.background.neutral.disabled` | #019488 sobre #F3F4F6 | 3,41:1 | 3:1 | ✓ |
| `color.border.brand.default` | `color.background.brand.subtle` | #019488 sobre #F1FDFA | 3,60:1 | 3:1 | ✓ |
| `color.border.brand.default` | `color.background.info.subtle` | #019488 sobre #EFF6FF | 3,45:1 | 3:1 | ✓ |
| `color.border.brand.default` | `color.background.success.subtle` | #019488 sobre #F0FDF4 | 3,58:1 | 3:1 | ✓ |
| `color.border.brand.default` | `color.background.warning.subtle` | #019488 sobre #FFF7ED | 3,53:1 | 3:1 | ✓ |
| `color.border.brand.default` | `color.background.error.subtle` | #019488 sobre #FEF2F2 | 3,43:1 | 3:1 | ✓ |
| `color.border.info.default` | `color.background.neutral.default` | #155DFC sobre #FFFFFF | 5,24:1 | 3:1 | ✓ |
| `color.border.info.default` | `color.background.neutral.subtle` | #155DFC sobre #F3F4F6 | 4,76:1 | 3:1 | ✓ |
| `color.border.info.default` | `color.background.neutral.strong` | #155DFC sobre #E5E7EB | 4,23:1 | 3:1 | ✓ |
| `color.border.info.default` | `color.background.neutral.hover` | #155DFC sobre #F3F4F6 | 4,76:1 | 3:1 | ✓ |
| `color.border.info.default` | `color.background.neutral.pressed` | #155DFC sobre #E5E7EB | 4,23:1 | 3:1 | ✓ |
| `color.border.info.default` | `color.background.neutral.disabled` | #155DFC sobre #F3F4F6 | 4,76:1 | 3:1 | ✓ |
| `color.border.info.default` | `color.background.brand.subtle` | #155DFC sobre #F1FDFA | 5,03:1 | 3:1 | ✓ |
| `color.border.info.default` | `color.background.info.subtle` | #155DFC sobre #EFF6FF | 4,82:1 | 3:1 | ✓ |
| `color.border.info.default` | `color.background.success.subtle` | #155DFC sobre #F0FDF4 | 5,01:1 | 3:1 | ✓ |
| `color.border.info.default` | `color.background.warning.subtle` | #155DFC sobre #FFF7ED | 4,94:1 | 3:1 | ✓ |
| `color.border.info.default` | `color.background.error.subtle` | #155DFC sobre #FEF2F2 | 4,79:1 | 3:1 | ✓ |
| `color.border.success.default` | `color.background.neutral.default` | #00A447 sobre #FFFFFF | 3,28:1 | 3:1 | ✓ |
| `color.border.success.default` | `color.background.neutral.subtle` | #00A447 sobre #F3F4F6 | 2,98:1 | 3:1 | ✗ |
| `color.border.success.default` | `color.background.neutral.strong` | #00A447 sobre #E5E7EB | 2,64:1 | 3:1 | ✗ |
| `color.border.success.default` | `color.background.neutral.hover` | #00A447 sobre #F3F4F6 | 2,98:1 | 3:1 | ✗ |
| `color.border.success.default` | `color.background.neutral.pressed` | #00A447 sobre #E5E7EB | 2,64:1 | 3:1 | ✗ |
| `color.border.success.default` | `color.background.neutral.disabled` | #00A447 sobre #F3F4F6 | 2,98:1 | 3:1 | ✗ |
| `color.border.success.default` | `color.background.brand.subtle` | #00A447 sobre #F1FDFA | 3,15:1 | 3:1 | ✓ |
| `color.border.success.default` | `color.background.info.subtle` | #00A447 sobre #EFF6FF | 3,01:1 | 3:1 | ✓ |
| `color.border.success.default` | `color.background.success.subtle` | #00A447 sobre #F0FDF4 | 3,13:1 | 3:1 | ✓ |
| `color.border.success.default` | `color.background.warning.subtle` | #00A447 sobre #FFF7ED | 3,08:1 | 3:1 | ✓ |
| `color.border.success.default` | `color.background.error.subtle` | #00A447 sobre #FEF2F2 | 2,99:1 | 3:1 | ✗ |
| `color.border.warning.default` | `color.background.neutral.default` | #EC5600 sobre #FFFFFF | 3,56:1 | 3:1 | ✓ |
| `color.border.warning.default` | `color.background.neutral.subtle` | #EC5600 sobre #F3F4F6 | 3,23:1 | 3:1 | ✓ |
| `color.border.warning.default` | `color.background.neutral.strong` | #EC5600 sobre #E5E7EB | 2,87:1 | 3:1 | ✗ |
| `color.border.warning.default` | `color.background.neutral.hover` | #EC5600 sobre #F3F4F6 | 3,23:1 | 3:1 | ✓ |
| `color.border.warning.default` | `color.background.neutral.pressed` | #EC5600 sobre #E5E7EB | 2,87:1 | 3:1 | ✗ |
| `color.border.warning.default` | `color.background.neutral.disabled` | #EC5600 sobre #F3F4F6 | 3,23:1 | 3:1 | ✓ |
| `color.border.warning.default` | `color.background.brand.subtle` | #EC5600 sobre #F1FDFA | 3,42:1 | 3:1 | ✓ |
| `color.border.warning.default` | `color.background.info.subtle` | #EC5600 sobre #EFF6FF | 3,27:1 | 3:1 | ✓ |
| `color.border.warning.default` | `color.background.success.subtle` | #EC5600 sobre #F0FDF4 | 3,40:1 | 3:1 | ✓ |
| `color.border.warning.default` | `color.background.warning.subtle` | #EC5600 sobre #FFF7ED | 3,35:1 | 3:1 | ✓ |
| `color.border.warning.default` | `color.background.error.subtle` | #EC5600 sobre #FEF2F2 | 3,25:1 | 3:1 | ✓ |
| `color.border.error.default` | `color.background.neutral.default` | #E40016 sobre #FFFFFF | 4,87:1 | 3:1 | ✓ |
| `color.border.error.default` | `color.background.neutral.subtle` | #E40016 sobre #F3F4F6 | 4,42:1 | 3:1 | ✓ |
| `color.border.error.default` | `color.background.neutral.strong` | #E40016 sobre #E5E7EB | 3,93:1 | 3:1 | ✓ |
| `color.border.error.default` | `color.background.neutral.hover` | #E40016 sobre #F3F4F6 | 4,42:1 | 3:1 | ✓ |
| `color.border.error.default` | `color.background.neutral.pressed` | #E40016 sobre #E5E7EB | 3,93:1 | 3:1 | ✓ |
| `color.border.error.default` | `color.background.neutral.disabled` | #E40016 sobre #F3F4F6 | 4,42:1 | 3:1 | ✓ |
| `color.border.error.default` | `color.background.brand.subtle` | #E40016 sobre #F1FDFA | 4,67:1 | 3:1 | ✓ |
| `color.border.error.default` | `color.background.info.subtle` | #E40016 sobre #EFF6FF | 4,47:1 | 3:1 | ✓ |
| `color.border.error.default` | `color.background.success.subtle` | #E40016 sobre #F0FDF4 | 4,65:1 | 3:1 | ✓ |
| `color.border.error.default` | `color.background.warning.subtle` | #E40016 sobre #FFF7ED | 4,58:1 | 3:1 | ✓ |
| `color.border.error.default` | `color.background.error.subtle` | #E40016 sobre #FEF2F2 | 4,45:1 | 3:1 | ✓ |
| `color.border.focus` | `color.background.neutral.default` | #0F766E sobre #FFFFFF | 5,47:1 | 3:1 | ✓ |
| `color.border.focus` | `color.background.neutral.subtle` | #0F766E sobre #F3F4F6 | 4,97:1 | 3:1 | ✓ |
| `color.border.focus` | `color.background.neutral.strong` | #0F766E sobre #E5E7EB | 4,42:1 | 3:1 | ✓ |
| `color.border.focus` | `color.background.neutral.hover` | #0F766E sobre #F3F4F6 | 4,97:1 | 3:1 | ✓ |
| `color.border.focus` | `color.background.neutral.pressed` | #0F766E sobre #E5E7EB | 4,42:1 | 3:1 | ✓ |
| `color.border.focus` | `color.background.neutral.disabled` | #0F766E sobre #F3F4F6 | 4,97:1 | 3:1 | ✓ |
| `color.border.focus` | `color.background.brand.subtle` | #0F766E sobre #F1FDFA | 5,25:1 | 3:1 | ✓ |
| `color.border.focus` | `color.background.info.subtle` | #0F766E sobre #EFF6FF | 5,02:1 | 3:1 | ✓ |
| `color.border.focus` | `color.background.success.subtle` | #0F766E sobre #F0FDF4 | 5,22:1 | 3:1 | ✓ |
| `color.border.focus` | `color.background.warning.subtle` | #0F766E sobre #FFF7ED | 5,15:1 | 3:1 | ✓ |
| `color.border.focus` | `color.background.error.subtle` | #0F766E sobre #FEF2F2 | 5,00:1 | 3:1 | ✓ |

### Iconos normales sobre fondos claros

Colores de delante: `color.icon.**` salvo `**.inverted`. Fondos: grupo `background-light`. Mínimo 3:1.

| Delante | Fondo | Colores | Contraste | Mínimo | Pasa |
| --- | --- | --- | --- | --- | --- |
| `color.icon.neutral.default` | `color.background.neutral.default` | #101828 sobre #FFFFFF | 17,74:1 | 3:1 | ✓ |
| `color.icon.neutral.default` | `color.background.neutral.subtle` | #101828 sobre #F3F4F6 | 16,12:1 | 3:1 | ✓ |
| `color.icon.neutral.default` | `color.background.neutral.strong` | #101828 sobre #E5E7EB | 14,33:1 | 3:1 | ✓ |
| `color.icon.neutral.default` | `color.background.neutral.hover` | #101828 sobre #F3F4F6 | 16,12:1 | 3:1 | ✓ |
| `color.icon.neutral.default` | `color.background.neutral.pressed` | #101828 sobre #E5E7EB | 14,33:1 | 3:1 | ✓ |
| `color.icon.neutral.default` | `color.background.neutral.disabled` | #101828 sobre #F3F4F6 | 16,12:1 | 3:1 | ✓ |
| `color.icon.neutral.default` | `color.background.brand.subtle` | #101828 sobre #F1FDFA | 17,04:1 | 3:1 | ✓ |
| `color.icon.neutral.default` | `color.background.info.subtle` | #101828 sobre #EFF6FF | 16,30:1 | 3:1 | ✓ |
| `color.icon.neutral.default` | `color.background.success.subtle` | #101828 sobre #F0FDF4 | 16,95:1 | 3:1 | ✓ |
| `color.icon.neutral.default` | `color.background.warning.subtle` | #101828 sobre #FFF7ED | 16,71:1 | 3:1 | ✓ |
| `color.icon.neutral.default` | `color.background.error.subtle` | #101828 sobre #FEF2F2 | 16,22:1 | 3:1 | ✓ |
| `color.icon.neutral.subtle` | `color.background.neutral.default` | #4A5565 sobre #FFFFFF | 7,55:1 | 3:1 | ✓ |
| `color.icon.neutral.subtle` | `color.background.neutral.subtle` | #4A5565 sobre #F3F4F6 | 6,86:1 | 3:1 | ✓ |
| `color.icon.neutral.subtle` | `color.background.neutral.strong` | #4A5565 sobre #E5E7EB | 6,10:1 | 3:1 | ✓ |
| `color.icon.neutral.subtle` | `color.background.neutral.hover` | #4A5565 sobre #F3F4F6 | 6,86:1 | 3:1 | ✓ |
| `color.icon.neutral.subtle` | `color.background.neutral.pressed` | #4A5565 sobre #E5E7EB | 6,10:1 | 3:1 | ✓ |
| `color.icon.neutral.subtle` | `color.background.neutral.disabled` | #4A5565 sobre #F3F4F6 | 6,86:1 | 3:1 | ✓ |
| `color.icon.neutral.subtle` | `color.background.brand.subtle` | #4A5565 sobre #F1FDFA | 7,25:1 | 3:1 | ✓ |
| `color.icon.neutral.subtle` | `color.background.info.subtle` | #4A5565 sobre #EFF6FF | 6,94:1 | 3:1 | ✓ |
| `color.icon.neutral.subtle` | `color.background.success.subtle` | #4A5565 sobre #F0FDF4 | 7,22:1 | 3:1 | ✓ |
| `color.icon.neutral.subtle` | `color.background.warning.subtle` | #4A5565 sobre #FFF7ED | 7,11:1 | 3:1 | ✓ |
| `color.icon.neutral.subtle` | `color.background.error.subtle` | #4A5565 sobre #FEF2F2 | 6,90:1 | 3:1 | ✓ |
| `color.icon.neutral.disabled` | `color.background.neutral.default` | #99A1AF sobre #FFFFFF | 2,60:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.neutral.subtle` | #99A1AF sobre #F3F4F6 | 2,36:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.neutral.strong` | #99A1AF sobre #E5E7EB | 2,10:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.neutral.hover` | #99A1AF sobre #F3F4F6 | 2,36:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.neutral.pressed` | #99A1AF sobre #E5E7EB | 2,10:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.neutral.disabled` | #99A1AF sobre #F3F4F6 | 2,36:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.brand.subtle` | #99A1AF sobre #F1FDFA | 2,49:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.info.subtle` | #99A1AF sobre #EFF6FF | 2,39:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.success.subtle` | #99A1AF sobre #F0FDF4 | 2,48:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.warning.subtle` | #99A1AF sobre #FFF7ED | 2,45:1 | 3:1 | ✗ |
| `color.icon.neutral.disabled` | `color.background.error.subtle` | #99A1AF sobre #FEF2F2 | 2,37:1 | 3:1 | ✗ |
| `color.icon.brand.default` | `color.background.neutral.default` | #0F766E sobre #FFFFFF | 5,47:1 | 3:1 | ✓ |
| `color.icon.brand.default` | `color.background.neutral.subtle` | #0F766E sobre #F3F4F6 | 4,97:1 | 3:1 | ✓ |
| `color.icon.brand.default` | `color.background.neutral.strong` | #0F766E sobre #E5E7EB | 4,42:1 | 3:1 | ✓ |
| `color.icon.brand.default` | `color.background.neutral.hover` | #0F766E sobre #F3F4F6 | 4,97:1 | 3:1 | ✓ |
| `color.icon.brand.default` | `color.background.neutral.pressed` | #0F766E sobre #E5E7EB | 4,42:1 | 3:1 | ✓ |
| `color.icon.brand.default` | `color.background.neutral.disabled` | #0F766E sobre #F3F4F6 | 4,97:1 | 3:1 | ✓ |
| `color.icon.brand.default` | `color.background.brand.subtle` | #0F766E sobre #F1FDFA | 5,25:1 | 3:1 | ✓ |
| `color.icon.brand.default` | `color.background.info.subtle` | #0F766E sobre #EFF6FF | 5,02:1 | 3:1 | ✓ |
| `color.icon.brand.default` | `color.background.success.subtle` | #0F766E sobre #F0FDF4 | 5,22:1 | 3:1 | ✓ |
| `color.icon.brand.default` | `color.background.warning.subtle` | #0F766E sobre #FFF7ED | 5,15:1 | 3:1 | ✓ |
| `color.icon.brand.default` | `color.background.error.subtle` | #0F766E sobre #FEF2F2 | 5,00:1 | 3:1 | ✓ |
| `color.icon.info.default` | `color.background.neutral.default` | #1447E6 sobre #FFFFFF | 6,83:1 | 3:1 | ✓ |
| `color.icon.info.default` | `color.background.neutral.subtle` | #1447E6 sobre #F3F4F6 | 6,20:1 | 3:1 | ✓ |
| `color.icon.info.default` | `color.background.neutral.strong` | #1447E6 sobre #E5E7EB | 5,51:1 | 3:1 | ✓ |
| `color.icon.info.default` | `color.background.neutral.hover` | #1447E6 sobre #F3F4F6 | 6,20:1 | 3:1 | ✓ |
| `color.icon.info.default` | `color.background.neutral.pressed` | #1447E6 sobre #E5E7EB | 5,51:1 | 3:1 | ✓ |
| `color.icon.info.default` | `color.background.neutral.disabled` | #1447E6 sobre #F3F4F6 | 6,20:1 | 3:1 | ✓ |
| `color.icon.info.default` | `color.background.brand.subtle` | #1447E6 sobre #F1FDFA | 6,56:1 | 3:1 | ✓ |
| `color.icon.info.default` | `color.background.info.subtle` | #1447E6 sobre #EFF6FF | 6,27:1 | 3:1 | ✓ |
| `color.icon.info.default` | `color.background.success.subtle` | #1447E6 sobre #F0FDF4 | 6,52:1 | 3:1 | ✓ |
| `color.icon.info.default` | `color.background.warning.subtle` | #1447E6 sobre #FFF7ED | 6,43:1 | 3:1 | ✓ |
| `color.icon.info.default` | `color.background.error.subtle` | #1447E6 sobre #FEF2F2 | 6,24:1 | 3:1 | ✓ |
| `color.icon.success.default` | `color.background.neutral.default` | #00813A sobre #FFFFFF | 4,99:1 | 3:1 | ✓ |
| `color.icon.success.default` | `color.background.neutral.subtle` | #00813A sobre #F3F4F6 | 4,54:1 | 3:1 | ✓ |
| `color.icon.success.default` | `color.background.neutral.strong` | #00813A sobre #E5E7EB | 4,03:1 | 3:1 | ✓ |
| `color.icon.success.default` | `color.background.neutral.hover` | #00813A sobre #F3F4F6 | 4,54:1 | 3:1 | ✓ |
| `color.icon.success.default` | `color.background.neutral.pressed` | #00813A sobre #E5E7EB | 4,03:1 | 3:1 | ✓ |
| `color.icon.success.default` | `color.background.neutral.disabled` | #00813A sobre #F3F4F6 | 4,54:1 | 3:1 | ✓ |
| `color.icon.success.default` | `color.background.brand.subtle` | #00813A sobre #F1FDFA | 4,80:1 | 3:1 | ✓ |
| `color.icon.success.default` | `color.background.info.subtle` | #00813A sobre #EFF6FF | 4,59:1 | 3:1 | ✓ |
| `color.icon.success.default` | `color.background.success.subtle` | #00813A sobre #F0FDF4 | 4,77:1 | 3:1 | ✓ |
| `color.icon.success.default` | `color.background.warning.subtle` | #00813A sobre #FFF7ED | 4,70:1 | 3:1 | ✓ |
| `color.icon.success.default` | `color.background.error.subtle` | #00813A sobre #FEF2F2 | 4,56:1 | 3:1 | ✓ |
| `color.icon.warning.default` | `color.background.neutral.default` | #C43E00 sobre #FFFFFF | 5,20:1 | 3:1 | ✓ |
| `color.icon.warning.default` | `color.background.neutral.subtle` | #C43E00 sobre #F3F4F6 | 4,72:1 | 3:1 | ✓ |
| `color.icon.warning.default` | `color.background.neutral.strong` | #C43E00 sobre #E5E7EB | 4,20:1 | 3:1 | ✓ |
| `color.icon.warning.default` | `color.background.neutral.hover` | #C43E00 sobre #F3F4F6 | 4,72:1 | 3:1 | ✓ |
| `color.icon.warning.default` | `color.background.neutral.pressed` | #C43E00 sobre #E5E7EB | 4,20:1 | 3:1 | ✓ |
| `color.icon.warning.default` | `color.background.neutral.disabled` | #C43E00 sobre #F3F4F6 | 4,72:1 | 3:1 | ✓ |
| `color.icon.warning.default` | `color.background.brand.subtle` | #C43E00 sobre #F1FDFA | 4,99:1 | 3:1 | ✓ |
| `color.icon.warning.default` | `color.background.info.subtle` | #C43E00 sobre #EFF6FF | 4,78:1 | 3:1 | ✓ |
| `color.icon.warning.default` | `color.background.success.subtle` | #C43E00 sobre #F0FDF4 | 4,97:1 | 3:1 | ✓ |
| `color.icon.warning.default` | `color.background.warning.subtle` | #C43E00 sobre #FFF7ED | 4,90:1 | 3:1 | ✓ |
| `color.icon.warning.default` | `color.background.error.subtle` | #C43E00 sobre #FEF2F2 | 4,75:1 | 3:1 | ✓ |
| `color.icon.error.default` | `color.background.neutral.default` | #BF000F sobre #FFFFFF | 6,51:1 | 3:1 | ✓ |
| `color.icon.error.default` | `color.background.neutral.subtle` | #BF000F sobre #F3F4F6 | 5,92:1 | 3:1 | ✓ |
| `color.icon.error.default` | `color.background.neutral.strong` | #BF000F sobre #E5E7EB | 5,26:1 | 3:1 | ✓ |
| `color.icon.error.default` | `color.background.neutral.hover` | #BF000F sobre #F3F4F6 | 5,92:1 | 3:1 | ✓ |
| `color.icon.error.default` | `color.background.neutral.pressed` | #BF000F sobre #E5E7EB | 5,26:1 | 3:1 | ✓ |
| `color.icon.error.default` | `color.background.neutral.disabled` | #BF000F sobre #F3F4F6 | 5,92:1 | 3:1 | ✓ |
| `color.icon.error.default` | `color.background.brand.subtle` | #BF000F sobre #F1FDFA | 6,25:1 | 3:1 | ✓ |
| `color.icon.error.default` | `color.background.info.subtle` | #BF000F sobre #EFF6FF | 5,98:1 | 3:1 | ✓ |
| `color.icon.error.default` | `color.background.success.subtle` | #BF000F sobre #F0FDF4 | 6,22:1 | 3:1 | ✓ |
| `color.icon.error.default` | `color.background.warning.subtle` | #BF000F sobre #FFF7ED | 6,13:1 | 3:1 | ✓ |
| `color.icon.error.default` | `color.background.error.subtle` | #BF000F sobre #FEF2F2 | 5,95:1 | 3:1 | ✓ |

### Iconos inverted sobre fondos fuertes

Colores de delante: `color.icon.**.inverted`. Fondos: grupo `background-strong`. Mínimo 3:1.

| Delante | Fondo | Colores | Contraste | Mínimo | Pasa |
| --- | --- | --- | --- | --- | --- |
| `color.icon.neutral.inverted` | `color.background.neutral.inverted` | #F9FAFB sobre #101828 | 16,98:1 | 3:1 | ✓ |
| `color.icon.neutral.inverted` | `color.background.brand.default` | #F9FAFB sobre #0F766E | 5,23:1 | 3:1 | ✓ |
| `color.icon.neutral.inverted` | `color.background.brand.hover` | #F9FAFB sobre #125E59 | 7,25:1 | 3:1 | ✓ |
| `color.icon.neutral.inverted` | `color.background.brand.pressed` | #F9FAFB sobre #174E4A | 9,03:1 | 3:1 | ✓ |
| `color.icon.neutral.inverted` | `color.background.info.default` | #F9FAFB sobre #1447E6 | 6,53:1 | 3:1 | ✓ |
| `color.icon.neutral.inverted` | `color.background.success.default` | #F9FAFB sobre #00813A | 4,78:1 | 3:1 | ✓ |
| `color.icon.neutral.inverted` | `color.background.warning.default` | #F9FAFB sobre #C43E00 | 4,97:1 | 3:1 | ✓ |
| `color.icon.neutral.inverted` | `color.background.error.default` | #F9FAFB sobre #BF000F | 6,23:1 | 3:1 | ✓ |
| `color.icon.neutral.inverted` | `color.background.error.hover` | #F9FAFB sobre #9F0712 | 7,99:1 | 3:1 | ✓ |
| `color.icon.neutral.inverted` | `color.background.error.pressed` | #F9FAFB sobre #82181A | 9,59:1 | 3:1 | ✓ |
| `color.icon.brand.inverted` | `color.background.neutral.inverted` | #F1FDFA sobre #101828 | 17,04:1 | 3:1 | ✓ |
| `color.icon.brand.inverted` | `color.background.brand.default` | #F1FDFA sobre #0F766E | 5,25:1 | 3:1 | ✓ |
| `color.icon.brand.inverted` | `color.background.brand.hover` | #F1FDFA sobre #125E59 | 7,27:1 | 3:1 | ✓ |
| `color.icon.brand.inverted` | `color.background.brand.pressed` | #F1FDFA sobre #174E4A | 9,06:1 | 3:1 | ✓ |
| `color.icon.brand.inverted` | `color.background.info.default` | #F1FDFA sobre #1447E6 | 6,56:1 | 3:1 | ✓ |
| `color.icon.brand.inverted` | `color.background.success.default` | #F1FDFA sobre #00813A | 4,80:1 | 3:1 | ✓ |
| `color.icon.brand.inverted` | `color.background.warning.default` | #F1FDFA sobre #C43E00 | 4,99:1 | 3:1 | ✓ |
| `color.icon.brand.inverted` | `color.background.error.default` | #F1FDFA sobre #BF000F | 6,25:1 | 3:1 | ✓ |
| `color.icon.brand.inverted` | `color.background.error.hover` | #F1FDFA sobre #9F0712 | 8,02:1 | 3:1 | ✓ |
| `color.icon.brand.inverted` | `color.background.error.pressed` | #F1FDFA sobre #82181A | 9,62:1 | 3:1 | ✓ |
| `color.icon.info.inverted` | `color.background.neutral.inverted` | #EFF6FF sobre #101828 | 16,30:1 | 3:1 | ✓ |
| `color.icon.info.inverted` | `color.background.brand.default` | #EFF6FF sobre #0F766E | 5,02:1 | 3:1 | ✓ |
| `color.icon.info.inverted` | `color.background.brand.hover` | #EFF6FF sobre #125E59 | 6,96:1 | 3:1 | ✓ |
| `color.icon.info.inverted` | `color.background.brand.pressed` | #EFF6FF sobre #174E4A | 8,67:1 | 3:1 | ✓ |
| `color.icon.info.inverted` | `color.background.info.default` | #EFF6FF sobre #1447E6 | 6,27:1 | 3:1 | ✓ |
| `color.icon.info.inverted` | `color.background.success.default` | #EFF6FF sobre #00813A | 4,59:1 | 3:1 | ✓ |
| `color.icon.info.inverted` | `color.background.warning.default` | #EFF6FF sobre #C43E00 | 4,78:1 | 3:1 | ✓ |
| `color.icon.info.inverted` | `color.background.error.default` | #EFF6FF sobre #BF000F | 5,98:1 | 3:1 | ✓ |
| `color.icon.info.inverted` | `color.background.error.hover` | #EFF6FF sobre #9F0712 | 7,67:1 | 3:1 | ✓ |
| `color.icon.info.inverted` | `color.background.error.pressed` | #EFF6FF sobre #82181A | 9,21:1 | 3:1 | ✓ |
| `color.icon.success.inverted` | `color.background.neutral.inverted` | #F0FDF4 sobre #101828 | 16,95:1 | 3:1 | ✓ |
| `color.icon.success.inverted` | `color.background.brand.default` | #F0FDF4 sobre #0F766E | 5,22:1 | 3:1 | ✓ |
| `color.icon.success.inverted` | `color.background.brand.hover` | #F0FDF4 sobre #125E59 | 7,23:1 | 3:1 | ✓ |
| `color.icon.success.inverted` | `color.background.brand.pressed` | #F0FDF4 sobre #174E4A | 9,01:1 | 3:1 | ✓ |
| `color.icon.success.inverted` | `color.background.info.default` | #F0FDF4 sobre #1447E6 | 6,52:1 | 3:1 | ✓ |
| `color.icon.success.inverted` | `color.background.success.default` | #F0FDF4 sobre #00813A | 4,77:1 | 3:1 | ✓ |
| `color.icon.success.inverted` | `color.background.warning.default` | #F0FDF4 sobre #C43E00 | 4,97:1 | 3:1 | ✓ |
| `color.icon.success.inverted` | `color.background.error.default` | #F0FDF4 sobre #BF000F | 6,22:1 | 3:1 | ✓ |
| `color.icon.success.inverted` | `color.background.error.hover` | #F0FDF4 sobre #9F0712 | 7,98:1 | 3:1 | ✓ |
| `color.icon.success.inverted` | `color.background.error.pressed` | #F0FDF4 sobre #82181A | 9,57:1 | 3:1 | ✓ |
| `color.icon.warning.inverted` | `color.background.neutral.inverted` | #FFF7ED sobre #101828 | 16,71:1 | 3:1 | ✓ |
| `color.icon.warning.inverted` | `color.background.brand.default` | #FFF7ED sobre #0F766E | 5,15:1 | 3:1 | ✓ |
| `color.icon.warning.inverted` | `color.background.brand.hover` | #FFF7ED sobre #125E59 | 7,13:1 | 3:1 | ✓ |
| `color.icon.warning.inverted` | `color.background.brand.pressed` | #FFF7ED sobre #174E4A | 8,88:1 | 3:1 | ✓ |
| `color.icon.warning.inverted` | `color.background.info.default` | #FFF7ED sobre #1447E6 | 6,43:1 | 3:1 | ✓ |
| `color.icon.warning.inverted` | `color.background.success.default` | #FFF7ED sobre #00813A | 4,70:1 | 3:1 | ✓ |
| `color.icon.warning.inverted` | `color.background.warning.default` | #FFF7ED sobre #C43E00 | 4,90:1 | 3:1 | ✓ |
| `color.icon.warning.inverted` | `color.background.error.default` | #FFF7ED sobre #BF000F | 6,13:1 | 3:1 | ✓ |
| `color.icon.warning.inverted` | `color.background.error.hover` | #FFF7ED sobre #9F0712 | 7,86:1 | 3:1 | ✓ |
| `color.icon.warning.inverted` | `color.background.error.pressed` | #FFF7ED sobre #82181A | 9,44:1 | 3:1 | ✓ |
| `color.icon.error.inverted` | `color.background.neutral.inverted` | #FEF2F2 sobre #101828 | 16,22:1 | 3:1 | ✓ |
| `color.icon.error.inverted` | `color.background.brand.default` | #FEF2F2 sobre #0F766E | 5,00:1 | 3:1 | ✓ |
| `color.icon.error.inverted` | `color.background.brand.hover` | #FEF2F2 sobre #125E59 | 6,92:1 | 3:1 | ✓ |
| `color.icon.error.inverted` | `color.background.brand.pressed` | #FEF2F2 sobre #174E4A | 8,62:1 | 3:1 | ✓ |
| `color.icon.error.inverted` | `color.background.info.default` | #FEF2F2 sobre #1447E6 | 6,24:1 | 3:1 | ✓ |
| `color.icon.error.inverted` | `color.background.success.default` | #FEF2F2 sobre #00813A | 4,56:1 | 3:1 | ✓ |
| `color.icon.error.inverted` | `color.background.warning.default` | #FEF2F2 sobre #C43E00 | 4,75:1 | 3:1 | ✓ |
| `color.icon.error.inverted` | `color.background.error.default` | #FEF2F2 sobre #BF000F | 5,95:1 | 3:1 | ✓ |
| `color.icon.error.inverted` | `color.background.error.hover` | #FEF2F2 sobre #9F0712 | 7,63:1 | 3:1 | ✓ |
| `color.icon.error.inverted` | `color.background.error.pressed` | #FEF2F2 sobre #82181A | 9,16:1 | 3:1 | ✓ |
