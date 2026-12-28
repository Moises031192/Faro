// Cómo se convierte un .mdx en una página. Quien escribe la página solo pone «# Título», texto y
// «## Sección»; esto la reparte en el banner y en un bloque por sección:
//
//   - lo que va antes del primer «##», o antes de una línea «---», es el banner;
//   - cada «##», con todo lo que tiene debajo, es una sección.
//
// Los archivos .md del repositorio que se meten en una página (tokens/README.md) pierden su
// título, porque la página ya tiene el suyo.
import path from 'node:path'
import mdx from '@mdx-js/rollup'
import remarkGfm from 'remark-gfm'
import type { Plugin } from 'vite'
import { idDe, rutaDe } from './layout/texto.ts'

const RAIZ = path.resolve(import.meta.dirname, '..')

interface Nodo {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: Nodo[]
}

const textoDe = (nodo: Nodo): string => nodo.value ?? (nodo.children ?? []).map(textoDe).join('')
const es = (nodo: Nodo, ...etiquetas: string[]) => nodo.type === 'element' && etiquetas.includes(nodo.tagName!)

/** Un enlace a otro archivo del repositorio: a su página, si la tiene, o «repo:…», que lleva a GitHub. */
function direccionDe(href: string, archivo: string) {
  if (/^(?:[a-z]+:|\/|#)/i.test(href)) return href
  const [destino, ancla] = href.split('#')
  const ruta = path.relative(RAIZ, path.resolve(path.dirname(archivo), destino))
  const direccion = /^docs-site\/paginas\/.*\.mdx$/.test(ruta) ? rutaDe(ruta) : `repo:${ruta}`
  return ancla ? `${direccion}#${ancla}` : direccion
}

function recorrer(nodo: Nodo, archivo: string) {
  if (es(nodo, 'h2', 'h3')) nodo.properties = { ...nodo.properties, id: idDe(textoDe(nodo)) }
  if (es(nodo, 'a')) nodo.properties = { ...nodo.properties, href: direccionDe(String(nodo.properties?.href), archivo) }
  nodo.children?.forEach((hijo) => recorrer(hijo, archivo))
}

/** Cada tabla y cada trozo de código dice en qué sección está, para distinguirlos con el lector de pantalla. */
function ponerNombres(arbol: Nodo) {
  const cuantos = new Map<string, number>()
  let seccion = ''
  const mirar = (nodo: Nodo) => {
    if (es(nodo, 'h2', 'h3')) seccion = textoDe(nodo)
    if (es(nodo, 'table', 'pre')) {
      const nombre = `${nodo.tagName === 'table' ? 'Tabla' : 'Código'} de «${seccion}»`
      const van = (cuantos.get(nombre) ?? 0) + 1
      cuantos.set(nombre, van)
      nodo.properties = { ...nodo.properties, nombre: van === 1 ? nombre : `${nombre} (${van})` }
    }
    nodo.children?.forEach(mirar)
  }
  mirar(arbol)
}

function rehypeSecciones() {
  return (arbol: Nodo, { path: archivo }: { path: string }) => {
    recorrer(arbol, archivo)
    ponerNombres(arbol)
    const importado = archivo.endsWith('.md')
    const fuera: Nodo[] = []
    const banner: Nodo[] = []
    const sueltos: Nodo[] = []
    const secciones: Nodo[] = []
    let destino = importado ? sueltos : banner
    for (const nodo of arbol.children ?? []) {
      if (nodo.type === 'mdxjsEsm') fuera.push(nodo)
      else if (es(nodo, 'hr')) destino = destino === banner ? sueltos : destino
      else if (importado && es(nodo, 'h1')) continue
      else if (es(nodo, 'h2')) {
        const seccion: Nodo = { type: 'element', tagName: 'seccion', properties: { titulo: nodo.properties!.id }, children: [nodo] }
        secciones.push(seccion)
        destino = seccion.children!
      } else destino.push(nodo)
    }
    const hay = (nodos: Nodo[]) => nodos.some((n) => n.type !== 'text' || n.value!.trim())
    arbol.children = [
      ...fuera,
      ...(hay(banner) ? [{ type: 'element', tagName: 'banner', properties: {}, children: banner }] : []),
      ...(hay(sueltos) ? [{ type: 'element', tagName: 'suelto', properties: {}, children: sueltos }] : []),
      ...secciones,
    ]
  }
}

/** Lee los .mdx y los .md. Los que se piden como texto (?raw) se dejan como están. */
export function paginasMdx(): Plugin {
  const lector = mdx({
    providerImportSource: '@mdx-js/react',
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeSecciones],
  })
  return {
    name: 'faro-paginas-mdx',
    enforce: 'pre',
    config: (config, env) => lector.config(config, env),
    async transform(codigo, id) {
      if (/[?&](?:raw|url)\b/.test(id)) return undefined
      const pagina = await lector.transform(codigo, id)
      return pagina && { code: pagina.code!, map: null }
    },
  }
}
