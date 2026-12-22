// Los hallazgos de docs/audit.md, cada uno con su comprobación: así se sabe cuáles siguen
// abiertos sin repasar la auditoría a mano, hoy o en cualquier día anterior.
//
// Cuentan los problemas de las secciones 3, 4 y 5 que se pueden mirar en el código. No
// cuentan los apartados que solo describen cómo funciona algo (4.2, 4.5 y 4.7) ni el
// inventario (1 y 2). Un hallazgo solo cuenta desde el día en que la auditoría lo recoge.
import { readdirSync } from 'node:fs'
import { aplanar } from '../tokens-lib.mjs'
import { componentes, enRaiz, existe, leer, leerJson, pantallas } from './lib.mjs'
import { valoresAMano } from './raw-values.mjs'

const AUDITORIA = 'docs/audit.md'

const sinComentarios = (codigo) => codigo.replace(/\/\*[\s\S]*?\*\/|(?<=^|\s)\/\/.*$/gm, '')
const codigoDe = (lista) => lista.map((x) => sinComentarios(leer(x.archivo))).join('\n')

/** Medidas, letras y redondeos de Tailwind que no salen de un token: «p-4», «text-2xl». */
const MEDIDA_DE_TAILWIND = /(?<![\w-])(?:text-(?:xs|sm|base|lg|\d?xl)|rounded-(?:sm|md|lg|xl)|(?:[pm][xytrbl]?|gap|space-[xy])-[1-9][\d.]*|max-w-(?:sm|md|lg|xl)|min-h-\d+)(?![\w-])/

function hallazgos() {
  const todos = codigoDe(componentes)
  const deComponente = (nombre) => codigoDe(componentes.filter((c) => c.nombre === nombre))
  const button = deComponente('Button')
  const badge = deComponente('Badge')
  const card = deComponente('Card')
  const input = deComponente('Input')
  const screens = codigoDe(pantallas)
  const agents = existe('AGENTS.md') ? leer('AGENTS.md') : ''
  const tokens = new Set(existe('tokens/tokens.json') ? aplanar(leerJson('tokens/tokens.json')).map((t) => t.ruta) : [])
  const esBurbuja = (c) => /^(Message|Chat)?Bubble$/.test(c.nombre)

  return [
    { section: '3.1', title: 'Colores de Tailwind escritos a mano en los componentes', open: valoresAMano(todos).length > 0 },
    { section: '3.2', title: 'Tamaños de icono en píxeles sueltos', open: /size=\{\d/.test(todos) || /ICONO\w*[^=\n]*=\s*\{\s*sm:\s*\d/.test(todos) },
    { section: '3.3', title: 'Grosores de icono distintos en cada componente', open: /stroke=\{[\d.]/.test(todos) },
    { section: '3.4', title: 'Posición del icono de Input calculada a mano', open: /(?<![\w-])(?:pl|left)-\d/.test(input) },
    { section: '3.5', title: 'El anillo de foco también sale al hacer clic', open: /(?<![\w-])focus:/.test(todos) },
    { section: '3.6', title: 'cn no resuelve conflictos y no está avisado en ninguna parte', open: !/`cn` no resuelve conflictos/.test(agents) },
    { section: '4.1', title: 'El icono se llama distinto en cada componente', open: /\bicon(?:Left|Right)?\?:/.test(todos) },
    { section: '4.3', title: 'La variante de error se llama danger', open: /'danger'|\bdanger:/.test(todos) },
    { section: '4.3', title: 'El tamaño por defecto de Badge es sm y el de los demás, md', open: /size = 'sm'/.test(badge) },
    { section: '4.4', title: 'La prop error de Input es un texto y a la vez hace de interruptor', open: /\berror\?:/.test(input) },
    { section: '4.6', title: 'Card interactive no se puede usar con el teclado', open: /interactive/.test(card) && !/<button|<a\s/.test(card) },
    { section: '4.8', title: 'Badge dibuja su borde de otra manera (ring)', open: /ring-inset/.test(badge) },
    { section: '4.8', title: 'Button lleva siempre puesto el color del anillo de foco', open: /(?<![\w:-])outline-(?:teal|gray|red|button)/.test(button) },
    { section: '4.8', title: 'A ningún componente se le puede pasar una ref', open: !/\bref\?:|forwardRef|ComponentProps/.test(todos) },
    { section: '5.1', title: 'Valores escritos a mano en la pantalla', screen: true, open: valoresAMano(screens).length > 0 || MEDIDA_DE_TAILWIND.test(screens) },
    { section: '5.2', title: 'No hay componente de burbuja para la conversación', open: !componentes.some(esBurbuja) },
    { section: '5.2', title: 'La barra inferior copia el pie de Card', screen: true, open: /border-t(?![\w])/.test(screens) },
    { section: '5.2', title: 'No hay una escala de titulares', open: !tokens.has('semantic.typography.font-size.heading') },
    { section: '5.3', title: 'La pantalla nombra sus piezas y sus props en español', screen: true, open: /\b(?:Burbuja|EstadoVacio|onElegir)\b/.test(screens) },
    { section: '5.3', title: '«Disponible» se pinta con success', screen: true, open: /variant="success"[^<]*>\s*Disponible/.test(screens) },
  ]
}

/**
 * Cómo está cada hallazgo: open (sigue), fixed (corregido) o retired (era de una pantalla que
 * ya no está en el sistema: no se corrigió ahí, dejó de aplicar). null si aún no hay auditoría.
 */
export function revisarAuditoria() {
  if (!existe(AUDITORIA)) return null
  const texto = leer(AUDITORIA)
  const sinPantallas = !existe('src/screens') || readdirSync(enRaiz('src/screens')).length === 0
  const findings = hallazgos()
    .filter((h) => texto.includes(`### ${h.section}`))
    .map(({ screen, open, ...h }) => ({ ...h, status: screen && sinPantallas ? 'retired' : open ? 'open' : 'fixed' }))
  return { open: findings.filter((h) => h.status === 'open').length, total: findings.length, findings }
}
