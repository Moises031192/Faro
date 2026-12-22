# Estado de los componentes

Archivo generado por npm run checks (scripts/checks.mjs). No lo edites a mano: si un estado
no es el que esperabas, se arregla lo que falla. Las reglas están en
docs/adr/008-estado-de-componentes.md.

draft: falla algún criterio. beta: cumple los cinco. stable: es beta y además está en Figma,
alineado con el código. deprecated: se ha decidido retirarlo; es el único que se pone a mano,
con el campo deprecated de su contrato.

✅ cumple, ❌ no cumple y — no cuenta (ningún eval usa el componente).

| Componente | Estado | Contrato | Historias y test | Solo tokens | Accesibilidad | Evals | Figma |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Badge | beta | ✅ | ✅ | ✅ | ✅ | — | ❌ |
| Button | beta | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Card | draft | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Dialog | beta | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Input | beta | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Switch | draft | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Textarea | beta | ✅ | ✅ | ✅ | ✅ | — | ❌ |
| Toast | beta | ✅ | ✅ | ✅ | ✅ | — | ❌ |

## Qué falta

| Componente | Qué falta |
| --- | --- |
| Badge | Figma: Todavía no está en Figma. |
| Button | Figma: «size» empieza en «sm» en Figma y en «md» en el mapa. El orden en Figma es iconStart, iconStart., iconEnd, iconEnd., children., children, variant, size, isLoading, fullWidth, disabled, state y en el mapa variant, size, iconStart, iconStart., iconEnd, iconEnd., isLoading, fullWidth, children., children, disabled, state. |
| Card | Evals: El eval 01-recordatorios acierta 2 de 5. Figma: Todavía no está en Figma. |
| Dialog | Figma: Todavía no está en Figma. |
| Input | Figma: Todavía no está en Figma. |
| Switch | Evals: El eval 01-recordatorios acierta 2 de 5. Figma: Su contrato cambió (22/12/2026) después de pasarlo a Figma (15/12/2026). |
| Textarea | Figma: Todavía no está en Figma. |
| Toast | Figma: Todavía no está en Figma. |

## Qué mira cada columna

| Columna | Qué mira |
| --- | --- |
| Contrato | Su ficha de contracts/ cumple el esquema y dice lo mismo que el código (check contracts). |
| Historias y test | Alguna historia enseña cada variante, cada tamaño y cada estado, y su test pasa. |
| Solo tokens | Ningún color ni medida escritos a mano: todo sale de sus tokens (check raw-values). |
| Accesibilidad | Contraste, recorrido con teclado y revisión automática de todas sus historias (check accesibilidad). |
| Evals | Los encargos de evals/ que lo usan aciertan 5 de 5 en su última ronda desde main. |
| Figma | Está en Figma con las mismas propiedades y no ha cambiado desde que se pasó (check drift). |
