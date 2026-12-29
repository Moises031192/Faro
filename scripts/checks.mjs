// Ejecuta los seis checks de scripts/checks/ (las reglas críticas de AGENTS.md), calcula el
// estado de cada componente (docs/adr/008-estado-de-componentes.md) y escribe:
//   - docs/componentes.md    el estado de cada componente y qué le falta;
//   - metrics/metrics.json   lo mismo en datos, con las notas de las páginas de Datos de
//                            Storybook (scripts/checks/notas.mjs) y un histórico por fecha;
//   - docs/relaciones.json   quién usa a quién y qué tokens usa cada componente;
//   - docs/indice.json       dónde está cada cosa (scripts/checks/indice.mjs), y la lista de sus
//                            partes en AGENTS.md;
//   - docs/contraste.md      lo reescribe el check de accesibilidad.
//
// Cinco checks miran los componentes y dan su estado y sus notas. El sexto, librerias, mira todo
// el repositorio y no cuenta para ninguna de las dos cosas (docs/adr/010-shadcn-en-la-documentacion.md).
//
// Falla si algún check no pasa. Que un componente esté en draft no hace fallar por sí solo.
//
// Uso:
//   npm run checks             ejecuta los checks y escribe los archivos
//   npm run checks -- --check  en vez de escribirlos, falla si los que hay no están al día
//                              (contraste.md sí se reescribe). Es lo que corre en cada PR
//
// scripts/historico.mjs lo usa con --entrada=<archivo> y --fecha=<día>: mide y escribe solo la
// entrada del histórico de ese día, sin tocar nada más.
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { comprobar as accesibilidad } from './checks/accesibilidad.mjs'
import { comprobar as contracts } from './checks/contracts.mjs'
import { comprobar as drift } from './checks/drift.mjs'
import { calcularEstados } from './checks/estado.mjs'
import { calcularIndice, conListaAlDia, INDICE } from './checks/indice.mjs'
import { componentes, enRaiz, existe, leer, leerJson, pintar, raiz } from './checks/lib.mjs'
import { comprobar as librerias } from './checks/librerias.mjs'
import { calcularNotas, resumenDelDia } from './checks/notas.mjs'
import { comprobar as propMap } from './checks/prop-map.mjs'
import { comprobar as rawValues } from './checks/raw-values.mjs'
import { calcularRelaciones } from './checks/relaciones.mjs'

const soloComprobar = process.argv.includes('--check')
const opcion = (nombre) => process.argv.find((a) => a.startsWith(`--${nombre}=`))?.split('=')[1]
const archivoDeEntrada = opcion('entrada')
const ESTADOS = ['draft', 'beta', 'stable', 'deprecated']
const DOC = 'docs/componentes.md'
const METRICAS = 'metrics/metrics.json'
const RELACIONES = 'docs/relaciones.json'
const CONTRASTE = 'docs/contraste.md'
const AGENTS = 'AGENTS.md'

/** Pasa los tests de los componentes: archivo → { passed, mensaje }. */
async function pasarTests() {
  const carpeta = await mkdtemp(path.join(tmpdir(), 'faro-tests-'))
  const salida = path.join(carpeta, 'tests.json')
  try {
    await new Promise((ok) => {
      const argumentos = [enRaiz('node_modules/vitest/vitest.mjs'), 'run', 'src/components', '--reporter=json', `--outputFile=${salida}`]
      // Si un test falla, vitest sale con error: el resultado está en el archivo.
      execFile(process.execPath, argumentos, { cwd: raiz, maxBuffer: 64 * 1024 * 1024 }, () => ok())
    })
    const { testResults } = JSON.parse(await readFile(salida, 'utf8'))
    return new Map(
      testResults.map((t) => {
        const mal = t.assertionResults.filter((a) => a.status === 'failed').map((a) => a.title)
        return [
          path.relative(raiz, t.name),
          { passed: t.status === 'passed', mensaje: mal.length > 0 ? `falla su test: «${mal.join('», «')}».` : 'su test no se ha podido pasar.' },
        ]
      }),
    )
  } catch {
    return new Map()
  } finally {
    await rm(carpeta, { recursive: true, force: true })
  }
}

/**
 * Pasa npm run mcp:test: { passed, mensaje }. Va solo, y no a la vez que los checks, porque mira que
 * no cambie ningún archivo y el de accesibilidad reescribe docs/contraste.md.
 */
function pasarTestDelMcp() {
  if (!existe('.mcp.json') || !existe('mcp/test.mjs')) return Promise.resolve({ passed: false, mensaje: 'no hay servidor.' })
  return new Promise((ok) => {
    execFile(process.execPath, [enRaiz('mcp/test.mjs')], { cwd: raiz, timeout: 180_000, maxBuffer: 16 * 1024 * 1024 }, (error, _salida, errores) => {
      const [fallo] = errores.split('\n').filter((l) => l.startsWith('✗ '))
      ok({ passed: !error, mensaje: fallo?.slice(2) ?? 'no ha podido terminar.' })
    })
  })
}

/**
 * Si un check se rompe a medias, cuenta como fallo de todos los componentes (lo que no se ha
 * comprobado no está aprobado) y los demás checks siguen.
 */
async function sinRomper(id, comprobar) {
  try {
    return await comprobar()
  } catch (e) {
    const mensaje = `el check ${id} no ha podido terminar: ${e.message}`
    return {
      id,
      roto: true,
      resumen: 'no ha podido terminar.',
      fallos: [{ mensaje }, ...componentes.map((c) => ({ componente: c.nombre, mensaje: 'no se ha podido comprobar.' }))],
      avisos: [],
      vistas: Object.fromEntries(componentes.map((c) => [c.nombre, []])),
      figma: {},
    }
  }
}

/* ---------- docs/componentes.md ---------- */

// Storybook pinta este archivo en «Estado/Componentes» con un lector de Markdown sencillo:
// solo títulos, párrafos y tablas.
function documento(estados) {
  const marca = (c) => (c.passed === null ? '—' : c.passed ? '✅' : '❌')
  const celda = (texto) => texto.replaceAll('|', '\\|').replaceAll('\n', ' ')
  const frase = (texto) => texto[0].toUpperCase() + texto.slice(1)
  const filas = Object.entries(estados)
  const etiquetas = filas[0][1].criteria.map((c) => c.label)
  const falta = filas.map(([nombre, e]) => {
    const partes = [...e.criteria.map((c) => [c.label, c]), ['Figma', e.figma]]
      .filter(([, c]) => c.missing.length > 0)
      .map(([label, c]) => `${label}: ${c.missing.map(frase).join(' ')}`)
    return `| ${nombre} | ${celda(partes.join(' ') || 'Nada.')} |`
  })

  return `# Estado de los componentes

Archivo generado por npm run checks (scripts/checks.mjs). No lo edites a mano: si un estado
no es el que esperabas, se arregla lo que falla. Las reglas están en
docs/adr/008-estado-de-componentes.md.

draft: falla algún criterio. beta: cumple los cinco. stable: es beta y además está en Figma,
alineado con el código. deprecated: se ha decidido retirarlo; es el único que se pone a mano,
con el campo deprecated de su contrato.

✅ cumple, ❌ no cumple y — no cuenta (ningún eval usa el componente).

| Componente | Estado | ${etiquetas.join(' | ')} | Figma |
| --- | --- | ${etiquetas.map(() => '---').join(' | ')} | --- |
${filas.map(([nombre, e]) => `| ${nombre} | ${e.status} | ${e.criteria.map(marca).join(' | ')} | ${marca(e.figma)} |`).join('\n')}

## Qué falta

| Componente | Qué falta |
| --- | --- |
${falta.join('\n')}

## Qué mira cada columna

| Columna | Qué mira |
| --- | --- |
| Contrato | Su ficha de contracts/ cumple el esquema y dice lo mismo que el código (check contracts). |
| Historias y test | Alguna historia enseña cada variante, cada tamaño y cada estado, y su test pasa. |
| Solo tokens | Ningún color ni medida escritos a mano: todo sale de sus tokens (check raw-values). |
| Accesibilidad | Contraste, recorrido con teclado y revisión automática de todas sus historias (check accesibilidad). |
| Evals | Los encargos de evals/ que lo usan aciertan 5 de 5 en su última ronda desde main. |
| Figma | Está en Figma con las mismas propiedades y no ha cambiado desde que se pasó (check drift). |
`
}

/* ---------- Ejecutar ---------- */

const contrasteAntes = existe(CONTRASTE) ? leer(CONTRASTE) : ''
// Los tests y las historias van a la vez, que son lo que tarda.
const [resultadoAccesibilidad, tests, delRepositorio, ...rapidos] = await Promise.all([
  sinRomper('accesibilidad', accesibilidad),
  pasarTests(),
  sinRomper('librerias', librerias),
  sinRomper('raw-values', rawValues),
  sinRomper('prop-map', propMap),
  sinRomper('contracts', contracts),
  sinRomper('drift', drift),
])
const [valores, props, contratos, figma] = rapidos
/** Los que miran los componentes: de ellos salen el estado, las notas y el histórico. */
const checks = [valores, props, contratos, resultadoAccesibilidad, figma]
const todos = [...checks, delRepositorio]

const testDelMcp = await pasarTestDelMcp()

const { estados, sinLinea } = calcularEstados({ checks, tests })

console.log('')
for (const c of todos) pintar(c)

console.log('\nEstado de cada componente:')
for (const [nombre, e] of Object.entries(estados)) {
  const falta = [...e.criteria.filter((c) => c.passed === false).map((c) => c.label), ...(e.figma.passed ? [] : ['Figma'])]
  console.log(`  ${nombre.padEnd(10)} ${e.status.padEnd(10)} ${falta.length > 0 ? `falta: ${falta.join(', ')}` : ''}`)
}
for (const encargo of sinLinea) console.log(`  · evals/prompts/${encargo}.md no dice qué componentes usa («**Componentes que usa:** …»).`)

// La fecha del ordenador, no la de Londres: a las 00:30 en Madrid ya es el día siguiente.
const ahora = new Date()
const hoy = [ahora.getFullYear(), ahora.getMonth() + 1, ahora.getDate()].map((n) => String(n).padStart(2, '0')).join('-')

// Al medir un día pasado (--entrada) no se toca el índice: cuenta el que hubiera ese día.
const indice = archivoDeEntrada ? null : await calcularIndice({ estados })
const agentsAntes = existe(AGENTS) ? leer(AGENTS) : ''
const agentsAlDia = indice && conListaAlDia(agentsAntes, indice)
// Se escriben antes de calcular las notas, que los leen.
if (indice && !soloComprobar) {
  const conCabecera = {
    $description: 'Todo lo que hay en Faro DS y dónde está, generado por «npm run checks». No se edita a mano. Una descripción en null es que su archivo no la tiene.',
    generatedAt: hoy,
    ...indice,
  }
  await writeFile(enRaiz(INDICE), `${JSON.stringify(conCabecera, null, 2)}\n`)
  if (agentsAlDia !== null) await writeFile(enRaiz(AGENTS), agentsAlDia)
}

const notas = calcularNotas({ checks, estados, testDelMcp })
console.log('\nNotas (de 0 a 100; — es que no se ha podido medir):')
for (const [area, nota] of Object.entries(notas.health)) console.log(`  ${area.padEnd(10)} ${nota ?? '—'}`)

/* ---------- Escribir ---------- */

/** La entrada de un día en el histórico. Un check que no ha podido terminar no tiene fallos que contar. */
const entradaDe = (date) => ({
  date,
  checks: Object.fromEntries(checks.map((c) => [c.id, { passed: c.fallos.length === 0, failures: c.roto ? null : c.fallos.length }])),
  totals: Object.fromEntries(ESTADOS.map((s) => [s, Object.values(estados).filter((e) => e.status === s).length])),
  components: Object.fromEntries(Object.entries(estados).map(([nombre, e]) => [nombre, e.status])),
  ...resumenDelDia(notas),
})

if (archivoDeEntrada) {
  await writeFile(archivoDeEntrada, JSON.stringify(entradaDe(opcion('fecha') ?? hoy)))
  process.exit(0)
}

const relaciones = calcularRelaciones()
const doc = documento(estados)
let desfasado = []
const numerosDe = (m) => (m?.health ? resumenDelDia(m) : null)

if (soloComprobar) {
  const relacionesAntes = existe(RELACIONES) ? leerJson(RELACIONES).components : null
  const { $description: _, generatedAt: __, ...indiceAntes } = existe(INDICE) ? leerJson(INDICE) : {}
  desfasado = [
    [DOC, existe(DOC) && leer(DOC) === doc],
    [RELACIONES, JSON.stringify(relacionesAntes) === JSON.stringify(relaciones)],
    [INDICE, JSON.stringify(indiceAntes) === JSON.stringify(indice)],
    // Sin las marcas no hay lista que comparar: eso lo cuenta la nota de Preparación para IA.
    [AGENTS, agentsAlDia === null || agentsAlDia === agentsAntes],
    [CONTRASTE, contrasteAntes === leer(CONTRASTE)],
    // Solo los números que enseñan las páginas de Datos; la fecha y los detalles pueden variar.
    [METRICAS, JSON.stringify(numerosDe(existe(METRICAS) ? leerJson(METRICAS) : null)) === JSON.stringify(numerosDe(notas))],
  ].filter(([, alDia]) => !alDia).map(([archivo]) => archivo)
} else {
  const previas = existe(METRICAS) ? leerJson(METRICAS) : { history: [] }
  const entrada = entradaDe(hoy)
  const metricas = {
    $description: 'Generado por «npm run checks». No se edita a mano. components es el estado de hoy; health, audit, brand, a11y, figma y ai son las notas de hoy (scripts/checks/notas.mjs). usageAudit es el resumen de la última auditoría de uso (docs/auditoria.md): lo escribe la skill ds-audit. history guarda una entrada por día (la última de ese día); las que llevan reconstructed las calculó después scripts/historico.mjs con el código de ese día.',
    generatedAt: hoy,
    components: estados,
    ...notas,
    // Lo escribe la skill ds-audit, no los checks: se deja como estaba.
    ...(previas.usageAudit && { usageAudit: previas.usageAudit }),
    history: [...previas.history.filter((h) => h.date !== hoy), entrada].toSorted((a, b) => a.date.localeCompare(b.date)),
  }
  const mapa = {
    $description: 'Mapa del design system, generado por «npm run checks». No se edita a mano. uses: qué componentes usa; usedBy: quién lo usa; timesUsed: cuántas veces aparece en otros componentes y en pantallas; tokens: los que usa su código.',
    generatedAt: hoy,
    components: relaciones,
  }
  await mkdir(enRaiz('metrics'), { recursive: true })
  await writeFile(enRaiz(DOC), doc)
  await writeFile(enRaiz(METRICAS), `${JSON.stringify(metricas, null, 2)}\n`)
  await writeFile(enRaiz(RELACIONES), `${JSON.stringify(mapa, null, 2)}\n`)
  console.log(`\nEscritos ${DOC}, ${METRICAS}, ${RELACIONES}, ${INDICE} y la lista de sus partes en ${AGENTS}.`)
}

const malos = todos.filter((c) => c.fallos.length > 0)
if (desfasado.length > 0) console.error(`\n✗ No están al día: ${desfasado.join(', ')}. Ejecuta «npm run checks» y sube el resultado.`)
if (malos.length > 0) console.error(`\n✗ No pasan ${malos.length} de ${todos.length} checks: ${malos.map((c) => c.id).join(', ')}.`)
else console.log(`\n✓ Pasan los ${todos.length} checks (${componentes.length} componentes).`)
process.exitCode = malos.length > 0 || desfasado.length > 0 ? 1 : 0
