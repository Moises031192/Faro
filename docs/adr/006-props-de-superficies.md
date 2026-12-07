# ADR-006 · Props compartidas de Card, Dialog y Toast

- **Estado:** Propuesto (pasa a Aceptado al aprobar la PR que lo crea)
- **Fecha:** 2026-12-07
- **Autor:** Claude, a petición de Moisés ([@Moises031192](https://github.com/Moises031192))
- **Amplía:** [ADR-005](005-api.md): añade cinco ideas compartidas a
  [`docs/prop-map.md`](../prop-map.md) y extiende a `Dialog` y `Toast` la excepción de
  `title` que hoy solo tiene `Card`

> Un ADR (*Architecture Decision Record*, «registro de decisión») es un documento corto
> que deja por escrito una decisión importante, por qué se tomó y qué implica.

---

## Contexto

Faro DS añade dos componentes que se abren encima de la pantalla: `Dialog` (una ventana
que pide atención) y `Toast` (un aviso breve). Los dos necesitan ideas que hasta ahora
solo tenía `Card` o que no tenía ningún componente:

| Idea | Quién la necesita |
| --- | --- |
| Título visible | `Card`, `Dialog`, `Toast` |
| Frase corta bajo el título | `Card`, `Dialog`, `Toast` |
| Pie con las acciones | `Card`, `Dialog` |
| Una acción junto al texto | `Card`, `Toast` |
| Si se ve o no | `Dialog`, `Toast` |
| Qué pasa cuando la persona pide cerrarlo | `Dialog`, `Toast` |

Según el ADR-005, punto 4, una prop que usan dos o más componentes es una **idea
compartida** y entra en el mapa con un ADR. Un agente no puede inventar su nombre.

Además, `title` es un atributo de HTML (el texto que aparece al dejar el ratón encima).
El ADR-005, punto 3, deja reutilizarlo con otro significado si el componente lo quita
de sus props y se apunta en el mapa, y hoy solo lo hace `Card`.

## Decisión

### 1. Cinco ideas nuevas en el mapa

Con el criterio del ADR-005 (el nombre que un agente usaría por defecto, el más habitual
en React y en las librerías de componentes):

| Correcto | Prohibido | Qué es |
| --- | --- | --- |
| `description` | `subtitle`, `subheading`, `body`, `summary` | Frase corta bajo el título. |
| `action` | `cta`, `actionSlot`, `button` | Un elemento pulsable junto al texto, normalmente un `Button`. |
| `footer` | `actions`, `bottom`, `footerContent` | Zona inferior con las acciones o un dato final. |
| `open` | `isOpen`, `visible`, `isVisible`, `show`, `opened` | `true` si el componente se ve. Es también el atributo de HTML de `<dialog>`. |
| `onClose` | `onDismiss`, `onHide`, `onOpenChange`, `handleClose` | Se llama cuando la persona pide cerrarlo. La pantalla pone `open` a `false`. |

`open` y `onClose` van juntos: el componente no se cierra solo, **pide** cerrarse y la
pantalla decide. Es el patrón de la mayoría de librerías de React y el que usa el
evento `close` de `<dialog>`.

### 2. `title` es el título visible en Card, Dialog y Toast

Los tres quitan el atributo `title` de HTML de sus props y lo usan como su título
visible. En `Dialog` es además su nombre accesible (`aria-labelledby`).

### 3. Lo que no entra en el mapa

`duration` (milisegundos hasta que `Toast` se cierra solo) y `headingLevel` (`Card`) son
props de un solo componente: se nombran con el mismo criterio, pero no entran en el
mapa hasta que otro componente las necesite (ADR-005, punto 4).

## Consecuencias

### Lo que ganamos

- **Los nombres de siempre.** Quien ha usado cualquier librería de diálogos escribe
  `open`, `onClose`, `title` y `description` sin mirar la documentación.
- **Card no cambia.** Ya usaba `title`, `description`, `action` y `footer`.
- **`npm run props` lo comprueba**, porque lee las filas nuevas del mapa.

### Lo que cuesta

- **`title` tiene dos significados** según el componente: título visible en `Card`,
  `Dialog` y `Toast`, y el texto al dejar el ratón encima en el resto. Queda apuntado en
  la sección 3 del mapa.
- **`footer` y `action` parecen la misma idea.** La diferencia: `action` va junto al
  texto (a la derecha del título en `Card`, bajo el texto en `Toast`) y `footer` es una
  zona propia al final.
