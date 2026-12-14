# ADR-007 · La fuente de verdad: los tokens y los contratos mandan

- **Estado:** Aceptado
- **Fecha:** 2026-12-14
- **Autor:** Claude, a petición de Moisés ([@Moises031192](https://github.com/Moises031192))

> Un ADR (*Architecture Decision Record*, «registro de decisión») es un documento corto
> que deja por escrito una decisión importante, por qué se tomó y qué implica.

---

## Contexto

Faro DS ya vive en cuatro sitios:

| Sitio | Qué tiene |
| --- | --- |
| `tokens/tokens.json` | Todos los valores visuales con su nombre (ADR-002) |
| `contracts/` | Qué hace cada componente: sus props, variantes, estados y reglas de uso |
| Figma ([Faro-DS](https://www.figma.com/design/qTaqhE09WARDyRDbdUSxtg/Faro-DS)) | Las variables, los estilos y la página Fundamentos, pasados con la skill `tokens-to-figma` |
| Storybook | Las historias de cada componente, para verlo y revisarlo |

Con cuatro sitios, tarde o temprano uno dirá algo distinto de los otros: un color
retocado a mano en Figma, una variante dibujada que el código no tiene, una historia que
enseña un estado que el contrato no recoge. Si no está decidido cuál manda, cada
diferencia se convierte en una discusión, y quien diseña y quien programa acaban
trabajando con valores distintos.

## Decisión

1. **Los tokens y los contratos son la fuente de verdad.** `tokens/tokens.json` manda en
   los valores y los nombres visuales; `contracts/` manda en lo que hace cada componente.
   Un cambio de diseño se decide y se hace ahí primero, con su PR.
2. **Figma y Storybook son reflejos.** Enseñan lo que dicen los tokens y los contratos,
   y no añaden nada propio: ni valores, ni nombres, ni variantes, ni estados que no estén
   en el código.
3. **Si Figma y los tokens no coinciden, se actualiza Figma, no los tokens.** Se vuelve a
   pasar con la skill `tokens-to-figma`, que pone cada variable con el valor y el nombre
   del código. Lo mismo con Storybook: si una historia no coincide con su contrato, se
   corrige la historia (o el componente, si es él quien incumple el contrato).
4. **Si en Figma hace falta algo que el código no tiene**, como un color o una variante
   nueva, no se crea en Figma: se propone en el código (un token nuevo o un cambio de
   contrato, que decide una persona según AGENTS.md) y, cuando se acepta, se pasa a
   Figma.
5. **Cuándo se vuelve a pasar a Figma:** cada vez que cambia `tokens/tokens.json`. La
   fecha de la última vez queda en `syncedAt` de `figma/variables.json`.

## Consecuencias

### Lo que ganamos

- **Una sola respuesta a «¿cuál vale?».** Ante cualquier diferencia, vale el código, sin
  discutirlo.
- **Quien diseña y quien programa usan los mismos valores y los mismos nombres**, porque
  Figma siempre se rehace desde los tokens.
- **Los cambios dejan rastro.** Todo cambio de diseño pasa por una PR, con su revisión y
  su historia.

### Lo que cuesta

- **No se puede probar un valor nuevo directamente en Figma y darlo por bueno.** Se
  puede explorar en un archivo aparte, pero para que entre en Faro DS hay que llevarlo
  al código.
- **Volver a pasar los tokens es un paso más** cada vez que cambian. Hoy lo hace la
  skill `tokens-to-figma`; no hay un script que avise solo si Figma se queda atrás.
- **Los componentes de Figma aún no existen.** Este ADR también les aplica cuando se
  pasen con la skill `components-to-figma`.
