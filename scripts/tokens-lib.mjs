// Reglas compartidas para convertir tokens/tokens.json en CSS y en clases de Tailwind.
// Las usan scripts/build-tokens.mjs (para generar los archivos) y la página
// Fundamentos/Semánticos de Storybook (para enseñar la clase de cada token),
// así que las dos cosas no se pueden desincronizar.

/**
 * Recorre el JSON y devuelve cada token con su ruta, su tipo (heredado del grupo),
 * su valor y su descripción.
 */
export function aplanar(json) {
  const lista = []
  const recorrer = (nodo, ruta, tipo) => {
    const tipoAqui = nodo.$type ?? tipo
    if ('$value' in nodo) {
      lista.push({ ruta, tipo: tipoAqui, valor: nodo.$value, descripcion: nodo.$description })
      return
    }
    for (const [clave, hijo] of Object.entries(nodo)) {
      if (!clave.startsWith('$')) recorrer(hijo, ruta ? `${ruta}.${clave}` : clave, tipoAqui)
    }
  }
  recorrer(json, '', undefined)
  return lista
}

/** «semantic.color.background.brand.default» → «--semantic-color-background-brand-default». */
export const variableCss = (ruta) => `--${ruta.replaceAll('.', '-')}`

const esAlias = (valor) => typeof valor === 'string' && /^\{.+\}$/.test(valor)
const destino = (alias) => alias.slice(1, -1)

/** El valor de un token escrito en CSS. Un alias se convierte en var(--…). */
export function valorCss({ tipo, valor }) {
  if (esAlias(valor)) return `var(${variableCss(destino(valor))})`
  if (tipo === 'shadow') {
    return ['offsetX', 'offsetY', 'blur', 'spread', 'color'].map((p) => valorCss({ valor: valor[p] })).join(' ')
  }
  if (tipo === 'color') {
    const [a, b, c] = valor.components
    if (valor.colorSpace === 'oklch') return `oklch(${a} ${b} ${c}${valor.alpha !== undefined ? ` / ${valor.alpha}` : ''})`
    return `rgb(${a * 255} ${b * 255} ${c * 255} / ${valor.alpha ?? 1})`
  }
  if (tipo === 'dimension') return `${valor.value}${valor.unit}`
  if (tipo === 'fontFamily') return valor.map((f) => (/\s/.test(f) ? `'${f}'` : f)).join(', ')
  return String(valor)
}

/**
 * El nombre del token en las clases de Tailwind: la ruta sin el nivel, sin la
 * categoría (color, typography) y sin el «default» del final.
 *   semantic.color.background.brand.default → background-brand
 *   semantic.typography.font-size.heading   → heading
 *   semantic.space.md                       → space-md
 *   component.button.padding-x.md           → button-padding-x-md
 */
export function nombreDeClase(ruta) {
  const [capa, ...resto] = ruta.split('.')
  let partes = resto
  if (capa === 'semantic' && partes[0] === 'color') partes = partes.slice(1)
  if (capa === 'semantic' && partes[0] === 'typography') partes = partes.slice(2)
  if (partes.length > 1 && partes.at(-1) === 'default') partes = partes.slice(0, -1)
  return partes.join('-')
}

/** La propiedad del token: background, text, space, padding-x, font-size… */
function propiedad(ruta) {
  const partes = ruta.split('.')
  if (partes[0] === 'semantic') return partes[1] === 'color' || partes[1] === 'typography' ? partes[2] : partes[1]
  return partes[2]
}

/**
 * Utilidad de Tailwind para cada propiedad que va a la escala de espacios de Tailwind
 * (--spacing): rellenos, huecos, altos y tamaños de icono.
 */
const UTILIDAD_ESPACIO = {
  space: 'p',
  padding: 'p',
  'padding-x': 'px',
  'padding-y': 'py',
  gap: 'gap',
  size: 'h',
  height: 'h',
  width: 'w',
  'icon-size': 'size',
  'icon-box': 'size',
}

/**
 * Las variables del bloque @theme que crea un token, y la clase principal que sale de
 * ellas. Solo los niveles semantic y component tienen clase: los primitivos no se usan
 * directamente.
 */
export function entradasDeTema(token) {
  const { ruta, tipo } = token
  if (ruta.startsWith('primitive.')) return []
  const n = nombreDeClase(ruta)
  const valor = `var(${variableCss(ruta)})`
  const p = propiedad(ruta)
  const foco = ruta.endsWith('.focus')

  if (tipo === 'color') {
    const utilidad = { background: 'bg', backdrop: 'bg', text: 'text', icon: 'text', border: foco ? 'outline' : 'border' }[p]
    return [{ variable: `--color-${n}`, valor, clase: `${utilidad}-${n}` }]
  }
  if (tipo === 'shadow') return [{ variable: `--shadow-${n}`, valor, clase: `shadow-${n}` }]
  if (tipo === 'fontWeight') return [{ variable: `--font-weight-${n}`, valor, clase: `font-${n}` }]
  if (p === 'font-size') return [{ variable: `--text-${n}`, valor, clase: `text-${n}` }]
  if (p === 'line-height') return [{ variable: `--leading-${n}`, valor, clase: `leading-${n}` }]
  if (p === 'icon-stroke') return [{ variable: `--stroke-width-${n}`, valor, clase: `stroke-${n}` }]
  // Un ancho máximo de contenido va a la escala de anchos de Tailwind (--container),
  // la que usan max-w- y w-, y no a la de espacios: no tiene sentido como relleno.
  if (p === 'content-width') return [{ variable: `--container-${n}`, valor, clase: `max-w-${n}` }]
  if (p === 'radius') return [{ variable: `--radius-${n}`, valor, clase: `rounded-${n}` }]
  if (p === 'border-width') {
    // Un grosor sirve para bordes y para el anillo de foco (outline) y su separación.
    return [
      { variable: `--border-width-${n}`, valor, clase: `border-${n}`, principal: !foco },
      { variable: `--outline-width-${n}`, valor, clase: `outline-${n}`, principal: foco },
      { variable: `--outline-offset-${n}`, valor, clase: `outline-offset-${n}`, principal: false },
    ]
  }
  if (p in UTILIDAD_ESPACIO) return [{ variable: `--spacing-${n}`, valor, clase: `${UTILIDAD_ESPACIO[p]}-${n}` }]
  throw new Error(`No sé qué clase de Tailwind darle a ${ruta}`)
}

/**
 * Un estilo de texto completo: si un token de font-size tiene al lado un line-height
 * o un font-weight con la misma última palabra, la clase text-… también los aplica.
 *   semantic.typography.font-size.heading + line-height.heading + font-weight.heading
 *   → text-heading pone las tres cosas.
 */
export function extrasDeTexto(token, porRuta) {
  const partes = token.ruta.split('.')
  const i = partes.indexOf('font-size')
  if (i === -1 || partes[0] === 'primitive') return []
  const vecino = (prop) => [...partes.slice(0, i), prop, ...partes.slice(i + 1)].join('.')
  const n = nombreDeClase(token.ruta)
  const extras = []
  if (porRuta.has(vecino('line-height'))) {
    extras.push({ variable: `--text-${n}--line-height`, valor: `var(${variableCss(vecino('line-height'))})` })
  }
  if (porRuta.has(vecino('font-weight'))) {
    extras.push({ variable: `--text-${n}--font-weight`, valor: `var(${variableCss(vecino('font-weight'))})` })
  }
  return extras
}

/** La clase principal de cada token semantic y component: Map ruta → clase. */
export function clasesPorToken(json) {
  const mapa = new Map()
  for (const token of aplanar(json)) {
    const entradas = entradasDeTema(token)
    const principal = entradas.find((e) => e.principal) ?? entradas[0]
    if (principal) mapa.set(token.ruta, principal.clase)
  }
  return mapa
}
