# Resultados

Resumen de [`resultados.json`](resultados.json). **Solo cuentan los intentos revisados por una persona** (`humanReviewed: true`).

**Estado:** todavía no se ha pasado ningún intento. Un guion (—) significa que no hay datos.

## Bloques

### `before`: antes de las reglas

| Dato | Valor |
| --- | --- |
| Rama de la que sale | `antes` |
| Commit | — |
| Se corrige contra | — |
| Modelo | — |
| Fecha | — |

### `after`: con Faro DS

| Dato | Valor |
| --- | --- |
| Rama de la que sale | `main` |
| Commit | — |
| Se corrige contra | — |
| Modelo | — |
| Fecha | — |

## Por encargo y bloque

| Encargo | Bloque | Revisados | Acierto | Tiempo medio | Coste medio | Coste por intento que acierta | Consistencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `01-recordatorios` | `before` | 0 de 5 | — | — | — | — | — |
| `01-recordatorios` | `after` | 0 de 5 | — | — | — | — | — |
| `02-perfil` | `before` | 0 de 5 | — | — | — | — | — |
| `02-perfil` | `after` | 0 de 5 | — | — | — | — | — |
| `03-cancelar-cita` | `before` | 0 de 5 | — | — | — | — | — |
| `03-cancelar-cita` | `after` | 0 de 5 | — | — | — | — | — |
| `04-conocer-el-ds` | `before` | 0 de 5 | — | — | — | — | — |
| `04-conocer-el-ds` | `after` | 0 de 5 | — | — | — | — | — |

## Puntos del checklist que más fallan

De más a menos fallos. Solo salen los puntos que han fallado alguna vez.

| Encargo | Nº | Punto | Fallos en `before` | Fallos en `after` |
| --- | --- | --- | --- | --- |
| — | — | — | — | — |

## Cómo se calcula cada columna

Todo sale de los intentos revisados de ese encargo y ese bloque. Los costes son estimaciones (ver [`README.md`](README.md#cómo-se-estima-el-coste)).

**Bloques**

| Dato | Cómo sale |
| --- | --- |
| Rama de la que sale | `branch` de los intentos del bloque |
| Commit | `commit`. Tiene que ser el mismo en todo el bloque |
| Se corrige contra | `checkedAgainst`. Tiene que ser el mismo en los dos bloques |
| Modelo | `model`. Tiene que ser el mismo en los dos bloques |
| Fecha | El día en que se pasaron los intentos, o el primero y el último. Se escribe a mano: `resultados.json` no la guarda |

**Por encargo y bloque**

| Columna | Cómo se calcula | Ejemplo |
| --- | --- | --- |
| Revisados | Intentos con `humanReviewed: true`, de los `runsPerPrompt` previstos | 5 de 5 |
| Acierto | Intentos con `passed: true` ÷ revisados | 4 de 5 = 80 % |
| Tiempo medio | Suma de `durationSeconds` ÷ revisados | 500 s ÷ 5 = 100 s |
| Coste medio | Suma de `costUsd` ÷ revisados | 1,00 $ ÷ 5 = 0,20 $ |
| Coste por intento que acierta | Suma de `costUsd` de todos los revisados, también los que fallan, ÷ los que aciertan. Si no acierta ninguno, «sin aciertos» | 1,00 $ ÷ 4 = 0,25 $ |
| Consistencia | Intentos con el resultado más repetido (acertar o fallar) ÷ revisados. Dice si Claude responde siempre igual, no si responde bien: 5 fallos de 5 también son un 100 %, así que se lee junto al acierto | 4 aciertos y 1 fallo = 80 % |

**Puntos del checklist que más fallan**

| Columna | Cómo se calcula |
| --- | --- |
| Encargo, Nº y Punto | Los del checklist de [`prompts/`](prompts/), con el punto resumido en pocas palabras |
| Fallos en `before` y en `after` | Intentos revisados en los que ese número no está en `checklistPassed`, de los revisados: «3 de 5» |
| Orden | Por la suma de fallos de los dos bloques. Si empatan, primero el que más falla en `after`, porque es lo que las reglas de hoy no evitan |
