// Lo que hay detrás de ds_create_ticket: abre un ticket, que es una Issue de GitHub, después de
// mirar que lo que se pide no exista ya y que no haya otro ticket igual.
//
// Todo va por «gh api», la API REST de GitHub. Nunca por «gh issue» ni «gh label»: usan la API
// GraphQL, que Claude Code en la nube tiene bloqueada.
import { spawn } from 'node:child_process'
import { raices } from './buscar.mjs'
import { raiz } from './leer.mjs'

/** El repositorio de los tickets. Siempre este, se use el MCP desde el proyecto que se use. */
export const REPO = 'Moises031192/Faro'
const TICKET = { name: 'ticket', color: '0F766E', description: 'Abierto por alguien que usa Faro DS' }
/** Los tipos de ticket. Cada uno es una etiqueta, que se llama igual. */
export const TIPOS = {
  'no funciona': { color: 'D73A4A', description: 'Algo de Faro DS que falla' },
  variante: { color: '1D76DB', description: 'Una variante o una opción que falta en un componente' },
  mejora: { color: 'A2EEEF', description: 'Algo que ya existe y podría ser mejor' },
  'componente nuevo': { color: '5319E7', description: 'Un componente que Faro DS no tiene' },
}
const ETIQUETAS = [TICKET, ...Object.entries(TIPOS).map(([name, e]) => ({ name, ...e }))]

/* ---------- Hablar con GitHub ---------- */

const ESPERA = 30_000

/** Llama a «gh api» y devuelve lo que escribe. Si falla, el error lleva el motivo y su código HTTP. */
function gh(ruta, { opciones = [], datos } = {}) {
  return new Promise((ok, mal) => {
    const args = ['api', '--hostname', 'github.com', ruta, ...opciones, ...(datos ? ['--method', 'POST', '--input', '-'] : [])]
    const proceso = spawn('gh', args, { cwd: raiz, timeout: ESPERA, env: { ...process.env, GH_PROMPT_DISABLED: '1', NO_COLOR: '1' } })
    let salida = ''
    let errores = ''
    proceso.stdout.setEncoding('utf8').on('data', (d) => (salida += d))
    proceso.stderr.setEncoding('utf8').on('data', (d) => (errores += d))
    proceso.on('error', (e) => mal(new Error(e.code === 'ENOENT' ? 'falta el programa gh. Se instala desde https://cli.github.com y se inicia sesión con «gh auth login».' : e.message)))
    proceso.on('close', (codigo, corte) => {
      if (codigo === 0) return ok(salida)
      if (corte) return mal(Object.assign(new Error(`GitHub no ha contestado en ${ESPERA / 1000} segundos.`), { sinRespuesta: true }))
      // gh sale con 4 cuando no hay sesión.
      if (codigo === 4 || /HTTP 401|gh auth login/.test(errores)) return mal(new Error(`gh no tiene una sesión que valga. Se inicia con «gh auth login». Lo que dice gh: ${errores.trim()}`))
      mal(Object.assign(new Error(errores.trim() || salida.trim() || `gh ha terminado con el código ${codigo}.`), { http: Number(/HTTP (\d+)/.exec(errores)?.[1]) || null }))
    })
    proceso.stdin.on('error', () => {})
    proceso.stdin.end(datos ? JSON.stringify(datos) : undefined)
  })
}
/** Una lista entera, con todas sus páginas. El filtro de jq deja un JSON por línea. */
const lista = async (ruta, filtro) => (await gh(ruta, { opciones: ['--paginate', '--jq', filtro] })).split('\n').filter(Boolean).map((l) => JSON.parse(l))

/** Los tickets que hay, abiertos y cerrados. GitHub cuenta también las PR como Issues: se quitan. */
export const leerTickets = () => lista(`repos/${REPO}/issues?labels=${TICKET.name}&state=all&per_page=100`, '.[] | select(.pull_request | not) | {number, title, state, url: .html_url, body}')
/** Los nombres de las etiquetas del repositorio. */
export const leerEtiquetas = () => lista(`repos/${REPO}/labels?per_page=100`, '.[].name | tojson')

/** Crea las etiquetas que falten. Quien solo puede leer no puede crearlas, y no pasa nada. */
export async function crearEtiquetas() {
  const hay = new Set((await leerEtiquetas()).map((n) => n.toLowerCase()))
  for (const e of ETIQUETAS.filter((x) => !hay.has(x.name))) {
    try {
      await gh(`repos/${REPO}/labels`, { datos: e })
    } catch (error) {
      // 403 y 404: no tiene permiso. 422: la acaba de crear otra persona.
      if (![403, 404, 422].includes(error.http)) throw error
    }
  }
}

/* ---------- Si ya existe ---------- */

const igual = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase()

/** Si un contrato ya tiene lo que se pide, dónde. Si no, null. */
function enLosContratos({ type, component, name }, { contratos, nombreCorrecto }) {
  const contrato = contratos.find((c) => igual(c.name, component))
  if (type === 'componente nuevo') return contrato ? { component: contrato.name, contract: contrato.archivo, purpose: contrato.purpose } : null
  if (type === 'no funciona' || !contrato || !name) return null
  // «danger» existe, pero se llama «error»: el mapa de props lo sabe.
  for (const buscado of [name, ...nombreCorrecto(name)]) {
    for (const p of contrato.props) {
      const valores = [...p.type.matchAll(/'([^']+)'/g)].map((m) => m[1])
      const valor = valores.find((v) => igual(v, buscado))
      if (valor || igual(p.name, buscado)) {
        return { component: contrato.name, contract: contrato.archivo, prop: p.name, ...(valor && { value: valor }), description: p.description }
      }
    }
  }
  return null
}

/* ---------- Si ya hay un ticket ---------- */

/** Lo que el ticket guarda de sí mismo en su descripción, sin que se vea. */
const marca = (datos) => `<!-- ds-ticket ${JSON.stringify(datos).replaceAll('>', '\\u003e')} -->`
function datosDe(ticket) {
  const texto = [...(ticket.body ?? '').matchAll(/<!-- ds-ticket (\{.*\}) -->/g)].at(-1)?.[1]
  try {
    return JSON.parse(texto)
  } catch {
    return {}
  }
}
/** Las palabras de un título que dicen algo, sin las cortas. */
const palabrasDe = (titulo, componente) => new Set([...raices(titulo)].filter((r) => r.length > 3 && !raices(componente ?? '').has(r)))

/** 'igual' si piden lo mismo, 'parecido' si puede que sí y null si no. */
function comparar(nuevo, ticket) {
  const suyo = datosDe(ticket)
  const mismoComponente = igual(nuevo.component, suyo.component)
  const mismaPeticion =
    mismoComponente &&
    (igual(nuevo.title, ticket.title) ||
      (nuevo.type === suyo.type && (nuevo.type === 'componente nuevo' || Boolean(nuevo.type !== 'no funciona' && nuevo.name && igual(nuevo.name, suyo.name)))))
  // Uno cerrado puede ser un fallo que ha vuelto: eso lo tiene que mirar la persona.
  if (mismaPeticion) return ticket.state === 'open' ? 'igual' : 'parecido'
  if (nuevo.component && suyo.component && !mismoComponente) return null
  const [a, b] = [palabrasDe(nuevo.title, nuevo.component), palabrasDe(ticket.title, nuevo.component)]
  const comunes = [...a].filter((p) => b.has(p)).length
  return comunes > 0 && comunes >= Math.min(a.size, b.size) * 0.6 ? 'parecido' : null
}

/* ---------- Abrir el ticket ---------- */

/** Una arroba delante de un nombre avisaría a esa persona en GitHub: un espacio invisible lo evita. */
const sinAvisar = (texto) => texto.replace(/@(?=\w)/g, '@\u200b')
const celda = (texto) => sinAvisar(texto).replace(/\s+/g, ' ').replaceAll('|', '\\|').trim()

function descripcion({ type, component, name, summary, model }, agente) {
  return `## Qué se pide

${sinAvisar(summary.trim())}

## Datos

| Dato | Valor |
| --- | --- |
| Tipo | ${type} |
| Componente afectado | ${component ? celda(component) : 'Ninguno en concreto'} |
| Agente | ${celda(agente)} |
| Modelo | ${celda(model)} |

${marca({ type, component: component ?? null, name: name ?? null })}
`
}

/**
 * Abre el ticket y devuelve { created: true, number, url }, o { created: false } con el motivo y
 * el enlace a lo que ya hay. Si GitHub falla, lanza un error: nunca dice que lo ha creado sin que
 * GitHub haya contestado con su número.
 */
export async function crearTicket(pedido, { agente, contratos, nombreCorrecto }) {
  const { type, component, title } = pedido
  const nombres = contratos.map((c) => c.name)
  const no = (reason, message, resto = {}) => ({ created: false, reason, message, ...resto })

  if (!component && ['variante', 'componente nuevo'].includes(type)) return no('missing-data', `Para un ticket de tipo «${type}» falta component.`)
  if (type === 'variante' && !pedido.name) return no('missing-data', 'Falta name: cómo se llamaría en el código la variante o la opción que se pide.')
  if (component && type !== 'componente nuevo' && !nombres.some((n) => igual(n, component))) {
    return no('unknown-component', `Faro DS no tiene «${component}». Los componentes son ${nombres.join(', ')}. Si lo que se pide es que exista, el tipo es «componente nuevo». Si no es de ningún componente, llama sin component.`)
  }

  const existe = enLosContratos(pedido, { contratos, nombreCorrecto })
  if (existe) {
    return no('already-exists', 'Faro DS ya lo tiene: no he creado ningún ticket. Enséñale a la persona cómo se usa.', {
      existing: { ...existe, url: `https://github.com/${REPO}/blob/main/${existe.contract}` },
    })
  }

  const parecidos = (await leerTickets()).map((t) => ({ ...t, parecido: comparar(pedido, t) })).filter((t) => t.parecido)
  const ficha = ({ number, title: titulo, state, url }) => ({ number, title: titulo, state, url })
  const iguales = parecidos.filter((t) => t.parecido === 'igual')
  if (iguales.length > 0) return no('duplicate', 'Ya hay un ticket igual: no he creado otro. Dale el enlace a la persona, por si quiere añadir algo ahí.', { tickets: iguales.map(ficha) })
  const sinMirar = parecidos.filter((t) => !pedido.differentFrom?.includes(t.number))
  if (sinMirar.length > 0) {
    return no('similar', 'Hay tickets que se parecen: no he creado ninguno. Dale los enlaces a la persona. Solo si te dice que lo suyo es otra cosa, vuelve a llamar con sus números en differentFrom.', { tickets: sinMirar.map(ficha) })
  }

  await crearEtiquetas()
  let creada
  try {
    creada = JSON.parse(await gh(`repos/${REPO}/issues`, { datos: { title: sinAvisar(title.trim()), body: descripcion(pedido, agente), labels: [TICKET.name, type] } }))
  } catch (e) {
    if (e.sinRespuesta || e instanceof SyntaxError) throw new Error(`no sé si el ticket se ha creado, porque GitHub no ha contestado bien. Míralo en https://github.com/${REPO}/issues antes de repetirlo.`)
    throw e
  }
  if (!creada.number || !creada.html_url) throw new Error(`GitHub no ha devuelto el número del ticket. Mira en https://github.com/${REPO}/issues si está antes de repetirlo.`)
  const puestas = (creada.labels ?? []).map((l) => l.name)
  return {
    created: true,
    number: creada.number,
    url: creada.html_url,
    message: `Ticket ${creada.number} creado. Dale el enlace a la persona.`,
    // GitHub ignora las etiquetas de quien solo puede leer. Las pone .github/workflows/tickets.yml.
    ...(![TICKET.name, type].every((n) => puestas.includes(n)) && { labels: 'Con tu permiso no se pueden poner etiquetas: las pone el repositorio solo, en un momento.' }),
  }
}
