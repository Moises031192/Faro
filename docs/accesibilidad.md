# Accesibilidad en Faro DS

La accesibilidad engloba muchos criterios: la norma de referencia, WCAG 2.2 AA, tiene
decenas. Este design system cubre seis, los que más dependen de cómo están hechos los
componentes, y los explica aquí en lenguaje llano. Al final hay una tabla con los
criterios que no cubre.

Estas reglas desarrollan los principios 3 («Accesible por defecto») y 5 («Calma en la
información de salud») del [ADR-001](adr/001-alcance.md). Si esta guía y un ADR dicen
cosas distintas, manda el ADR.

Cada regla tiene un ejemplo correcto, uno incorrecto y una lista de comprobación para
revisar una PR.

---

## 1. Contraste

**Qué significa.** El contraste es la diferencia de luz entre un color y el que tiene
detrás. Se mide con un número: 1:1 es «ninguna diferencia» (blanco sobre blanco) y 21:1
es la máxima (negro sobre blanco). Con poco contraste, quien ve peor, quien tiene el
brillo bajo o quien mira el móvil al sol no distingue lo que hay en pantalla.

**La regla:**

- **Texto: 4,5:1 como mínimo** con su fondo.
- **Iconos, bordes de los campos y anillo de foco: 3:1 como mínimo** con lo que tienen
  al lado. Son formas más gruesas que una letra, así que piden menos, pero tienen que
  verse para poder usar la pantalla.

Los tokens de Faro DS ya cumplen estos mínimos sobre el fondo blanco. Si se usan los
tokens que tocan, el contraste sale bien solo.

### Correcto

```tsx
// Texto secundario con su token: gris 600 sobre blanco, 7,56:1.
<p className="text-card-text-neutral-subtle">Última revisión: 12 de marzo</p>

// El borde del campo es gris 500 sobre blanco: 4,84:1, por encima de 3:1.
<Input label="Nombre" />
```

### Incorrecto

```tsx
// Gris 400 sobre blanco: 2,60:1. No llega a 4,5:1 para texto (ni a 3:1 para un icono).
<p className="text-gray-400">Última revisión: 12 de marzo</p>
```

Además de no llegar al contraste, escribe un color de la paleta a mano, que el
principio 1 del ADR-001 prohíbe.

### Checklist

- [ ] Todo texto usa un token de texto (`text-…`) pensado para el fondo en el que está.
- [ ] El texto sobre un fondo intenso (como el botón principal) usa el token
      `inverted`.
- [ ] El panel *Accessibility* de Storybook no muestra infracciones de contraste.
- [ ] Iconos con significado, bordes de los campos y anillo de foco llegan a 3:1.
- [ ] Si la PR cambia un color o añade un fondo, `npm run contrast` está ejecutado y
      [`docs/contraste.md`](contraste.md) no tiene parejas nuevas que no pasen. Un fondo
      nuevo se añade a su grupo en `tokens/contrast-pairs.json`.
- [ ] El estado desactivado (`disabled`) es la única excepción: la norma no le pide
      contraste, pero sigue usando su token.

---

## 2. Navegación por teclado

**Qué significa.** Hay personas que no usan ratón ni pantalla táctil: navegan con el
teclado, con un lector de pantalla o con un pulsador. Para ellas, lo que no se puede
alcanzar con el teclado no existe.

**La regla:** todo lo que se usa con el ratón se usa también con el teclado:

| Tecla | Qué hace |
| --- | --- |
| **Tab** (y Mayúsculas + Tab) | Pasa al siguiente elemento pulsable (o al anterior) |
| **Enter** | Activa un enlace o un botón |
| **Espacio** | Activa un botón o marca una casilla |
| **Esc** | Cierra lo que se ha abierto: un menú, un diálogo, un desplegable |

Y además:

- **En un orden lógico**: el mismo en el que se lee la pantalla, de arriba abajo y de
  izquierda a derecha. Nunca salta de un sitio a otro sin sentido.
- **Con el foco visible**: siempre se ve dónde está. Faro DS lo marca con un **anillo
  doble**: uno del color de la marca y otro blanco por fuera. Así el anillo pasa de 3:1
  sobre cualquier fondo: sobre un fondo claro destaca el de color y sobre uno oscuro o
  de color, el blanco.
- **Solo con el teclado**: al hacer clic con el ratón el anillo no aparece (ADR-001,
  principio 3). La excepción son los campos de texto: el navegador muestra el foco
  también al hacer clic, porque en ellos se escribe con el teclado.

El anillo doble sale de tokens: el de color es `color.border.focus` con el grosor
`border-width.focus`, y el blanco es la sombra `elevation.focus`. Cada componente los
usa a través de sus propios tokens (`button.elevation.focus`, `input.elevation.focus`,
`card.elevation.focus`…). Lo llevan `Button`, `Input`, `Textarea`, `Switch` y `Card` cuando es pulsable (y los botones de `Dialog` y `Toast`, que son `Button`).

Cada componente tiene en Storybook una historia **«Teclado»** que recorre con Tab sus
partes pulsables y comprueba que el foco llega en orden y que el anillo doble se ve.
El resultado sale en el panel *Interactions*.

### Correcto

```tsx
// Un <button> de verdad: entra en el orden del tabulador, responde a Enter y a
// Espacio, y muestra el anillo doble al llegar con el teclado.
<Button onClick={guardarNota}>Guardar nota</Button>
```

### Incorrecto

```tsx
// Un <div> con onClick: el ratón lo puede pulsar, pero el tabulador no llega y ni
// Enter ni Espacio hacen nada.
<div className="cursor-pointer" onClick={guardarNota}>Guardar nota</div>

// Quitar el anillo de foco: quien usa el teclado ya no sabe dónde está.
<Button className="focus-visible:outline-none">Guardar nota</Button>
```

### Checklist

- [ ] Si el componente es nuevo o cambia lo pulsable, su historia «Teclado» está al día
      y pasa en el panel *Interactions* de Storybook.
- [ ] Recorriendo la historia con Tab se llega a todo lo pulsable, y con Mayúsculas +
      Tab se vuelve atrás.
- [ ] El orden del recorrido es el de lectura.
- [ ] Enter activa enlaces y botones; Espacio, botones y casillas.
- [ ] Esc cierra cualquier cosa que se abra encima del contenido.
- [ ] El foco nunca se queda atrapado: siempre se puede salir con Tab o con Esc.
- [ ] Al llegar con el teclado se ve el anillo doble (color y blanco por fuera).
- [ ] Al hacer clic con el ratón no aparece el anillo.
- [ ] Lo pulsable es un `<button>`, un `<a>` o un campo de formulario, no un `<div>` o
      un `<span>` con `onClick`.

---

## 3. Nombre accesible

**Qué significa.** Un lector de pantalla es un programa que lee en voz alta lo que hay
en pantalla, para personas ciegas o con poca visión. Al llegar a un botón o a un campo
dice su **nombre accesible**: «Guardar nota, botón». Si no tiene nombre, solo dice
«botón», y la persona no sabe qué hace.

**La regla:** cada componente interactivo tiene un nombre que el lector de pantalla
puede leer. Sale de una de estas tres fuentes, por este orden de preferencia:

1. **Su texto visible**: el texto de un botón o de un enlace.
2. **Su etiqueta (`label`)**: la de un campo de formulario, unida al campo.
3. **Un `aria-label`**: un texto que no se ve pero que el lector lee. Solo cuando no hay
   texto visible, como en un botón que es solo un icono.

En Faro DS, TypeScript (el comprobador que revisa el código antes de ejecutarlo) no
deja crear un componente sin nombre:

| Componente | De dónde sale el nombre | Qué avisa TypeScript |
| --- | --- | --- |
| `Button` | Su texto. Si es solo un icono, `aria-label` o `aria-labelledby` | Botón vacío, o solo icono sin `aria-label` |
| `Input` | `label`. Si no hay sitio para una etiqueta visible, `aria-label` o `aria-labelledby` | Campo sin ninguno de los tres, o con `label` y `aria-label` a la vez |
| `Switch` | `label`, siempre | Interruptor sin `label`, o con `aria-label` |
| `Card` pulsable | Su `title` | Tarjeta pulsable sin título |
| `Badge` | Su texto (no es interactiva, pero el icono se oculta al lector) | Etiqueta sin texto |

Además, el panel *Accessibility* de Storybook revisa cada historia y marca como
fallida la que tenga un elemento sin nombre. Ojo: ese panel da por bueno el
`placeholder` como nombre de un campo, y esta guía no, así que eso se revisa a mano.

### Correcto

```tsx
// El texto del botón es su nombre.
<Button>Pedir cita</Button>

// Botón solo con icono: el aria-label le da nombre.
<Button iconStart={IconTrash} aria-label="Borrar nota" variant="error" />

// La prop label crea una etiqueta unida al campo.
<Input label="Correo electrónico" />
```

### Incorrecto

```tsx
// Sin nombre: el lector solo dice «botón».
<button><IconTrash /></button>

// Un texto de ayuda dentro del campo no es una etiqueta: desaparece al escribir y no
// todos los lectores lo leen como nombre.
<input placeholder="Correo electrónico" />

// Un nombre que no dice nada: si hay cinco, todos suenan igual.
<Button>Pulsa aquí</Button>
```

### Checklist

- [ ] Cada botón, enlace y campo tiene un nombre al inspeccionarlo en la pestaña de
      accesibilidad del navegador.
- [ ] Los botones solo con icono llevan `aria-label`.
- [ ] Todo campo usa la prop `label`; `placeholder` no sustituye a la etiqueta. Solo si
      no hay sitio para una etiqueta visible, usa `aria-label`.
- [ ] El nombre dice qué hace o qué pide («Borrar nota», no «Icono papelera» ni «Pulsa
      aquí»).
- [ ] Si hay texto visible, el nombre empieza por ese mismo texto, para que quien usa
      el control por voz pueda decir lo que ve.

---

## 4. Lectura con lector de pantalla

**Qué significa.** Quien usa un lector de pantalla no ve la página: la recorre de oído.
Para orientarse salta de encabezado en encabezado, como quien lee el índice de un libro.
Y necesita que cada imagen o icono que cuenta algo tenga un texto que lo diga.

**La regla:**

- **Los encabezados van en orden**: un `h1` por pantalla, los `h2` para sus secciones y
  los `h3` dentro de ellas. No se salta un nivel (de `h1` a `h3`) ni se elige un nivel
  por su tamaño: el tamaño lo da el token de tipografía.
- **Cada icono o imagen con significado tiene texto alternativo**: un `alt` en las
  imágenes y un `aria-label` (o un texto al lado) en los iconos.
- **Los decorativos se ocultan**: si un icono acompaña a un texto que ya dice lo mismo,
  lleva `aria-hidden="true"` para que el lector no lo lea dos veces. Una imagen
  decorativa lleva `alt=""`.

En los componentes de Faro DS:

- **`Card`** pone su título como `h3`. Si la tarjeta va justo bajo el `h1` de la
  pantalla, se cambia con `headingLevel={2}`; el tamaño de la letra no cambia.
- **`Button`**: la rueda de carga se oculta al lector, pero el botón añade un texto que no
  se ve: el lector dice «Guardar (cargando)». En un botón de solo icono, su `aria-label`
  tiene que decirlo («Guardando»).
- Los iconos de `Button`, `Input`, `Badge` y `Card` acompañan siempre a un texto, así que
  van ocultos (`aria-hidden="true"`).

### Correcto

```tsx
<h1>Mis análisis</h1>
<h2>Último análisis de sangre</h2>
<h3>Colesterol</h3>

// El icono acompaña a un texto que ya dice lo mismo: se oculta.
<IconCalendar aria-hidden="true" /> Próxima cita: 3 de diciembre

// La gráfica cuenta algo: el alt lo dice con palabras.
<img src={grafica} alt="Glucosa en ayunas de los últimos seis meses: estable, entre 85 y 95 mg/dl" />
```

### Incorrecto

```tsx
// Salta de h1 a h3 porque «el h3 tenía el tamaño que quería».
<h1>Mis análisis</h1>
<h3>Colesterol</h3>

// Un icono que es lo único que avisa, sin texto alternativo.
<IconAlertTriangle />

// Un alt que repite el nombre del archivo o dice lo obvio.
<img src={grafica} alt="grafica_glucosa_v2.png" />
```

### Checklist

- [ ] Cada pantalla tiene un solo `h1`.
- [ ] Los encabezados bajan de uno en uno (`h1` → `h2` → `h3`), sin saltos.
- [ ] El nivel del encabezado depende de la estructura, no del tamaño de la letra.
- [ ] Todo icono que va junto a un texto que dice lo mismo lleva `aria-hidden="true"`
      (como hacen ya los iconos de `Button`, `Input` y `Card`).
- [ ] Todo icono que va solo y significa algo tiene `aria-label`.
- [ ] Toda imagen tiene `alt`: con texto si cuenta algo, vacío (`alt=""`) si es
      decorativa.
- [ ] Recorriendo la página con el lector de pantalla (VoiceOver en Mac, NVDA en
      Windows) se entiende sin mirarla.

---

## 5. Zona táctil mínima

**Qué significa.** La zona táctil es el área que responde al dedo o al ratón. Si es muy
pequeña, quien tiene temblor en las manos, poca precisión o los dedos grandes pulsa lo
que no quería, o no acierta. En una app de salud, pulsar «Borrar» en vez de «Guardar»
importa.

**La regla:** toda zona pulsable mide **al menos 24 × 24 px** (ADR-001, principio 3).
Es el mínimo de la norma. El token `size.sm` (24px) es ese mínimo, y los botones de
Faro DS ya son más grandes en todos sus tamaños.

### Correcto

```tsx
// Botón solo con icono del tamaño pequeño: su zona pulsable cumple el mínimo
// aunque el icono sea más pequeño.
<Button icon={IconX} aria-label="Cerrar" size="sm" variant="ghost" /> {/* 32 × 32 px */}
```

### Incorrecto

```tsx
// Un icono de 16px como única zona pulsable: el dedo tiene que acertar en 16 × 16 px.
<button onClick={cerrar}><IconX className="size-4" /></button>
```

### Checklist

- [ ] Con la herramienta de medir de Storybook, toda zona pulsable mide al menos
      24 × 24 px.
- [ ] Si el dibujo es más pequeño (un icono), la zona que responde es más grande que él.
- [ ] Dos zonas pulsables seguidas no se solapan.
- [ ] Las alturas salen de los tokens de `size` o de los del componente, nunca de un
      número escrito a mano.

---

## 6. No depender solo del color

**Qué significa.** Hay personas que no distinguen bien algunos colores (sobre todo el
rojo del verde), que ven la pantalla en escala de grises o que usan un lector de
pantalla. Si la única pista de que un análisis está fuera de rango es que el número es
rojo, esas personas no se enteran.

**La regla:** el color nunca es la única señal (ADR-001, principio 5). Toda información
que da un color también la da un **texto**, o un **icono con nombre accesible**.

### Correcto

```tsx
// El color y el texto dicen lo mismo.
<Badge variant="error">Fuera de rango</Badge>

// El error del campo se dice con palabras, no solo con el borde rojo.
<Input label="Fecha de nacimiento" error="Escribe la fecha como dd/mm/aaaa" />
```

### Incorrecto

```tsx
// Solo un punto de color: no dice si es bueno o malo.
<span className="size-2 rounded-full bg-background-error" />

// Un número en rojo sin nada más que lo explique.
<p className="text-text-error">240 mg/dl</p>
```

### Checklist

- [ ] Cada variante de estado (`success`, `info`, `warning`, `error`) va con un texto,
      o con un icono que lleva `aria-label`, que dice lo mismo que el color.
- [ ] Los campos con error muestran el mensaje en `errorMessage`, no solo el borde rojo.
- [ ] Con el simulador de visión de Storybook en escala de grises, la historia se
      entiende igual.
- [ ] En las gráficas, cada serie se distingue también por su forma, su etiqueta o su
      leyenda, no solo por su color.

---

## Lo que no se cubre

Estos criterios también forman parte de la accesibilidad, pero esta guía no los cubre:
dependen más de cómo se escriben y se montan las pantallas que de los componentes, o
de funciones que Faro DS todavía no tiene. Quien construye la app sigue siendo
responsable de cumplirlos.

| Criterio | Qué es |
| --- | --- |
| **Texto ampliable al 200 %** | Si la persona agranda el texto hasta el doble, todo se sigue leyendo y usando: nada se corta ni se monta encima de otra cosa. |
| **Pantallas estrechas sin scroll horizontal** | En una pantalla de 320px de ancho (o al ampliar mucho la página) el contenido se adapta y solo hay que desplazarse hacia abajo, nunca hacia los lados. |
| **Movimiento reducido** | Si la persona ha pedido en su dispositivo menos animaciones (porque le marean), la app las quita o las reduce. |
| **Tiempo suficiente** | Si algo tiene un límite de tiempo (una sesión que caduca, un aviso que desaparece), la persona puede pararlo, alargarlo o recibe un aviso antes. |
| **Subtítulos y transcripciones** | Los vídeos llevan subtítulos y los audios, como una consulta grabada, tienen su texto escrito, para quien no oye o no puede poner el sonido. |
| **Idioma de la página** | La página dice en qué idioma está, para que el lector de pantalla lo pronuncie bien. |
| **Lenguaje sencillo** | Los textos se escriben con palabras corrientes y frases cortas, y se explican los términos médicos. |
| **Sin destellos** | Nada parpadea más de tres veces por segundo, porque puede provocar crisis en personas con epilepsia. |
| **Ayuda con los errores** | Al fallar algo, la app dice qué ha pasado y cómo arreglarlo, y antes de una acción importante deja revisarla, corregirla o deshacerla. |
