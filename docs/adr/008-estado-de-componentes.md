# ADR-008 · El estado de cada componente se calcula

- **Estado:** Propuesto
- **Fecha:** 2026-12-22
- **Autor:** Claude, a petición de Moisés ([@Moises031192](https://github.com/Moises031192))

> Un ADR (*Architecture Decision Record*, «registro de decisión») es un documento corto
> que deja por escrito una decisión importante, por qué se tomó y qué implica. Este fija
> qué estados puede tener un componente y de dónde sale cada uno.

---

## Contexto

[`docs/componentes.md`](../componentes.md) dice qué cumple cada componente con una tabla
de ✅ y ❌ que se rellena a mano. Eso deja dos problemas:

1. **La tabla puede quedarse vieja.** Si alguien cambia un componente y no la revisa,
   sigue diciendo ✅ aunque ya no sea verdad.
2. **No dice si un componente está listo para usarse.** Hay que leer seis columnas y
   sacar la conclusión, y los evals (los encargos que miden si Claude acierta con
   Faro DS) no aparecen en ninguna.

## Decisión

### 1. El estado se calcula, nunca se edita a mano

El estado sale de comprobar los archivos del repositorio. Si no es el que se esperaba, se
arregla lo que falla, no el estado. La única excepción es `deprecated`.

### 2. Hay cuatro estados

| Estado | Cuándo lo tiene | Quién lo pone |
| --- | --- | --- |
| `draft` | El componente existe, pero falla algún criterio de `beta` | Se calcula |
| `beta` | Cumple los cinco criterios del punto 3 | Se calcula |
| `stable` | Es `beta` y además está en Figma, alineado con el código | Se calcula |
| `deprecated` | Se ha decidido retirarlo y no debe usarse en nada nuevo | Una persona, a mano |

`deprecated` manda sobre el estado calculado: un componente retirado sigue retirado
aunque cumpla todo lo demás.

### 3. Los cinco criterios de `beta`

| Nº | Criterio | Contra qué se comprueba |
| --- | --- | --- |
| 1 | **Contrato** completo, y el código coincide con él | [`contracts/contract.schema.json`](../../contracts/contract.schema.json) y el archivo del componente en `src/components/` |
| 2 | **Historias** de Storybook de todas sus variantes y estados, y **test** de su lógica | Los `*.stories.tsx` y `*.test.tsx` de `src/components/`, comparados con el contrato |
| 3 | **Solo tokens**, sin valores escritos a mano | Principio 1 del [ADR-001](001-alcance.md) |
| 4 | **Accesibilidad** | [`docs/accesibilidad.md`](../accesibilidad.md) |
| 5 | **Evals**: si algún encargo de [`evals/prompts/`](../../evals/prompts/) usa el componente, ese eval acierta | [`evals/resultados.json`](../../evals/resultados.json) |

**Un eval acierta cuando aciertan los 5 intentos (5 de 5) de su última ronda hecha desde
`main`**, revisados por una persona. Con un solo fallo, no acierta. Las rondas anteriores y
las hechas desde `antes` no cuentan.

Si ningún eval usa el componente, el criterio 5 no cuenta: ni suma ni resta. Los otros
cuatro se cumplen siempre.

### 4. `stable` se pierde si Figma se queda atrás

Si el código cambia y Figma no, el componente **vuelve a `beta`** hasta que se pase otra
vez con la skill `components-to-figma`. Se arregla actualizando Figma, porque manda el
código ([ADR-007](007-fuente-de-verdad.md)).

Lo mismo vale hacia abajo: si un componente `beta` o `stable` deja de cumplir uno de los
cinco criterios, vuelve a `draft`.

## Consecuencias

### Lo que ganamos

- **El estado dice la verdad.** Nadie puede dar por bueno un componente que no cumple, ni
  olvidarse de bajarlo cuando deja de cumplir.
- **Se sabe qué falta.** Un `draft` siempre tiene detrás un criterio concreto que falla.
- **Los evals cuentan.** Un componente que Claude usa mal no pasa de `draft`, aunque su
  código esté bien.

### Lo que cuesta

- **Un componente puede bajar sin que nadie lo toque**, por ejemplo si un eval nuevo que
  lo usa no acierta.
- **Un solo intento fallido deja en `draft` a todos los componentes de ese eval**, aunque
  el fallo no sea de ninguno en concreto. Para salir hay que arreglar la causa y repetir la
  ronda entera.
- **Cada cambio de código pide pasar otra vez el componente a Figma** para seguir en
  `stable`.
- **Hay que construir el cálculo.** Hoy no existe. Hasta entonces, la tabla de
  `docs/componentes.md` se sigue rellenando a mano y ningún componente tiene estado.

### Por decidir antes de calcularlo

1. **Qué componentes usa cada eval.** No vale con buscar su nombre en el encargo:
   `02-perfil` nombra `Toast` y `Dialog` para decir que ahí no van, y `04-conocer-el-ds`
   los nombra todos porque es una pregunta, no una pantalla.
2. **Dónde se escribe `deprecated`.** Si va en el contrato, hay que añadir un campo a su
   esquema, que hoy no lo admite.
3. **Cómo se sabe que Figma está alineado.** `figma/components.json` guarda la fecha de la
   última vez que se pasó cada componente (`syncedAt`). Falta decir con qué se compara:
   solo con su código, o también con su contrato, sus historias y sus tokens.

### Siguientes pasos

1. Cerrar los tres puntos anteriores.
2. Crear el script que calcula el estado.
3. Hacer que `docs/componentes.md` muestre el estado calculado, y quitar de ese archivo, de
   la página «Estado» de Storybook y de las skills la instrucción de editarlo a mano.

Cualquier cambio de esta decisión se hará con un nuevo ADR que sustituya a este, no
editándolo.
