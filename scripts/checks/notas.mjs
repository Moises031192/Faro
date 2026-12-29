// Las notas de las páginas de Datos en Storybook (Salud del DS, Accesibilidad, Figma y
// Preparación para IA). Se calculan con lo que ya han encontrado los checks y se guardan en
// metrics/metrics.json; las páginas solo las dibujan.
//
// Una nota va de 0 a 100 y es siempre un porcentaje de comprobaciones que pasan, nunca una
// cantidad: tener más componentes no la sube. Se redondea hacia abajo, para que 100 quiera
// decir «todo». null: no se ha podido medir.
import { aplanar } from '../tokens-lib.mjs'
import { revisarAuditoria } from './auditoria.mjs'
import { ultimaRonda } from './estado.mjs'
import { componentes, existe, leer, leerJson } from './lib.mjs'
import { revisarLectura } from './preparacion-ia.mjs'
import { REGLAS } from './reglas-accesibilidad.mjs'

const porcentaje = (bien, total) => (total === 0 ? null : (bien / total) * 100)
/** La media de las notas que hay. */
const media = (notas) => {
  const hay = notas.filter((n) => n !== null)
  return hay.length === 0 ? null : hay.reduce((a, b) => a + b, 0) / hay.length
}
/** Hacia abajo, sin que un decimal perdido en la cuenta convierta un 100 en 99. */
const redondear = (nota) => (nota === null ? null : Math.floor(nota + 1e-9))

/* ---------- Accesibilidad ---------- */

function notasDeAccesibilidad(check) {
  if (check.roto) return null
  const exactas = Object.fromEntries(
    componentes.map((c) => [c.nombre, REGLAS.map(({ id }) => porcentaje(check.reglas[c.nombre][id].passed, check.reglas[c.nombre][id].total))]),
  )
  const deComponente = componentes.map((c) => media(exactas[c.nombre]))
  return {
    score: redondear(media(deComponente)),
    rules: REGLAS.map(({ id, label }, i) => ({ id, label, score: redondear(media(componentes.map((c) => exactas[c.nombre][i]))) })),
    components: Object.fromEntries(
      componentes.map((c, i) => [
        c.nombre,
        {
          score: redondear(deComponente[i]),
          rules: Object.fromEntries(REGLAS.map(({ id }, j) => [id, { score: redondear(exactas[c.nombre][j]), ...check.reglas[c.nombre][id] }])),
          // Fallos de axe que no son de ninguna de las cuatro reglas: no bajan la nota, pero se enseñan.
          other: check.reglas[c.nombre].other.missing,
        },
      ]),
    ),
  }
}

/* ---------- Figma ---------- */

function notasDeFigma(check) {
  if (check.roto || !check.tokens) return null
  const lista = componentes.map((c) => {
    const { enFigma, falta, propiedades } = check.figma[c.nombre]
    const deProps = propiedades.map((p) => p.mensaje)
    return [
      c.nombre,
      {
        status: !enFigma ? 'missing' : falta.length === 0 ? 'aligned' : 'outdated',
        properties: propiedades.map((p) => ({ name: p.propiedad, message: p.mensaje })),
        // Lo que no es una propiedad: su código, su contrato o sus tokens cambiaron después.
        reasons: enFigma ? falta.filter((m) => !deProps.includes(m)) : [],
      },
    ]
  })
  const cuantos = (estado) => lista.filter(([, f]) => f.status === estado).length
  const totals = { aligned: cuantos('aligned'), outdated: cuantos('outdated'), missing: cuantos('missing') }
  return {
    score: redondear(porcentaje(totals.aligned, lista.length)),
    totals,
    tokens: { total: check.tokens.total, failures: check.tokens.fallos.length, missing: check.tokens.fallos },
    components: Object.fromEntries(lista),
  }
}

/* ---------- Evals ---------- */

/**
 * Cuántos intentos acierta cada encargo en su última ronda desde main, y cuántos acertaba
 * antes de Faro DS. Solo cuentan los revisados por una persona.
 */
function notasDeEvals() {
  // Los intentos de un eval trabajan sin la carpeta evals/.
  if (!existe('evals/resultados.json')) return null
  const resultados = leerJson('evals/resultados.json')
  const previstos = resultados.runsPerPrompt
  const prompts = resultados.prompts.map((id) => {
    const archivo = `evals/prompts/${id}.md`
    const ronda = ultimaRonda(id, resultados)
    const antes = resultados.before.filter((i) => i.prompt === id)
    const aciertos = (intentos) => intentos.filter((i) => i.passed && i.humanReviewed).length
    return {
      id,
      title: (existe(archivo) && /^#\s+(.+)$/m.exec(leer(archivo))?.[1].trim()) || id,
      passed: aciertos(ronda),
      total: Math.max(ronda.length, previstos),
      commit: ronda.at(-1)?.commit ?? null,
      before: antes.length === 0 ? null : { passed: aciertos(antes), total: Math.max(antes.length, previstos) },
    }
  })
  const hayRondas = prompts.some((p) => p.commit !== null)
  return { score: hayRondas ? redondear(media(prompts.map((p) => porcentaje(p.passed, p.total)))) : null, prompts }
}

/* ---------- Preparación para IA ---------- */

function notasDeIa(checks, evals, testDelMcp) {
  const contracts = checks.find((c) => c.id === 'contracts')
  const propMap = checks.find((c) => c.id === 'prop-map')
  if (contracts.roto || propMap.roto) return null
  const partes = revisarLectura({ contracts, propMap, testDelMcp })
  const lee = media(partes.map((p) => porcentaje(p.passed, p.total)))
  const usa = evals?.score ?? null
  return {
    // Hacen falta las dos mitades: que se pueda leer no dice que se use bien.
    score: usa === null ? null : redondear((lee + usa) / 2),
    reads: { score: redondear(lee), parts: partes.map((p) => ({ ...p, score: redondear(porcentaje(p.passed, p.total)) })) },
    uses: { score: usa, prompts: evals?.prompts ?? [] },
  }
}

/* ---------- Color de marca ---------- */

/**
 * Qué tokens hay que tocar para cambiar el color de marca: los que tienen un color escrito
 * (no un alias) y de los que sale algún token semantic del role brand. El anillo de foco sale
 * de la misma escala, así que cambia con ellos.
 */
export function tokensDeMarca(json) {
  const tokens = new Map(aplanar(json).map((t) => [t.ruta, t.valor]))
  const origen = (ruta) => {
    const valor = tokens.get(ruta)
    return typeof valor === 'string' && valor.startsWith('{') ? origen(valor.slice(1, -1)) : ruta
  }
  const deMarca = [...tokens.keys()].filter((r) => !r.startsWith('primitive.') && r.split('.').includes('brand'))
  return [...new Set(deMarca.map(origen))].sort()
}

/* ---------- Todo junto ---------- */

function estadoMedio(checks, estados) {
  if (checks.some((c) => c.roto && c.id !== 'drift')) return null
  // Figma no cuenta aquí: tiene su propia nota.
  return redondear(
    media(
      Object.values(estados).map((e) => {
        const cuentan = e.criteria.filter((c) => c.passed !== null)
        return porcentaje(cuentan.filter((c) => c.passed).length, cuentan.length)
      }),
    ),
  )
}

/** Lo que leen las páginas de Datos. */
export function calcularNotas({ checks, estados, testDelMcp }) {
  const de = (id) => checks.find((c) => c.id === id)
  const a11y = notasDeAccesibilidad(de('accesibilidad'))
  const figma = notasDeFigma(de('drift'))
  const evals = notasDeEvals()
  const ai = notasDeIa(checks, evals, testDelMcp)
  const marca = existe('tokens/tokens.json') ? tokensDeMarca(leerJson('tokens/tokens.json')) : []
  return {
    health: {
      components: estadoMedio(checks, estados),
      a11y: a11y?.score ?? null,
      figma: figma?.score ?? null,
      evals: evals?.score ?? null,
      ai: ai?.score ?? null,
    },
    audit: revisarAuditoria(),
    // Sin ningún token de marca no hay nada que contar: el color está escrito en el código.
    brand: marca.length === 0 ? null : { tokens: marca, count: marca.length, target: 1 },
    a11y,
    figma,
    ai,
  }
}

/** Lo que se guarda de cada día en el histórico: solo los números que se dibujan. */
export const resumenDelDia = ({ health, audit, brand, a11y, figma, ai }) => ({
  health,
  a11y: a11y && {
    rules: Object.fromEntries(a11y.rules.map((r) => [r.id, r.score])),
    components: Object.fromEntries(Object.entries(a11y.components).map(([n, c]) => [n, c.score])),
  },
  figma: figma?.totals ?? null,
  ai: ai && { reads: ai.reads.score, uses: ai.uses.score },
  audit: audit && { open: audit.open, total: audit.total },
  brandTokens: brand?.count ?? null,
})
