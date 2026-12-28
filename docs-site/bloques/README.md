# Bloques de la documentación

Un bloque es una pieza que se pone en una página de documentación y **lee sus datos en
directo** de los archivos del repositorio. Así, cuando cambia un contrato, un token o una
métrica, la página cambia sola y nadie tiene que copiar nada.

```mdx
import { DelContrato, EjemploEnVivo } from '../../bloques'

<DelContrato componente="Button" campo="props" />
```

Las páginas de componente las crea la skill
[`create-documentation`](../../.claude/skills/create-documentation/SKILL.md) a partir de
[`componente.mdx`](../plantillas/componente.mdx).

## La lista

| Bloque | Qué enseña | De dónde lee | Dónde se usa |
| --- | --- | --- | --- |
| `DelContrato` | Un campo del contrato: `purpose`, `neverUseFor`, `anatomy`, `props`, `guidelines`, `content` o `a11y`. | El contrato del componente en `contracts/`. Además: en `props`, `docs/figma-map.md` y `figma/components.json`; en `anatomy` y `guidelines`, su código y sus historias; en `guidelines`, también «Errores típicos» de `AGENTS.md`; en `a11y`, los nombres de las reglas de `docs/accesibilidad.md`. | Página de componente. |
| `EjemploEnVivo` | La historia del componente dentro de un marco, con el panel de controles, y el enlace «Abrir en Storybook». | Su historia, en `src/components/<Componente>.stories.tsx`. | Página de componente. |
| `TokensDelComponente` | El token de componente, el semántico al que apunta y el primitivo del que sale. Debajo, el texto que explica por qué. | `tokens` del contrato, `docs/tokens.md` (la clase) y `tokens/tokens.json`. El texto se escribe en la página. | Página de componente. |
| `Decisiones` | Los ADR que afectan al componente, en qué, y su estado. | `docs/adr/` y el contrato, para saber cuáles cita. | Página de componente. |
| `FichaTecnica` | El estado, los enlaces, cada criterio, qué usa y quién lo usa. | `metrics/metrics.json`, `figma/components.json`, `docs/relaciones.json` y, para el código y el `import`, el contrato. | Página de componente. |
| `TablaDeTokens` | Los tokens de un nivel: cada token, una muestra, su valor, su descripción y su clase de Tailwind. | `tokens/tokens.json` y `docs/tokens.md`. | Páginas de Tokens (primitivos, semánticos y de componente). |
| `Metrica` | Una métrica: su valor de hoy y cómo ha cambiado. | `metrics/metrics.json`. | Páginas de Métricas. |
| `TablaDeMetrica` | Una tabla con lo que hay detrás del número: cada componente, cada encargo, cada hallazgo… | `metrics/metrics.json`. | Páginas de Métricas. |
| `VistaPrevia` | Todos los componentes dibujados, con el nombre que lleva a su página. | `contracts/` y la historia `Playground` de cada uno. | Vista general de Componentes. |

## Cómo se usan

| Bloque | Opciones |
| --- | --- |
| `DelContrato` | `componente` y `campo`. En `purpose`, `vista`: `titulo` (el nombre y la definición) o `lista` («Úsalo para»). En `guidelines`, `vista`: `cards` (Do y Don't) o `lista` (combinaciones y errores típicos). En `anatomy`, `historia`: la que se dibuja. |
| `EjemploEnVivo` | `componente` e `historia`, con el nombre con el que se exporta: `Playground`. |
| `TokensDelComponente` | `componente` y, entre las etiquetas, el texto. |
| `Decisiones` y `FichaTecnica` | `componente`. |
| `TablaDeTokens` | `nivel`: `primitive`, `semantic` o `component`. |
| `Metrica` | `nombre`: uno de los de [`metricas.ts`](metricas.ts), como `health.a11y`. |
| `TablaDeMetrica` | `detalle`: `components`, `a11y`, `figma`, `evals`, `ai`, `checks`, `audit`, `brand`, `usage` o `usageFindings`. |
| `VistaPrevia` | Ninguna. |

### Storybook

El ejemplo en vivo y los enlaces abren Storybook en `http://localhost:6006`. Si está en otra
dirección, se dice con la variable de entorno `VITE_STORYBOOK_URL`.

### Los números de la anatomía

El bloque busca cada parte por el atributo `data-part`, con el mismo nombre que en `anatomy`
del contrato: `<span data-part="label">`. Las partes que el código no marca salen como
pendientes. El círculo es casi negro y el número casi blanco porque son los tokens que hay
(`color.background.neutral.inverted` y `color.text.neutral.inverted`).

### Los ejemplos de Do's and don'ts

Una card enseña una historia que ya existe. Se dice en la página con el principio del texto de
la regla y el nombre de la historia; las demás cards salen con el ejemplo pendiente:

```mdx
<DelContrato
  componente="Button"
  campo="guidelines"
  vista="cards"
  ejemplos={{ 'Pon un solo Button primary': 'Variantes' }}
/>
```

### Qué ADR y qué errores típicos salen

- **ADR**: los que nombran al componente en su título o en su apartado «Decisión», y los que
  cita su contrato. Un ADR general que no hace ninguna de las dos cosas no sale.
- **Errores típicos**: los que nombran, entre comillas invertidas, al componente o una de sus
  props, sus valores o sus estados.

## Reglas para cambiar un bloque

- **Nada copiado y nada inventado.** Si falta un dato, se enseña con `Pendiente`, que dice
  cuál es y en qué archivo falta.
- **Solo tokens de Faro DS**, con sus clases, y componentes de `@/components`. Las piezas de
  [`Piezas.tsx`](Piezas.tsx) son de la documentación y no se usan en la app.
- **La lectura va en [`datos.ts`](datos.ts)** y el dibujo, en el archivo del bloque.
- Si cambia lo que enseña o de dónde lee, se actualiza esta página y la tabla de la skill.
