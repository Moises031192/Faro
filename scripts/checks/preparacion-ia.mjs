// Si un agente de IA puede leer Faro DS: existen y están al día AGENTS.md, el índice, los
// contratos, el mapa de props y las skills, y el servidor MCP funciona. Cada parte es una lista de comprobaciones y su nota
// es el porcentaje que pasa.
import { readdirSync } from 'node:fs'
import { conListaAlDia, INDICE } from './indice.mjs'
import { componentes, enRaiz, existe, leer, leerJson, prestados } from './lib.mjs'

/** Un archivo que ese día existía de verdad, no uno prestado por scripts/historico.mjs. */
const estaba = (ruta) => existe(ruta) && !prestados.includes(ruta)

const RAICES = /^(?:\.\/)?(?:src|contracts|docs|tokens|scripts|figma|evals|metrics|mcp|paquete|\.claude|\.github|\.storybook)\//
// Un nombre de ejemplo («src/components/Nombre.tsx», «contracts/<nombre>.json») no es una ruta.
const DE_EJEMPLO = /[<>{}*…$|\s]|nombre|\bX\b|NN|XXX/i

/** Las rutas del repositorio que nombra un texto entre comillas invertidas. */
export const rutasQueNombra = (texto) => [
  ...new Set(
    [...texto.matchAll(/`([^`\n]+)`/g)]
      .map((m) => m[1].replace(/^\.\//, '').replace(/:\d+$/, ''))
      .filter((r) => RAICES.test(r) && !DE_EJEMPLO.test(r)),
  ),
]
/** Los comandos «npm run …» que nombra un texto. */
export const comandosQueNombra = (texto) => [...new Set([...texto.matchAll(/npm run ([a-z][\w:-]*)/g)].map((m) => m[1]))]

/** Una lista de comprobaciones: apunta cada una y al final da la nota. */
function lista() {
  const missing = []
  let passed = 0
  let total = 0
  return {
    mirar(bien, mensaje) {
      total++
      if (bien) passed++
      else missing.push(mensaje)
    },
    resultado: (id, label, how) => ({ id, label, how, passed, total, missing }),
  }
}

/**
 * Lo que se puede nombrar aunque no esté: src/screens/ no existe si no hay pantallas (git no
 * guarda carpetas vacías), docs-web/ solo está donde se ha generado y los intentos de un eval
 * trabajan sin evals/.
 */
const puedeFaltar = (ruta) => /^(?:src\/screens|docs-web)\/?$/.test(ruta) || (ruta.startsWith('evals/') && !existe('evals'))

/** Que un documento no nombre archivos ni comandos que ya no existen. */
function mirarReferencias(l, texto, donde) {
  const { scripts } = leerJson('package.json')
  for (const ruta of rutasQueNombra(texto)) {
    if (puedeFaltar(ruta)) continue
    l.mirar(existe(ruta), `${donde} nombra ${ruta}, que no existe.`)
  }
  for (const c of comandosQueNombra(texto)) l.mirar(c in scripts, `${donde} nombra «npm run ${c}», que no existe.`)
}

function agents() {
  const l = lista()
  l.mirar(estaba('AGENTS.md'), 'no existe AGENTS.md.')
  l.mirar(estaba('CLAUDE.md') && leer('CLAUDE.md').includes('@AGENTS.md'), 'CLAUDE.md no carga AGENTS.md.')
  if (estaba('AGENTS.md')) {
    const texto = leer('AGENTS.md')
    mirarReferencias(l, texto, 'AGENTS.md')
    const adrs = existe('docs/adr') ? readdirSync(enRaiz('docs/adr')).filter((f) => f.endsWith('.md')) : []
    for (const f of adrs) l.mirar(texto.includes(`docs/adr/${f}`), `docs/adr/${f} no está en su lista de decisiones.`)
  }
  return l.resultado('agents', 'AGENTS.md', 'Comprobaciones que pasa: que existe, que CLAUDE.md lo carga, que cada archivo y cada comando que nombra existen y que apunta todos los ADR.')
}

/** Todos los textos de un JSON con su clave: [clave, texto]. */
const textosDe = (valor, clave = '') =>
  typeof valor === 'string' ? [[clave, valor]] : Object.entries(valor ?? {}).flatMap(([k, v]) => textosDe(v, Array.isArray(valor) ? clave : k))

function elIndice() {
  const l = lista()
  const existia = estaba(INDICE)
  const indice = existia ? leerJson(INDICE) : {}
  l.mirar(existia, `no existe ${INDICE}.`)
  for (const c of componentes) l.mirar(Boolean(indice.components?.[c.nombre]), `le falta el componente ${c.nombre}.`)

  // Lo que nombra en un campo propio (la ruta de un archivo) y lo que nombra en sus frases.
  const textos = textosDe(indice)
  const rutas = textos.filter(([clave]) => ['path', 'file', 'contract', 'stories', 'test'].includes(clave)).map(([, ruta]) => ruta)
  for (const ruta of new Set(rutas)) if (!puedeFaltar(ruta)) l.mirar(existe(ruta), `nombra ${ruta}, que no existe.`)
  const frases = textos.filter(([clave]) => clave === 'description' || clave === 'command').map(([, texto]) => texto)
  mirarReferencias(l, frases.join('\n'), 'una de sus frases')

  const agents = estaba('AGENTS.md') ? leer('AGENTS.md') : ''
  const primerPaso = /^## Antes de escribir código\n+1\. (.+)$/m.exec(agents)?.[1] ?? ''
  l.mirar(/lee primero/i.test(primerPaso) && primerPaso.includes(INDICE), `el paso 1 de «Antes de escribir código» de AGENTS.md no dice que se lee primero ${INDICE}.`)
  l.mirar(existia && conListaAlDia(agents, indice) === agents, 'la lista de «Dónde está cada cosa» de AGENTS.md no coincide con las partes del índice.')
  return l.resultado('index', 'Índice', 'Comprobaciones que pasa: que existe, que están todos los componentes, que cada archivo y cada comando que nombra existen, que AGENTS.md dice que se lee primero y que su lista coincide con las partes del índice.')
}

function contratos(check) {
  const l = lista()
  for (const c of componentes) {
    const suyos = check.fallos.filter((f) => f.componente === c.nombre)
    l.mirar(estaba(c.contrato) && suyos.length === 0, `${c.nombre}: ${suyos[0]?.mensaje ?? 'no tiene contrato.'}`)
  }
  for (const f of check.fallos.filter((x) => !x.componente)) l.mirar(false, f.mensaje)
  return l.resultado('contracts', 'Contratos', 'Componentes que tienen contrato y cuyo código dice lo mismo que él (check contracts).')
}

function mapaDeProps(check) {
  const l = lista()
  const existia = estaba('docs/prop-map.md')
  l.mirar(existia, 'no existe docs/prop-map.md.')
  for (const c of componentes) {
    const suyos = check.fallos.filter((f) => f.componente === c.nombre)
    l.mirar(existia && suyos.length === 0, `${c.nombre}: ${suyos[0]?.mensaje ?? 'no hay mapa con el que compararlo.'}`)
  }
  return l.resultado('prop-map', 'Mapa de props', 'Comprobaciones que pasa: que existe y que cada componente usa solo sus nombres (check prop-map).')
}

function skills() {
  const l = lista()
  const carpeta = '.claude/skills'
  const nombres = existe(carpeta) ? readdirSync(enRaiz(carpeta), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : []
  l.mirar(nombres.length > 0, `no hay ninguna skill en ${carpeta}/.`)
  for (const nombre of nombres) {
    const archivo = `${carpeta}/${nombre}/SKILL.md`
    l.mirar(existe(archivo), `${nombre} no tiene SKILL.md.`)
    if (!existe(archivo)) continue
    const texto = leer(archivo)
    const cabecera = /^---\n([\s\S]*?)\n---/.exec(texto)?.[1] ?? ''
    l.mirar(new RegExp(`^name:\\s*${nombre}\\s*$`, 'm').test(cabecera), `${nombre}: su name no es el de su carpeta.`)
    l.mirar(/^description:\s*\S/m.test(cabecera), `${nombre}: no dice cuándo usarla (description).`)
    mirarReferencias(l, texto, `la skill ${nombre}`)
  }
  return l.resultado('skills', 'Skills', 'Comprobaciones que pasan: que cada skill tiene su nombre y dice cuándo usarla, y que los archivos y comandos que nombra existen.')
}

/** El servidor MCP: que Claude Code lo encuentre y que conteste bien (npm run mcp:test, que pasa scripts/checks.mjs). */
function mcp(test) {
  const l = lista()
  l.mirar(estaba('.mcp.json'), 'no existe .mcp.json, y sin él Claude Code no encuentra el servidor.')
  l.mirar(Boolean(test?.passed), `npm run mcp:test no pasa: ${test?.mensaje ?? 'no se ha podido ejecutar.'}`)
  return l.resultado('mcp', 'MCP', 'Comprobaciones que pasa: que existe .mcp.json, con el que Claude Code encuentra el servidor, y que npm run mcp:test pasa, es decir, que cada herramienta contesta bien.')
}

/** Las seis partes, cada una con { id, label, how, passed, total, missing }. */
export const revisarLectura = ({ contracts, propMap, testDelMcp }) => [agents(), elIndice(), contratos(contracts), mapaDeProps(propMap), skills(), mcp(testDelMcp)]
