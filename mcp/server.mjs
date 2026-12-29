// El servidor MCP de Faro DS: le da a un agente de IA lo que dice el design system, para que no
// tenga que adivinarlo. MCP es el protocolo con el que un agente usa herramientas de fuera.
//
// Ninguna herramienta cambia los archivos del repositorio: cada una lee, en el momento en que se la
// llama, los que ya existen. Solo una escribe, y fuera: ds_create_ticket abre una Issue en GitHub.
// Cómo se conecta y qué hace cada una está en mcp/README.md.
//
// Uso: npm run mcp
import { readdirSync, realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { aplanar, valorCss } from '../scripts/tokens-lib.mjs'
import { buscar, raices } from './buscar.mjs'
import { ejecutar, enRaiz, existe, filasDeTabla, leer, leerJson, otroProyecto, PAQUETE, raiz, seccion, sinComillas } from './leer.mjs'
import { crearTicket, TIPOS } from './tickets.mjs'

/* ---------- Componentes ---------- */

const archivosDeContratos = () =>
  readdirSync(enRaiz('contracts'))
    .filter((f) => f.endsWith('.json') && f !== 'contract.schema.json')
    .map((f) => `contracts/${f}`)
const contratos = () => archivosDeContratos().map((f) => leerJson(f))
const mismoNombre = (a, b) => String(a).toLowerCase() === String(b).trim().toLowerCase()

/** Los componentes que exporta src/components/index.ts, sin sus tipos. */
const exportados = () =>
  [...leer('src/components/index.ts').matchAll(/^export \{([^}]+)\}/gm)].flatMap((m) => m[1].split(',').map((n) => n.trim().split(/\s+as\s+/).at(-1))).filter(Boolean)

function listComponents() {
  const estados = leerJson('metrics/metrics.json').components
  const fichas = contratos()
  const publicos = exportados()
  const nombres = [...new Set([...publicos, ...fichas.map((c) => c.name)])].sort()
  return {
    components: nombres.map((name) => {
      const contrato = fichas.find((c) => c.name === name)
      return {
        name,
        purpose: contrato?.purpose ?? null,
        status: estados[name]?.status ?? null,
        // Si no está en src/components/index.ts, todavía no se puede importar.
        import: publicos.includes(name) ? (contrato?.import ?? `import { ${name} } from '@/components'`) : null,
      }
    }),
  }
}

function getContracts({ components }) {
  const fichas = contratos()
  const encontrados = components.map((n) => [n, fichas.find((c) => mismoNombre(c.name, n))])
  const faltan = encontrados.filter(([, c]) => !c).map(([n]) => n)
  return {
    contracts: [...new Set(encontrados.flatMap(([, c]) => c ?? []))],
    ...(faltan.length > 0 && {
      notFound: faltan,
      message: `Faro DS no tiene ${faltan.join(', ')}. No te lo inventes: usa uno de los que hay (${fichas.map((c) => c.name).join(', ')}) o propón uno nuevo, que lo aprueba una persona.`,
    }),
  }
}

/* ---------- Relaciones ---------- */

const apuntaA = (valor) => [...JSON.stringify(valor).matchAll(/"\{([^}]+)\}"/g)].map((m) => m[1])

function getRelations({ name }) {
  const { components } = leerJson('docs/relaciones.json')
  const componente = Object.keys(components).find((n) => mismoNombre(n, name))
  if (componente) return { found: true, component: componente, ...components[componente] }

  const tokens = aplanar(leerJson('tokens/tokens.json'))
  const buscado = name.trim().replace(/^\{|\}$/g, '')
  const token = ['', 'semantic.', 'component.', 'primitive.'].map((nivel) => tokens.find((t) => t.ruta === nivel + buscado)).find(Boolean)
  if (!token) {
    return {
      found: false,
      message: `«${name}» no es un componente ni un token de Faro DS. Los componentes son ${Object.keys(components).join(', ')}; un token se busca con faro_search_tokens.`,
    }
  }
  // Los tokens que acaban en este: el código solo usa los de componente, que apuntan a los demás.
  const cadena = new Set([token.ruta])
  for (let antes = 0; antes !== cadena.size; ) {
    antes = cadena.size
    for (const t of tokens) if (apuntaA(t.valor).some((r) => cadena.has(r))) cadena.add(t.ruta)
  }
  const usedBy = Object.entries(components)
    .map(([nombre, c]) => ({ name: nombre, tokens: c.tokens.filter((t) => cadena.has(t)) }))
    .filter((c) => c.tokens.length > 0)
  return {
    found: true,
    token: token.ruta,
    // tokens: con cuál lo usa cada uno. Es él mismo o uno que apunta a él.
    usedBy,
    ...(usedBy.length === 0 && { message: 'Ningún componente lo usa.' }),
  }
}

/* ---------- Tokens ---------- */

/** La clase de Tailwind de cada token, de las tablas de docs/tokens.md (que quitan el nivel). */
function clasesDeTokens() {
  const texto = leer('docs/tokens.md')
  return new Map(
    [['semantic', 'Semánticos'], ['component', 'Componentes']].flatMap(([nivel, titulo]) =>
      filasDeTabla(seccion(texto, titulo) ?? '').map(([token, clase]) => [`${nivel}.${sinComillas(token)}`, sinComillas(clase)]),
    ),
  )
}

/**
 * Qué quiere decir cada parte de un nombre, según tokens/README.md: «`subtle` (más suave)» y las
 * filas de sus tablas, como «**Sombra** | `elevation.[talla]`». Devuelve parte → palabras.
 */
function vocabulario() {
  const texto = leer('tokens/README.md')
  const significados = [
    ...[...texto.matchAll(/`([a-z][\w-]*)`\s*\(([^)]+)\)/g)].map((m) => [m[1], m[2]]),
    ...filasDeTabla(texto).flatMap(([nombre, forma]) => {
      const parte = /^\*\*(.+?)\*\*/.exec(nombre)?.[1]
      const token = /^`([a-z-]+)\./.exec(forma ?? '')?.[1]
      return parte && token ? [[token, parte]] : []
    }),
  ]
  const mapa = new Map()
  // Una medida, como «(24px)», no es un significado.
  for (const [parte, quiereDecir] of significados) mapa.set(parte, `${mapa.get(parte) ?? ''} ${quiereDecir.replace(/\S*\d\S*/g, '')}`)
  return mapa
}

/** El valor final de un token, para leerlo: «#0F766E», «1rem (16px)», «600». */
function valorFinal(token, porRuta) {
  const { valor, tipo } = token
  if (typeof valor === 'string' && valor.startsWith('{')) return valorFinal(porRuta.get(valor.slice(1, -1)), porRuta)
  if (tipo === 'shadow') return ['offsetX', 'offsetY', 'blur', 'spread', 'color'].map((p) => valorFinal({ valor: valor[p] }, porRuta)).join(' ')
  if (tipo === 'color') return valor.alpha === undefined ? valor.hex : `${valor.hex} al ${Math.round(valor.alpha * 100)} %`
  if (tipo === 'dimension' && valor.unit === 'rem') return `${valor.value}rem (${valor.value * 16}px)`
  return valorCss(token)
}

function searchTokens({ query, level, limit }) {
  const todos = aplanar(leerJson('tokens/tokens.json'))
  const porRuta = new Map(todos.map((t) => [t.ruta, t]))
  const clases = clasesDeTokens()
  const significa = vocabulario()
  const lista = todos
    .filter((t) => (level ? t.ruta.startsWith(`${level}.`) : !t.ruta.startsWith('primitive.')))
    .map((token) => {
      const partes = token.ruta.split('.').slice(1)
      return { token, nombre: raices(partes.join(' ')), fuerte: raices(partes.map((p) => `${p} ${significa.get(p) ?? ''}`).join(' ')), normal: raices(token.descripcion ?? '') }
    })
  // La ruta o la clase exactas también valen como búsqueda.
  const exacto = lista.filter(({ token }) => token.ruta === query.trim() || token.ruta.replace(/^\w+\./, '') === query.trim() || clases.get(token.ruta) === query.trim())
  const { desconocidas, resultados } = exacto.length > 0 ? { desconocidas: [], resultados: exacto } : buscar(query, lista)
  if (resultados.length === 0) {
    return {
      found: false,
      message: `Ningún token de Faro DS ${desconocidas.length > 0 ? `habla de «${desconocidas.join('», «')}»` : 'coincide con esa búsqueda'}. No te inventes uno: prueba con otras palabras (qué se pinta y qué significa) o propón uno nuevo, que lo aprueba una persona.`,
    }
  }
  // Con los mismos puntos, primero los semánticos y los de nombre más corto.
  const orden = resultados.toSorted(
    (a, b) => (b.puntos ?? 0) - (a.puntos ?? 0) || b.token.ruta.startsWith('semantic.') - a.token.ruta.startsWith('semantic.') || a.token.ruta.split('.').length - b.token.ruta.split('.').length,
  )
  const faltan = resultados[0].faltan ?? []
  return {
    found: true,
    ...(faltan.length > 0 && { partial: true, message: 'Ningún token tiene todas las palabras. Mira en missingWords las que le faltan a cada uno antes de usarlo.' }),
    total: orden.length,
    tokens: orden.slice(0, limit).map(({ token, faltan: suyas }) => ({
      token: token.ruta,
      class: clases.get(token.ruta) ?? null,
      value: valorFinal(token, porRuta),
      description: token.descripcion ?? null,
      ...(suyas?.length > 0 && { missingWords: suyas }),
    })),
    usage: 'El código de un componente solo usa sus tokens component. Las reglas de uso están en la sección 7 de tokens/README.md.',
  }
}

/* ---------- Mapa de props ---------- */

function getPropMap({ name }) {
  const texto = leer('docs/prop-map.md')
  if (!name) return texto
  const buscado = sinComillas(name).trim()
  const nombra = (celda) => [...celda.matchAll(/`([^`]+)`/g)].some((m) => mismoNombre(m[1], buscado))
  const filas = [['prop', '1. Vocabulario'], ['variant', '2. Valores de `variant`']].flatMap(([kind, titulo]) =>
    filasDeTabla(seccion(texto, titulo) ?? '')
      .filter(([correcto, prohibido]) => nombra(correcto) || nombra(prohibido))
      .map(([correcto, prohibido, notes]) => ({ kind, correct: sinComillas(correcto), forbidden: sinComillas(prohibido), notes })),
  )
  const deHtml = filasDeTabla(seccion(texto, '3. Excepciones') ?? '').filter(([atributo]) => nombra(atributo)).map(([attribute, notes]) => ({ kind: 'html', correct: sinComillas(attribute), notes }))
  const matches = [...filas, ...deHtml]
  if (matches.length > 0) return { found: true, matches }
  return { found: false, message: `«${buscado}» no está en docs/prop-map.md. Un nombre nuevo lo aprueba una persona. Llama a esta herramienta sin name para ver los que hay.` }
}

/* ---------- Antes de terminar ---------- */

function getDone() {
  const texto = seccion(leer('AGENTS.md'), 'Antes de terminar')
  if (!texto) throw new Error('AGENTS.md no tiene la sección «Antes de terminar».')
  if (!otroProyecto()) return texto
  return `${texto}

Estás en otro proyecto, y los comandos «npm run …» de esta lista solo existen en el repositorio de Faro DS. En su lugar, pasa \`npx --no ${PAQUETE} check\`, si el proyecto tiene instalado Faro DS, y los tests y la construcción de este proyecto.`
}

/* ---------- Métricas ---------- */

/** Los números de un día, con su ruta: «health.a11y» → 100. */
const numerosDe = (valor, ruta = '') =>
  typeof valor === 'number' ? [[ruta, valor]]
  : valor && typeof valor === 'object' ? Object.entries(valor).flatMap(([k, v]) => numerosDe(v, ruta ? `${ruta}.${k}` : k))
  : []

function getMetrics({ component }) {
  const { $description, history, components, a11y, figma, usageAudit, ...resto } = leerJson('metrics/metrics.json')
  const since = history[0]?.date ?? null
  const desde = {
    since,
    until: history.at(-1)?.date ?? null,
    days: history.length,
    // Los días reconstruidos los midió después npm run historico, con el código de ese día.
    measuredLiveSince: history.find((d) => !d.reconstructed)?.date ?? null,
  }
  if (component) {
    const nombre = Object.keys(components).find((n) => mismoNombre(n, component))
    if (!nombre) return { found: false, ...desde, message: `No hay métricas de «${component}». Los componentes que se miden son ${Object.keys(components).join(', ')}.` }
    return {
      found: true,
      ...desde,
      component: nombre,
      today: { ...components[nombre], a11y: a11y?.components[nombre] ?? null, inFigma: figma?.components[nombre] ?? null },
      usageFindings: usageAudit?.list?.filter((h) => h.component === nombre) ?? [],
      history: history.flatMap((d) => (d.components?.[nombre] ? [{ date: d.date, status: d.components[nombre], a11y: d.a11y?.components?.[nombre] ?? null }] : [])),
    }
  }
  // Cómo ha cambiado cada número, desde el primer día en que se pudo medir.
  const changes = {}
  for (const dia of history) {
    for (const [ruta, valor] of numerosDe({ ...dia, reconstructed: undefined })) {
      changes[ruta] ??= { from: valor, since: dia.date }
      Object.assign(changes[ruta], { to: valor, until: dia.date })
    }
  }
  for (const c of Object.values(changes)) c.change = c.to - c.from
  return { ...desde, about: $description, today: { ...resto, components, a11y, figma, usageAudit }, changes, history }
}

/* ---------- Índice ---------- */

function getIndex({ part }) {
  const indice = leerJson('docs/indice.json')
  if (!part) return indice
  if (part in indice) return { [part]: indice[part] }
  return { found: false, message: `El índice no tiene la parte «${part}». Las que tiene son ${Object.keys(indice).filter((p) => p !== '$description' && p !== 'generatedAt').join(', ')}.` }
}

/* ---------- Tickets ---------- */

const createTicket = (pedido, { agente }) =>
  crearTicket(pedido, {
    agente,
    contratos: archivosDeContratos().map((archivo) => ({ ...leerJson(archivo), archivo })),
    // «danger» → ['error']: cómo se llama en Faro DS un nombre que está prohibido.
    nombreCorrecto: (nombre) => (getPropMap({ name: nombre }).matches ?? []).flatMap((m) => m.correct.split(',').map((x) => x.trim())),
  })

/* ---------- Las herramientas ---------- */

/**
 * Con lo que lee un agente de cada una. scripts/checks/indice.mjs las apunta en el índice. Todas
 * son de solo lectura menos las que llevan writes.
 */
export const HERRAMIENTAS = [
  {
    name: 'faro_get_index',
    title: 'Qué hay en Faro DS',
    description:
      'Todo lo que hay en Faro DS y dónde está: carpetas, componentes, tokens, skills, checks, documentos y comandos. Es la primera que hay que llamar, al empezar cualquier tarea. Con part devuelve solo una parte.',
    input: { part: z.string().optional().describe('El nombre de una parte, como «components» o «places». Sin él, todas.') },
    run: getIndex,
  },
  {
    name: 'faro_list_components',
    title: 'Los componentes',
    description:
      'Los componentes que existen, con su propósito, su estado y la línea con la que se importan. Úsala antes de montar o cambiar una interfaz, para elegir entre los que hay y no inventarte ninguno.',
    input: {},
    run: listComponents,
  },
  {
    name: 'faro_get_contracts',
    title: 'Los contratos',
    description:
      'El contrato entero de cada componente que se le pide, todos en una sola llamada: props, estados, tokens, accesibilidad, reglas de uso y cómo se escriben sus textos. Úsala después de elegir los componentes y antes de escribir código con ellos.',
    input: { components: z.array(z.string()).min(1).describe('Los componentes que vas a usar, como ["Button", "Card"].') },
    run: getContracts,
  },
  {
    name: 'faro_get_relations',
    title: 'Quién usa a quién',
    description:
      'De un componente, qué componentes usa, quién lo usa y qué tokens usa. De un token, qué componentes lo usan. Úsala antes de cambiar o de retirar un componente o un token, para saber a qué más afecta.',
    input: { name: z.string().min(1).describe('El nombre de un componente («Button») o de un token («component.button.radius.default»).') },
    run: getRelations,
  },
  {
    name: 'faro_search_tokens',
    title: 'Buscar un token',
    description:
      'El token, su clase de Tailwind y su valor a partir de palabras normales en español, como «fondo de error» o «texto suave». Úsala siempre que necesites un color, una medida, una letra, un redondeo o una sombra, en vez de escribir el valor a mano. Si no hay ninguno, lo dice.',
    input: {
      query: z.string().min(1).describe('Qué se pinta y qué significa: «fondo de error», «hueco pequeño», «borde del campo».'),
      level: z.enum(['semantic', 'component']).optional().describe('Solo los semánticos o solo los de componente. Sin él, los dos.'),
      limit: z.number().int().min(1).max(50).default(10).describe('Cuántos devuelve como mucho.'),
    },
    run: searchTokens,
  },
  {
    name: 'faro_get_prop_map',
    title: 'Los nombres de las props',
    description:
      'Cómo se llaman las props y los valores de variant en Faro DS, y qué nombres están prohibidos. Úsala antes de ponerle nombre a una prop, o con name para saber si uno vale y cuál es el correcto.',
    input: { name: z.string().optional().describe('Un nombre para consultar, como «loading» o «danger». Sin él, el mapa entero.') },
    run: getPropMap,
  },
  {
    name: 'faro_get_docs',
    title: 'La documentación',
    description:
      'Una página de la web de documentación (componentes, tokens o métricas), con su texto y con lo que enseñan sus bloques, y su ruta. Úsala para entender por qué algo es así, ver cuándo usar un componente o cómo se calcula una métrica. Para las props exactas, usa faro_get_contracts.',
    input: {
      component: z.string().optional().describe('El componente del que quieres la página, como «Button».'),
      query: z.string().optional().describe('Palabras normales, como «cómo crear un token» o «color de marca». Se usa si no hay component.'),
    },
    run: ({ component, query }) => {
      if (!component?.trim() && !query?.trim()) throw new Error('Dime qué buscas, con component o con query.')
      return ejecutar('mcp/documentacion.mjs', component?.trim() ? { component } : { query })
    },
  },
  {
    name: 'faro_get_metrics',
    title: 'La salud del design system',
    description:
      'Cómo está Faro DS hoy (el estado de cada componente, la accesibilidad, el uso de tokens, Figma, los evals y la auditoría), cómo ha cambiado cada número y desde cuándo hay datos. Úsala para saber si un componente está listo para usarse, qué le falta o si algo ha mejorado.',
    input: { component: z.string().optional().describe('Solo lo de un componente, como «Button». Sin él, todo.') },
    run: getMetrics,
  },
  {
    name: 'faro_validate_contract',
    title: 'Revisar un contrato',
    description:
      'Revisa un contrato nuevo antes de guardarlo: que no le falte ningún campo, que cada valor sea de los que se aceptan, que las props se llamen como toca y que los tokens existan. Dice cada problema y cómo arreglarlo. Úsala al escribir o cambiar un contrato, hasta que no quede ningún error.',
    input: { contract: z.union([z.string(), z.record(z.string(), z.unknown())]).describe('El contrato, como objeto o como texto JSON.') },
    run: ({ contract }) => ejecutar('mcp/revisar.mjs', { contract }),
  },
  {
    name: 'faro_validate_snippet',
    title: 'Revisar código',
    description:
      'Revisa un trozo de código de React antes de escribirlo: valores a mano, props y nombres que no valen, y los fallos de accesibilidad que se ven en el código (nombres, imágenes, encabezados, foco y contraste). Dice cada problema, en qué línea y cómo arreglarlo. Pásale siempre el código antes de entregarlo y repite hasta que no quede ningún error.',
    input: {
      code: z.string().min(1).describe('El código: un archivo entero o un trozo de JSX.'),
      kind: z.enum(['screen', 'component']).default('screen').describe('screen si es una pantalla o un prototipo hecho con Faro DS; component si es el código de un componente de Faro DS.'),
    },
    run: ({ code, kind }) => ejecutar('mcp/revisar.mjs', { code, kind, project: otroProyecto() }),
  },
  {
    name: 'faro_get_done',
    title: 'Antes de terminar',
    description:
      'La lista de lo que tiene que cumplir todo lo nuevo (un componente, una pantalla o un prototipo) antes de darlo por terminado. Úsala siempre antes de entregar cualquier código y repasa cada punto.',
    input: {},
    run: getDone,
  },
  {
    name: 'ds_create_ticket',
    title: 'Abrir un ticket',
    writes: true,
    description:
      'Abre un ticket para el equipo de Faro DS, que es una Issue pública de GitHub: algo que no funciona, una variante que falta, una mejora o un componente nuevo. Úsala solo cuando la persona diga que quiere crear un ticket, pedir algo al design system o avisar de un problema; nunca por tu cuenta. Antes de crearlo mira si ya existe en Faro DS o si hay un ticket igual, y entonces no crea nada y da el enlace. Devuelve el número y el enlace: si no los devuelve, el ticket no se ha creado.',
    input: {
      type: z.enum(Object.keys(TIPOS)).describe('«no funciona» si algo falla; «variante» si falta una variante o una opción de un componente; «mejora» si algo que existe podría ser mejor; «componente nuevo» si falta un componente.'),
      title: z.string().trim().min(5).max(120).describe('Un resumen corto, como «Button no enseña el anillo de foco en Safari».'),
      summary: z
        .string()
        .trim()
        .min(20)
        .max(20_000)
        .describe('El resumen de la conversación, escrito por ti: qué ha pedido la persona y por qué, y cómo se repite si es un fallo. Lo puede leer cualquiera: no pongas nombres, correos, datos de salud, contraseñas ni código privado.'),
      component: z.string().trim().min(1).max(60).optional().describe('El componente afectado, como «Button», o el nombre en inglés que tendría el nuevo. Obligatorio en «variante» y en «componente nuevo». Sin él si no es de ninguno.'),
      name: z.string().trim().min(1).max(60).optional().describe('Cómo se llama en el código lo que se pide y no existe: un valor («warning») o una prop («iconEnd»). Obligatorio en «variante». En «mejora», solo si se pide una prop o un valor nuevos.'),
      model: z.string().trim().min(1).max(80).describe('El modelo que eres, como «Claude Opus 5.6».'),
      differentFrom: z.array(z.number().int()).optional().describe('Los números de los tickets parecidos que la persona ya ha visto y dice que son otra cosa. Nunca lo decidas tú.'),
    },
    run: createTicket,
  },
]

export const INSTRUCCIONES = `Faro DS es el design system de Faro, una app de salud. Estas herramientas leen sus archivos en el momento: fíate de lo que dicen y no de lo que recuerdes. Todas son de solo lectura menos ds_create_ticket.

1. Llama primero a faro_get_index.
2. Antes de escribir código, elige los componentes con faro_list_components y lee sus contratos con faro_get_contracts.
3. Busca cada color, medida o letra con faro_search_tokens. Nunca escribas un valor a mano.
4. Si algo no existe (un componente, un token, una prop), no te lo inventes: dilo y propónlo. Lo aprueba una persona.
5. Antes de entregar cualquier código, sin excepción: llama a faro_get_done y cumple su lista, y pasa el código por faro_validate_snippet. Corrige lo que diga y vuelve a pasarlo hasta que valid sea true. Si no has podido hacerlo, dilo.
6. Cuando alguien diga que quiere crear un ticket, pedir algo al design system o avisar de un problema, usa ds_create_ticket con el resumen de la conversación. Nunca la llames sin que la persona lo haya pedido: si crees que hace falta un ticket, proponlo y espera. Al terminar, dale el número y el enlace. Si no se ha creado, di por qué.`

const DESDE_FUERA = `

Estás trabajando en otro proyecto, que usa Faro DS como paquete:
- Los componentes se importan de «${PAQUETE}», nunca de «@/components».
- Los archivos que nombran estas herramientas (contracts/, docs/, src/…) están en ${raiz}. Léelos si hace falta, pero no los cambies: lo que falte se pide con ds_create_ticket, si la persona quiere.`

/** Desde otro proyecto, los componentes se importan del paquete. */
const comoSeImporta = (texto) => (otroProyecto() ? texto.replaceAll('@/components', PAQUETE) : texto)

export function crearServidor() {
  const servidor = new McpServer({ name: 'faro-ds', version: leerJson('package.json').version }, { instructions: INSTRUCCIONES + (otroProyecto() ? DESDE_FUERA : '') })
  for (const { name, title, description, input, run, writes = false } of HERRAMIENTAS) {
    servidor.registerTool(
      name,
      { title, description, inputSchema: input, annotations: { title, readOnlyHint: !writes, destructiveHint: false, idempotentHint: !writes, openWorldHint: writes } },
      async (argumentos) => {
        try {
          const respuesta = await run(argumentos, { agente: servidor.server.getClientVersion()?.name ?? 'No lo ha dicho' })
          const texto = typeof respuesta === 'string' ? respuesta : JSON.stringify(respuesta)
          // Lo que dice el revisor habla del código de la persona: se deja como está.
          return { content: [{ type: 'text', text: name === 'faro_validate_snippet' ? texto : comoSeImporta(texto) }] }
        } catch (e) {
          return { isError: true, content: [{ type: 'text', text: `${name} no ha podido ${writes ? 'terminar' : 'contestar'}: ${e.message}` }] }
        }
      },
    )
  }
  return servidor
}

export const arrancar = () => crearServidor().connect(new StdioServerTransport())

// Solo se arranca si se ejecuta este archivo, no si se importa: mcp/cli.mjs lo arranca él, y
// scripts/checks/indice.mjs solo lee HERRAMIENTAS.
if (process.argv[1] && existe('mcp/server.mjs') && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  await arrancar()
}
