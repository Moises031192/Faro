// «faro-ds check»: pasa por todas las pantallas de un proyecto las mismas reglas que
// faro_validate_snippet. Falla si hay algún error, así que en una PR (ds-check.yml) no hace falta
// que nadie se acuerde de llamar al MCP.
import { execFileSync } from 'node:child_process'
import { existsSync, globSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { ejecutar, otroProyecto } from './leer.mjs'

const CON_JSX = /\.(?:tsx|jsx)$/
/** Lo que no es una pantalla: pruebas, historias, lo que se genera y las carpetas ocultas. */
const FUERA = /\.(?:test|spec|stories)\.\w+$|(?:^|\/)(?:node_modules|dist|build|out|coverage|storybook-static|__tests__|\.[^/]+)\//

/** Los archivos del proyecto. Con git, sin los que ignora. */
function archivosDe(proyecto) {
  try {
    return execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: proyecto, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }).split('\0')
  } catch {
    return globSync('**/*.{tsx,jsx}', { cwd: proyecto, exclude: ['**/node_modules/**'] }).map((f) => f.replaceAll(path.sep, '/'))
  }
}

/** En GitHub, cada problema sale también en su línea de la PR. */
const enGitHub = (texto) => texto.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A')

export async function check(argumentos) {
  const proyecto = process.cwd()
  const pedidos = argumentos.filter((a) => !a.startsWith('-'))
  const noEstan = pedidos.filter((a) => !existsSync(a) || !statSync(a).isFile())
  if (noEstan.length > 0) {
    console.error(`✗ No existe ${noEstan.join(', ')}.`)
    process.exitCode = 1
    return
  }
  const rutas = pedidos.length > 0 ? pedidos : archivosDe(proyecto).filter((f) => CON_JSX.test(f) && !FUERA.test(f) && existsSync(path.join(proyecto, f))).sort()
  if (rutas.length === 0) return console.log('No hay ningún archivo .tsx o .jsx que revisar.')

  const files = rutas.map((f) => ({ path: f, code: readFileSync(path.resolve(proyecto, f), 'utf8') }))
  const revisados = await ejecutar('mcp/revisar.mjs', { files, project: otroProyecto(proyecto) })
  let errores = 0
  let avisos = 0
  for (const { path: archivo, problems } of revisados) {
    if (problems.length > 0) console.log(`\n${archivo}`)
    for (const p of problems) {
      const esError = p.severity === 'error'
      if (esError) errores++
      else avisos++
      console.log(`  ${esError ? '✗' : '·'} línea ${p.line} · ${p.rule}\n    ${p.message}\n    → ${p.fix}`)
      if (process.env.GITHUB_ACTIONS) console.log(`::${p.severity} file=${enGitHub(archivo).replaceAll(',', '%2C').replaceAll(':', '%3A')},line=${p.line},title=Faro DS::${enGitHub(`${p.message} → ${p.fix}`)}`)
    }
  }
  const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`
  console.log(`\n${errores > 0 ? '✗' : '✓'} ${cuantos(rutas.length, 'archivo revisado', 'archivos revisados')}: ${cuantos(errores, 'error', 'errores')} y ${cuantos(avisos, 'aviso', 'avisos')}.`)
  if (errores > 0) process.exitCode = 1
}
