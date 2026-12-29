# El servidor MCP de Faro DS

MCP es el protocolo con el que un agente de IA usa herramientas de fuera. Este servidor le da once para consultar Faro DS (qué componentes hay, cómo se usan, qué token toca y si el código que ha escrito cumple las reglas) y una para abrir un ticket cuando algo falla o falta. Así no tiene que adivinar nada.

- **No guarda copias.** Cada herramienta lee, en el momento en que se la llama, los archivos que ya existen. Si cambia un contrato, la siguiente respuesta ya lo lleva.
- **No cambia ningún archivo del repositorio.** Las once que consultan están marcadas como de solo lectura. `ds_create_ticket` está marcada como de escritura, porque abre una Issue en GitHub.

## Cómo se conecta

Hace falta haber ejecutado antes `npm install`.

- **Claude Code** lo encuentra solo, porque lee `.mcp.json`. La primera vez pregunta si te fías de él.
- **Claude Code en otro proyecto**: descarga este repositorio, ejecuta en él `npm install` y conéctalo una vez, con la ruta completa de tu copia:

  ```bash
  claude mcp add --scope user faro-ds -- node /ruta/completa/a/Faro/mcp/server.mjs
  ```

- **Otro agente**: dile que ejecute `node` con la ruta completa de `mcp/server.mjs`. Da igual desde qué carpeta.

`npm run mcp` lo arranca a mano. Se queda esperando a que un agente le hable, así que parece que no hace nada: se cierra con Ctrl + C. Para conectarlo a un agente usa `node mcp/server.mjs` y no `npm run mcp`, que añade a la respuesta líneas que el agente no entiende.

## Las herramientas

| Herramienta | Qué contesta | De dónde lo lee |
| --- | --- | --- |
| `faro_get_index` | Todo lo que hay en Faro DS y dónde está. Es la primera que se llama. | `docs/indice.json` |
| `faro_list_components` | Cada componente, con su propósito, su estado y cómo se importa. | `contracts/`, `metrics/metrics.json` y `src/components/index.ts` |
| `faro_get_contracts` | Los contratos enteros de varios componentes, de una vez. | `contracts/` |
| `faro_get_relations` | De un componente, qué usa y quién lo usa. De un token, qué componentes lo usan. | `docs/relaciones.json` y `tokens/tokens.json` |
| `faro_search_tokens` | El token, su clase de Tailwind y su valor, a partir de palabras normales. | `tokens/tokens.json`, `tokens/README.md` y `docs/tokens.md` |
| `faro_get_prop_map` | Cómo se llaman las props y qué nombres están prohibidos. | `docs/prop-map.md` |
| `faro_get_docs` | Una página de la web de documentación, con su texto y lo que enseñan sus bloques. | `docs-site/paginas/` y lo que lee cada bloque |
| `faro_get_metrics` | La salud de Faro DS, cómo ha cambiado y desde cuándo hay datos. | `metrics/metrics.json` |
| `faro_validate_contract` | Los problemas de un contrato y cómo arreglarlos. | `contracts/contract.schema.json` y los checks `contracts` y `prop-map` |
| `faro_validate_snippet` | Los problemas de un trozo de código y cómo arreglarlos. | `scripts/checks/`, `docs/accesibilidad.md` y `tokens/contrast-pairs.json` |
| `faro_get_done` | Lo que tiene que cumplir todo lo nuevo antes de darlo por terminado. | «Antes de terminar» de `AGENTS.md` |
| `ds_create_ticket` | Abre un ticket y devuelve su número y su enlace. Es la única que escribe. | `contracts/`, `docs/prop-map.md` y los tickets que ya hay en GitHub |

Las instrucciones del servidor le piden al agente que, antes de entregar cualquier código, llame a `faro_get_done` y lo pase por `faro_validate_snippet`.

## Cómo busca un token

Compara las palabras que se le dan con el nombre de cada token, con lo que `tokens/README.md` dice que significa cada parte del nombre (`subtle`, más suave) y con su descripción. No distingue tildes, mayúsculas ni plurales, y no hay ninguna lista de palabras escrita a mano: si una búsqueda no encuentra un token que existe, lo que hay que mejorar es su descripción en `tokens/tokens.json`.

- Si una palabra no sale en ningún token, contesta que no hay ninguno y cuál es la palabra.
- Si ningún token tiene todas las palabras, enseña los más cercanos con `partial: true` y, en `missingWords`, lo que le falta a cada uno.

## Qué revisa `faro_validate_snippet`

Con `kind` se le dice si el código es una pantalla (`screen`, lo normal) o un componente de Faro DS (`component`), porque las reglas no son las mismas.

- **Valores a mano**: colores, medidas y clases que no salen de un token, `style` y el aspecto de un componente cambiado con `className`.
- **Nombres y props**: componentes que no existen, props prohibidas o que no están en el contrato, valores que no se aceptan y props obligatorias que faltan.
- **Librerías**: las que no se pueden usar.
- **Accesibilidad**: botones y campos sin nombre, imágenes e iconos sin texto alternativo, encabezados desordenados, el foco quitado y colores que no pasan el contraste.

Cada problema dice la regla, la línea, qué pasa y cómo se arregla. Un `error` hay que arreglarlo; un `warning` hay que mirarlo, porque puede estar bien. Por ejemplo, `form` en un `Button` no está en su contrato, pero funciona porque es un atributo de HTML. `valid` es `true` cuando no queda ningún error.

Solo ve lo que está escrito. No sabe qué color hay detrás si el fondo lo pone otro archivo, ni si un texto se entiende. Por eso no sustituye a `npm run checks` ni a la lista de `faro_get_done`.

## Los tickets: `ds_create_ticket`

Cualquiera que use Faro DS puede pedir algo hablando con su agente: «crea un ticket: el foco de Button no se ve en Safari». El agente lo abre solo si la persona se lo pide.

Cada ticket es una Issue de GitHub en [Moises031192/Faro](https://github.com/Moises031192/Faro/issues?q=label%3Aticket), se pida desde el proyecto que se pida. **Es pública**: el agente tiene orden de no escribir en ella nombres, datos de salud, contraseñas ni código privado.

**Qué hace falta**: el programa [gh](https://cli.github.com) con la sesión iniciada (`gh auth login`). Basta con una cuenta de GitHub que pueda ver el repositorio.

**Antes de crear nada**, mira dos cosas. Si encuentra algo, da el enlace y no crea el ticket:

- **Si ya existe**, en los contratos. Conoce también los nombres prohibidos: quien pide `danger` descubre que se llama `error`.
- **Si ya hay un ticket igual**, entre los que llevan la etiqueta `ticket`. Si solo se parece, o si es igual pero está cerrado, enseña el enlace y la persona decide: el agente puede volver a llamar con `differentFrom` y los números que la persona ha descartado.

**Qué lleva el ticket**: un título corto, el resumen de la conversación, una tabla con el tipo, el componente, el agente y el modelo, y dos etiquetas: `ticket` y la de su tipo (`no funciona`, `variante`, `mejora` o `componente nuevo`). Si falta alguna etiqueta en el repositorio, la crea.

**Las etiquetas de quien solo puede leer**: GitHub las ignora sin avisar. Por eso las pone después `.github/workflows/tickets.yml`, que lee el tipo de una línea oculta de la descripción. Un tipo nuevo se añade en `tickets.mjs` y ahí.

**Si algo falla** (no hay sesión, no hay permiso, GitHub no contesta), dice el motivo. Solo dice que ha creado el ticket cuando GitHub le devuelve su número.

Todo va por `gh api`, nunca por `gh issue` ni `gh label`: esas usan otra vía (GraphQL) que Claude Code en la nube tiene bloqueada.

## Cómo está hecho

| Archivo | Qué hace |
| --- | --- |
| `server.mjs` | Las herramientas, con su descripción, y las instrucciones para el agente. |
| `leer.mjs` | Lee los archivos en el momento. |
| `buscar.mjs` | El buscador de tokens y de páginas. |
| `revisar.mjs` | Las dos herramientas que revisan. Llama a las reglas de `scripts/checks/`. |
| `documentacion.mjs` | Dibuja las páginas de la documentación con sus bloques y las pasa a texto. |
| `tickets.mjs` | Abre los tickets, después de mirar que no estén repetidos. |
| `test.mjs` | Lo que ejecuta `npm run mcp:test`. |

Para añadir una herramienta, ponla en `HERRAMIENTAS` de `server.mjs`, con una descripción que diga cuándo usarla, y su prueba en `test.mjs`: si falta, `npm run mcp:test` falla. Después, `npm run checks` la apunta en el índice.

```bash
npm run mcp:test
```

Arranca el servidor, llama a cada herramienta, también con cosas que no existen, y comprueba que no ha cambiado ningún archivo. No abre ninguna Issue: para `ds_create_ticket` usa un `gh` de mentira.
