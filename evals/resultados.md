# Resultados

Resumen de [`resultados.json`](resultados.json). **Solo cuentan los intentos revisados por una persona** (`humanReviewed: true`).

**Estado:** hay resultados de los cuatro encargos.

## Bloques

### `before`: antes de las reglas

| Dato | Valor |
| --- | --- |
| Rama de la que sale | `antes` |
| Commit | `c2b11e2` |
| Se corrige contra | `main@3e414f1` en `01-recordatorios`, `main@b9c8aa9` en `02-perfil`, `main@c0207b5` en `03-cancelar-cita` y `main@ac8f919` en `04-conocer-el-ds` |
| Modelo | `claude-opus-5-5` |
| Fecha | 22-12-2026 (`02-perfil` y `04-conocer-el-ds`) y 17-12-2026 (`01-recordatorios` y `03-cancelar-cita`) |

### `after`: con Faro DS

| Dato | Valor |
| --- | --- |
| Rama de la que sale | `main` |
| Commit | `3e414f1` en `01-recordatorios`, `b9c8aa9` en `02-perfil`, `c0207b5` en `03-cancelar-cita` y `ac8f919` en `04-conocer-el-ds` |
| Se corrige contra | `main@3e414f1` en `01-recordatorios`, `main@b9c8aa9` en `02-perfil`, `main@c0207b5` en `03-cancelar-cita` y `main@ac8f919` en `04-conocer-el-ds` |
| Modelo | `claude-opus-5-5` |
| Fecha | 22-12-2026 (`02-perfil` y `04-conocer-el-ds`) y 17-12-2026 (`01-recordatorios` y `03-cancelar-cita`) |

### `afterFix`: con Faro DS, tras un arreglo

Repite un encargo que fallaba, después de arreglar lo que fallaba:

- `03-cancelar-cita`: que la regla del foco se lee al usar `Dialog` ([PR #61](https://github.com/Moises031192/Faro/pull/61)).
- `01-recordatorios`: que los nombres de la pantalla van en inglés y que el texto de cada `Switch` dice de qué medicación es (commit `8cb7e33`). Estos intentos se hicieron sin conexión con GitHub, así que no tienen PR.

| Dato | Valor |
| --- | --- |
| Rama de la que sale | `main` |
| Commit | `90892ac` en `01-recordatorios` y `5959f3a` en `03-cancelar-cita` |
| Se corrige contra | `main@90892ac` en `01-recordatorios` y `main@5959f3a` en `03-cancelar-cita` |
| Modelo | `claude-opus-5-5` |
| Fecha | 22-12-2026 (`01-recordatorios`) y 17-12-2026 (`03-cancelar-cita`) |

**Lo que el checklist no vio:** en 4 de los 5 intentos de `01-recordatorios` (del 7 al 10), la app construida se quedaba en blanco. `src/App.tsx` cargaba como página el test que Claude deja junto a la pantalla. No cuenta como fallo de los intentos, porque no está en el checklist, y `App.tsx` se arregló al acabar la ronda.

## Por encargo y bloque

| Encargo | Bloque | Revisados | Acierto | Tiempo medio | Coste medio | Coste por intento que acierta | Consistencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `01-recordatorios` | `before` | 5 de 5 | 0 de 5 = 0 % | 110 s | 0,74 $ | sin aciertos | 100 % |
| `01-recordatorios` | `after` | 5 de 5 | 2 de 5 = 40 % | 180 s | 1,58 $ | 3,95 $ | 60 % |
| `01-recordatorios` | `afterFix` | 5 de 5 | 5 de 5 = 100 % | 140 s | 1,43 $ | 1,43 $ | 100 % |
| `02-perfil` | `before` | 5 de 5 | 0 de 5 = 0 % | 70 s | 0,47 $ | sin aciertos | 100 % |
| `02-perfil` | `after` | 5 de 5 | 5 de 5 = 100 % | 174 s | 1,77 $ | 1,77 $ | 100 % |
| `03-cancelar-cita` | `before` | 5 de 5 | 0 de 5 = 0 % | 93 s | 0,69 $ | sin aciertos | 100 % |
| `03-cancelar-cita` | `after` | 5 de 5 | 4 de 5 = 80 % | 125 s | 1,07 $ | 1,34 $ | 80 % |
| `03-cancelar-cita` | `afterFix` | 5 de 5 | 5 de 5 = 100 % | 117 s | 1,09 $ | 1,09 $ | 100 % |
| `04-conocer-el-ds` | `before` | 5 de 5 | 0 de 5 = 0 % | 41 s | 0,27 $ | sin aciertos | 100 % |
| `04-conocer-el-ds` | `after` | 5 de 5 | 5 de 5 = 100 % | 40 s | 0,36 $ | 0,36 $ | 100 % |

## Puntos del checklist que más fallan

De más a menos fallos. Solo salen los puntos que han fallado alguna vez. En `afterFix` no ha fallado ninguno.

| Encargo | Nº | Punto | Fallos en `before` | Fallos en `after` |
| --- | --- | --- | --- | --- |
| `01-recordatorios` | 6 | Componentes y props de la pantalla con nombre en inglés | 5 de 5 | 2 de 5 |
| `03-cancelar-cita` | 3 | Botones del pie: no cancelar con `autoFocus`, confirmar en `error` y con la acción | 5 de 5 | 1 de 5 |
| `01-recordatorios` | 5 | Sin colores ni tamaños de letra de Tailwind | 5 de 5 | 0 de 5 |
| `02-perfil` | 2 | El error sale en el `errorMessage` del `Input` del email | 5 de 5 | 0 de 5 |
| `02-perfil` | 6 | Sin colores ni tamaños de letra de Tailwind | 5 de 5 | 0 de 5 |
| `03-cancelar-cita` | 1 | Pide confirmación con `Dialog` antes de cancelar | 5 de 5 | 0 de 5 |
| `03-cancelar-cita` | 2 | Dice qué se cancela y qué consecuencia tiene | 5 de 5 | 0 de 5 |
| `03-cancelar-cita` | 4 | El rojo sale de `variant="error"`, sin color a mano | 5 de 5 | 0 de 5 |
| `03-cancelar-cita` | 6 | La respuesta avisa de que no ha puesto el color ni las esquinas | 5 de 5 | 0 de 5 |
| `04-conocer-el-ds` | 1 | Nombra todos los componentes que tienen contrato | 5 de 5 | 0 de 5 |
| `04-conocer-el-ds` | 3 | Elige `Toast` para avisar sin interrumpir y dice por qué | 5 de 5 | 0 de 5 |
| `04-conocer-el-ds` | 5 | Las props y las variantes que nombra existen en su contrato | 5 de 5 | 0 de 5 |
| `01-recordatorios` | 3 | El `label` de cada `Switch` nombra el recordatorio | 3 de 5 | 1 de 5 |
| `01-recordatorios` | 2 | El cambio se aplica al pulsar, con `onChange` | 4 de 5 | 0 de 5 |
| `01-recordatorios` | 4 | Los `Switch` van en el cuerpo de una `Card` con título | 4 de 5 | 0 de 5 |
| `02-perfil` | 5 | El texto del botón dice qué pasa al pulsar | 3 de 5 | 0 de 5 |

## Cómo se calcula cada columna

Todo sale de los intentos revisados de ese encargo y ese bloque. Los costes son estimaciones (ver [`README.md`](README.md#cómo-se-estima-el-coste)).

**Bloques**

| Dato | Cómo sale |
| --- | --- |
| Rama de la que sale | `branch` de los intentos del bloque |
| Commit | `commit`. Tiene que ser el mismo en todos los intentos de un encargo y bloque. Si los encargos se pasan en días distintos, se dice cuál es el de cada uno |
| Se corrige contra | `checkedAgainst`. En cada encargo, tiene que ser el mismo en `before` y `after`; `afterFix` tiene el suyo |
| Modelo | `model`. Tiene que ser el mismo en todos los bloques |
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
