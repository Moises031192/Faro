# Mapa de props

Este documento fija **cómo se llaman las props** (las opciones que recibe un componente,
como `variant` o `size`) y **sus valores** en todos los componentes de Faro DS. Sirve
para que una persona o un agente de IA escriba siempre el mismo nombre para la misma
idea, sin tener que mirar cada componente.

**Criterio:** en cada caso se elige el nombre que un agente usaría por defecto, sin
conocer Faro DS. Así, lo que sale «a la primera» ya es correcto.

> **Estado: propuesta.** Este mapa cambia nombres que hoy fijan el principio 4 del
> [ADR-001](adr/001-alcance.md) (`icon`, `error`, `variant="danger"`) y el punto 2 del
> [ADR-003](adr/003-roles-brand-error.md) (`variant="danger"`). Entra en vigor cuando se
> acepte el ADR que lo respalde. Hasta entonces, los componentes siguen como están.

---

## 1. Vocabulario

Cada fila es una idea. **Correcto** es el único nombre válido; los de **Prohibido** son
los que se suelen escribir por costumbre y no se aceptan.

| Correcto | Prohibido | Notas |
| --- | --- | --- |
| `variant` | `type`, `kind`, `appearance`, `color`, `intent`, `tone` | Peso visual o significado del componente. Sus valores están en la sección 2. `type` queda para el atributo de HTML (sección 3). |
| `size` | `scale`, `dimension`, `small`, `large` | Valores `sm`, `md` y `lg` (o una parte de ellos), nunca `small`, `medium` ni `large`. En `Input` sustituye al atributo `size` de HTML (sección 3). |
| `isLoading` | `loading`, `busy`, `pending`, `isBusy` | `true` mientras se espera una respuesta: muestra la rueda y el componente deja de responder sin perder el foco. |
| `disabled` | `isDisabled`, `inactive`, `isInactive`, `enabled` | El atributo de HTML, sin `is` delante: es el que ya entiende el navegador. |
| `invalid` | `isInvalid`, `hasError`, `error` (como `true`/`false`), `state="error"` | `true` cuando el valor no es válido: pinta el estado de error y pone `aria-invalid` (el aviso que oye el lector de pantalla). |
| `errorMessage` | `error`, `errorText`, `helperText`, `message`, `validationMessage` | Texto que explica el error, bajo el campo. Si hay `errorMessage`, el campo se trata como `invalid`. |
| `onClick` | `onPress`, `onTap`, `onAction`, `handleClick` | Qué pasa al pulsar con el ratón, con Enter o con Espacio. Es el evento de React de siempre. |
| `onSubmit` | `onSend`, `onSave`, `onConfirm`, `handleSubmit` | Qué pasa al enviar un formulario. Va en el `<form>`, no en el botón. |
| `onChange` | `onValueChange`, `onChangeText`, `onUpdate`, `handleChange` | Qué pasa cada vez que cambia el valor. Recibe el evento de React, como en HTML. |
| `label` | `title`, `text`, `caption`, `name` | Etiqueta visible de un campo de formulario, que también es su nombre accesible. En un botón el texto va en `children`. |
| `children` | `text`, `content`, `label` (en un botón o una etiqueta) | Lo que va dentro del componente, entre sus etiquetas: el texto de `Button` y de `Badge`, o el cuerpo de `Card`. |
| `iconStart` | `icon`, `iconLeft`, `leftIcon`, `startIcon`, `iconPosition`, `iconBefore`, `prefixIcon` | Icono delante del texto. Se pasa como componente de Tabler: `iconStart={IconPlus}`, nunca `iconStart="plus"` ni `iconStart={<IconPlus />}`. Se dice «delante» y no «a la izquierda» porque en un idioma que se lee de derecha a izquierda cambia de lado. |
| `iconEnd` | `iconRight`, `rightIcon`, `endIcon`, `iconAfter`, `suffixIcon` | Icono detrás del texto. Se pasa igual que `iconStart`. |

`icon` a secas también queda prohibido: con dos iconos posibles, no dice dónde va.

---

## 2. Valores de `variant`

| Correcto | Prohibido | Notas |
| --- | --- | --- |
| `primary` | `brand`, `main`, `default`, `solid`, `filled`, `cta` | La acción más importante de la pantalla. Usa los tokens del role `brand` (`button.background.brand`, `button.text.brand.inverted`…). |
| `secondary` | `outline`, `outlined`, `bordered`, `neutral` (en un botón) | Una acción normal, con borde. Usa los tokens del role `neutral` (`button.background.neutral`, `button.border.neutral.strong`…). |
| `ghost` | `tertiary`, `text`, `link`, `plain`, `subtle`, `minimal` | Una acción discreta, sin fondo en reposo. Usa los tokens del role `neutral`: solo toma fondo al pasar el ratón o al pulsar. |
| `error` | `danger`, `destructive`, `critical`, `negative` | Un problema que hay que atender o una acción que no se puede deshacer (principio 5 del ADR-001). Usa los tokens del role `error`. Así el valor de la prop y el role de los tokens se llaman igual, y desaparece la traducción `danger` → `error` del ADR-003. |

**Sinónimos que han salido en los componentes de Faro DS:** `danger`, en `Button` y en
`Badge` (y en sus contratos). `destructive` aparece en el ADR-001 y en
[`docs/audit.md`](audit.md) como nombre que no se debe usar.

Los valores de estado de `Badge` (`neutral`, `info`, `success` y `warning`) no cambian y
siguen el significado del principio 5 del ADR-001. Cada uno usa los tokens de su role del
mismo nombre.

---

## 3. Excepciones

### Atributos de HTML que no se renombran

Si una idea ya tiene un atributo de HTML, se usa ese nombre tal cual, aunque no siga las
reglas de arriba. Es lo que espera quien conoce HTML y lo que el componente pasa sin
tocar al elemento de dentro.

| Atributo | Notas |
| --- | --- |
| `type` | En `Button`, `button` por defecto (no `submit`, como en HTML). En `Input`, el tipo de dato: `text`, `email`, `tel`… |
| `name` | Nombre del dato al enviar el formulario. |
| `title` | El texto que aparece al dejar el ratón encima. **Excepción:** en `Card`, `title` es el título visible de la tarjeta y sustituye al atributo de HTML. |
| `id` | Identificador del elemento. `Input` crea uno automático si falta. |
| `value`, `defaultValue` | Valor del campo, controlado por la pantalla o inicial. |
| `placeholder` | Ejemplo dentro del campo. Nunca sustituye a `label`. |
| `href` | Adónde lleva un enlace. |
| `disabled`, `required`, `readOnly`, `checked` | Con su nombre de HTML, sin `is` delante. |
| `autoComplete`, `inputMode`, `min`, `max`, `step`, `maxLength`, `pattern` | Ayudas del navegador para rellenar y validar. |
| `aria-*` (`aria-label`, `aria-labelledby`…) | Nombres para el lector de pantalla. |
| `className` | Clases extra. En una pantalla, solo de colocación (ADR-001, principio 2, regla 5). |
| `size` (solo en `Input`) | **Excepción al revés:** el `size` de HTML (ancho en letras) se sustituye por el `size` de Faro DS (`sm`, `md`, `lg`). |

### Iconos que se pueden quitar, en Figma

En Figma, un icono que se puede quitar lleva **dos propiedades**:

- `iconStart`: el cambio de instancia (*instance swap*), que elige qué icono se ve.
- `iconStart.`: una booleana (sí/no) con el mismo nombre y **un punto al final**, que
  muestra u oculta el icono.

Lo mismo con `iconEnd` e `iconEnd.`. El punto es necesario porque Figma no deja dos
propiedades con el mismo nombre, y así la booleana se encuentra junto al icono que
controla. En el código solo existe `iconStart`: sin icono, la prop simplemente no se
pasa.
