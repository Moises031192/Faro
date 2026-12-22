// Genera docs/figma-map.md: qué propiedad de Figma le toca a cada prop de cada componente.
//
// Lee los contratos de contracts/ y las reglas de figma/reglas.json. A cada prop le aplica
// la primera regla que encaja; si no encaja ninguna, tiene que haber una excepción en el
// contrato («figma/reglas.json · nombreDeLaProp»). El valor por defecto de cada propiedad sale
// de la historia principal (Playground) o, si no lo dice, del contrato. Falla si:
//   - una prop no encaja en ninguna regla y no tiene excepción;
//   - una excepción nombra una prop que no existe o que ya encaja en una regla;
//   - dos propiedades de Figma de un componente se llaman igual (Figma no lo deja);
//   - una regla usa un tipo de Figma que no es VARIANT, BOOLEAN, TEXT ni INSTANCE_SWAP.
//
// Uso:
//   npm run figma-map             escribe docs/figma-map.md
//   npm run figma-map -- --check  solo comprueba que docs/figma-map.md está al día
import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import ts from 'typescript'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const enRaiz = (...p) => path.join(raiz, ...p)
const SALIDA = 'docs/figma-map.md'
const REGLAS = 'figma/reglas.json'

const reglas = JSON.parse(await readFile(enRaiz(REGLAS), 'utf8'))
const errores = []

/* ---------- Las reglas ---------- */

const tiposFigma = new Set(reglas.propertyTypes)
for (const regla of [...reglas.rules, ...reglas.figmaOnly]) {
  const propiedades = regla.figma ?? [regla.property]
  for (const p of propiedades) {
    if (!tiposFigma.has(p.type)) {
      errores.push(`${REGLAS}: la regla «${regla.id}» usa el tipo «${p.type}», que no es de Figma.`)
    }
  }
}

/** Los valores de un tipo hecho solo de valores fijos ('sm' | 'md', 2 | 3), o null. */
function valoresFijos(tipo) {
  const partes = tipo.split('|').map((parte) => parte.trim())
  const valores = []
  for (const parte of partes) {
    const texto = parte.match(/^'([^']*)'$/) ?? parte.match(/^"([^"]*)"$/)
    if (texto) valores.push(texto[1])
    else if (/^-?\d+(\.\d+)?$/.test(parte)) valores.push(parte)
    else return null
  }
  return valores
}

/** true si la condición de una lista (exacta o por expresión) se cumple, o si no hay. */
function cumple(valor, lista, patrones) {
  if (!lista && !patrones) return true
  return (lista ?? []).includes(valor) || (patrones ?? []).some((p) => new RegExp(p).test(valor))
}

function encaja(regla, prop) {
  const m = regla.match
  if (!cumple(prop.name, m.names, m.namePatterns)) return false
  if (!cumple(prop.type, m.types, m.typePatterns)) return false
  if (m.typeKind === 'literals' && !valoresFijos(prop.type)) return false
  if (m.required !== undefined && m.required !== prop.required) return false
  return true
}

/** Las propiedades de Figma que da una regla para una prop. */
function propiedadesDe(regla, prop) {
  return regla.figma
    .filter((p) => p.when !== 'optional' || !prop.required)
    .map((p) => ({
      name: p.name.replaceAll('{prop}', prop.name),
      type: p.type,
      values: p.values === '{literals}' ? valoresFijos(prop.type) : (p.values ?? null),
    }))
}

/* ---------- Los valores por defecto ---------- */

/** El valor escrito en una prop de una historia: un texto, un true/false, un número o un icono. */
function valorEscrito(nodo) {
  if (!nodo) return true // <Button disabled>
  if (ts.isJsxExpression(nodo)) return valorEscrito(nodo.expression)
  if (ts.isStringLiteralLike(nodo)) return nodo.text
  if (ts.isNumericLiteral(nodo)) return Number(nodo.text)
  if (nodo.kind === ts.SyntaxKind.TrueKeyword) return true
  if (nodo.kind === ts.SyntaxKind.FalseKeyword) return false
  if (nodo.kind === ts.SyntaxKind.NullKeyword) return null
  if (ts.isIdentifier(nodo)) return nodo.text === 'undefined' ? undefined : { icono: nodo.text.replace(/^Icon/, '') }
  return { otro: true } // Un trozo de pantalla: se sabe que está, no cuánto vale.
}

const sinTipo = (e) => (e && (ts.isSatisfiesExpression(e) || ts.isAsExpression(e)) ? sinTipo(e.expression) : e)

/** Lo que pasan las historias de un componente: las args de la principal y, por orden, las demás. */
async function historiasDe(contrato) {
  const ruta = contrato.file.replace(/\.tsx$/, '.stories.tsx')
  const texto = await readFile(enRaiz(ruta), 'utf8').catch(() => '')
  const fuente = ts.createSourceFile(ruta, texto, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const argsDe = (objeto) => {
    const args = objeto?.properties?.find((p) => p.name?.text === 'args')?.initializer
    return Object.fromEntries(
      (args?.properties ?? []).filter(ts.isPropertyAssignment).map((p) => [p.name.text, valorEscrito(p.initializer)]),
    )
  }
  const constantes = new Map(
    fuente.statements.filter(ts.isVariableStatement).flatMap((s) => s.declarationList.declarations).map((d) => [d.name.text, sinTipo(d.initializer)]),
  )
  // Si la principal lleva su propio render, puede pasar props que no están en sus args.
  const conRender = ['meta', 'Playground'].some((n) => constantes.get(n)?.properties?.some((p) => p.name?.text === 'render'))
  const principal = { ...argsDe(constantes.get('meta')), ...argsDe(constantes.get('Playground')) }

  // La primera historia, por orden, que pasa cada prop: en sus args o en el componente que pinta.
  const primera = {}
  const apuntar = (nombre, valor) => {
    if (!(nombre in primera) && valor !== undefined) primera[nombre] = valor
  }
  const mirar = (nodo) => {
    if (ts.isPropertyAssignment(nodo) && nodo.name.text === 'args' && ts.isObjectLiteralExpression(nodo.initializer)) {
      for (const [n, v] of Object.entries(argsDe(nodo.parent))) apuntar(n, v)
    }
    if ((ts.isJsxOpeningElement(nodo) || ts.isJsxSelfClosingElement(nodo)) && nodo.tagName.getText() === contrato.name) {
      for (const a of nodo.attributes.properties) if (ts.isJsxAttribute(a)) apuntar(a.name.getText(), valorEscrito(a.initializer))
    }
    ts.forEachChild(nodo, mirar)
  }
  mirar(fuente)
  return { principal, primera, conRender }
}

/** El valor por defecto de una propiedad de Figma, o null si ninguna historia lo dice. */
function porDefecto(propiedad, prop, { principal, primera, conRender }) {
  const pasada = principal[prop.name]
  if (propiedad.type === 'BOOLEAN' && pasada === undefined && conRender) return null // No se sabe.
  if (propiedad.type === 'BOOLEAN') return pasada !== undefined && pasada !== null && pasada !== false
  if (propiedad.type === 'VARIANT') {
    const valor = pasada ?? prop.default ?? (prop.type === 'boolean' ? false : null)
    return valor === null ? null : String(valor)
  }
  const valor = pasada ?? primera[prop.name]
  if (propiedad.type === 'INSTANCE_SWAP') return valor?.icono ?? null
  return typeof valor === 'string' ? valor : null
}

/* ---------- Los contratos ---------- */

const archivos = (await readdir(enRaiz('contracts')))
  .filter((f) => f.endsWith('.json') && f !== 'contract.schema.json')
  .sort()
const contratos = await Promise.all(
  archivos.map(async (f) => ({
    archivo: `contracts/${f}`,
    ...JSON.parse(await readFile(enRaiz('contracts', f), 'utf8')),
  })),
)
contratos.sort((a, b) => a.name.localeCompare(b.name))
const historias = new Map(await Promise.all(contratos.map(async (c) => [c.name, await historiasDe(c)])))

const PREFIJO_EXCEPCION = /^figma\/reglas\.json · (.+)$/

function mapear(contrato) {
  const excepciones = new Map()
  for (const e of contrato.exceptions ?? []) {
    const prop = e.rule.match(PREFIJO_EXCEPCION)?.[1]
    if (prop) excepciones.set(prop.trim(), e.reason)
  }
  for (const prop of excepciones.keys()) {
    if (!contrato.props.some((p) => p.name === prop)) {
      errores.push(`${contrato.archivo}: la excepción de Figma nombra «${prop}», que no es una prop del contrato.`)
    }
  }

  const filas = []
  for (const prop of contrato.props) {
    const regla = reglas.rules.find((r) => encaja(r, prop))
    if (excepciones.has(prop.name)) {
      if (regla) {
        errores.push(
          `${contrato.archivo}: «${prop.name}» tiene una excepción de Figma, pero ya encaja en la regla «${regla.id}». Quita la excepción.`,
        )
      }
      filas.push({ prop: prop.name, propiedades: [], regla: null, porQue: excepciones.get(prop.name) })
      continue
    }
    if (!regla) {
      errores.push(
        `${contrato.archivo}: «${prop.name}» (${prop.type}) no encaja en ninguna regla de ${REGLAS}. Añade una regla o una excepción en el contrato, y que la apruebe una persona.`,
      )
      continue
    }
    filas.push({
      prop: prop.name,
      propiedades: propiedadesDe(regla, prop).map((p) => ({ ...p, default: porDefecto(p, prop, historias.get(contrato.name)) })),
      regla: regla.id,
      porQue: regla.why,
    })
  }

  for (const soloFigma of reglas.figmaOnly) {
    const valores = new Set(
      contrato.states.intrinsic.map((s) => soloFigma.fromIntrinsicStates[s.name]).filter(Boolean),
    )
    if (valores.size === 0) continue
    filas.push({
      prop: null,
      propiedades: [
        {
          ...soloFigma.property,
          values: soloFigma.property.values.filter((v, i) => i === 0 || valores.has(v)),
          default: soloFigma.property.values[0],
        },
      ],
      regla: soloFigma.id,
      porQue: soloFigma.why,
    })
  }

  const nombres = filas.flatMap((f) => f.propiedades.map((p) => p.name))
  for (const n of new Set(nombres.filter((n, i) => nombres.indexOf(n) !== i))) {
    errores.push(`${contrato.archivo}: dos propiedades de Figma se llaman «${n}».`)
  }
  return filas
}

/* ---------- El documento ---------- */

const codigo = (texto) => `\`${texto}\``
const celda = (texto) => texto.replaceAll('|', '\\|').replaceAll('\n', ' ')

const lineas = [
  '# Props del código en Figma',
  '',
  '<!--',
  'Archivo generado por scripts/figma-map.mjs a partir de contracts/ y figma/reglas.json.',
  'No lo edites a mano: cambia las reglas o los contratos y ejecuta «npm run figma-map».',
  '-->',
  '',
  'Esta página dice qué **propiedad de componente de Figma** le toca a cada prop de cada',
  'componente de Faro DS. Sale de los contratos de [`contracts/`](../contracts/) y de las',
  'reglas de [`figma/reglas.json`](../figma/reglas.json). Todo lo que acaba en Figma',
  '(nombres, tipos, valores y capas) va en inglés, igual que en el código.',
  '',
  'El valor **por defecto** sale de la historia principal de Storybook (`Playground`); si no lo',
  'dice, del contrato, y los textos e iconos, de la primera historia que los usa. Un guion quiere',
  'decir que no se puede saber leyendo el código: se mira en Storybook.',
  '',
  'Las propiedades van en el mismo orden que las props del contrato. Lo que no encaja en',
  'ninguna regla es una **excepción** del contrato del componente, aprobada por una persona.',
  '',
  '## Reglas',
  '',
  '| Regla | Qué decide |',
  '| --- | --- |',
  ...[...reglas.rules, ...reglas.figmaOnly].map((r) => `| ${codigo(r.id)} | ${celda(r.$description)} |`),
  '',
]

/** Las propiedades de Figma de cada componente, en orden: nombre → [{ name, type, values, default }]. */
export const propiedadesDeFigma = new Map()

for (const contrato of contratos) {
  const filas = mapear(contrato)
  propiedadesDeFigma.set(contrato.name, filas.flatMap((f) => f.propiedades))
  lineas.push(
    `## ${contrato.name}`,
    '',
    `Contrato: [\`${contrato.archivo}\`](../${contrato.archivo}).`,
    '',
    '| Prop del código | Propiedad de Figma | Tipo | Valores | Por defecto | Regla | Por qué |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  )
  for (const fila of filas) {
    const prop = fila.prop ? codigo(fila.prop) : '— (solo en Figma)'
    const regla = fila.regla ? codigo(fila.regla) : 'excepción del contrato'
    if (fila.propiedades.length === 0) {
      lineas.push(`| ${prop} | — | — | — | — | ${regla} | ${celda(fila.porQue)} |`)
      continue
    }
    const unir = (f) => fila.propiedades.map(f).join('<br>')
    lineas.push(
      `| ${prop} | ${unir((p) => codigo(p.name))} | ${unir((p) => codigo(p.type))} | ${unir((p) =>
        p.values ? p.values.map(codigo).join(', ') : '—',
      )} | ${unir((p) => (p.default === null ? '—' : codigo(celda(String(p.default)))))} | ${regla} | ${celda(fila.porQue)} |`,
    )
  }
  lineas.push(
    '',
    `**Capas:** ${contrato.anatomy.map((a) => codigo(a.part)).join(', ')}.`,
    '',
  )
}

/** Los problemas del mapa y si docs/figma-map.md está al día. Los usa scripts/checks/drift.mjs. */
export { errores }
export const salida = lineas.join('\n').replace(/\n+$/, '\n')

if (pathToFileURL(process.argv[1] ?? '').href === import.meta.url) {
  const soloComprobar = process.argv.includes('--check')
  if (errores.length > 0) {
    console.error(`npm run figma-map ha encontrado ${errores.length} problema(s):\n`)
    for (const e of errores) console.error(`  - ${e}`)
    process.exit(1)
  }

  if (soloComprobar) {
    const actual = await readFile(enRaiz(SALIDA), 'utf8').catch(() => '')
    if (actual !== salida) {
      console.error(`${SALIDA} no está al día. Ejecuta «npm run figma-map».`)
      process.exit(1)
    }
    console.log(`${SALIDA} está al día.`)
  } else {
    await writeFile(enRaiz(SALIDA), salida)
    console.log(`Escrito ${SALIDA} (${contratos.length} componentes).`)
  }
}
