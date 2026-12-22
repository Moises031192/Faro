// Comprueba que el componente de cada pantalla no se llama igual que su archivo.
//
// El archivo da la dirección de la pantalla y va en español (recordatorios.tsx →
// #/recordatorios), pero el componente va en inglés (ADR-001, «Idioma»). Si los dos se
// llaman igual, casi siempre es que el nombre del componente se ha quedado en español.
// No detecta cualquier nombre en español: el resto se mira al revisar la PR.
//
// Uso:
//   npm run screens
import { existsSync } from 'node:fs'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CARPETA = 'src/screens'

/** Sin tildes, guiones ni mayúsculas: «mis-citas» y «MisCitas» quedan igual. */
const simple = (texto) =>
  texto.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toLowerCase()

/** El nombre de lo que se exporta con `export default`, si lo tiene. */
function nombrePorDefecto(fuente) {
  for (const nodo of fuente.statements) {
    if (ts.isExportAssignment(nodo) && ts.isIdentifier(nodo.expression)) return nodo.expression.text
    const marcas = ts.canHaveModifiers(nodo) ? (ts.getModifiers(nodo) ?? []) : []
    if (marcas.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword)) return nodo.name?.text
  }
}

// Git no guarda carpetas vacías: sin pantallas, src/screens/ no existe.
const carpeta = path.join(raiz, CARPETA)
const archivos = (existsSync(carpeta) ? await readdir(carpeta) : []).filter(
  (f) => f.endsWith('.tsx') && !/\.(test|stories)\.tsx$/.test(f),
)
const fallos = []
for (const archivo of archivos) {
  const texto = await readFile(path.join(raiz, CARPETA, archivo), 'utf8')
  const nombre = nombrePorDefecto(
    ts.createSourceFile(archivo, texto, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX),
  )
  if (nombre && simple(nombre) === simple(archivo.slice(0, -'.tsx'.length))) {
    fallos.push(
      `${CARPETA}/${archivo}: el componente «${nombre}» se llama igual que su archivo. Ponle un ` +
        `nombre en inglés, como «MedicalHistory». Si la palabra es igual en los dos idiomas, añade ` +
        `«Screen»: chat.tsx exporta «ChatScreen».`,
    )
  }
}

if (fallos.length > 0) {
  console.error(`✗ ${fallos.length} pantallas incumplen el ADR-001 («Idioma»):\n`)
  for (const fallo of fallos) console.error(`  - ${fallo}`)
  process.exit(1)
}
console.log(`✓ Ningún componente se llama igual que el archivo de su pantalla. Pantallas revisadas: ${archivos.length}.`)
