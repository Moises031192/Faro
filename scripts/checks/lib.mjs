// Lo que comparten los checks de scripts/checks/: dónde está cada archivo, qué
// componentes y pantallas hay, el código leído con TypeScript y las fechas de git.
//
// Cada check exporta una función que devuelve:
//   { id, titulo, resumen, fallos: [{ componente?, pantalla?, mensaje }], avisos: [...] }
// Un fallo hace que «npm run checks» falle. Un aviso solo se enseña.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import ts from 'typescript'

export const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export const enRaiz = (...p) => path.join(raiz, ...p)
export const leer = (ruta) => readFileSync(enRaiz(ruta), 'utf8')
export const leerJson = (ruta) => JSON.parse(leer(ruta))
export const existe = (ruta) => existsSync(enRaiz(ruta))

/**
 * Al calcular un día pasado (scripts/historico.mjs), las reglas de hoy que ese día aún no
 * existían y se le prestan para poder medir. Vacío en una ejecución normal.
 */
export const prestados = process.env.FARO_PRESTADOS?.split(',') ?? []

const esAuxiliar = (f) => /\.(test|stories)\.tsx$/.test(f)
// Git no guarda carpetas vacías: sin pantallas, src/screens/ no existe.
const archivosDe = (carpeta) => (existsSync(enRaiz(carpeta)) ? readdirSync(enRaiz(carpeta)) : []).filter((f) => f.endsWith('.tsx')).sort()

/** Los componentes: un archivo de src/components/ que no es ni una historia ni un test. */
export const componentes = archivosDe('src/components')
  .filter((f) => !esAuxiliar(f))
  .map((f) => {
    const nombre = f.slice(0, -'.tsx'.length)
    return {
      nombre,
      archivo: `src/components/${f}`,
      historias: `src/components/${nombre}.stories.tsx`,
      test: `src/components/${nombre.toLowerCase()}.test.tsx`,
      contrato: `contracts/${nombre.toLowerCase()}.json`,
    }
  })

/** Las pantallas: un archivo de src/screens/ que no es ni una historia ni un test. */
export const pantallas = archivosDe('src/screens')
  .filter((f) => !esAuxiliar(f))
  .map((f) => {
    const nombre = f.slice(0, -'.tsx'.length)
    return { nombre, archivo: `src/screens/${f}`, historias: `src/screens/${nombre}.stories.tsx` }
  })

/** El contrato de un componente, o null si no lo tiene o no es un JSON válido. */
export function contratoDe(componente) {
  try {
    return leerJson(componente.contrato)
  } catch {
    return null
  }
}

/* ---------- TypeScript ---------- */

let compilador
let anterior
const leidos = new Map()
/** Código que no está en ningún archivo, como si estuviera en su ruta: ruta → texto. */
const sueltos = new Map()

/**
 * Añade un trozo de código al programa de TypeScript sin escribirlo en el disco, para pasarle las
 * mismas reglas que a un archivo. Lo usa el servidor MCP (mcp/revisar.mjs).
 */
export function anadirCodigo(archivo, texto) {
  sueltos.set(enRaiz(archivo), texto)
  // Solo cambia ese archivo: los demás ya están leídos y se aprovechan.
  anterior = compilador?.programa ?? anterior
  compilador = undefined
}

/** El programa de TypeScript con todo src/, para seguir una clase hasta donde se escribe. */
export function typescript() {
  if (!compilador) {
    const config = ts.getParsedCommandLineOfConfigFile(
      enRaiz('tsconfig.app.json'),
      {},
      { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} },
    )
    const host = ts.createCompilerHost(config.options)
    const { fileExists, readFile, getSourceFile } = host
    host.fileExists = (f) => sueltos.has(f) || fileExists(f)
    host.readFile = (f) => sueltos.get(f) ?? readFile(f)
    host.getSourceFile = (f, ...resto) => {
      if (sueltos.has(f)) {
        const antes = leidos.get(f)
        if (antes?.text !== sueltos.get(f)) leidos.set(f, ts.createSourceFile(f, sueltos.get(f), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX))
      } else if (!leidos.has(f)) leidos.set(f, getSourceFile(f, ...resto))
      return leidos.get(f)
    }
    const programa = ts.createProgram([...new Set([...config.fileNames, ...sueltos.keys()])], config.options, host, anterior)
    compilador = { programa, checker: programa.getTypeChecker() }
  }
  return compilador
}

export const fuenteDe = (archivo) => typescript().programa.getSourceFile(enRaiz(archivo))

/** Pasa por todos los nodos de un archivo. */
export function recorrer(nodo, visitar) {
  visitar(nodo)
  ts.forEachChild(nodo, (hijo) => recorrer(hijo, visitar))
}

export const lineaDe = (nodo) => {
  const fuente = nodo.getSourceFile()
  return fuente.getLineAndCharacterOfPosition(nodo.getStart()).line + 1
}
export const sitio = (nodo) => `${path.relative(raiz, nodo.getSourceFile().fileName)}:${lineaDe(nodo)}`

export const esJsx = (nodo) => ts.isJsxOpeningElement(nodo) || ts.isJsxSelfClosingElement(nodo)

/** Qué nombres de un archivo son componentes de Faro DS: nombre local → nombre en Faro DS. */
export function importadosDelDs(fuente) {
  const nombres = new Map()
  const propios = new Set(componentes.map((c) => c.nombre))
  for (const nodo of fuente.statements) {
    if (!ts.isImportDeclaration(nodo) || !nodo.importClause?.namedBindings) continue
    const origen = nodo.moduleSpecifier.text
    if (!/^@\/components(\/|$)|(^|\/)components(\/|$)|^\.\/[A-Z]/.test(origen)) continue
    if (!ts.isNamedImports(nodo.importClause.namedBindings)) continue
    for (const e of nodo.importClause.namedBindings.elements) {
      const original = (e.propertyName ?? e.name).text
      if (propios.has(original)) nombres.set(e.name.text, original)
    }
  }
  return nombres
}

/** Las props que declara el propio componente (no las que hereda de HTML): nombre → tipo. */
export function propsDelCodigo(componente) {
  const { checker } = typescript()
  const fuente = fuenteDe(componente.archivo)
  const modulo = checker.getSymbolAtLocation(fuente)
  const exportado = checker.getExportsOfModule(modulo).find((s) => s.name === `${componente.nombre}Props`)
  if (!exportado) return null
  const tipo = checker.getDeclaredTypeOfSymbol(exportado)
  const props = new Map()
  for (const rama of tipo.isUnion() ? tipo.types : [tipo]) {
    for (const prop of checker.getPropertiesOfType(rama)) {
      const propia = (prop.declarations ?? []).some((d) => d.getSourceFile() === fuente)
      const suTipo = checker.getNonNullableType(checker.getTypeOfSymbol(prop))
      // «never»: el componente la prohíbe, así que no es una prop suya.
      if (suTipo.flags & ts.TypeFlags.Never) continue
      const ya = props.get(prop.name)
      props.set(prop.name, { propia: propia || Boolean(ya?.propia), tipo: suTipo })
    }
  }
  return props
}

/** Los valores fijos de un tipo ('sm' | 'md' o 2 | 3), como texto, o null si no lo es. */
export function valoresDelTipo(tipo) {
  const partes = tipo.isUnion() ? tipo.types : [tipo]
  return partes.every((t) => t.isStringLiteral() || t.isNumberLiteral()) ? partes.map((t) => String(t.value)) : null
}

/** Los valores fijos escritos en un contrato: «'sm' | 'md'» → ['sm', 'md'], o null. */
export function valoresDelTexto(tipo) {
  const partes = tipo.split('|').map((p) => p.trim())
  return partes.every((p) => /^'[^']*'$|^-?\d+$/.test(p)) ? partes.map((p) => p.replaceAll("'", '')) : null
}

/* ---------- git ---------- */

const git = (...args) =>
  execFileSync('git', args, { cwd: raiz, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] })

/** true si el repositorio se ha descargado sin su historia: las fechas no serían fiables. */
export const sinHistoria = () => git('rev-parse', '--is-shallow-repository').trim() === 'true'

/** El último cambio de un archivo. Si tiene cambios sin commit, la fecha es ahora mismo. */
export function ultimoCambio(ruta) {
  if (git('status', '--porcelain', '--', ruta).trim()) return { fecha: new Date(), commit: 'sin-commit' }
  const [commit, fecha] = git('log', '-1', '--format=%H %aI', '--', ruta).trim().split(' ')
  return { fecha: new Date(fecha), commit }
}

/** El commit que escribió un texto en un archivo por última vez, o 'sin-commit'. */
export function commitQueEscribio(texto, ruta) {
  if (!git('show', `HEAD:${ruta}`).includes(texto)) return 'sin-commit'
  return git('log', '-1', '--format=%H', `-S${texto}`, '--', ruta).trim()
}

/** Cómo era un JSON en un momento: el del último commit anterior a esa fecha. */
export function jsonEnFecha(ruta, fecha) {
  // %at es la fecha en que se hizo el cambio, la misma que usa ultimoCambio().
  const commits = git('log', '--format=%H %aI', '--', ruta).trim().split('\n').map((l) => l.split(' '))
  const anterior = commits.find(([, f]) => new Date(f) <= new Date(fecha))
  return anterior ? jsonEnCommit(ruta, anterior[0]) : null
}

export function jsonEnCommit(ruta, commit) {
  return commit === 'sin-commit' ? leerJson(ruta) : JSON.parse(git('show', `${commit}:${ruta}`))
}

/* ---------- Ejecutar un check suelto ---------- */

export function pintar(r) {
  const donde = (f) => (f.componente ? `${f.componente}: ` : f.pantalla ? `${f.pantalla}: ` : '')
  console.log(`${r.fallos.length === 0 ? '✓' : '✗'} ${r.id} · ${r.resumen}`)
  for (const f of r.fallos) console.log(`    ✗ ${donde(f)}${f.mensaje}`)
  for (const a of r.avisos ?? []) console.log(`    · ${donde(a)}${a.mensaje}`)
}

/** Deja ejecutar un check a solas: node scripts/checks/raw-values.mjs */
export async function siEsElPrincipal(url, comprobar) {
  if (url !== pathToFileURL(process.argv[1] ?? '').href) return
  const resultado = await comprobar()
  pintar(resultado)
  process.exit(resultado.fallos.length > 0 ? 1 : 0)
}
