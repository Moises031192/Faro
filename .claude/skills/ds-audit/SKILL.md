---
name: ds-audit
description: Audita cómo se usa Faro DS en las pantallas (src/screens) y dentro de los propios componentes (src/components) y escribe el informe en docs/auditoria.md, con una nota de la A a la F por categoría, los hallazgos comprobados uno a uno, el porcentaje de uso por pantalla y los componentes que más fricción dan, y el resumen en metrics/metrics.json. Úsala cuando se pida «audita el design system», «¿qué componentes no se usan?», «¿cuánto de cada pantalla está hecho con Faro DS?», «busca botones hechos a mano», «¿hay clases de tokens que no existen?», «¿se cumplen las reglas de uso?» o «compara con la última auditoría», y de vez en cuando, después de añadir varias pantallas. No arregla nada. No es para revisar la accesibilidad (ds-a11y-checker), ni para crear el componente que falte (ds-component-creator), ni para comparar con Figma (npm run checks).
---

# ds-audit

Mira si Faro DS se usa, si se usa bien y dónde se queda corto. Los checks dicen si el
código cumple las reglas que un script puede comprobar; esta auditoría mira lo que se les
escapa y lo cuenta en un informe que se puede comparar con el anterior.

## Alcance

- **Audita `src/screens/` y `src/components/`**, sin contar historias ni tests. De los
  componentes mira cómo se usan entre ellos, no si cada uno está bien hecho: eso lo dice
  `npm run checks`.
- **No arregla nada.** Solo escribe `docs/auditoria.md` y el bloque `usageAudit` de
  `metrics/metrics.json`. Ni el código, ni los contratos, ni los tokens, ni los archivos
  generados se tocan, aunque el arreglo sea de una línea.
- **Quedan fuera** `src/ejemplos/` (no se copia ni se comprueba), `src/stories/`,
  `src/App.tsx` y `evals/`, que tiene dentro las respuestas de los encargos y no se abre.
- **No es `docs/audit.md`**, la auditoría inicial, escrita antes de los tokens. Esa no se
  toca ni cuenta como auditoría anterior.

## Archivos que lee

| Archivo | Para qué |
| --- | --- |
| `src/screens/*.tsx` | Qué componentes usa cada pantalla y qué está hecho a mano. |
| `src/components/*.tsx` | Qué componentes van dentro de otros y si alguno repite a otro. |
| `docs/relaciones.json` | El punto de partida: quién usa a quién y cuántas veces. Es un archivo generado y puede estar atrasado: el código manda. |
| `contracts/*.json` | `usage` (si no usarlo es un problema), `purpose`, `neverUseFor`, `guidelines` y `content` (las reglas de uso), `composedOf`, `exceptions`, `governance` y `deprecated`. Se leen enteros. |
| `tokens/tokens.json` | Qué tokens existen. |
| `tokens/README.md` | Su sección «Reglas de uso»: qué token toca en cada caso. |
| `docs/prop-map.md` | Cómo se llaman las props y los valores, para que cada arreglo propuesto use nombres que existen. |
| `docs/auditoria.md` | La auditoría anterior, si la hay. Se lee **antes** de escribir la nueva encima. |

## Pasos

### 1. Preparar

- Crea una rama desde `main` al día: `auditoria/<fecha>`.
- Si existe `docs/auditoria.md`, apunta su fecha, sus notas y su lista de hallazgos.
- Lee todos los contratos y las reglas de uso de los tokens. Sin eso, el paso 6 no se
  puede hacer.
- Ejecuta `npm run lint`. Si algo falla, dilo en el informe: la auditoría sigue.

### 2. Contar

Ejecuta esto desde la raíz del repositorio. Solo lee. Guarda su salida en un archivo
temporal, fuera del repositorio: el paso 10 la necesita.

```bash
node --input-type=module <<'FIN'
import path from 'node:path'
import ts from 'typescript'
import { compile } from '@tailwindcss/node'
import { componentes, contratoDe, enRaiz, esJsx, fuenteDe, importadosDelDs, leer, leerJson, pantallas, recorrer, sitio } from './scripts/checks/lib.mjs'
import { COLOCAN, clasesDeTokens, comprobar, textosDeClase, valoresAMano } from './scripts/checks/raw-values.mjs'
import { calcularRelaciones } from './scripts/checks/relaciones.mjs'

const relaciones = calcularRelaciones()
const tokens = clasesDeTokens()
const variables = new Set(leer('src/styles/tokens.css').concat(leer('src/styles/theme.css')).match(/--[\w-]+(?=\s*:)/g))
const css = await compile(leer('src/index.css'), { base: enRaiz('src'), onDependency() {} })
let antes = css.build([])
// Una clase existe si Tailwind escribe CSS para ella.
const existeClase = (clase) => { const ahora = css.build([clase]); const si = ahora !== antes; antes = ahora; return si }
const cache = new Map()
const existe = (clase) => cache.get(clase) ?? (cache.set(clase, existeClase(clase)), cache.get(clase))

const CONTROLES = /^(button|a|input|textarea|select|option|dialog|details|summary|table|progress|meter|svg)$/
const CAJA = /^(bg|border|rounded|shadow|ring|outline)(-|$)/
const base = (clase) => clase.split(/:(?![^[]*\])/).at(-1).replace(/^[!-]|!$/g, '')
const attr = (n, nombre) => n.attributes.properties.find((a) => ts.isJsxAttribute(a) && a.name.getText() === nombre)

function mirar({ archivo }) {
  const fuente = fuenteDe(archivo)
  const delDs = importadosDelDs(fuente)
  const importados = new Map()
  for (const n of fuente.statements) if (ts.isImportDeclaration(n))
    for (const e of [n.importClause?.name, ...(n.importClause?.namedBindings?.elements?.map((x) => x.name) ?? [])].filter(Boolean)) importados.set(e.text, n.moduleSpecifier.text)
  const r = { ds: {}, aMano: [], estructura: 0, dePiezas: [], clases: { token: 0, aMano: [], fueraDeTokens: [], fantasma: [], deComponente: [] } }
  recorrer(fuente, (n) => {
    // Las clases, estén donde estén (también dentro de un componente del DS).
    if (esJsx(n)) for (const nodo of textosDeClase(attr(n, 'className')?.initializer)) for (const clase of nodo.text.split(/\s+/).filter(Boolean)) {
      const limpia = base(clase)
      const donde = `${clase} (${sitio(nodo)})`
      const ruta = tokens.get(limpia)
      const sinVariable = (clase.match(/--[\w-]+/g) ?? []).some((v) => !variables.has(v))
      if (ruta) { r.clases.token++; if (ruta.startsWith('component.')) r.clases.deComponente.push(donde) }
      else if (sinVariable) r.clases.fantasma.push(donde)
      else if (valoresAMano(clase).length > 0) r.clases.aMano.push(donde)
      else if (COLOCAN.some((x) => x.test(limpia))) continue
      else (existe(clase) ? r.clases.fueraDeTokens : r.clases.fantasma).push(donde)
    }
    if (!esJsx(n)) return
    const etiqueta = n.tagName.getText()
    if (delDs.has(etiqueta)) { const c = delDs.get(etiqueta); (r.ds[c] ??= []).push(sitio(n)); return }
    if (/^[A-Z]/.test(etiqueta)) {
      const origen = importados.get(etiqueta)
      // Una pieza del propio archivo no cuenta: ya cuenta lo que lleva dentro. Un icono, tampoco.
      if (origen && !origen.startsWith('@tabler/')) r.dePiezas.push(`<${etiqueta}> de ${origen} (${sitio(n)})`)
      return
    }
    for (let p = n.parent; p; p = p.parent) if (ts.isJsxElement(p) && p.openingElement !== n && p.openingElement.tagName.getText() === 'svg') return
    const clases = textosDeClase(attr(n, 'className')?.initializer).flatMap((x) => x.text.split(/\s+/)).map(base)
    const pinta = clases.some((c) => CAJA.test(c) && !COLOCAN.some((x) => x.test(c))) || attr(n, 'style')
    if (CONTROLES.test(etiqueta) || (pinta && etiqueta !== 'main') || attr(n, 'onClick') || attr(n, 'role')) r.aMano.push(`<${etiqueta}> (${sitio(n)})`)
    else r.estructura++
  })
  for (const c of ['aMano', 'fueraDeTokens', 'fantasma', 'deComponente']) r.clases[c] = [...new Set(r.clases[c])]
  return r
}

// Lo que un componente lleva dentro cuenta cada vez que se usa.
const dentro = (nombre, veces, suma) => { for (const u of relaciones[nombre].uses) { suma[u.name] = (suma[u.name] ?? 0) + veces * u.times; dentro(u.name, veces * u.times, suma) } }
const porPantalla = {}
const usos = Object.fromEntries(componentes.map((c) => [c.nombre, { directos: 0, dentroDeOtros: 0, ...contratoDe(c)?.usage, enComponentes: relaciones[c.nombre].usedBy.components, enPantallas: relaciones[c.nombre].usedBy.screens, retirado: Boolean(contratoDe(c)?.deprecated) }]))
for (const p of pantallas) {
  const r = mirar(p)
  const deDentro = {}
  for (const [c, sitios] of Object.entries(r.ds)) { usos[c].directos += sitios.length; dentro(c, sitios.length, deDentro) }
  for (const [c, veces] of Object.entries(deDentro)) usos[c].dentroDeOtros += veces
  const ds = Object.values(r.ds).flat().length
  const total = ds + r.aMano.length
  porPantalla[p.nombre] = { deFaroDS: ds, estructuraYTexto: r.estructura, porcentaje: total ? Math.floor((100 * ds) / total) : null, ...r }
}
const igual = JSON.stringify(leerJson('docs/relaciones.json').components) === JSON.stringify(relaciones)
console.log(JSON.stringify({
  relacionesAlDia: igual,
  usos,
  pantallas: porPantalla,
  componentes: Object.fromEntries(componentes.map((c) => { const { ds, aMano, dePiezas, clases } = mirar(c); return [c.nombre, { ds, aMano, dePiezas, clases: { ...clases, deComponente: undefined } }] })),
  estilosPisados: (await comprobar()).fallos.filter((f) => f.pantalla),
}, null, 2))
FIN
```

**Lo que sale son pistas, no hallazgos.** Un hallazgo lo es después del paso 7. Si el
comando falla, arréglalo solo en tu copia, no a ojo: sin las cuentas no hay notas.

| Dato | Qué es |
| --- | --- |
| `relacionesAlDia` | Si `docs/relaciones.json` dice lo mismo que el código. Si es `false`, es un hallazgo `info` y valen las cuentas del código. |
| `usos` | Por componente: cuántas veces está escrito en las pantallas (`directos`), cuántas llega dentro de otro (`dentroDeOtros`; cada `Toast` lleva un `Button`), en qué componentes y pantallas (`enComponentes`, `enPantallas`) y su `usage`. |
| `porcentaje` | De lo que podría ser un componente, cuánto es de Faro DS: `deFaroDS / (deFaroDS + aMano)`. |
| `aMano` | HTML que es un control (`<button>`, `<a>`, `<select>`, `<table>`…), que se pulsa o que pinta su propia caja (fondo, borde, radio, sombra). El fondo de la pantalla entera, en su `<main>`, no cuenta. |
| `estructuraYTexto` | HTML que solo coloca o escribe (`<div className="flex">`, `<h1>`, `<p>`). No cuenta en el porcentaje, porque Faro DS no tiene componente para eso, pero se dice en el informe. |
| `clases.fantasma` | Clases para las que Tailwind no escribe nada, o que nombran una variable que no existe. |
| `clases.aMano` y `clases.fueraDeTokens` | Clases que funcionan, pero no salen de un token (`bg-teal-600`, `p-4`). En `fueraDeTokens` puede haber alguna que solo coloca (`grid-cols-2`): esa se descarta. |
| `clases.deComponente` | Una pantalla que usa un token de un componente (`bg-card-background-neutral`) casi siempre lo está imitando. |
| `estilosPisados` | Componentes de Faro DS a los que la pantalla les cambia el aspecto. |

**Si no hay pantallas**, no hay nada que decir de su uso: esas notas van como `—`, y que no
haya pantallas es un solo hallazgo `info`, no uno por componente.

### 3. Uso de cada componente

Cada componente con `directos` y `dentroDeOtros` a cero:

- **`usage.scope` es `general`**: es un problema (`aviso`). Sirve en cualquier pantalla y
  ninguna lo usa. Busca por qué: ¿alguna lo ha hecho a mano?
- **`usage.scope` es `specific`**: mira `usage.where`. Si ninguna de esas pantallas existe
  todavía, es lo correcto y no es un hallazgo; se cuenta en la tabla de uso. Si alguna
  existe y no lo usa, es un `aviso`.
- **Tiene `deprecated`**: no usarlo es lo correcto. Lo malo es que se use (`aviso`).

Uno que solo llega dentro de otros sí se usa; dilo en la tabla.

### 4. Imitaciones y estilos pisados

- **Compara cada elemento de `aMano` con el `purpose` y las `parts` de los contratos.** Si
  hace lo mismo que un componente, es una imitación: un `<button>` con estilos, un `<div>`
  con borde, fondo y radio que hace de `Card`, un `<span>` de color que hace de `Badge`.
- **Busca también lo que el comando no ve**: un bloque repetido en dos pantallas, una pieza
  de la propia pantalla (`function Bubble()`) que rehace un componente, o un componente que
  copia a otro en vez de usarlo.
- **Si no hay ningún componente que lo haga** (un enlace, un selector), no es una
  imitación. Es un hallazgo `info` de «Componentes frente a HTML», de tipo «falta un
  componente».
- En `src/components/`, el HTML es lo normal: un componente se construye con él. Solo es un
  hallazgo si repite a otro componente y su contrato no lo explica (`composedOf`,
  `exceptions`, `a11y`).
- **Estilos pisados**: todo lo de `estilosPisados`. Que `className` coloque la pieza
  (márgenes, ancho, posición) está permitido.

### 5. Tokens

- **Fantasma**: abre `tokens/tokens.json` y comprueba que el token no existe. Busca el que
  se quería usar (una letra cambiada, un nombre antiguo) y ponlo en el arreglo. Una clase
  sin CSS que no se parece a ningún token puede ser una marca para un test: descártala si
  algo la usa.
- **A mano o fuera de los tokens**, en una pantalla: es un hallazgo, con el token que toca.
- **Por qué importa**: una clase fantasma no da error; simplemente no pinta nada.

### 6. Reglas de uso

Es lo que pasa los checks y aun así está mal. No hay comando: se lee.

- Por cada componente que usa una pantalla, repasa **una a una** las frases de su
  `neverUseFor`, `guidelines` (`do`, `dont` y `combinations`) y `content`. Por cada pantalla,
  repasa también las de «Reglas de uso» de `tokens/README.md`.
- Mira la pantalla entera, con todos sus estados: cuántos `Button` `primary` hay en un mismo
  grupo, si un color de estado significa lo que dice, si los textos de botones, títulos y
  errores siguen `content`, si los tamaños de un formulario coinciden.
- Haz lo mismo con los componentes que llevan otro dentro.
- **Cada hallazgo cita la regla que incumple y dónde está escrita.** Sin regla escrita no
  hay hallazgo: si falta la regla, apúntalo como `info` de tipo «falta documentación».

### 7. Comprobar cada hallazgo

Antes de escribir nada, **abre el archivo de cada hallazgo por su línea** y contesta:

- [ ] ¿Está ahí, en esa línea, y es lo que creías?
- [ ] ¿No lo explica un comentario, el contrato (`exceptions`, `composedOf`) o un ADR?
- [ ] ¿El arreglo existe? El componente, la prop, el valor y el token que propones están en
      el contrato, en `docs/prop-map.md` y en `tokens/tokens.json`. Si no existen, dilo: lo
      decide una persona («Permisos» de `AGENTS.md`).
- [ ] Si dice que **algo no se usa**, búscalo en el código, no te fíes de
      `docs/relaciones.json` ni de la cuenta:
      `grep -rnw "<Componente>" src/screens src/components --include="*.tsx"`. Puede llegar
      con otro nombre (`import { Card as Panel }`, `import * as DS`) o desde un archivo que
      no es una pantalla.

Lo que no se confirma se quita. Al final del informe se dice cuántas pistas se han
descartado y por qué.

### 8. Gravedad, categoría y tipo

Cada hallazgo es **un problema en un archivo**. Si la misma causa se repite en el mismo
archivo, es un solo hallazgo con todas sus líneas.

| Gravedad | Cuándo |
| --- | --- |
| **crítico** | Quien usa Faro sale perjudicado, o lo que se ve no es lo que se quería: una clase fantasma, un estado de salud con un color que dice otra cosa, borrar algo sin que lo parezca, un control hecho a mano que no se puede usar con el teclado. |
| **aviso** | Funciona, pero se sale del sistema: una imitación, estilos pisados, un valor a mano, una regla de uso incumplida, un componente `general` sin usar. |
| **info** | Conviene saberlo y no hay nada mal hecho: falta un componente, falta una regla escrita, `docs/relaciones.json` atrasado. |

Cada uno va en **una sola categoría**, para no restar dos veces:

| Categoría | Qué hallazgos lleva |
| --- | --- |
| Uso de componentes | Componentes sin usar o retirados que se usan (paso 3). |
| Componentes frente a HTML | HTML a mano que ningún componente cubre (paso 4). |
| Tokens | Clases fantasma y valores fuera de los tokens (paso 5). |
| Reglas de uso | Reglas incumplidas (paso 6) y estilos pisados (paso 4). |
| Duplicados | Imitaciones y componentes que repiten a otro (paso 4). |

Y **un tipo**, que dice por qué habrá pasado y a quién le toca:

| Tipo | Cuándo |
| --- | --- |
| falta documentación | El componente o el token sirven, pero su contrato no dice cómo usarlo en ese caso, o lo dice donde no se ve. |
| API confusa | El contrato lo explica y aun así es fácil equivocarse: el nombre de la prop engaña, el valor por defecto no es el que toca o TypeScript deja hacerlo mal. |
| falta un componente | Faro DS no tiene la pieza, la variante o el tamaño que se necesitaba. |

Si dudas entre dos, pregúntate qué habría evitado el error: una frase, un cambio en las
props o una pieza nueva. Un hallazgo que no es de fricción (no hay pantallas,
`docs/relaciones.json` atrasado) va sin tipo: `—`.

### 9. Poner las notas

De 0 a 100, redondeando hacia abajo:

| Categoría | Cómo se calcula |
| --- | --- |
| Uso de componentes | Componentes sin hallazgo en esta categoría, entre todos. |
| Componentes frente a HTML | `deFaroDS / (deFaroDS + aMano)`, sumando todas las pantallas. |
| Tokens | Clases que salen de un token, entre esas más las que son hallazgo, sumando pantallas y componentes. |
| Reglas de uso | 100, menos 15 por crítico, 5 por aviso y 1 por info. |
| Duplicados | Igual que la anterior. |

- **La letra**: A desde 90, B desde 80, C desde 70, D desde 60, E desde 50 y F por debajo.
- **Con un crítico, la categoría no pasa de C**, tenga los puntos que tenga.
- **La nota global** es la media de los puntos de las categorías medidas. Con algún crítico
  en cualquiera, no pasa de B.
- **Lo que no se ha podido medir es `—`**, no un cero ni una A, y no entra en la media. Sin
  pantallas, no se miden «Uso de componentes» ni «Componentes frente a HTML».

### 10. Escribir el resultado

- Escribe `docs/auditoria.md` con la forma de «Resultado», encima de la anterior (la vieja
  queda en git).
- **La comparación** empareja los hallazgos por archivo, componente y problema, no por
  número ni por línea, que cambian. Di cuáles se han resuelto, cuáles siguen y cuáles son
  nuevos.
- Guarda el resumen en `metrics/metrics.json`, solo en su bloque `usageAudit`; el resto lo
  escribe `npm run checks`, que respeta ese bloque. Rellena los datos y ejecuta:

  ```bash
  CUENTA=<archivo con la salida del paso 2> node --input-type=module <<'FIN'
  import { execFileSync } from 'node:child_process'
  import { readFileSync, writeFileSync } from 'node:fs'
  const ruta = 'metrics/metrics.json'
  const cuenta = JSON.parse(readFileSync(process.env.CUENTA, 'utf8'))
  // Los hallazgos, en el orden del informe. component: null si no es de ninguno.
  // type: 'docs' (falta documentación), 'api' (API confusa), 'missing' (falta un componente) o null.
  const list = [
    {
      id: 1,
      severity: 'warning',
      category: 'duplicates',
      component: 'Button',
      type: 'api',
      where: ['src/screens/ejemplo.tsx:42'],
      problem: 'Un <button> con estilos propios hace lo mismo que Button.',
      fix: 'Usar Button con variant="secondary".',
    },
  ]
  // Lo no medido: grade y score a null, con el motivo en reason.
  const categories = {
    usage: { grade: 'B', score: 87, reason: '7 de 8 componentes se usan.' },
    componentsVsHtml: { grade: 'C', score: 75, reason: '9 de 12 elementos son de Faro DS.' },
    tokens: { grade: 'A', score: 100, reason: '300 de 300 clases salen de un token.' },
    usageRules: { grade: 'A', score: 100, reason: 'Ningún hallazgo.' },
    duplicates: { grade: 'A', score: 95, reason: '1 aviso.' },
  }
  const overall = { grade: 'A', score: 91 }

  const contar = (lista) => Object.fromEntries(['critical', 'warning', 'info'].map((s) => [s, lista.filter((h) => h.severity === s).length]))
  const usageAudit = {
    date: '2026-01-31',
    commit: execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(),
    overall,
    categories,
    findings: contar(list),
    components: Object.fromEntries(Object.keys(cuenta.usos).map((c) => [c, contar(list.filter((h) => h.component === c))])),
    usage: Object.fromEntries(Object.entries(cuenta.usos).map(([c, u]) => [c, { scope: u.scope, direct: u.directos, nested: u.dentroDeOtros, components: u.enComponentes, screens: u.enPantallas }])),
    screens: Object.fromEntries(Object.entries(cuenta.pantallas).map(([p, d]) => [p, { ds: d.deFaroDS, byHand: d.aMano.length, percent: d.porcentaje }])),
    list,
  }
  const { usageAudit: _, history, ...resto } = JSON.parse(readFileSync(ruta, 'utf8'))
  writeFileSync(ruta, `${JSON.stringify({ ...resto, usageAudit, history }, null, 2)}\n`)
  FIN
  ```

  Las notas y los textos de arriba son un ejemplo: van los de la auditoría. Lo que se puede
  contar (hallazgos por componente, usos y pantallas) sale solo. La página Datos/Uso de
  Storybook pinta este bloque.
- Comprueba con `git status` que solo han cambiado esos dos archivos, y abre una PR con el
  resumen en la descripción.

## Resultado

`docs/auditoria.md`, con esta forma y en lenguaje sencillo:

```markdown
# Auditoría de uso de Faro DS

Fecha: <día/mes/año>, sobre el commit <commit>. La escribe la skill ds-audit; no arregla
nada.

<Dos o tres frases: cómo está, lo más grave y qué haría primero.>

## Notas

| Categoría | Nota | Puntos | Por qué |
| --- | --- | --- | --- |
| Uso de componentes | B | 87 | 7 de 8 componentes se usan. |
| Componentes frente a HTML hecho a mano | C | 75 | 9 de 12 elementos son de Faro DS. |
| Tokens | A | 96 | … |
| Reglas de uso | B | 85 | … |
| Duplicados | C | 79 | … |
| **Global** | **B** | **84** | |

## Resumen por componente

| Componente | Usos directos | Dentro de otros | Crítico | Aviso | Info |
| --- | --- | --- | --- | --- | --- |

<Todos, también los que no tienen hallazgos. Los que no se usan, con su motivo.>

## Hallazgos

| N.º | Gravedad | Categoría | Dónde | Qué pasa | Cómo se arreglaría |
| --- | --- | --- | --- | --- | --- |
| 1 | aviso | Duplicados | `src/screens/<pantalla>.tsx:42` | `<button>` con estilos propios que hace lo mismo que `Button`. | `<Button variant="secondary">`. |

<De más a menos grave. En «Reglas de uso», la regla citada y su archivo.>

## Comparación con la auditoría anterior

<Fecha de la anterior; cada nota, antes y ahora; hallazgos resueltos, los que siguen y los
nuevos. O «Es la primera auditoría: no hay con qué comparar».>

## Uso por pantalla

| Pantalla | De Faro DS | A mano | Porcentaje | Estructura y texto (no cuenta) |
| --- | --- | --- | --- | --- |

<Debajo, por pantalla, qué está hecho a mano y en qué línea.>

## Fricción

<Los componentes, de más a menos hallazgos. Si empatan, antes el que tenga más graves.>

| Componente | Hallazgos | Cuáles y de qué tipo |
| --- | --- | --- |
| Button | 2 | 1 (falta un componente), 4 (API confusa) |
| Sin componente | 1 | 6 (falta un componente: un enlace) |

## Cómo se ha comprobado

<Cuántas pistas dio el comando, cuántas se han descartado y por qué, y lo que no se ha
podido mirar.>
```

- **Cada hallazgo cuenta para un componente**: el imitado, el pisado, el mal usado o el que
  no se usa. Si no hay ninguno, va en «Sin componente», también en el resumen, para que las
  sumas cuadren con la lista.
- En `metrics/metrics.json`, el bloque `usageAudit`, con las mismas cifras.

## Checklist

Antes de terminar, comprueba que:

- [ ] Se ha leído la auditoría anterior antes de escribir encima, o el informe dice que es
      la primera.
- [ ] Se han leído enteros los contratos y las «Reglas de uso» de `tokens/README.md`.
- [ ] Cada componente sin usar se ha buscado en el código y se ha mirado su `usage`.
- [ ] Cada hallazgo se ha abierto por su línea, y tiene archivo, línea, gravedad, categoría,
      tipo y arreglo.
- [ ] Cada regla incumplida cita la regla y dónde está escrita.
- [ ] Cada arreglo usa componentes, props y tokens que existen, o dice que falta crearlos y
      que lo decide una persona.
- [ ] Ningún hallazgo resta en dos categorías.
- [ ] Las notas salen de las fórmulas del paso 9, y lo no medido es `—`.
- [ ] Los hallazgos de cada gravedad suman lo mismo en la lista, en el resumen por
      componente, en la fricción y en `metrics/metrics.json`.
- [ ] Solo han cambiado `docs/auditoria.md` y `metrics/metrics.json`: no se ha arreglado
      nada.
