// Si un agente de IA puede leer Faro DS: existen y están al día AGENTS.md, los contratos, el
// mapa de props y las skills. Cada parte es una lista de comprobaciones y su nota es el
// porcentaje que pasa.
import { readdirSync } from 'node:fs'
import { componentes, enRaiz, existe, leer, leerJson, prestados } from './lib.mjs'

/** Un archivo que ese día existía de verdad, no uno prestado por scripts/historico.mjs. */
const estaba = (ruta) => existe(ruta) && !prestados.includes(ruta)

const RAICES = /^(?:\.\/)?(?:src|contracts|docs|tokens|scripts|figma|evals|metrics|\.claude|\.github|\.storybook)\//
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

/** Que un documento no nombre archivos ni comandos que ya no existen. */
function mirarReferencias(l, texto, donde) {
  const { scripts } = leerJson('package.json')
  for (const ruta of rutasQueNombra(texto)) {
    // src/screens/ no existe si no hay pantallas (git no guarda carpetas vacías) y los
    // intentos de un eval trabajan sin evals/.
    if (/^src\/screens\/?$/.test(ruta) || (ruta.startsWith('evals/') && !existe('evals'))) continue
    // El informe de la skill ds-audit no existe hasta la primera auditoría.
    if (ruta === 'docs/auditoria.md') continue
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

/** Las cuatro partes, cada una con { id, label, how, passed, total, missing }. */
export const revisarLectura = ({ contracts, propMap }) => [agents(), contratos(contracts), mapaDeProps(propMap), skills()]
