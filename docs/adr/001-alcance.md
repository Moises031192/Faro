# ADR-001 · Alcance y principios

- **Estado:** Aceptado
- **Fecha:** 2026-11-26
- **Actualizado:** 27 de noviembre de 2026: los tokens pasan a vivir en
  `tokens/tokens.json` en lugar del bloque `@theme` de `src/index.css`
- **Actualizado:** 22 de diciembre de 2026: la tabla del resumen dice qué check o qué eval
  comprueba cada principio. Los principios no cambian
- **Actualizado:** 29 de diciembre de 2026: otros proyectos pueden usar Faro DS («Alcance»). Se
  cambia aquí de forma excepcional, porque así lo ha pedido Moisés, en vez de con un ADR nuevo
- **Autor:** Moisés ([@Moises031192](https://github.com/Moises031192))

> Un ADR (*Architecture Decision Record*, «registro de decisión») es un documento corto
> que deja por escrito una decisión importante, por qué se tomó y qué implica. Este es el
> primero: fija qué es Faro DS y las reglas con las que se construye.

---

## Contexto

**Faro** es una app de salud. Cada persona entra en su portal y ve sus recetas y
medicación, sus análisis y chequeos y sus citas; puede grabar consultas y tomar notas,
hablar con un agente de IA sobre cómo se siente y fijarse objetivos anuales de
revisiones. Todo ello se resume en un **panel de datos y métricas**.

**Faro DS** es el design system con el que se construye esa app: los componentes, los
tokens (valores visuales con nombre propio, como «color principal») y los patrones de
uso. Hoy tiene cuatro componentes (`Button`, `Badge`, `Input` y `Card`), construidos con
React, TypeScript, Tailwind y Tabler Icons.

La auditoría del sistema ([`docs/audit.md`](../audit.md)) describe cómo está hecho y
encuentra cinco problemas de fondo:

1. **No hay tokens.** Los componentes tienen 49 clases de color escritas a mano y la
   primera pantalla añade 8 más (secciones 3.1 y 5.1). Cambiar el color principal obliga
   a tocar varios archivos, y aun así quedan dos verdes distintos (`teal` y `emerald`)
   para ideas casi iguales.
2. **Las pantallas copian componentes en vez de usarlos.** La burbuja del chat, la barra
   inferior y el titular de `src/screens/antes.tsx` imitan el aspecto de `Button` y
   `Card` con clases sueltas (sección 5.2).
3. **Nombres que no coinciden.** El icono se llama `icon` en tres componentes e
   `iconLeft`/`iconRight` en el cuarto (sección 4.1). Además conviven tres vocabularios:
   props en inglés, props de pantalla en español e internos en español (sección 5.3).
4. **Accesibilidad irregular.** `Button` muestra el foco solo al navegar con teclado e
   `Input` también al hacer clic (sección 3.5). Una `Card` marcada como `interactive`
   parece pulsable pero no se puede usar con el teclado (sección 4.6).
5. **Colores de estado usados fuera de su significado.** «Disponible» se pinta con
   `success`, que significa «ha ido bien» (sección 5.3). En una app de salud, el color
   transmite si algo es preocupante o no.

Nada de esto rompe la app hoy, pero cada pantalla nueva repetirá estos problemas mientras
no haya reglas escritas. Este ADR fija esas reglas.

---

## Decisión

### Alcance

**Dentro del alcance:**

- **Primero, Faro.** Faro DS existe para servir a esta app. Qué componentes, variantes y
  tokens hay se decide por lo que necesita Faro, no para ser una librería genérica.
- **Otros proyectos lo pueden usar tal como es.** Lo instalan desde GitHub, sin publicarlo
  en npm, y pasan las mismas reglas que las pantallas de Faro (`faro-ds check`). Si les
  falta algo, lo piden con un ticket y lo decide una persona. Cómo se hace está en
  [`mcp/README.md`](../../mcp/README.md).
- **Una sola marca.** Una identidad visual, sin versiones para otras empresas ni
  personalizaciones de marca.
- **Solo web, con React.** El sistema se diseña primero para el móvil (pantalla pequeña)
  y se adapta después a pantallas grandes.
- **Modo claro y modo oscuro** desde el principio: cada token tiene un valor para cada
  modo.
- **Componentes propios**, escritos desde cero en React y TypeScript.
- **Tailwind** para los estilos. Los tokens se definen en `tokens/tokens.json` y de ahí
  se genera el CSS que lee Tailwind.
- **Tabler Icons** como única fuente de iconos.
- **Componentes de salud y de datos**: medicación, análisis, citas, notas, conversación
  con el agente, objetivos de revisión y el panel de métricas.

**Fuera del alcance:**

- Apps nativas de iPhone o Android.
- Otros frameworks distintos de React (Vue, Angular, Svelte…).
- Librerías de componentes de terceros (MUI, Chakra, Radix, shadcn…).
- Otras familias de iconos.
- Varias marcas o temas de marca blanca.

### Idioma

- **En inglés**, todo lo que usa quien monta una pantalla: nombres de componentes, props
  y sus valores (`<Button variant="primary" size="md">`).
- **En español**, la documentación, los textos que ve la persona usuaria, los commits y
  las PR.

### Principios

Cada principio dice cómo se comprueba: **revisando el código** o **mirándolo en
Storybook**. Así una PR se puede aceptar o corregir sin discutir interpretaciones.

#### 1. Todo valor visual sale de un token

Ningún componente ni pantalla escribe a mano un color, espaciado, radio, sombra, tamaño
de texto, ni tamaño o grosor de icono. Todos salen de un token.

**Dónde viven los tokens:** la única fuente es **`tokens/tokens.json`**, en formato DTCG
(el estándar de design tokens del W3C, que también entiende Figma). Tiene dos capas:

- **primitive**: los valores en bruto, sin significado (`color.gray.500`,
  `spacing.400`). Nadie los usa directamente en un componente ni en una pantalla.
- **semántica**: nombres que dicen su papel (`primary`, `danger`, `surface`,
  `text-muted`), cada uno con su valor en modo claro y en modo oscuro, que apuntan a un
  primitivo. Es la capa que usan los componentes.

Tailwind no lee JSON, así que un script genera a partir de `tokens/tokens.json` el CSS
que lee Tailwind (`src/styles/tokens.generated.css`, que importa `src/index.css`). Ese
CSS **no se edita a mano**: para cambiar un valor se cambia el JSON y se vuelve a
generar. Las clases de escala de Tailwind (`gap-4`, `rounded-lg`, `text-sm`) están
permitidas, porque leen la escala generada desde los tokens.

**Cómo se comprueba (revisando el código):**

- Al volver a generar el CSS desde `tokens/tokens.json`, el archivo generado no cambia:
  nadie lo ha tocado a mano y está al día.
- `src/index.css` no define ningún valor propio: solo importa Tailwind y el CSS generado.
- En el resto de `src/` no aparece:
  - ninguna clase con un color de la paleta de Tailwind (`teal-600`, `gray-200`,
    `red-50`…), ni `white` ni `black`;
  - ningún color escrito como hexadecimal, `rgb()` o `hsl()`;
  - ningún valor entre corchetes (`p-[18px]`, `text-[#333]`);
  - ningún número suelto en las props `size` o `stroke` de un icono de Tabler. Esos
    valores salen de los tokens de icono de `tokens/tokens.json`.

#### 2. Las pantallas solo usan piezas de Faro DS

Una pantalla de Faro se construye **solo con piezas de Faro DS**. Todo lo que la
persona ve, lee, pulsa o rellena es un componente de `src/components/`, y todo lo que da
aspecto (color, borde, radio, sombra, tipografía) vive dentro de esos componentes. La
pantalla solo decide qué componentes usa, en qué orden y dónde van.

**Qué es una pantalla:** todo archivo de `src/screens/`. `App.tsx`,
`ComponentsPreview.tsx` y `TailwindTokens.tsx` son herramientas para ver el design
system mientras se construye, no pantallas de Faro, y quedan fuera de este principio.

El principio se concreta en seis reglas:

1. **Solo se importa de Faro DS.** Una pantalla solo importa de:

   | Origen | Para qué |
   | --- | --- |
   | `../components` (el índice de Faro DS) | Todas las piezas visibles |
   | `react` | Estado y lógica (`useState`, `useEffect`…) |
   | `@tabler/icons-react` | Iconos, **solo** para pasarlos como prop a un componente |
   | `../lib/` | Lógica sin nada visible: cálculos, fechas, datos |

   No se importa de archivos sueltos de `src/components/` (siempre del índice), ni de
   otras pantallas, ni de ningún otro paquete.

2. **Los elementos de HTML solo agrupan.** Solo se permiten `div`, `main`, `section`,
   `article`, `aside`, `header`, `footer`, `nav`, `ul`, `ol`, `li` y `form`. Cualquier
   otro (`h1`…`h6`, `p`, `span`, `strong`, `a`, `button`, `input`, `label`, `img`,
   `svg`, `table`…) está prohibido: su papel lo cumple un componente de Faro DS.

3. **No hay texto suelto.** Todo texto visible va dentro de un componente de Faro DS:
   un titular en `Heading`, un párrafo en `Text`, la etiqueta de un botón en `Button`.
   Un texto escrito directamente dentro de un elemento de la regla 2 incumple el
   principio.

4. **Los iconos van dentro de un componente.** Un icono de Tabler nunca se dibuja
   directamente (`<IconPlus />`). Se pasa como prop (`<Button icon={IconPlus}>`), y el
   componente decide su tamaño, su grosor y su color.

5. **Solo clases de colocación, y ningún `style`.** Las únicas clases permitidas son:
   - disposición: `flex`, `grid`, `gap-*`, `space-*`, `items-*`, `justify-*`,
     `self-*`, `order-*`, `col-*`, `row-*`;
   - medidas y márgenes: `p*-*`, `m*-*`, `w-*`, `h-*`, `size-*`, `min-*`, `max-*`;
   - posición: `relative`, `absolute`, `sticky`, `fixed`, `inset-*`, `top-*`,
     `bottom-*`, `left-*`, `right-*`, `z-*`;
   - visibilidad: `hidden`, `block`, `overflow-*`, `sr-only`.

6. **Si falta una pieza, se crea en Faro DS primero**, en la misma PR o en una
   anterior, con su historia en Storybook (`*.stories.tsx`) y su fila en
   `docs/componentes.md`. Una pantalla puede definir componentes internos solo para
   **agrupar** piezas de Faro DS (como `EstadoVacio` en `antes.tsx`), y esos componentes
   cumplen estas mismas reglas. Si el mismo agrupamiento hace falta en otra pantalla, se
   convierte en componente de Faro DS: una pantalla nunca importa de otra.

**Cómo se comprueba (revisando el código)**, en cada archivo de `src/screens/`:

- cada `import` viene de uno de los cuatro orígenes de la regla 1;
- cada etiqueta en minúsculas del JSX está en la lista de la regla 2;
- ningún elemento de esa lista tiene texto escrito directamente dentro;
- ningún `<Icon… />` aparece como etiqueta: los iconos solo son valor de una prop;
- todas las clases están en la lista de la regla 5 y no hay ningún atributo `style`;
- cada componente de `src/components/` tiene su `*.stories.tsx` y su fila en
  `docs/componentes.md`.

#### 3. Accesible por defecto

La referencia es WCAG 2.2 AA (la norma internacional de accesibilidad web, nivel
intermedio). Como la norma entera no se puede revisar a mano en cada PR, el principio
se concreta en estas comprobaciones, que se hacen en **modo claro y en modo oscuro**.

**Cómo se comprueba (mirándolo en Storybook), en cada historia:**

- El panel de accesibilidad (*Accessibility*) no muestra infracciones. Ese panel revisa,
  entre otras cosas, que el texto tenga un contraste de al menos 4,5:1 con su fondo.
- Al recorrerla con el tabulador se llega a todo lo pulsable, en un orden lógico y con
  el foco visible. Enter activa el elemento, y Espacio también si es un botón.
- Al hacer clic con el ratón **no** aparece el anillo de foco: solo se muestra al
  navegar con el teclado.
- Con la herramienta de medir de Storybook, toda zona pulsable mide al menos 24 × 24 px.

**Y revisando el código:** un control sin texto visible no compila sin `aria-label`,
como ya ocurre en `Button`.

#### 4. Un mismo concepto, un mismo nombre

Las props que se repiten entre componentes se llaman igual, aceptan los mismos valores y
tienen el mismo valor por defecto. Esta es la lista cerrada:

| Prop | Valores | Por defecto |
| --- | --- | --- |
| `size` | `sm`, `md`, `lg` (o una parte de ellos) | `md` |
| `icon` | Un componente de Tabler: `icon={IconPlus}` | — |
| `iconEnd` | Un segundo icono al final, también como componente | — |
| `variant` | Solo nombres de este vocabulario: `primary`, `secondary`, `ghost`, `neutral`, `info`, `success`, `warning`, `danger` | Según el componente |
| `disabled` | `true` / `false` (la prop nativa) | `false` |
| `label`, `hint`, `error` | Texto. En todo campo de formulario: etiqueta, ayuda y mensaje de error | — |

Para añadir una prop compartida o un valor de `variant` hace falta un nuevo ADR.

**Cómo se comprueba (revisando el código).** El tipo de props de cada componente de
`src/components/` se compara con la tabla. Incumple:

- un nombre distinto para la misma idea (`leftIcon`, `helperText`, `destructive`);
- un valor que no está en la tabla;
- un valor por defecto distinto.

#### 5. Calma en la información de salud

Cada variante de estado tiene un significado fijo y se usa solo para eso:

| Variante | Significa | Ejemplos en Faro |
| --- | --- | --- |
| `success` | Algo ha terminado bien, o un valor está dentro de su rango | Cita confirmada, análisis en rango |
| `info` | Un dato neutro que no pide ninguna acción | Hay una nota nueva de la consulta |
| `warning` | Hay que atender algo pronto, pero no es urgente | Quedan pocas pastillas, revisión anual pendiente |
| `danger` | Un problema que la persona debe atender, o una acción que no se puede deshacer | Valor fuera de rango, error al guardar, borrar una nota |

Cualquier otro estado («Disponible», «Nuevo», «Borrador») usa `neutral`. El color nunca
es la única señal.

**Cómo se comprueba:**

- **Revisando el código:** cada uso de `variant="success"`, `"info"`, `"warning"` o
  `"danger"` en `src/` encaja con una fila de la tabla.
- **Mirándolo en Storybook:** toda historia con una variante de estado muestra un texto
  (o un icono con `aria-label`) que dice lo mismo que el color. Con el simulador de
  visión de Storybook en escala de grises, se entiende igual.

### Resumen: cómo se comprueba cada principio

La última columna dice qué lo comprueba solo: un **check** (un script que pasa en cada PR
con `npm run checks`) o un **eval** (un encargo que se repite para medir cuántas veces lo
cumple Claude). Está al día a 22 de diciembre de 2026.

| Principio | Qué se comprueba | Dónde | Qué lo comprueba hoy |
| --- | --- | --- | --- |
| 1. Todo valor visual sale de un token | Los valores solo están en `tokens/tokens.json`; el CSS generado está al día y nadie lo ha tocado; en `src/` no hay colores de la paleta, `white`/`black`, hexadecimales, valores entre corchetes ni números sueltos en los iconos | Revisando el código | Check [`raw-values`](../../scripts/checks/raw-values.mjs) en los componentes; en las pantallas solo mira las piezas de Faro DS que usan. Evals [`01-recordatorios`](../../evals/prompts/01-recordatorios.md), [`02-perfil`](../../evals/prompts/02-perfil.md) y [`03-cancelar-cita`](../../evals/prompts/03-cancelar-cita.md) en las pantallas. Que el CSS generado esté al día lo mira `npm run tokens -- --check` |
| 2. Las pantallas solo usan piezas de Faro DS | En `src/screens/` solo hay imports de Faro DS, React, Tabler y `src/lib/`; solo elementos de HTML para agrupar; nada de texto suelto ni iconos dibujados directamente; solo clases de colocación y ningún `style` | Revisando el código | **En parte.** Check [`raw-values`](../../scripts/checks/raw-values.mjs): que una pantalla no cambie el aspecto de una pieza. Evals [`01-recordatorios`](../../evals/prompts/01-recordatorios.md), [`02-perfil`](../../evals/prompts/02-perfil.md) y [`03-cancelar-cita`](../../evals/prompts/03-cancelar-cita.md): que use las piezas en vez de copiarlas. Los imports, los elementos de HTML, el texto suelto y los iconos dibujados no los mira nada |
| 3. Accesible por defecto | Panel de accesibilidad sin infracciones, recorrido con teclado, foco solo con teclado y zonas de 24 × 24 px, en modo claro y oscuro | Mirándolo en Storybook (y `aria-label` obligatorio, revisando el código) | Check [`accesibilidad`](../../scripts/checks/accesibilidad.mjs): contraste, panel de accesibilidad y recorrido con teclado. Las zonas de 24 × 24 px y que el anillo no salga al hacer clic no los mira nada. Ningún eval |
| 4. Un mismo concepto, un mismo nombre | Las props de cada componente coinciden en nombre, valores y valor por defecto con la tabla del principio | Revisando el código | Checks [`prop-map`](../../scripts/checks/prop-map.mjs) (nombres y valores de `variant`) y [`contracts`](../../scripts/checks/contracts.mjs) (el código y su contrato dicen lo mismo). Eval [`04-conocer-el-ds`](../../evals/prompts/04-conocer-el-ds.md). El valor por defecto no lo mira nada |
| 5. Calma en la información de salud | Cada variante de estado se usa con su significado de la tabla y siempre va con texto | Revisando el código y mirándolo en Storybook | **Ningún check.** Eval [`03-cancelar-cita`](../../evals/prompts/03-cancelar-cita.md), solo para una de las cuatro variantes. El resto se mira al revisar la PR |

---

## Consecuencias

### Lo que ganamos

- **Un cambio, un sitio.** Cambiar el color principal, el radio o el modo oscuro se hace
  en los tokens y llega a todos los componentes y pantallas a la vez.
- **Revisiones más rápidas y objetivas.** Cada principio dice cómo comprobarlo, así que
  una PR se acepta o se corrige con criterios claros, no por gusto.
- **Pantallas más fáciles de montar**, tanto para personas como para agentes de IA:
  nombres previsibles y piezas que cubren los casos reales.
- **Confianza.** Una interfaz coherente y calmada transmite seriedad, algo necesario
  cuando se manejan datos de salud.

### Lo que cuesta

- **Rehacer lo que ya existe.** Los cuatro componentes y `src/screens/antes.tsx`
  incumplen hoy los principios 1, 2 y 4. Hay que crear la capa de tokens y adaptarlos.
- **Cambios que rompen el uso actual de algunos componentes.** El principio 4 obliga a
  sustituir en `Button` `iconLeft` por `icon` e `iconRight` por `iconEnd`, y a poner
  `md` como tamaño por defecto de `Badge` (hoy es `sm`). Hay que actualizar cada sitio
  donde se usan.
- **La pantalla del asistente incumple el principio 5:** «Disponible» usa
  `Badge variant="success"` y tiene que pasar a `neutral`.
- **Más componentes antes de más pantallas.** Para cumplir el principio 2 hacen falta
  componentes básicos que hoy no existen: `Heading` (titulares), `Text` (párrafos) y
  `Link` (enlaces). La pantalla del asistente necesita además una burbuja de mensaje y
  una barra para escribir: hoy tiene `<h1>`, `<p>` y una burbuja hechos a mano.
- **Doble trabajo en el diseño de cada color**, porque cada token necesita un valor
  claro y otro oscuro que cumplan los contrastes.
- **Cambiar un componente puede afectar a otros proyectos.** Lo frena que cada uno sigue con
  la versión que instaló hasta que la actualiza.
- **Menos libertad puntual.** Si una pantalla necesita algo que el sistema no tiene, hay
  que añadirlo al sistema primero, aunque sea más lento que escribir una clase a mano.

### Siguientes pasos

1. Completar `tokens/tokens.json`: la capa primitive ya existe; faltan la capa
   semántica, con su valor en modo claro y en modo oscuro, y los tamaños y grosores de
   icono.
2. Crear el script que genera `src/styles/tokens.generated.css` a partir del JSON, e
   importarlo desde `src/index.css`.
3. Pasar los cuatro componentes a tokens, también los tamaños y grosores de icono, y
   adaptarlos a la tabla de props del principio 4.
4. Añadir a Storybook un selector de modo claro y oscuro, para poder hacer las
   comprobaciones del principio 3 en los dos modos.
5. Crear `Heading`, `Text` y `Link`, y los componentes de la conversación (burbuja de
   mensaje y barra para escribir), con sus historias y su fila en
   `docs/componentes.md`.
6. Rehacer `src/screens/antes.tsx` con ellos, cumpliendo los cinco principios.
7. Añadir a `docs/componentes.md` las columnas que reflejen estos principios.
8. Actualizar el `README.md`, que sigue describiendo un repositorio sin código.

Cualquier cambio de alcance o de principios se hará con un nuevo ADR que sustituya a
este, no editándolo.
