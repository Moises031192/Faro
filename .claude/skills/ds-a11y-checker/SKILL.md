---
name: ds-a11y-checker
description: Revisa la accesibilidad de un componente (src/components) o de una pantalla (src/screens) de Faro DS con las cuatro reglas comprobadas de docs/accesibilidad.md (contraste, teclado y foco visible, nombre accesible, y encabezados en orden y texto alternativo), da un informe por regla y arregla lo que no tenga que decidir una persona (un contraste que falla, siempre se propone). Úsala cuando se pida «revisa la accesibilidad del Button», «¿esta pantalla es accesible?», «pasa el checklist de accesibilidad», «¿se puede usar con el teclado?», «comprueba el contraste de esta pantalla» o «arregla los fallos de accesibilidad», y antes de dar por terminado un componente, una pantalla o un prototipo nuevos o que cambien lo que se ve o lo que se pulsa. No es para crear un componente (ds-component-creator) ni para pasar nada a Figma (tokens-to-figma, icons-to-figma, components-to-figma).
---

# ds-a11y-checker

Comprueba que un componente o una pantalla de Faro lo puede usar cualquiera: quien ve
poco, quien no usa ratón y quien escucha la pantalla en vez de mirarla. Da un informe con
pruebas, arregla lo que falla y vuelve a comprobarlo.

## Alcance

- **Revisa una cosa cada vez**: un componente de `src/components/` o una pantalla de
  `src/screens/`. Si se piden varias, cada una lleva su informe.
- **Con las cuatro reglas comprobadas de
  [`docs/accesibilidad.md`](../../../docs/accesibilidad.md)**:
  1. **Contraste** (regla 1).
  2. **Teclado y foco visible** (regla 2).
  3. **Nombre accesible** (regla 3).
  4. **Encabezados en orden y texto alternativo** (regla 4).
- **Las reglas las decide esa guía, no esta skill.** Aquí solo está cómo comprobarlas. Si
  las dos dicen cosas distintas, manda la guía.
- **No revisa las reglas 5 (zona táctil) y 6 (no depender solo del color)**, ni lo que la
  guía deja fuera en «Lo que no se cubre». Si ves un fallo de ese tipo, apúntalo en
  «Otros avisos» del informe, sin arreglarlo.
- **Arregla lo que falla**, salvo que se pida solo el informe. Lo que tiene que aprobar
  una persona (paso 6), como un contraste que falla, se propone y no se toca.

## Archivos que lee

| Archivo | Para qué |
| --- | --- |
| `docs/accesibilidad.md` | Las cuatro reglas y sus checklists, que son lo que se comprueba. Se lee entera cada vez, porque puede haber cambiado. |
| `src/components/<Componente>.tsx` | El código del componente. |
| `src/components/<Componente>.stories.tsx` | Sus historias: las variantes y estados que hay que mirar y el recorrido «Teclado». |
| `src/stories/teclado.ts` | Las ayudas de las historias «Teclado» (`tabHasta`, `comprobarAnillo`). |
| `contracts/<componente>.json` | `a11y` (papel, teclas y notas), `states` (los estados), `composedOf` (los componentes de dentro) y `governance` (qué no se puede cambiar sin preguntar). |
| `src/screens/<pantalla>.tsx` | El código de la pantalla. También lee el contrato de cada componente que usa. |
| `docs/contraste.md` | El contraste de cada pareja de colores de los tokens. |
| `tokens/tokens.json` | A qué color apunta cada token. |

## Pasos

### 1. Preparar

- Busca el archivo que se pide. Si el nombre no está claro o no existe, pregunta cuál es.
- Lee la guía y los archivos de la tabla que toquen.
- Apunta **qué hay que mirar**:
  - **Componente**: todas sus historias (la lista está en
    `http://localhost:6006/index.json`) y los estados de su contrato. Si un estado o una
    variante no tiene historia, es un hueco: apúntalo y añade la historia.
  - **Pantalla**: todos sus estados, no solo el que sale al entrar. Busca en el código
    lo que aparece según el caso (lista vacía, error, cargando, un diálogo abierto) y
    haz que salga usando la pantalla.
- Abre lo que haga falta, en segundo plano, si no está ya abierto:
  - Componente: `npm run storybook`. Cada historia está en
    `http://localhost:6006/iframe.html?id=<id de la historia>&viewMode=story`.
  - Pantalla: `npm run dev`. Está en `http://localhost:3000/#/<nombre del archivo>`.
- **Primero se revisan las cuatro reglas y después se arregla**, para que el informe
  cuente cómo estaba todo.

### 2. Pasar la revisión automática

Usa axe, el programa de revisión que lleva dentro el panel *Accessibility* de Storybook.
Ya está instalado: no añadas ninguna dependencia.

**En un componente**, abre cada historia en el navegador, haz clic en una zona vacía de
la página (no en un botón) y ejecuta esto en ella:

```js
const canal = window.__STORYBOOK_ADDONS_CHANNEL__
const storyId = new URLSearchParams(location.search).get('id')
const salida = { foco: document.hasFocus(), errorDelRecorrido: null }
const alFallar = (e) => { salida.errorDelRecorrido = e.message }
canal.on('playFunctionThrewException', alFallar)
const fin = new Promise((ok) => {
  canal.once('storyFinished', ok)
  setTimeout(() => ok(null), 15000)
})
canal.emit('forceRemount', { storyId })
const final = await fin
canal.off('playFunctionThrewException', alFallar)
const axeDeStorybook = final?.reporters?.find((r) => r.type === 'a11y')
const resumen = (lista) =>
  lista?.map((v) => ({ regla: v.id, elementos: v.nodes.map((n) => n.target.join(' ')) }))
;({
  ...salida,
  terminada: final !== null,
  fallos: resumen(axeDeStorybook?.result?.violations),
  dudas: resumen(axeDeStorybook?.result?.incomplete),
})
```

- **`foco` tiene que ser `true`.** Si la página no tiene el foco del navegador, el anillo
  no se pinta y «Teclado» falla aunque el componente esté bien (`expected false to be
  true`). Haz clic otra vez y repite; no recargues la página, que pierde el foco.
- **Fíate de `errorDelRecorrido`, no del `status` de Storybook**: `status` dice
  `success` aunque el recorrido «Teclado» haya fallado.
- Si `terminada` es `false` o `fallos` no sale, la historia **no está comprobada**. No
  es un aprobado.

**En una pantalla**, ejecuta esto en cada uno de sus estados:

```js
if (!window.axe) {
  await new Promise((ok, mal) => {
    const s = document.createElement('script')
    s.src = '/node_modules/axe-core/axe.min.js'
    s.onload = ok
    s.onerror = mal
    document.head.append(s)
  })
}
const r = await axe.run(document)
const resumen = (lista) =>
  lista.map((v) => ({
    regla: v.id,
    elementos: v.nodes.map((n) => `${n.target.join(' ')} · ${n.any[0]?.message ?? v.help}`),
  }))
;({
  fallos: resumen(r.violations),
  dudas: resumen(r.incomplete),
  encabezados: [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(
    (h) => `${h.tagName} ${h.textContent}`,
  ),
  camposSinEtiqueta: [...document.querySelectorAll('input,textarea,select')]
    .filter((c) => c.type !== 'hidden' && !c.labels?.length)
    .filter((c) => !c.ariaLabel && !c.getAttribute('aria-labelledby'))
    .map((c) => c.outerHTML.slice(0, 120)),
})
```

- **`fallos`**: cada uno va al informe, en su regla.
- **`dudas`**: lo que axe no ha sabido decidir. Míralas una a una; no son aprobados.
- La pantalla se ve dentro de la app de prueba. Lo que falle en el menú de la app
  (`src/App.tsx`) va a «Otros avisos».

**Que axe no marque nada no basta**: no ve si el orden tiene sentido, si un nombre se
entiende ni si un borde contrasta. Por eso siguen los pasos 3, 4 y 5.

### 3. Contraste y teclado

**Contraste**

- Ejecuta `npm run contrast -- --check`. Si dice que `docs/contraste.md` no está al día,
  ejecuta `npm run contrast` y mira qué ha cambiado.
- En el código, apunta cada color de texto, icono, borde de campo y anillo de foco, con
  el fondo sobre el que está, también en `hover`, `pressed` y `error`. Sigue cada token
  de componente hasta su token `semantic` en `tokens/tokens.json` y busca la pareja en
  `docs/contraste.md`: **4,5:1 para texto y 3:1 para lo demás**. axe no mide ni los
  iconos ni los bordes, así que esto es lo único que los comprueba.
- Un color escrito a mano (`text-gray-400`, `bg-teal-600`) no está en
  `docs/contraste.md`: usa el número que da axe. Es un fallo de la regla si no llega al
  mínimo; si llega, va a «Otros avisos», porque igualmente incumple «Solo tokens».
- Lo desactivado (`disabled`) no cuenta como fallo: la norma no le pide contraste.

**Teclado y foco visible**

- **Componente**: tiene que tener una historia «Teclado» que pase con `foco: true` y que
  recorra todo lo que se pulsa. Compara lo que prueba con `a11y.keyboard` del contrato:
  cada tecla que nombra se comprueba, en la historia o a mano.
- **Pantalla**: haz clic en una zona vacía y recórrela pulsando la tecla Tab de verdad
  (no con `element.focus()`, que no prueba el orden). En cada parada apunta:

  ```js
  const e = document.activeElement
  const s = getComputedStyle(e)
  ;({
    elemento: e.outerHTML.slice(0, 100),
    focoDeTeclado: e.matches(':focus-visible'),
    anilloDeColor: s.outline,
    aroBlanco: s.boxShadow,
  })
  ```

  En `Input` y `Textarea` el anillo lo dibuja la caja del campo, y en una `Card`
  pulsable, su `::after`: si en el elemento no sale, míralo ahí o en una captura.
- Comprueba: se llega a todo lo que se pulsa, en el orden en que se lee; Mayúsculas + Tab
  vuelve atrás; Enter y Espacio activan; Esc cierra lo que se abre encima y el foco
  vuelve a donde estaba; nunca se queda atrapado; y se ve el **anillo doble** en cada
  parada, pero no al hacer clic con el ratón (salvo en los campos de texto).
- Busca en el código lo que el teclado no alcanza: `onClick` en un `<div>` o un `<span>`,
  `tabIndex` mayor que 0, `outline-none`, y `focus:` en vez de `focus-visible:`.

### 4. Nombre accesible

- Lee el árbol de accesibilidad de la página (lo que recibe un lector de pantalla) y
  haz la lista de todos los botones, enlaces y campos con su nombre.
- Comprueba que cada uno tiene nombre, que **dice qué hace o qué pide** («Borrar nota»,
  no «Pulsa aquí») y que, si hay texto visible, empieza por ese texto.
- **`placeholder` no es un nombre**, aunque axe lo dé por bueno. Todo campo tiene
  `label` o, si no hay sitio para una etiqueta visible, `aria-label`.
- Si se repite el mismo nombre para cosas distintas (cinco «Ver más»), es un fallo.
- En un componente, comprueba también que TypeScript no deja crearlo sin nombre, como
  dice la tabla de la regla 3.

### 5. Encabezados y texto alternativo

- **Pantalla**: hay un solo `h1` y los niveles bajan de uno en uno. Mira también los
  títulos que ponen los componentes (`Card` es `h3` salvo que lleve `headingLevel`) y el
  orden en cada estado.
- **Componente**: su encabezado tiene el nivel que dice su contrato y, si se puede
  cambiar, cambia la etiqueta y no el tamaño. No se le pide un `h1`: eso es de la
  pantalla.
- Algo que parece un título (letra grande o negrita encima de un bloque) pero es un
  `<p>` o un `<div>` es un fallo.
- **Iconos**: con un texto al lado que dice lo mismo, `aria-hidden="true"`; solos y con
  significado, `aria-label`. **Imágenes**: todas con `alt`, con lo que cuentan o vacío
  (`alt=""`) si solo adornan.
- El recorrido con VoiceOver o NVDA (lectores de pantalla de verdad) lo tiene que hacer
  una persona. Déjalo siempre en «Sin comprobar»; leer el árbol de accesibilidad ayuda,
  pero no es lo mismo.

### 6. Arreglar

Empieza por lo que impide usar la pantalla (no se llega con el teclado, un botón sin
nombre) y sigue por el resto.

- **Arregla la causa, donde está.** Si una pantalla falla por un componente, se arregla
  el componente, no se tapa en la pantalla; y después se revisan sus historias, porque
  el cambio llega a todas las pantallas que lo usan.
- **Con lo que ya existe**: un color a mano pasa al token con el
  mismo valor y el mismo uso; un `<div>` con `onClick`, a
  `Button`; un título suelto, a su encabezado con su token de tipografía. Nunca con
  valores sueltos ni cambiando el aspecto de un componente con `className`.
- **Nunca se arregla escondiendo el fallo**: ni apagar una regla de axe, ni quitar una
  comprobación de «Teclado», ni poner `aria-hidden` a algo que sí cuenta algo.
- **Deja una prueba**: si el fallo era de un componente, añade o amplía la historia
  («Teclado» si era del teclado) o el test que lo habría detectado.

**Lo que decide una persona no se toca: se propone y se espera.** Es lo que dice
«Permisos» de `AGENTS.md`: **un contraste que falla**, cambiar o crear un token, cambiar
un contrato, y un componente, una prop o una variante nuevos. En el informe queda como ❌
con la propuesta al lado.

**Un contraste que falla no se arregla nunca solo**, ni cambiando un token por otro que ya
existe: cambiar el texto, el fondo o el token cambia lo que se ve
([ADR-009](../../../docs/adr/009-autorreparacion.md)). Propón las opciones que haya, cada
una con su contraste, empezando por un token que ya exista, que llegue y que signifique lo
mismo.

### 7. Volver a comprobar

- Repite los pasos 2 a 5 en todo lo que has tocado. **Un fallo está arreglado cuando la
  misma comprobación que lo encontró ya no lo encuentra**, no cuando el código parece
  bien.
- Ejecuta `npm run lint`, `npm run tokens -- --check`, `npm run contrast -- --check`,
  `npm run build` y `npm test`. Si algo ya fallaba antes de empezar, dilo.
- **`npm run checks`**: vuelve a pasar el contraste, el teclado y axe en todas las historias
  y escribe `docs/componentes.md`, que no se edita a mano. Lo que esta skill encuentra
  mirando y el check no ve se queda en el informe.
- Cierra lo que hayas abierto tú (Storybook, la app de prueba) y nada más.
- Si ha habido cambios, van en una rama propia y con una PR, con el informe en la
  descripción.

## Resultado

Un informe con esta forma, sin jerga, aunque todo pase:

```markdown
# Accesibilidad de <Componente o pantalla>

<Una frase: si se puede usar ya, cuántos fallos había, cuántos se han arreglado y
cuántos quedan.>

| Regla | Antes | Ahora | Cómo se ha comprobado |
| --- | --- | --- | --- |
| 1. Contraste | ❌ 1 fallo | ❌ 1 fallo | axe en 3 estados y 8 parejas de `docs/contraste.md` |
| 2. Teclado y foco visible | ✅ | ✅ | 6 paradas con Tab, Enter y Esc |
| 3. Nombre accesible | ✅ | ✅ | 6 botones y 1 campo |
| 4. Encabezados y texto alternativo | ❌ 1 fallo | ✅ | 3 encabezados y 5 iconos |

## Fallos

### 1. Contraste
- **Dónde**: `src/screens/<pantalla>.tsx:95`, la hora de cada mensaje.
- **Qué pasa**: gris sobre blanco, 2,60:1; el mínimo es 4,5:1. Cuesta leerla con poca
  vista o al sol.
- **Arreglo**: ❌ espera tu aprobación. Propuesta: el token `text-text-neutral-subtle`
  (7,55:1).

## Necesita tu aprobación
<Lo que decide una persona, con la propuesta y por qué. O «Nada».>

## Sin comprobar
<Lo que no se ha podido mirar y por qué. Siempre, al menos, el lector de pantalla real.>

## Otros avisos
<Lo que se ha visto de paso y no es de estas cuatro reglas. O «Nada».>
```

- Cada regla acaba en **✅** (pasa), **❌** (queda algún fallo), **⚠️** (no se ha podido
  comprobar) o **—** (no aplica, con el motivo: un `Badge` no se pulsa, así que no tiene
  teclado). Nunca ✅ en algo que no se ha mirado.
- Los ejemplos de arriba son solo la forma: los números y los textos salen de la
  revisión.
- Además, en el repositorio: los arreglos, con su historia o su test, y lo que
  haya escrito `npm run checks`.

## Checklist

Antes de terminar, comprueba que:

- [ ] Se ha leído `docs/accesibilidad.md` y se ha pasado el checklist de sus reglas 1 a 4.
- [ ] Se han mirado todas las historias del componente, o todos los estados de la
      pantalla.
- [ ] La revisión automática ha terminado en cada uno, y las «dudas» de axe están
      miradas una a una.
- [ ] Contraste: cada texto, icono, borde de campo y anillo de foco tiene su número, con
      su fondo.
- [ ] Teclado: el recorrido se ha hecho con la página enfocada, y el anillo doble se ve
      en cada parada.
- [ ] Nombre: cada botón, enlace y campo tiene un nombre que se entiende, y ninguno
      depende solo de `placeholder`.
- [ ] Encabezados en orden, e iconos e imágenes con su texto o bien ocultos.
- [ ] Cada fallo del informe dice dónde está, qué pasa, a quién afecta y cómo queda.
- [ ] Cada arreglo se ha vuelto a comprobar con la misma prueba que encontró el fallo.
- [ ] Ningún arreglo esconde el fallo ni usa valores escritos a mano.
- [ ] No se ha cambiado ningún token, contrato, prop ni variante sin aprobación, ni se ha
      arreglado ningún contraste sin ella.
- [ ] Lo que no se ha podido comprobar está en «Sin comprobar», no como ✅.
- [ ] Pasan `npm run lint`, `npm run tokens -- --check`, `npm run contrast -- --check`,
      `npm run build` y `npm test`.
