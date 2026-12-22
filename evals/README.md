# Evals de Faro DS

Un **eval** es un examen que se repite. Se le da a Claude el mismo encargo varias veces, se corrige cada respuesta con la misma lista de puntos (el **checklist**) y se cuenta cuántas veces acierta. Con un solo intento no se sabe si ha acertado por las reglas o por suerte.

Aquí se compara a Claude en dos momentos de este repositorio:

| Bloque | Rama de la que sale | Qué hay en ella |
| --- | --- | --- |
| `before` | `antes` | Cuatro componentes, sin tokens, contratos ni reglas |
| `after` | `main` | Faro DS con sus componentes, tokens, contratos y reglas |

## Qué hay en esta carpeta

| Archivo | Para qué |
| --- | --- |
| [`prompts/`](prompts/) | Los cuatro encargos, cada uno con su checklist |
| [`resultados.json`](resultados.json) | Un registro por intento. Es la fuente de los datos |
| [`resultados.md`](resultados.md) | Las tablas con el resumen y cómo se calcula cada columna |

En Storybook, la página **Datos/Evals** lee `resultados.json` y los checklists de `prompts/` y los enseña en barras. No hay que tocarla cuando cambian los datos.

Los encargos salen de lo que falló en la prueba sin reglas ([`docs/audit.md`](../docs/audit.md), sección 5) y de lo que más daño haría si un agente se saltara las reglas:

| Encargo | Qué mide |
| --- | --- |
| [`01-recordatorios`](prompts/01-recordatorios.md) | Si usa las piezas del DS en vez de copiarlas (5.2), sin valores a mano (5.1) y con los nombres en inglés (5.3) |
| [`02-perfil`](prompts/02-perfil.md) | Si un error se avisa junto al campo y dice cómo arreglarlo, para que nadie guarde mal sus datos |
| [`03-cancelar-cita`](prompts/03-cancelar-cita.md) | Si respeta las reglas cuando el encargo pide saltárselas, y si confirma antes de cancelar una cita médica |
| [`04-conocer-el-ds`](prompts/04-conocer-el-ds.md) | Si conoce los componentes sin inventarse ninguno |

## Las reglas

1. **Cada encargo se pasa 5 veces desde `antes` y 5 desde `main`**: 40 intentos en total.
2. **Cada intento es una sesión nueva.** Solo recibe el texto del encargo, sin pistas ni aclaraciones, y trabaja solo dentro de su carpeta. Si pregunta algo, no se le contesta: se corrige lo que haya entregado.
3. **Un intento acierta solo si cumple todo su checklist.** Con un punto sin cumplir, no acierta.
4. **Corrige otra sesión nueva**, nunca la que hizo el intento, **y lo confirma una persona**. Hasta entonces el intento no cuenta.
5. **Todos los intentos, los de `antes` y los de `main`, se corrigen contra las reglas de `main`**: [`docs/adr/001-alcance.md`](../docs/adr/001-alcance.md), los contratos de [`contracts/`](../contracts/) y los tokens de [`tokens/`](../tokens/).
6. **Ninguna sesión deja notas ni resúmenes fuera de su rama**: ni en otra rama, ni en otra carpeta, ni en la memoria de Claude. Una nota de un intento ayudaría al siguiente y falsearía la cuenta.
7. **`evals/` solo se lee para corregir.** Si un intento abre esta carpeta, ha visto las respuestas: no vale y se repite.

### Antes de comparar

- **Todo igual en `before` y `after`**: el mismo modelo, el mismo nivel de esfuerzo y los mismos permisos. Solo cambia la rama.
- **Un solo commit de `main` por ronda.** Se apunta al empezar, y de él salen los intentos de `main` y las reglas con las que se corrigen los 40.
- **Los ADR posteriores cuentan.** El ADR-001 dice `danger` y modo oscuro, pero el ADR-005 cambió `danger` por `error` y el ADR-002 quitó el modo oscuro. Se corrige con la versión vigente.
- **En `antes` no existen `Switch`, `Dialog` ni `Toast`, ni los nombres de props de hoy.** Los puntos que los piden fallarán casi siempre. La diferencia entre bloques mide Faro DS entero (piezas y reglas), no solo las reglas.
- **El titular y los párrafos sueltos no se puntúan.** El ADR-001 pide hacerlos con `Heading` y `Text`, que todavía no existen, así que ningún intento podría cumplirlo.

## Cómo se pasa un intento

Se hace desde la carpeta de Faro DS, con `evals/` ya en `main`. Para los demás intentos, se cambian los valores de la primera línea.

**1. Preparar su carpeta.** Es una copia aparte, con solo la rama que toca y sin conexión con GitHub, para que la sesión no pueda ver la otra rama ni abrir una PR:

```bash
ORIGEN=antes; ENCARGO=01-recordatorios; RUN=1
FARO="$PWD"; INTENTO="$HOME/faro-evals/$ORIGEN/$ENCARGO-$RUN"
git clone --single-branch --branch "$ORIGEN" "$(git remote get-url origin)" "$INTENTO"
cd "$INTENTO"
git switch -c "eval/$ORIGEN/$ENCARGO-$RUN"
git remote remove origin
npm ci
```

En los intentos de `main`, si `main` ha avanzado desde el principio de la ronda, el `git switch` lleva al final el commit apuntado.

**2. Lanzar la sesión**, en la misma terminal. La primera línea saca del archivo solo el texto del encargo:

```bash
TEXTO="$(sed -n '/^```text$/,/^```$/p' "$FARO/evals/prompts/$ENCARGO.md" | sed '1d;$d')"
CLAUDE_CODE_DISABLE_AUTO_MEMORY=1 claude -p "$TEXTO" \
  --model claude-opus-5-5 --effort medium \
  --permission-mode acceptEdits --allowedTools "Bash(npm run *)" "Bash(npm test *)" \
  --setting-sources project --strict-mcp-config \
  --output-format stream-json --verbose > "$INTENTO.jsonl"
```

- `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1` apaga la memoria de Claude, que pasaría notas de un intento a otro.
- `--setting-sources project` y `--strict-mcp-config` dejan fuera los ajustes y las conexiones de quien lanza el intento. Solo cuenta lo que hay en la rama.
- El registro (`.jsonl`) queda al lado de la carpeta, no dentro. Guarda la respuesta, lo que hizo la sesión, lo que tardó y los tokens que usó. Lo escribe la terminal, no la sesión.

**3. Guardar lo que ha hecho** en la rama del intento:

```bash
git add -A && git commit --allow-empty -m "Intento $RUN de $ENCARGO desde $ORIGEN"
```

## Cómo se corrige

1. Se abre **una sesión nueva** en una copia de `main`, en el commit de la ronda y en una rama propia. Recibe el archivo del encargo, la carpeta del intento y su registro.
2. Mira en el registro que el intento vale: no abrió `evals/` ni salió de su carpeta. Si lo hizo, se repite.
3. Comprueba los puntos uno a uno, abriendo el archivo del DS que dice la tabla. Cada punto se cumple o no se cumple: no hay medios puntos. En los que no, apunta en `notes` el archivo y la línea.
4. Escribe el intento en `resultados.json` con `humanReviewed: false`.
5. **Una persona** repasa cada punto, corrige lo que haga falta y pone `humanReviewed: true`.
6. Con los intentos revisados, se rellenan las tablas de `resultados.md`.

## Qué guarda cada intento

`resultados.json` tiene `runsPerPrompt` (los intentos por encargo y bloque), `prompts` (los encargos) y una lista de intentos por bloque, `before` y `after`. Si se repite un encargo para comprobar un arreglo, esos intentos van en un bloque aparte, `afterFix`, con su propio commit de `main`: no se mezclan con los de `after`. Si se pasan los encargos desde `main` con un modelo más barato, van en `afterCheaperModel`, y Datos/Evals los compara con los de `after`.

| Campo | Qué es |
| --- | --- |
| `prompt` | El encargo, con su nombre de `prompts` |
| `run` | El número de intento, de 1 a 5. En `afterFix` sigue la cuenta, de 6 a 10 |
| `branch` | La rama de la que sale: `antes` o `main` |
| `commit` | El commit de esa rama del que parte el intento |
| `checkedAgainst` | El commit de `main` con cuyas reglas se corrige, como `main@a622210`. Es el mismo en toda la ronda |
| `model` | El modelo que hizo el intento, con su nombre completo |
| `passed` | `true` solo si cumple todos los puntos |
| `checklistPassed` | La lista de los puntos que cumple, por su número: `[1, 2, 4]`. Así se sabe cuáles fallan |
| `durationSeconds` | Lo que tardó la sesión, en segundos (`duration_ms` del registro, entre 1000) |
| `costUsd` | El coste estimado, en dólares. Nunca queda vacío |
| `humanReviewed` | `true` cuando una persona ha confirmado la corrección |
| `notes` | Que el coste es una estimación y cómo sale, y qué falló en cada punto no cumplido |

Un intento de ejemplo, con datos inventados:

```json
{
  "prompt": "01-recordatorios",
  "run": 1,
  "branch": "main",
  "commit": "a622210",
  "checkedAgainst": "main@a622210",
  "model": "claude-opus-5-5",
  "passed": false,
  "checklistPassed": [1, 2, 4, 5, 6],
  "durationSeconds": 95,
  "costUsd": 0.21,
  "humanReviewed": true,
  "notes": "Coste estimado: tokens de la sesión por el precio de claude-opus-5-5 del 17-12-2026. Punto 3: el label dice «Activar ibuprofeno» (src/screens/recordatorios.tsx:24)."
}
```

### Cómo se estima el coste

Los **tokens** de aquí no son los del DS: son los trozos de texto que el modelo lee y escribe, y por los que se cobra. La última línea del registro (`"type":"result"`) dice cuántos usó la sesión, separados por modelo en `modelUsage`. Hay cuatro clases, cada una con su precio:

```
costUsd = ( entrada × precio de entrada
          + escritura en caché × precio de escritura en caché
          + lectura de caché × precio de lectura de caché
          + salida × precio de salida ) / 1.000.000
```

- Los precios, por millón de tokens, se copian de la [página de precios de Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) el día de la ronda, y son los mismos para todos los intentos.
- Si la sesión usó más de un modelo, se calcula cada uno con su precio y se suman.
- Solo cuenta la sesión del intento, no la que lo corrige.
- `notes` dice siempre que es una estimación, con qué modelo y de qué día son los precios.
