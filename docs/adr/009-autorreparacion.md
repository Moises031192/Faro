# ADR-009 · Qué repara Claude solo y qué decide una persona

- **Estado:** Aceptado
- **Fecha:** 2026-12-23
- **Autor:** Claude, a petición de Moisés ([@Moises031192](https://github.com/Moises031192))
- **Amplía:** [ADR-007](007-fuente-de-verdad.md): antes de actualizar Figma, un cambio
  hecho allí que no está en el código se enseña a una persona

> Un ADR (*Architecture Decision Record*, «registro de decisión») es un documento corto
> que deja por escrito una decisión importante, por qué se tomó y qué implica.

---

## Contexto

`npm run checks` dice qué falla en Faro DS y la auditoría de uso
([`docs/auditoria.md`](../auditoria.md)) dice qué se sale del sistema. Ninguno de los dos
dice quién lo arregla. Sin una regla se cae en uno de estos dos errores:

- **Preguntar por todo**, también por lo que ya está decidido, como el nombre de una prop
  que está en el mapa.
- **Arreglar de más**: elegir un color, cambiar un contrato o borrar algo solo para que el
  check pase.

## Decisión

### 1. La regla de fondo

**Claude solo arregla solo lo que tiene una única respuesta correcta ya escrita** en el
repositorio: en los tokens, en los contratos, en el mapa de props o en un ADR. Si hay dos
respuestas posibles, o ninguna, decide una persona. Esta regla vale también para lo que no
aparece en las listas de abajo.

### 2. Lo que se repara solo

| Qué falla | Cómo se repara | Cuándo deja de ser automático |
| --- | --- | --- |
| Un valor escrito a mano | Se cambia por el token con el mismo valor y el mismo uso | No hay token, solo coincide el valor o encajan varios |
| Una prop con un nombre prohibido | Se cambia por el de [`docs/prop-map.md`](../prop-map.md), en todos los sitios donde aparece | El mapa da más de un nombre posible: `error` puede ser `invalid` o `errorMessage` |
| Falta una historia de Storybook | Se escribe con las variantes y los estados del contrato | Hace falta algo que el contrato no recoge |
| Un archivo generado no está al día | Se vuelve a generar con su comando, nunca a mano | — |
| Figma se ha quedado atrás respecto al código | Se actualiza con las skills `tokens-to-figma` y `components-to-figma` | En Figma hay un cambio que no está en el código (punto 3) |

Cambiar un nombre prohibido por el del mapa no cuenta como cambiar la API (las props con
las que se usa un componente), aunque haya que corregirlo también en el contrato: el
[ADR-005](005-api.md) ya decidió ese nombre. Cualquier otro cambio de la API, sí.

### 3. Lo que decide siempre una persona

Claude lo explica, propone una solución y espera.

| Qué | Por qué no se repara solo |
| --- | --- |
| Crear un token | Es una decisión de diseño nueva |
| Un contraste que falla | Se puede arreglar cambiando el texto, el fondo o el token, y todas cambian lo que se ve |
| Cambiar un contrato o la API de un componente | Afecta a todas las pantallas que lo usan |
| Un cambio hecho en Figma que no está en el código | Puede ser un descuido o una propuesta, y actualizar Figma lo borraría |
| Borrar un componente o marcarlo como `deprecated` (retirado) | Puede romper lo que lo usa. Antes de preguntar, Claude enseña dónde se usa según [`docs/relaciones.json`](../relaciones.json) |
| Fusionar a `main` | Es la última revisión |

En el cambio hecho en Figma, el código sigue mandando (ADR-007). La persona elige entre
llevarlo al código, con su PR, o descartarlo; solo entonces se actualiza Figma.

Lo demás que «Permisos» de [`AGENTS.md`](../../AGENTS.md) deja a una persona, como un ADR
nuevo, no cambia.

### 4. Los hallazgos de la auditoría siguen la misma regla

- **Se repara sola** una imitación (algo hecho a mano que copia un componente) que se cambia
  por el componente **sin cambiar cómo se ve**.
- **El resto lo decide una persona**, también una imitación que al cambiarla se vería
  distinta.

La skill `ds-audit` sigue sin arreglar nada: encuentra y apunta. Reparar es un paso aparte.

### 5. Cómo se repara

- En una rama y con una PR que dice qué se ha reparado y qué respuesta escrita se ha
  seguido.
- Está reparado cuando el mismo check que falló pasa. Nunca se consigue cambiando el check
  ni apuntando una excepción.

## Consecuencias

### Lo que ganamos

- **Las preguntas que llegan a una persona son decisiones de verdad**, no trámites.
- **Nada cambia de aspecto ni de uso sin que alguien lo apruebe.**
- **Los casos nuevos tienen respuesta**, porque la regla de fondo vale fuera de las listas.

### Lo que cuesta

- **Una PR puede quedarse con un check en rojo** mientras espera una decisión, por ejemplo
  por un contraste.
- **«El mismo uso» y «sin cambiar cómo se ve» hay que comprobarlos**: ningún script los
  confirma del todo. Ante la duda, decide una persona.
- **El check `drift` no ve lo que se cambia a mano en Figma**, porque compara con lo
  apuntado la última vez y no abre Figma. Hay que mirarlo en Figma antes de actualizarlo.

### Siguientes pasos

1. Ajustar la skill `ds-a11y-checker`: hoy, si un contraste falla, pide buscar otro token
   que sí llegue, y desde este ADR eso se propone a una persona.
2. Añadir a `tokens-to-figma` y `components-to-figma` el paso de buscar en Figma cambios que
   no están en el código antes de actualizar.

Cualquier cambio de esta decisión se hará con un nuevo ADR que sustituya a este, no
editándolo.
