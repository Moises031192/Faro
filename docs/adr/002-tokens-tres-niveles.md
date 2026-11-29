# ADR-002 · Tokens en tres niveles y nombre de los colores

- **Estado:** Propuesto
- **Fecha:** 2026-11-29
- **Amplía:** [ADR-001](001-alcance.md), principio 1 («Todo valor visual sale de un
  token»)

---

## Contexto

El principio 1 del ADR-001 reparte los tokens en **dos capas**:

- **primitive**: los valores en bruto, sin significado.
- **semántica**: los nombres que dicen su papel (`primary`, `surface`, `text-muted`…).
  Según el ADR-001, es la capa que usan los componentes.

Con dos capas, un componente que quiere un color distinto del de los demás solo tiene
dos salidas: cambiar un token semántico, y con él todos los componentes que lo usan, o
escribir el valor a mano, que el principio 1 prohíbe. Además, el ADR-001 no dice cómo se
nombran los tokens semánticos. Sus ejemplos mezclan formas distintas (`primary`,
`text-muted`), y cada persona o agente que añada uno puede inventar la suya.

## Decisión

### Tres niveles

Los tokens pasan a tener tres niveles, cada uno en su bloque de `tokens/tokens.json`:

1. **primitive**: los valores en bruto. Es el único nivel con valores reales.
2. **semantic**: el papel de un valor en la interfaz. Cada token es un alias a un token
   primitive.
3. **component**: lo que usa cada parte de un componente. Cada token es un alias a un
   token semantic.

Cada nivel solo apunta al nivel de abajo: no se saltan niveles, no se apunta a otro
token del mismo nivel y nunca se apunta hacia arriba.

**Cambia respecto al ADR-001:** el código de los componentes deja de usar la capa
semántica y pasa a usar solo sus tokens de component. Todo lo demás del principio 1
sigue igual, también las clases de escala de Tailwind permitidas en las pantallas.

### Formato

Se mantiene DTCG, con estas reglas: cada token lleva `$value` y `$description`; el
`$type` se declara en el grupo y los tokens lo heredan; y los alias se escriben como
`"{ruta.del.token}"`, con la ruta completa desde la raíz del archivo.

### Nombre de los colores

Los tokens de color del nivel semantic se nombran con la fórmula
`[category].[element].[role].[modifier].[state]`, con palabras de listas cerradas. Los
roles son `neutral`, `primary`, `info`, `success`, `warning` y `danger`, y los cuatro de
estado tienen el significado del principio 5 del ADR-001.

El detalle, con las listas de palabras, los ejemplos y la lista de comprobación, vive en
[`tokens/README.md`](../../tokens/README.md). Ese manual se puede ampliar con palabras
nuevas en una PR normal. Un role nuevo, o un cambio de la fórmula o de los niveles,
necesita un ADR nuevo.

## Consecuencias

### Lo que ganamos

- **Cambios con el alcance justo.** Un primitive cambia la paleta, un semantic cambia un
  papel en toda la app y un component cambia solo un componente.
- **Nombres previsibles.** Con la fórmula, quien busca «el texto secundario» sabe que se
  llama `semantic.color.text.neutral.subtle` sin abrir el archivo.

### Lo que cuesta

- **Más tokens.** Cada color de cada componente necesita su token de component, aunque
  muchos apunten al mismo semantic.
- **Una decisión más antes de crear los semantic:** cómo se escriben en DTCG los dos
  valores de cada token, el del modo claro y el del oscuro. Queda pendiente en el manual.
- **Los primitive actuales no cumplen aún la regla del `$description`**: la mayoría solo
  la tienen en su grupo y hay que añadírsela a cada token.

### Siguientes pasos

El paso 1 del ADR-001 («completar `tokens/tokens.json`») pasa a ser:

1. Decidir cómo se escriben el modo claro y el oscuro, y apuntarlo en el manual.
2. Añadir `$description` a cada token primitive.
3. Crear el bloque `semantic` de color siguiendo la fórmula.
4. Crear el bloque `component` de los cuatro componentes actuales.
