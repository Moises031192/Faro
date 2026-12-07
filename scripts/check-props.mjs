// Comprueba que los componentes y sus contratos cumplen el mapa de props
// (docs/prop-map.md, obligatorio por el ADR-005).
//
// Lee las tablas del mapa, así que no hay listas repetidas aquí: para cambiar una regla
// se cambia el mapa. Revisa:
//   - las props propias de cada componente de src/components/ (las que declara su
//     archivo, no las que hereda de HTML), con el compilador de TypeScript;
//   - las props de cada contrato de contracts/.
//
// Uso:
//   npm run props
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const enRaiz = (...p) => path.join(raiz, ...p)
const MAPA = 'docs/prop-map.md'

/* ---------- Leer el mapa ---------- */

const mapa = await readFile(enRaiz(MAPA), 'utf8')

/** Las filas de la primera tabla que hay bajo el título que empieza por `titulo`. */
function filasDeTabla(titulo) {
  const inicio = mapa.indexOf(`\n## ${titulo}`)
  if (inicio === -1) throw new Error(`${MAPA} no tiene la sección «${titulo}».`)
  const lineas = mapa.slice(inicio).split('\n').slice(1)
  const desde = lineas.findIndex((l) => l.startsWith('|'))
  const filas = []
  for (const linea of lineas.slice(desde + 2)) {
    if (!linea.startsWith('|')) break
    filas.push(linea.split('|').slice(1, -1).map((celda) => celda.trim()))
  }
  return filas
}

/** El nombre entre comillas invertidas de una celda: «`isLoading`» → isLoading. */
const nombre = (celda) => celda.match(/^`([^`]+)`$/)?.[1]

/**
 * Los nombres prohibidos que se comprueban solos: los que no llevan una aclaración entre
 * paréntesis (esos dependen del contexto y se miran al revisar la PR).
 */
function prohibidos(celda) {
  return celda
    .split(/,\s*(?![^(]*\))/)
    .map((parte) => parte.trim())
    .filter((parte) => !parte.includes('('))
    .map((parte) => nombre(parte))
    .filter((n) => n && /^[A-Za-z][\w-]*$/.test(n))
}

// Atributos de HTML de la sección 3: conservan su nombre aunque salgan como prohibidos.
const atributosHtml = new Set(
  filasDeTabla('3. Excepciones').flatMap(([celda]) =>
    [...celda.matchAll(/`([\w-]+)`/g)].map((m) => m[1]),
  ),
)

const propProhibida = new Map() // nombre prohibido → nombre correcto
for (const [correcto, prohibido] of filasDeTabla('1. Vocabulario')) {
  for (const n of prohibidos(prohibido)) {
    if (!atributosHtml.has(n)) propProhibida.set(n, nombre(correcto))
  }
}

const valoresVariant = new Set()
const valorProhibido = new Map()
for (const [correcto, prohibido] of filasDeTabla('2. Valores de `variant`')) {
  valoresVariant.add(nombre(correcto))
  for (const n of prohibidos(prohibido)) valorProhibido.set(n, nombre(correcto))
}

/* ---------- Comprobar ---------- */

const fallos = []

function revisarProp(donde, prop, { esIcono = false, valores = [] } = {}) {
  if (propProhibida.has(prop)) {
    fallos.push(`${donde}: la prop «${prop}» está prohibida; se llama «${propProhibida.get(prop)}».`)
  }
  if (esIcono && prop !== 'iconStart' && prop !== 'iconEnd') {
    fallos.push(`${donde}: la prop «${prop}» recibe un icono; se llama «iconStart» o «iconEnd».`)
  }
  for (const valor of valores) {
    if (valoresVariant.has(valor)) continue
    const correcto = valorProhibido.get(valor)
    fallos.push(
      correcto
        ? `${donde}: el valor «${valor}» de variant está prohibido; es «${correcto}».`
        : `${donde}: el valor «${valor}» de variant no está en la sección 2 del mapa.`,
    )
  }
}

// Componentes: las props de cada «XProps» exportado, con TypeScript.
const carpeta = enRaiz('src/components')
const archivos = (await readdir(carpeta))
  .filter((f) => f.endsWith('.tsx') && !f.includes('.stories.'))
  .map((f) => path.join(carpeta, f))

const config = ts.getParsedCommandLineOfConfigFile(
  enRaiz('tsconfig.app.json'),
  {},
  { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} },
)
const programa = ts.createProgram(archivos, config.options)
const checker = programa.getTypeChecker()
const esPropia = (simbolo) =>
  (simbolo.declarations ?? []).some((d) => d.getSourceFile().fileName.startsWith(carpeta))
const literales = (tipo) =>
  (tipo.isUnion() ? tipo.types : [tipo]).filter((t) => t.isStringLiteral()).map((t) => t.value)

for (const archivo of archivos) {
  const fuente = programa.getSourceFile(archivo)
  const modulo = checker.getSymbolAtLocation(fuente)
  if (!modulo) continue
  for (const exportado of checker.getExportsOfModule(modulo)) {
    if (!exportado.name.endsWith('Props')) continue
    const tipo = checker.getDeclaredTypeOfSymbol(exportado)
    // Si el tipo es una unión (por ejemplo, con texto o con aria-label), se miran todas las ramas.
    const ramas = tipo.isUnion() ? tipo.types : [tipo]
    const vistas = new Set()
    for (const rama of ramas) {
      for (const prop of checker.getPropertiesOfType(rama)) {
        if (vistas.has(prop.name) || !esPropia(prop)) continue
        vistas.add(prop.name)
        const tipoProp = checker.getNonNullableType(checker.getTypeOfSymbol(prop))
        const textoTipo = checker.typeToString(tipoProp)
        revisarProp(`${path.relative(raiz, archivo)} (${exportado.name})`, prop.name, {
          esIcono: /TablerIcon|ForwardRefExoticComponent<IconProps/.test(textoTipo),
          valores: prop.name === 'variant' ? literales(tipoProp) : [],
        })
      }
    }
  }
}

// Contratos: el nombre de cada prop y los valores de variant.
for (const archivo of (await readdir(enRaiz('contracts'))).filter(
  (f) => f.endsWith('.json') && f !== 'contract.schema.json',
)) {
  const contrato = JSON.parse(await readFile(enRaiz('contracts', archivo), 'utf8'))
  for (const prop of contrato.props ?? []) {
    revisarProp(`contracts/${archivo}`, prop.name, {
      esIcono: /TablerIcon/.test(prop.type),
      valores: prop.name === 'variant' ? [...prop.type.matchAll(/'([^']+)'/g)].map((m) => m[1]) : [],
    })
  }
}

if (fallos.length > 0) {
  console.error(`✗ ${fallos.length} incumplimientos de ${MAPA} (ADR-005):\n`)
  for (const fallo of fallos) console.error(`  - ${fallo}`)
  process.exit(1)
}
console.log(
  `✓ Componentes y contratos cumplen ${MAPA}: ${propProhibida.size} nombres de prop y ` +
    `${valorProhibido.size} valores de variant prohibidos revisados.`,
)
