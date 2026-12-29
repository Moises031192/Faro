# El servidor MCP de Faro DS

## Cómo se consume este DS

Son tres pasos. El primero se hace una vez; los otros dos funcionan solos.

### 1. Preparar el proyecto

En la carpeta del proyecto que va a usar Faro DS:

```bash
npx --allow-git=root github:Moises031192/Faro init
```

Instala Faro DS, conecta el MCP, le explica al agente cómo se trabaja y añade la revisión de cada PR. Al terminar dice qué ha hecho y si queda algo a mano. Sube esos cambios al repositorio del proyecto.

### 2. Pedir las cosas con normalidad

Abre Claude Code en esa carpeta y pide lo que necesites: «haz la pantalla de mis citas». No hay que nombrar Faro DS: el agente consulta el MCP él solo, porque lo dice el `AGENTS.md` del proyecto. Para pedir algo que falta o avisar de un fallo, díselo también: «crea un ticket».

### 3. La garantía

Un agente se puede olvidar de consultar el MCP. Por eso, en cada PR del proyecto se pasa `faro-ds check`, que revisa todas las pantallas con las mismas reglas, accesibilidad incluida. Si algo no cumple, la PR sale en rojo y dice en qué línea y cómo se arregla.

Para que nadie pueda fusionar una PR en rojo, hay que marcar esa revisión como obligatoria en GitHub: en el repositorio del proyecto, **Settings → Rules → Rulesets**, una regla para `main` con **Require status checks to pass** y `ds-check`.

## Qué es el servidor MCP

MCP es el protocolo con el que un agente de IA usa herramientas de fuera. Este servidor le da once para consultar Faro DS (qué componentes hay, cómo se usan, qué token toca y si el código que ha escrito cumple las reglas) y una para abrir un ticket cuando algo falla o falta. Así no tiene que adivinar nada.

- **No guarda copias.** Cada herramienta lee, en el momento en que se la llama, los archivos que ya existen. Si cambia un contrato, la siguiente respuesta ya lo lleva.
- **No cambia ningún archivo del repositorio.** Las once que consultan están marcadas como de solo lectura. `ds_create_ticket` está marcada como de escritura, porque abre una Issue en GitHub.

## Cómo se conecta

Hace falta tener [Node](https://nodejs.org) 22.12 o más nuevo, el programa con el que se ejecuta. Trae `npx`, que descarga Faro DS de GitHub y lo ejecuta sin instalar nada más.

`--allow-git=root` da permiso a npm para descargar algo de GitHub. Desde npm 12 es obligatorio; en las versiones anteriores no hace falta, pero no molesta.

### En este repositorio

Ejecuta `npm install` y abre Claude Code. Encuentra el servidor solo, porque lee `.mcp.json`, y la primera vez pregunta si te fías de él.

En una sesión de Claude Code en la nube no hay que instalar nada: `arrancar.mjs` instala las dependencias si faltan. La primera conexión tarda un poco más, y por eso `.claude/settings.json` le da a Claude Code tres minutos de espera (`MCP_TIMEOUT`) en vez de los 30 segundos de siempre. La sesión tiene que llevar un solo repositorio: con varios, la nube no lee `.mcp.json`.

### Desde el repositorio de otro producto

- **Para trabajar con Faro DS en ese producto**, usa `init`, el paso 1 de arriba. Quien se descargue después el proyecto solo tiene que ejecutar `npm install`.
- **Solo para consultarlo**, sin instalar nada en el proyecto, ejecuta esto una vez. Vale para todas tus carpetas:

  ```bash
  claude mcp add --scope user faro-ds -- npx -y --allow-git=root github:Moises031192/Faro
  ```

### Desde Claude Desktop

1. Ejecuta esto una vez en la Terminal, para que la primera descarga, que tarda alrededor de medio minuto, ya esté hecha:

   ```bash
   npx -y --allow-git=root github:Moises031192/Faro --help
   ```

2. En Claude Desktop, abre **Settings → Developer → Edit Config**. Se abre la carpeta de un archivo que se llama `claude_desktop_config.json`.
3. Ábrelo con un editor de texto y deja esto. Si ya hay otros servidores, añade solo la parte de `faro-ds` junto a ellos:

   ```json
   {
     "mcpServers": {
       "faro-ds": {
         "command": "npx",
         "args": ["-y", "--allow-git=root", "github:Moises031192/Faro"]
       }
     }
   }
   ```

4. Cierra Claude Desktop del todo y vuelve a abrirlo. Prueba a preguntar: «¿Qué componentes tiene Faro DS?».

Si dice que no encuentra `npx`, ejecuta `which npx` en la Terminal y pon lo que conteste en `command`, en lugar de `npx`.

### A mano

`npm run mcp` arranca el servidor en este repositorio. Se queda esperando a que un agente le hable, así que parece que no hace nada: se cierra con Ctrl + C. Para conectarlo a un agente usa `node mcp/server.mjs` y no `npm run mcp`, que añade a la respuesta líneas que el agente no entiende.

## Qué hace `init`

| Qué | Para qué |
| --- | --- |
| Instala `faro-ds` y lo que necesita (iconos y Tailwind) | Poder escribir `import { Button } from 'faro-ds'` y usar los tokens. |
| `.npmrc` | Deja que npm instale Faro DS desde GitHub. |
| `.mcp.json` | Conecta el MCP. Si ya hay otros servidores, los respeta. |
| `AGENTS.md` y `CLAUDE.md` | Le dicen al agente que use siempre el MCP, que antes de terminar cumpla `faro_get_done` y pase el código por `faro_validate_snippet`, y que los tickets se abren con `ds_create_ticket`. Si `AGENTS.md` ya existe, añade su parte al final. |
| `.github/workflows/ds-check.yml` | Pasa `faro-ds check` en cada PR. |
| El CSS principal y la configuración de Vite | Cargan los estilos. Si el proyecto no usa Vite, dice qué falta. |

- **Se puede repetir** sin miedo: lo que ya está bien no se toca.
- **Solo sabe trabajar con npm.** Si el proyecto usa pnpm, Yarn o Bun, lo dice y no cambia nada. Los pasos a mano son los de la tabla.
- **Para tener la última versión de Faro DS**, ejecuta `npm install github:Moises031192/Faro`. Hasta entonces, el proyecto sigue con la que instaló.

## Qué hace `check`

```bash
npx --no faro-ds check
```

Revisa todos los archivos `.tsx` y `.jsx` del proyecto, menos los tests y las historias, con las reglas de [`faro_validate_snippet`](#qué-revisa-faro_validate_snippet). Con nombres de archivo detrás, revisa solo esos. Los errores lo hacen fallar; los avisos, no. En GitHub, cada problema sale también en su línea de la PR.

`--no` hace que use la versión que instaló el proyecto y que nunca descargue otra cosa que se llame igual. Sin instalar nada, se puede pasar con `npx --allow-git=root github:Moises031192/Faro check`.

En un proyecto que ya tenía pantallas, lo normal es que al principio falle: hay que arreglarlas, o poner en `ds-check.yml` solo los archivos que ya estén pasados a Faro DS.

## Si el repositorio es privado

Hoy Faro DS es público y cualquiera puede instalarlo. Si un día pasa a ser privado, solo podrá quien tenga acceso, y hay que invitarle al repositorio. Cómo se hace depende de dónde esté:

| Dónde está | Cómo se invita | Qué puede hacer |
| --- | --- | --- |
| **En una organización** | **Settings → Collaborators and teams**, con el rol **Read** (solo lectura). | Instalarlo, usar el MCP y abrir tickets. No puede cambiar nada. |
| **En una cuenta personal**, como ahora | **Settings → Collaborators**. Aquí no existe el rol Read: quien entra puede también escribir. | Todo lo anterior y subir cambios. Por eso hay que proteger `main`. |

**Cómo proteger `main` en una cuenta personal**: en **Settings → Rules → Rulesets**, crea una regla para `main` que exija una PR (**Require a pull request before merging**) y una aprobación (**Required approvals: 1**). Así nadie cambia Faro DS sin que alguien lo revise. En un repositorio privado, GitHub solo aplica estas reglas con un plan de pago.

**Con el rol Read no se puede cambiar nada, pero sí abrir tickets**, porque un ticket es una Issue de GitHub, y para abrirla basta con poder ver el repositorio. Las etiquetas las pone después el propio repositorio.

Cada persona necesita que git pueda entrar en GitHub desde su ordenador: `gh auth login` y después `gh auth setup-git`. El `check` de las PR también tendrá que poder descargar Faro DS: hace falta un token con permiso de lectura guardado como secreto en el otro proyecto. Eso `init` no lo prepara.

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
| `arrancar.mjs` | Lo que ejecuta Claude Code en este repositorio: instala las dependencias si faltan y arranca el servidor. |
| `cli.mjs` | Lo que se ejecuta con `npx`: el servidor, `init` o `check`. |
| `init.mjs` | Prepara otro proyecto. |
| `check.mjs` | Revisa las pantallas de otro proyecto. |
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

Arranca el servidor, llama a cada herramienta, también con cosas que no existen, y comprueba que no ha cambiado ningún archivo. No abre ninguna Issue: para `ds_create_ticket` usa un `gh` de mentira. `init` y `check` se prueban en una carpeta temporal, con un npm de mentira.

Lo que use el servidor, `init` o `check` tiene que estar en `dependencies` de `package.json`, no en `devDependencies`: si no, falta al usarlo desde otro proyecto. La prueba lo comprueba.
