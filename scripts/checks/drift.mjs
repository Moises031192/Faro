// Check drift: Figma dice lo mismo que el código (AGENTS.md, regla crítica 5; ADR-007).
//
//   - Tokens: cada token de tokens/tokens.json está en figma/variables.json con su
//     colección, su nombre y su variable CSS, no sobra ninguno, y ningún valor ha cambiado
//     desde la última vez que se pasaron a Figma.
//   - Componentes: las propiedades que guardó components-to-figma en figma/components.json
//     (nombre, tipo, valores, valor por defecto y orden) son las de docs/figma-map.md.
//
// No abre Figma: compara con lo que las skills apuntaron la última vez. Un cambio hecho a
// mano en Figma no se ve aquí.
//
// Que un componente todavía no esté en Figma, o que haya cambiado después de pasarlo, es un
// aviso y no un fallo: le impide ser «stable», pero puede ser «beta» (ADR-008).
//
// Uso: node scripts/checks/drift.mjs
import { aplanar, entradasDeTema, nombreDeClase, variableCss } from '../tokens-lib.mjs'
import { errores, propiedadesDeFigma, salida as mapaAlDia } from '../figma-map.mjs'
import {
  commitQueEscribio, componentes, contratoDe, jsonEnCommit, jsonEnFecha, leer, leerJson, siEsElPrincipal,
  sinHistoria, ultimoCambio,
} from './lib.mjs'

const TOKENS = 'tokens/tokens.json'
const VARIABLES = 'figma/variables.json'
const COMPONENTES = 'figma/components.json'
const COLECCION = { primitive: 'Primitives', semantic: 'Semantic', component: 'Component' }

const valores = (json) => new Map(aplanar(json).map((t) => [t.ruta, JSON.stringify(t.valor)]))
const dia = (fecha) => new Date(fecha).toLocaleDateString('es-ES')

/** El nombre de la variable en Figma: la ruta en carpetas, sin el «default» del final. */
const nombreEnFigma = (resto) => (resto.length > 1 && resto.at(-1) === 'default' ? resto.slice(0, -1) : resto).join('/')

/** La variable CSS que enseña Figma: la del tema de Tailwind o, si no la tiene, la del token. */
function variablesCss(token) {
  const delTema = entradasDeTema(token).map((e) => e.variable)
  return delTema.length > 0 ? delTema : [variableCss(token.ruta)]
}

/** Los valores de los tokens cuando se pasó algo a Figma: justo antes, o en el mismo commit. */
function tokensAlPasar(syncedAt, registro) {
  const commit = commitQueEscribio(`"syncedAt": "${syncedAt}"`, registro)
  return [jsonEnFecha(TOKENS, syncedAt), jsonEnCommit(TOKENS, commit)].filter(Boolean).map(valores)
}

/** Los tokens de la lista que ya no valen lo mismo que al pasarlos a Figma. */
function cambiados(rutas, ahora, versiones) {
  const difiere = versiones.map((v) => rutas.filter((r) => v.get(r) !== ahora.get(r)))
  return difiere.toSorted((a, b) => a.length - b.length)[0] ?? []
}

function compararTokens(fallo) {
  const lista = aplanar(leerJson(TOKENS))
  const ahora = valores(leerJson(TOKENS))
  const registro = leerJson(VARIABLES)
  const sinPasar = new Set(registro.notPassed)
  // Las sombras no son variables en Figma, sino estilos de efecto.
  const efectos = new Map(Object.entries(registro.effectStyles).map(([nombre, e]) => [e.token, nombre]))

  for (const token of lista) {
    const { ruta } = token
    if (sinPasar.has(ruta) || efectos.has(ruta)) continue
    const v = registro.variables[ruta]
    if (!v) {
      fallo(`el token «${ruta}» no tiene variable en Figma. Pásalo con tokens-to-figma.`)
      continue
    }
    const [capa, ...resto] = ruta.split('.')
    if (v.collection !== COLECCION[capa]) fallo(`«${ruta}» está en la colección ${v.collection} de Figma y le toca ${COLECCION[capa]}.`)
    if (v.name !== nombreEnFigma(resto)) fallo(`«${ruta}» se llama «${v.name}» en Figma y le toca «${nombreEnFigma(resto)}».`)
    const validas = variablesCss(token).map((x) => `var(${x})`)
    if (!validas.includes(v.codeSyntax)) fallo(`«${ruta}» apunta en Figma a ${v.codeSyntax} y le toca ${validas[0]}.`)
  }
  for (const ruta of [...Object.keys(registro.variables), ...sinPasar, ...efectos.keys()]) {
    if (!ahora.has(ruta)) fallo(`Figma tiene «${ruta}», que ya no existe en ${TOKENS}.`)
  }

  const estilos = new Set(
    [...ahora.keys()].filter((r) => r.startsWith('semantic.typography.font-size.')).map(nombreDeClase),
  )
  for (const e of estilos) if (!registro.textStyles[e]) fallo(`falta en Figma el estilo de texto «${e}».`)
  for (const e of Object.keys(registro.textStyles)) if (!estilos.has(e)) fallo(`Figma tiene el estilo de texto «${e}», que ya no existe en ${TOKENS}.`)

  const pasados = [...ahora.keys()].filter((r) => registro.variables[r] || efectos.has(r))
  for (const ruta of cambiados(pasados, ahora, tokensAlPasar(registro.syncedAt, VARIABLES))) {
    fallo(`«${ruta}» ha cambiado de valor desde que los tokens se pasaron a Figma (${dia(registro.syncedAt)}).`)
  }
  return ahora.size
}

/** Qué no coincide entre las propiedades guardadas de un componente y su mapa: [{ propiedad, mensaje }]. */
export function diferencias(guardadas, delMapa) {
  const lista = []
  const difiere = (propiedad, mensaje) => lista.push({ propiedad, mensaje })
  const g = new Map(guardadas.map((p) => [p.name, p]))
  const m = new Map(delMapa.map((p) => [p.name, p]))
  for (const [nombre, p] of m) {
    const suya = g.get(nombre)
    if (!suya) {
      difiere(nombre, `falta en Figma la propiedad «${nombre}» (${p.type}).`)
      continue
    }
    if (suya.type !== p.type) difiere(nombre, `«${nombre}» es ${suya.type} en Figma y ${p.type} en el mapa.`)
    if (String(suya.values ?? '') !== String(p.values ?? '')) {
      difiere(nombre, `«${nombre}» tiene en Figma los valores ${suya.values?.join(', ') ?? '—'} y en el mapa ${p.values?.join(', ') ?? '—'}.`)
    }
    // null: el mapa no sabe el valor por defecto, así que no se compara.
    if (p.default !== null && String(suya.default) !== String(p.default)) {
      difiere(nombre, `«${nombre}» empieza en «${suya.default}» en Figma y en «${p.default}» en el mapa.`)
    }
  }
  for (const nombre of g.keys()) if (!m.has(nombre)) difiere(nombre, `Figma tiene la propiedad «${nombre}», que no está en el mapa.`)

  // Figma da siempre las VARIANT detrás de las demás, se creen en el orden que se creen, y su
  // API no deja mezclarlas. Por eso el orden se compara dentro de cada grupo.
  for (const esVariante of [false, true]) {
    const delGrupo = (props) => [...props].filter(([n, p]) => g.has(n) && m.has(n) && (p.type === 'VARIANT') === esVariante).map(([n]) => n)
    const ordenG = delGrupo(g)
    const ordenM = delGrupo(m)
    if (ordenG.join() !== ordenM.join()) difiere('orden', `el orden en Figma es ${ordenG.join(', ')} y en el mapa ${ordenM.join(', ')}.`)
  }
  return lista
}

export async function comprobar() {
  const fallos = []
  const avisos = []
  // Por componente: si está en Figma, qué le falta para estar alineado y en qué propiedades
  // difiere. Lo usan el estado y las notas.
  const figma = {}

  if (sinHistoria()) {
    return {
      id: 'drift', titulo: 'Figma igual que el código', figma, avisos,
      resumen: 'no se puede comprobar sin la historia de git.',
      fallos: [{ mensaje: 'Descarga el repositorio con toda su historia (en GitHub Actions, fetch-depth: 0).' }],
    }
  }

  const numTokens = compararTokens((mensaje) => fallos.push({ mensaje }))
  const tokens = { total: numTokens, fallos: fallos.map((f) => f.mensaje) }

  for (const e of errores) fallos.push({ mensaje: e })
  if (leer('docs/figma-map.md') !== mapaAlDia) fallos.push({ mensaje: 'docs/figma-map.md no está al día. Ejecuta «npm run figma-map».' })

  const registro = leerJson(COMPONENTES).components
  const ahora = valores(leerJson(TOKENS))
  const claves = new Map()

  for (const c of componentes) {
    const guardado = registro[c.nombre]
    const falta = []
    const propiedades = []
    figma[c.nombre] = { enFigma: Boolean(guardado), falta, propiedades }
    if (!guardado) {
      falta.push('todavía no está en Figma.')
      avisos.push({ componente: c.nombre, mensaje: 'todavía no está en Figma. Pásalo con components-to-figma.' })
      continue
    }

    const mal = (mensaje) => {
      falta.push(mensaje)
      fallos.push({ componente: c.nombre, mensaje })
    }
    if (!guardado.key) mal(`no tiene clave en ${COMPONENTES}.`)
    else if (claves.has(guardado.key)) mal(`tiene en ${COMPONENTES} la misma clave que ${claves.get(guardado.key)}.`)
    claves.set(guardado.key, c.nombre)
    if (guardado.file !== c.archivo) mal(`${COMPONENTES} dice que su archivo es «${guardado.file}».`)
    for (const d of diferencias(guardado.properties, propiedadesDeFigma.get(c.nombre) ?? [])) {
      propiedades.push(d)
      mal(d.mensaje)
    }

    // ¿Ha cambiado después de pasarlo? Vale también si el cambio va en el mismo commit que el registro.
    const viejo = (mensaje) => {
      falta.push(mensaje)
      avisos.push({ componente: c.nombre, mensaje: `${mensaje} Vuelve a pasarlo con components-to-figma.` })
    }
    const commit = commitQueEscribio(`"syncedAt": "${guardado.syncedAt}"`, COMPONENTES)
    for (const [que, ruta] of [['su código', c.archivo], ['su contrato', c.contrato]]) {
      const cambio = ultimoCambio(ruta)
      if (cambio.fecha > new Date(guardado.syncedAt) && cambio.commit !== commit) {
        viejo(`${que} cambió (${dia(cambio.fecha)}) después de pasarlo a Figma (${dia(guardado.syncedAt)}).`)
      }
    }
    const suyos = cambiados(contratoDe(c)?.tokens ?? [], ahora, tokensAlPasar(guardado.syncedAt, COMPONENTES))
    if (suyos.length > 0) viejo(`${suyos.length} de sus tokens cambiaron después de pasarlo a Figma: ${suyos.join(', ')}.`)
  }
  for (const nombre of Object.keys(registro)) {
    if (!componentes.some((c) => c.nombre === nombre)) fallos.push({ mensaje: `${COMPONENTES} tiene «${nombre}», que ya no existe en src/components/.` })
  }

  const enFigma = Object.values(figma).filter((f) => f.enFigma).length
  return {
    id: 'drift',
    titulo: 'Figma igual que el código',
    resumen: `${numTokens} tokens y ${enFigma} de ${componentes.length} componentes comparados con Figma: ${fallos.length} fallos.`,
    fallos,
    avisos,
    figma,
    tokens,
  }
}

await siEsElPrincipal(import.meta.url, comprobar)
