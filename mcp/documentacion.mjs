// Lo que hay detrás de faro_get_docs: dibuja las páginas de docs-site/paginas/ con sus bloques de
// verdad, los mismos que usa la web, y las pasa a texto. Así no hay que repetir aquí qué lee cada
// bloque. Se ejecuta en un proceso nuevo por llamada (mcp/leer.mjs) y no escribe en el repositorio.
import { globSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { JSDOM } from 'jsdom'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { tituloDe } from '../docs-site/layout/texto.ts'
import { buscar, raices } from './buscar.mjs'
import { contestar, enRaiz, leer, raiz } from './leer.mjs'

/* ---------- De lo dibujado a texto ---------- */

const EN_LINEA = /^(?:a|abbr|b|br|code|em|i|kbd|s|small|span|strong|sub|sup|time)$/

/** Junta trozos seguidos. Lo que en la página separa el CSS, aquí lo separa un espacio. */
const juntar = (trozos) => trozos.reduce((todo, t) => todo + (/[\p{L}\p{N}.:`)]$/u.test(todo) && /^[\p{L}\p{N}`[]/u.test(t) ? ' ' : '') + t, '')

/** El contenido seguido de un nodo: el texto, el código, los enlaces. */
function enLinea(nodo) {
  if (nodo.nodeType === 3) return nodo.data.replace(/\s+/g, ' ')
  if (nodo.nodeType !== 1 || nodo.getAttribute('aria-hidden') === 'true') return ''
  const etiqueta = nodo.localName
  if (etiqueta === 'br') return ' '
  // De una gráfica cuenta lo que dice, no sus rayas.
  if (etiqueta === 'svg' || etiqueta === 'img') return nodo.getAttribute('aria-label') ?? nodo.getAttribute('alt') ?? ''
  const dentro = juntar([...nodo.childNodes].map(enLinea))
  if (etiqueta === 'code' && !nodo.closest('pre')) return `\`${dentro}\``
  if (etiqueta === 'strong') return `**${dentro}**`
  if (etiqueta === 'a' && nodo.getAttribute('href')) return `[${dentro}](${nodo.getAttribute('href')})`
  // Dos bloques seguidos dentro de una celda o de un punto no se pegan.
  return EN_LINEA.test(etiqueta) ? dentro : ` ${dentro} `
}
const linea = (nodo) => enLinea(nodo).replace(/\s+/g, ' ').trim()

/** Las líneas de Markdown de un nodo. */
function bloques(nodo) {
  if (nodo.nodeType === 3) return nodo.data.trim() ? [nodo.data.replace(/\s+/g, ' ').trim()] : []
  if (nodo.nodeType !== 1 || nodo.hasAttribute('inert') || nodo.getAttribute('aria-hidden') === 'true') return []
  const etiqueta = nodo.localName
  const titulo = /^h([1-6])$/.exec(etiqueta)
  if (titulo) return [`${'#'.repeat(Number(titulo[1]))} ${linea(nodo)}`]
  if (etiqueta === 'iframe') return [`[${nodo.getAttribute('title')}](${nodo.getAttribute('src')})`]
  if (etiqueta === 'pre') return [`\`\`\`\n${nodo.textContent.trimEnd()}\n\`\`\``]
  if (etiqueta === 'table') {
    const filas = [...nodo.rows].map((f) => `| ${[...f.cells].map((c) => linea(c).replaceAll('|', '\\|')).join(' | ')} |`)
    return [[filas[0], `|${' --- |'.repeat(nodo.rows[0]?.cells.length ?? 0)}`, ...filas.slice(1)].join('\n')]
  }
  const hijos = [...nodo.childNodes]
  const tieneBloques = nodo.querySelector('h1,h2,h3,h4,h5,h6,p,ul,ol,li,dl,table,pre,div,iframe,figure')
  if (etiqueta === 'li') return [`- ${tieneBloques ? hijos.flatMap(bloques).join('\n').replaceAll('\n', '\n  ') : linea(nodo)}`]
  if (etiqueta === 'dt') return [`**${linea(nodo)}**`]
  if (etiqueta === 'svg' || etiqueta === 'img' || EN_LINEA.test(etiqueta) || !tieneBloques) return linea(nodo) ? [linea(nodo)] : []
  // Los trozos seguidos de texto forman una sola línea.
  const salida = []
  let seguido = ''
  const cerrar = () => {
    if (seguido.trim()) salida.push(seguido.replace(/\s+/g, ' ').trim())
    seguido = ''
  }
  for (const h of hijos) {
    if (h.nodeType === 3 || (h.nodeType === 1 && EN_LINEA.test(h.localName))) seguido = juntar([seguido, enLinea(h)])
    else {
      cerrar()
      salida.push(...bloques(h))
    }
  }
  cerrar()
  return salida
}
const aTexto = (html) =>
  bloques(new JSDOM(html).window.document.body)
    .reduce((todo, b) => todo + (b.startsWith('- ') && /(?:^|\n)- .*$/.test(todo) ? '\n' : '\n\n') + b, '')
    .trim()

/* ---------- Las páginas ---------- */

async function dibujar() {
  const temporal = await mkdtemp(path.join(tmpdir(), 'faro-mcp-'))
  const vite = await createServer({
    configFile: enRaiz('vite.docs.config.ts'),
    configLoader: 'native',
    logLevel: 'silent',
    cacheDir: temporal,
    appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, watch: null, hmr: false, ws: false },
  })
  try {
    const paginas = []
    for (const archivo of globSync('docs-site/paginas/**/*.mdx', { cwd: raiz }).sort()) {
      const { default: Pagina } = await vite.ssrLoadModule(`/${archivo.replace(/^docs-site\//, '')}`)
      paginas.push({ path: archivo, title: tituloDe(leer(archivo)), content: aTexto(renderToStaticMarkup(createElement(Pagina))) })
    }
    return paginas
  } finally {
    await vite.close()
    await rm(temporal, { recursive: true, force: true })
  }
}

await contestar(async ({ component, query }) => {
  const paginas = await dibujar()
  const indice = paginas.map(({ path: p, title }) => ({ path: p, title }))
  const nada = (message) => ({ found: false, message, pages: indice })

  // El nombre exacto de una página, como «Button» o «Color de marca», va por delante de todo.
  const igual = (a, b) => a.localeCompare(b.trim(), 'es', { sensitivity: 'base' }) === 0
  const exacta = paginas.find((p) => (component ? p.path.includes('/componentes/') && igual(p.title, component) : igual(p.title, query) || p.path === query.trim()))
  if (component && !exacta) return nada(`No hay ninguna página del componente «${component}» en docs-site/paginas/componentes/.`)

  const { desconocidas, resultados } = buscar(component ?? query, paginas.map((p) => ({ ...p, nombre: new Set(), fuerte: raices(`${p.title} ${p.path}`), normal: raices(p.content) })))
  if (!exacta && desconocidas.length > 0) return nada(`Ninguna página de la documentación habla de «${desconocidas.join('», «')}».`)
  const mejor = exacta ?? resultados[0]
  if (!mejor) return nada('Ninguna página de la documentación coincide con esa búsqueda.')
  return {
    found: true,
    path: mejor.path,
    title: mejor.title,
    ...(!exacta && { message: 'No hay ninguna página con ese título: esta es la que más habla de lo que buscas.' }),
    ...(!exacta && mejor.faltan.length > 0 && { missingWords: mejor.faltan }),
    content: mejor.content,
    otherPages: resultados.filter((p) => p.path !== mejor.path).slice(0, 5).map(({ path: p, title }) => ({ path: p, title })),
  }
})
