// El contraste de los colores de Faro DS: las parejas que salen de las reglas de
// tokens/contrast-pairs.json y el contraste de cada una, con la fórmula de WCAG.
// Lo usan scripts/contrast.mjs (para escribir docs/contraste.md) y el servidor MCP.
import { aplanar } from './tokens-lib.mjs'

/* ---------- Contraste (WCAG 2) ---------- */

// Se calcula con el hex de cada color: es lo que miden las herramientas de contraste.
function luminancia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const lineal = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lineal(r) + 0.7152 * lineal(g) + 0.0722 * lineal(b)
}

export function contraste(a, b) {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x)
  return (claro + 0.05) / (oscuro + 0.05)
}

/** A un control desactivado la norma no le pide contraste (docs/accesibilidad.md, regla 1). */
export const sinMinimo = (ruta) => ruta.endsWith('.disabled')

/* ---------- Reglas → parejas ---------- */

/** «color.text.**» → expresión regular. «*» es una parte del nombre y «**», varias. */
function patron(texto) {
  const partes = texto.split('.').map((p) => {
    if (p === '**') return '(?:[^.]+(?:\\.[^.]+)*)'
    return p.replaceAll('*', '[^.]+')
  })
  return new RegExp(`^${partes.join('\\.')}$`)
}

/**
 * { colores, parejas, errores }. colores: nombre sin «semantic.» → { hex }. Cada pareja es
 * { regla, fg, bg, ratio, pasa }. errores: lo que está mal en las propias reglas.
 */
export function calcularParejas(tokensJson, reglasJson) {
  const porRuta = new Map(aplanar(tokensJson).map((t) => [t.ruta, t]))

  /** Sigue los alias hasta el primitive y devuelve su valor real. */
  function valorFinal(ruta) {
    let token = porRuta.get(ruta)
    const vistos = new Set()
    while (typeof token?.valor === 'string') {
      if (vistos.has(token.ruta)) throw new Error(`Alias en bucle en ${ruta}.`)
      vistos.add(token.ruta)
      token = porRuta.get(token.valor.slice(1, -1))
    }
    if (!token) throw new Error(`El token ${ruta} apunta a un token que no existe.`)
    return token.valor
  }

  // Los nombres de las reglas van sin «semantic.»: color.text.neutral.default.
  const colores = new Map()
  for (const t of porRuta.values()) {
    if (!t.ruta.startsWith('semantic.color.')) continue
    const valor = valorFinal(t.ruta)
    if (valor.alpha !== undefined && valor.alpha < 1) {
      // El velo (backdrop) es transparente a propósito y no lleva texto ni iconos encima:
      // encima va un panel con su propio fondo. Se deja fuera de las parejas.
      if (t.ruta.startsWith('semantic.color.backdrop.')) continue
      throw new Error(`${t.ruta} es transparente: su contraste depende de lo que tenga detrás.`)
    }
    colores.set(t.ruta.replace(/^semantic\./, ''), { hex: valor.hex.toUpperCase() })
  }

  const errores = []
  const grupos = reglasJson.groups

  for (const [nombre, grupo] of Object.entries(grupos)) {
    for (const ruta of grupo.tokens) {
      if (!colores.has(ruta)) errores.push(`El grupo ${nombre} tiene ${ruta}, que no es un color semantic.`)
    }
  }

  // Todo fondo tiene que estar en un grupo y solo en uno: si no, nadie comprueba su contraste.
  const enGrupo = new Map()
  for (const [nombre, grupo] of Object.entries(grupos)) {
    for (const ruta of grupo.tokens) {
      if (enGrupo.has(ruta)) errores.push(`${ruta} está en dos grupos: ${enGrupo.get(ruta)} y ${nombre}.`)
      enGrupo.set(ruta, nombre)
    }
  }
  for (const ruta of colores.keys()) {
    if (ruta.startsWith('color.background.') && !enGrupo.has(ruta)) {
      errores.push(`El fondo ${ruta} no está en ningún grupo de tokens/contrast-pairs.json.`)
    }
  }

  const parejas = []
  for (const regla of reglasJson.rules) {
    const incluye = patron(regla.foreground.match)
    const excluye = (regla.foreground.exclude ?? []).map(patron)
    const delante = [...colores.keys()].filter((r) => incluye.test(r) && !excluye.some((e) => e.test(r)))
    const grupo = grupos[regla.background]
    if (!grupo) errores.push(`La regla «${regla.name}» usa el grupo ${regla.background}, que no existe.`)
    if (delante.length === 0) errores.push(`La regla «${regla.name}» no encuentra ningún color con ${regla.foreground.match}.`)
    if (!grupo) continue
    for (const fg of delante) {
      for (const bg of grupo.tokens) {
        const ratio = contraste(colores.get(fg).hex, colores.get(bg).hex)
        parejas.push({ regla, fg, bg, ratio, pasa: ratio >= regla.min })
      }
    }
  }

  return { colores, parejas, errores }
}
