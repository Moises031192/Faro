# ADR-003 · Roles `brand` y `error`, y el anillo de foco sin role

- **Estado:** Propuesto
- **Fecha:** 2026-11-29
- **Cambia:** [ADR-002](002-tokens-tres-niveles.md), la lista de roles y la fórmula para
  nombrar los colores

---

## Contexto

El ADR-002 fija la fórmula `[category].[element].[role].[modifier].[state]` para nombrar
los colores del nivel semantic. Fija también sus roles: `neutral`, `primary`, `info`,
`success`, `warning` y `danger`. Al crear la capa semantic, dos de esos nombres no
encajan:

- **`primary`** describe la importancia de una acción, no el color. El color que pinta
  la acción principal es el de la marca, y también se usa en sitios que no son acciones,
  como un enlace o una zona destacada. `brand` dice mejor de dónde sale.
- **`danger`** habla de peligro, y en una app de salud eso suena más alarmante de lo
  que es casi siempre: un valor fuera de rango o un error al guardar. `error` es más
  calmado y más exacto, en línea con el principio 5 del ADR-001.

Además, la fórmula obliga a que cada color tenga role. El anillo de foco (el borde que
marca el elemento activo al navegar con el teclado) es el mismo en todos los elementos,
así que no tiene un role propio.

## Decisión

1. Los roles de color del nivel semantic pasan a ser **`neutral`, `brand`, `info`,
   `success`, `warning` y `error`**.
   - `brand` sustituye a `primary`, con el mismo significado: el color de la marca,
     para la acción más importante.
   - `error` sustituye a `danger`, con el mismo significado del principio 5 del
     ADR-001: un problema que la persona debe atender o una acción que no se puede
     deshacer.
2. **Las props de los componentes no cambian.** La tabla del principio 4 del ADR-001
   sigue igual: `variant="primary"` y `variant="danger"`. En el nivel component, la
   variante `primary` apunta al role `brand` y la variante `danger`, al role `error`.
3. **`color.border.focus` es la única excepción a la fórmula**: no tiene role, porque
   es el mismo anillo en todos los elementos.

El detalle está en [`tokens/README.md`](../../tokens/README.md).

## Consecuencias

### Lo que ganamos

- **Nombres más exactos y más calmados** en la capa que más se lee.
- **Un anillo de foco único**, que se cambia en un solo token.

### Lo que cuesta

- **Dos vocabularios.** Quien monta una pantalla escribe `variant="danger"` y quien
  crea tokens escribe `error`. La traducción se hace una sola vez, en el nivel
  component.
- **Una excepción en la fórmula**, que hay que recordar al revisar los nombres.
