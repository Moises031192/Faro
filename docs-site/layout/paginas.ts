// Las páginas que hay: cada archivo .mdx de docs-site/paginas/. Un archivo nuevo sale solo en el
// menú, en el buscador y en las vistas generales. Aquí solo se decide el orden.
import type { MDXContent } from 'mdx/types'
import { apartadosDe, entradaDe, rutaDe, tituloDe, tituloDePestana } from './texto'

/** Los grupos del menú y el orden de sus páginas. Las que no están aquí van detrás, por orden alfabético. */
const GRUPOS = [
  { carpeta: 'tokens', titulo: 'Tokens', orden: ['como-crear-tokens', 'primitivos', 'semanticos', 'de-componente'] },
  { carpeta: 'componentes', titulo: 'Componentes', orden: ['index'] },
  {
    carpeta: 'metricas',
    titulo: 'Métricas',
    orden: [
      'index',
      'estado-de-los-componentes',
      'accesibilidad',
      'figma',
      'evals',
      'preparacion-para-ia',
      'uso',
      'fallos-de-los-checks',
      'hallazgos-de-la-auditoria',
      'color-de-marca',
    ],
  },
]

export interface Pagina {
  /** Su dirección: «/tokens/primitivos/». */
  ruta: string
  titulo: string
  tituloDePestana: string
  /** Su primer párrafo, si lo tiene escrito. */
  entrada?: string
  apartados: string[]
  cargar: () => Promise<{ default: MDXContent }>
}

export interface Grupo {
  carpeta: string
  titulo: string
  paginas: Pagina[]
}

const modulos = import.meta.glob<{ default: MDXContent }>('../paginas/**/*.mdx')
const textos = import.meta.glob<string>('../paginas/**/*.mdx', { eager: true, query: '?raw', import: 'default' })

const paginas = new Map(
  Object.entries(textos).map(([archivo, texto]): [string, Pagina] => {
    const ruta = rutaDe(archivo)
    const titulo = tituloDe(texto)
    return [
      ruta,
      {
        ruta,
        titulo,
        tituloDePestana: tituloDePestana(ruta, titulo),
        entrada: entradaDe(texto),
        apartados: apartadosDe(texto),
        cargar: modulos[archivo],
      },
    ]
  }),
)

export const todas = [...paginas.values()]

/** La página de una dirección, con o sin la barra del final. */
export const paginaDe = (direccion: string) => paginas.get(`${decodeURI(direccion).replace(/(?:index\.html)?\/*$/, '')}/`)

export const grupos: Grupo[] = GRUPOS.map(({ carpeta, titulo, orden }) => {
  const puesto = (p: Pagina) => {
    const i = orden.indexOf(p.ruta.split('/')[2] || 'index')
    return i === -1 ? orden.length : i
  }
  return {
    carpeta,
    titulo,
    paginas: todas
      .filter((p) => p.ruta.startsWith(`/${carpeta}/`))
      .sort((a, b) => puesto(a) - puesto(b) || a.titulo.localeCompare(b.titulo)),
  }
})

export const esVistaGeneral = (p: Pagina, grupo: Grupo) => p.ruta === `/${grupo.carpeta}/`
