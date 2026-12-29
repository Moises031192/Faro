// Calcula el estado de cada componente según docs/adr/008-estado-de-componentes.md, a partir
// de lo que han encontrado los cinco checks que miran los componentes, los tests y los evals.
import { readdirSync } from 'node:fs'
import { componentes, contratoDe, enRaiz, existe, leer, leerJson, valoresDelTexto } from './lib.mjs'

/* ---------- Criterio 2: historias de todas las variantes y estados, y test ---------- */

/**
 * Qué variantes y estados del contrato no salen en ninguna historia. Cuentan:
 *   - cada valor de variant y de size, y las props propias de true/false en true;
 *   - los estados que decide la pantalla (states.authored), por la prop que los activa.
 * Los que pone el navegador (hover, pressed, foco) no necesitan historia propia: el foco lo
 * comprueba «Teclado», que revisa el check de accesibilidad.
 */
export function sinHistoria(contrato, vistas) {
  const falta = []
  const porNombre = new Map(contrato.props.map((p) => [p.name, p]))
  const seVe = (prop, valor) =>
    vistas.some((v) => String(v[prop] ?? porNombre.get(prop)?.default ?? '') === String(valor))

  for (const nombre of ['variant', 'size']) {
    const valores = valoresDelTexto(porNombre.get(nombre)?.type ?? '') ?? []
    for (const valor of valores) if (!seVe(nombre, valor)) falta.push(`${nombre} «${valor}»`)
  }
  for (const p of contrato.props) {
    if (p.type === 'boolean' && !p.inherited && !contrato.states.authored.some((s) => s.prop.includes(p.name)) && p.name !== 'open') {
      if (!seVe(p.name, true)) falta.push(`${p.name}`)
    }
  }
  for (const estado of contrato.states.authored) {
    // «invalid o errorMessage» se cumple con cualquiera de las dos; «variant="error"», con ese valor.
    const activado = estado.prop.split(' o ').some((texto) => {
      const [, prop, valor] = texto.trim().match(/^([\w-]+)(?:="([^"]*)")?$/) ?? []
      return prop && (valor ? seVe(prop, valor) : vistas.some((v) => v[prop]))
    })
    if (!activado) falta.push(`el estado «${estado.name}»`)
  }
  return falta
}

/* ---------- Criterio 5: evals ---------- */

/** Los componentes que dice usar cada encargo, en su línea «Componentes que usa». */
export function usaElEncargo(texto) {
  const linea = texto.match(/^\*\*Componentes que usa:\*\*(.*)$/m)?.[1]
  return linea === undefined ? null : [...linea.matchAll(/`([A-Z]\w*)`/g)].map((m) => m[1])
}

/**
 * Los intentos de un encargo en su última ronda desde main. Una ronda son los intentos
 * seguidos de un mismo commit. No cuentan ni «before» ni los de un modelo más barato, que se
 * pasan para comparar modelos.
 */
export function ultimaRonda(encargo, resultados) {
  const intentos = [...(resultados.after ?? []), ...(resultados.afterFix ?? [])]
    .filter((i) => i.prompt === encargo && i.branch === 'main')
    .toSorted((a, b) => a.run - b.run)
  return intentos.filter((i) => i.commit === intentos.at(-1).commit)
}

/** Si un encargo acierta: los 5 intentos de su última ronda, revisados por una persona. */
export function aciertoDe(encargo, resultados) {
  const ronda = ultimaRonda(encargo, resultados)
  if (ronda.length === 0) return { acierta: false, detalle: 'no se ha pasado desde main' }
  const bien = ronda.filter((i) => i.passed && i.humanReviewed).length
  return {
    acierta: ronda.length >= resultados.runsPerPrompt && bien === ronda.length,
    detalle: `acierta ${bien} de ${Math.max(ronda.length, resultados.runsPerPrompt)}`,
  }
}

/** Por componente, los encargos que lo usan y cómo van. */
function evalsPorComponente() {
  const porComponente = new Map(componentes.map((c) => [c.nombre, []]))
  const sinLinea = []
  // Los intentos de un eval trabajan sin la carpeta evals/.
  if (!existe('evals/resultados.json')) return { porComponente, sinLinea }
  const resultados = leerJson('evals/resultados.json')
  for (const f of readdirSync(enRaiz('evals/prompts')).filter((x) => x.endsWith('.md')).sort()) {
    const encargo = f.slice(0, -'.md'.length)
    const usa = usaElEncargo(leer(`evals/prompts/${f}`))
    if (!usa) sinLinea.push(encargo)
    for (const nombre of usa ?? []) porComponente.get(nombre)?.push({ encargo, ...aciertoDe(encargo, resultados) })
  }
  return { porComponente, sinLinea }
}

/* ---------- El estado ---------- */

/** draft, beta, stable o deprecated. */
export function estadoDe({ deprecated, criterios, figma }) {
  if (deprecated) return 'deprecated'
  if (criterios.some((c) => c.passed === false)) return 'draft'
  return figma.passed ? 'stable' : 'beta'
}

/**
 * El estado de cada componente, con sus cinco criterios y Figma. En cada uno, passed es
 * true, false o null (no cuenta) y missing dice qué falta.
 */
export function calcularEstados({ checks, tests }) {
  const { porComponente, sinLinea } = evalsPorComponente()
  const fallosDe = (id, nombre) => checks.find((c) => c.id === id).fallos.filter((f) => f.componente === nombre).map((f) => f.mensaje)
  const criterio = (id, label, missing) => ({ id, label, passed: missing.length === 0, missing })

  const estados = {}
  for (const c of componentes) {
    const contrato = contratoDe(c)
    const vistas = checks.find((x) => x.id === 'accesibilidad').vistas[c.nombre]

    const historias = []
    if (!contrato?.props || !contrato.states?.authored) historias.push('sin contrato no se sabe qué historias hacen falta.')
    else if (vistas.length === 0) historias.push('no se ha visto en ninguna historia.')
    else historias.push(...sinHistoria(contrato, vistas).map((v) => `ninguna historia enseña ${v}.`))
    if (!existe(c.test)) historias.push(`no tiene test (${c.test}).`)
    else if (!tests.get(c.test)?.passed) historias.push(tests.get(c.test)?.mensaje ?? 'su test no se ha podido pasar.')

    const suyos = porComponente.get(c.nombre)
    const evals = {
      id: 'evals',
      label: 'Evals',
      passed: suyos.length === 0 ? null : suyos.every((e) => e.acierta),
      missing: suyos.filter((e) => !e.acierta).map((e) => `el eval ${e.encargo} ${e.detalle}.`),
    }

    const criterios = [
      criterio('contract', 'Contrato', fallosDe('contracts', c.nombre)),
      criterio('stories', 'Historias y test', historias),
      criterio('tokens', 'Solo tokens', fallosDe('raw-values', c.nombre)),
      criterio('a11y', 'Accesibilidad', fallosDe('accesibilidad', c.nombre)),
      evals,
    ]
    const guardado = checks.find((x) => x.id === 'drift').figma[c.nombre]
    const figma = guardado
      ? { passed: guardado.falta.length === 0, missing: guardado.falta }
      : { passed: false, missing: ['no se ha podido comprobar.'] }
    estados[c.nombre] = {
      status: estadoDe({ deprecated: contrato?.deprecated === true, criterios, figma }),
      criteria: criterios,
      figma,
    }
  }
  return { estados, sinLinea }
}
