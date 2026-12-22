# Mapa de props

Este documento fija **cómo se llaman las props** (las opciones que recibe un componente,
como `variant` o `size`) y **sus valores** en todos los componentes de Faro DS. Sirve
para que una persona o un agente de IA escriba siempre el mismo nombre para la misma
idea, sin tener que mirar cada componente.

**Criterio:** en cada caso se elige el nombre que un agente usaría por defecto, sin
conocer Faro DS. Así, lo que sale «a la primera» ya es correcto.

> **Estado: obligatorio** desde el [ADR-005](adr/005-api.md), ampliado por el
> [ADR-006](adr/006-props-de-superficies.md). El ADR-005 sustituye al
> principio 4 del ADR-001 y explica el criterio, las excepciones y quién decide un nombre
> nuevo. `npm run props` comprueba que los componentes y los contratos lo cumplen (ver
> «Cómo se comprueba», al final).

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
| `children` | `text`, `content`, `label` (en un botón o una etiqueta) | Lo que va dentro del componente, entre sus etiquetas: el texto de `Button` y de `Badge`, el cuerpo de `Card` o de `Dialog`. |
| `description` | `subtitle`, `subheading`, `body`, `summary` | Frase corta bajo el título, en `Card`, `Dialog` y `Toast` ([ADR-006](adr/006-props-de-superficies.md)). |
| `action` | `cta`, `actionSlot`, `button` | Un elemento pulsable junto al texto, normalmente un `Button`: a la derecha del título en `Card`, bajo el texto en `Toast` (ADR-006). |
| `footer` | `actions`, `bottom`, `footerContent` | Zona inferior propia, con las acciones o un dato final: en `Card` y `Dialog` (ADR-006). |
| `open` | `isOpen`, `visible`, `isVisible`, `show`, `opened` | `true` si el componente se ve: `Dialog` y `Toast`. Es también el atributo de HTML de `<dialog>` (ADR-006). |
| `onClose` | `onDismiss`, `onHide`, `onOpenChange`, `handleClose` | Se llama cuando la persona pide cerrarlo (Esc, botón de cerrar, fuera del panel, fin del tiempo). El componente no se cierra solo: la pantalla pone `open` a `false` (ADR-006). |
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
| `neutral` | `default`, `gray`, `muted` | Un estado sin significado especial («Disponible», «Nuevo»). Usa los tokens del role `neutral`. Hoy solo en `Badge`. |
| `info` | `informative`, `notice` | Un dato neutro que no pide ninguna acción. Usa los tokens del role `info`. |
| `success` | `positive`, `ok`, `valid` | Algo ha terminado bien o está dentro de su rango. Usa los tokens del role `success`. |
| `warning` | `caution`, `attention`, `alert` | Hay que atenderlo pronto, pero no es urgente. Usa los tokens del role `warning`. |

Esta lista es **cerrada**: `variant` no acepta ningún otro valor. Cada componente usa
solo los que tienen sentido para él: `Button` usa `primary`, `secondary`, `ghost` y
`error`, y `Badge` usa `neutral`, `info`, `success`, `warning` y `error`. Los cuatro de
estado (`info`, `success`, `warning` y `error`) tienen el significado fijo del principio 5
del ADR-001.

**Sinónimos que habían salido en los componentes de Faro DS:** `danger`, en `Button` y en
`Badge` (y en sus contratos), ya sustituido por `error`. `destructive` aparece en el
ADR-001 y en [`docs/audit.md`](audit.md) como nombre que no se debe usar.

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
| `title` | El texto que aparece al dejar el ratón encima. **Excepción:** en `Card`, `Dialog` y `Toast`, `title` es su título visible y sustituye al atributo de HTML; en `Dialog` es además su nombre accesible (ADR-006). |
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

---

## Cómo se comprueba

`npm run props` (el script `scripts/checks/prop-map.mjs`) lee las tablas de este documento y
revisa los componentes y los contratos. También se ejecuta dentro de `npm run lint`.
Falla si:

- una prop propia de un componente (la que declara su archivo de `src/components/`, no la
  que hereda de HTML) o una prop de un contrato tiene un nombre de la columna
  **Prohibido**;
- una prop que recibe un icono de Tabler no se llama `iconStart` ni `iconEnd`;
- un valor de `variant`, en el código o en un contrato, no está en la columna
  **Correcto** de la sección 2.

Que se use bien al montar una pantalla lo comprueba TypeScript: un nombre que el
componente no tiene no compila.

Dos casos no se comprueban solos y se miran al revisar la PR:

- los nombres prohibidos que llevan una aclaración entre paréntesis, como `label` (en un
  botón o una etiqueta), porque son correctos en otro sitio;
- los atributos de HTML de la sección 3, que pueden aparecer como prohibidos en otra fila
  (`type` en `variant`, `title` en `label`) y son correctos con su significado de HTML.

### Cómo se cambia este mapa

- **Añadir un nombre prohibido** a una fila que ya existe: en una PR normal.
- **Cambiar un nombre correcto, añadir una fila o un valor de `variant`**: con un ADR
  nuevo, en la misma PR (ADR-005, «Quién decide un nombre nuevo»).
