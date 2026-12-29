// Qué encuentra el buscador: páginas, sus secciones y las páginas de tokens que tienen el que se busca.
import { tokens } from '../bloques/datos'
import { grupos, todas } from './paginas'
import { idDe } from './texto'

export interface Resultado {
  ruta: string
  titulo: string
  /** Dónde está: «Button», «Métricas». */
  donde: string
}

const MAXIMO = 20

/** Sin tildes ni mayúsculas: «metricas» encuentra «Métricas». */
const plano = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

const grupoDe = (ruta: string) => grupos.find((g) => ruta.startsWith(`/${g.carpeta}/`))?.titulo ?? 'Faro DS'

const PAGINAS: Resultado[] = todas.map((p) => ({ ruta: p.ruta, titulo: p.titulo, donde: grupoDe(p.ruta) }))
const SECCIONES: Resultado[] = todas.flatMap((p) =>
  p.apartados.map((a) => ({ ruta: `${p.ruta}#${idDe(a)}`, titulo: a, donde: p.titulo })),
)
const NIVELES = [
  { nivel: 'primitive', ruta: '/tokens/primitivos/' },
  { nivel: 'semantic', ruta: '/tokens/semanticos/' },
  { nivel: 'component', ruta: '/tokens/de-componente/' },
]

export function buscar(texto: string): Resultado[] {
  const palabras = plano(texto).split(/\s+/).filter(Boolean)
  if (palabras.length === 0) return []
  const estan = (donde: string) => palabras.every((p) => plano(donde).includes(p))
  const empieza = (r: Resultado) => Number(plano(r.titulo).startsWith(palabras[0]))
  const deTokens = NIVELES.flatMap(({ nivel, ruta }): Resultado[] => {
    const cuantos = tokens.filter((t) => t.ruta.startsWith(`${nivel}.`) && estan(t.ruta)).length
    if (cuantos === 0) return []
    return [{ ruta, titulo: PAGINAS.find((p) => p.ruta === ruta)!.titulo, donde: `${cuantos} ${cuantos === 1 ? 'token' : 'tokens'} con «${texto.trim()}»` }]
  })
  return [
    ...PAGINAS.filter((r) => estan(r.titulo)).sort((a, b) => empieza(b) - empieza(a)),
    ...deTokens,
    ...SECCIONES.filter((r) => estan(`${r.donde} ${r.titulo}`) && !estan(r.donde)),
    // Si ya se ha escrito el nombre de la página, sus secciones van al final.
    ...SECCIONES.filter((r) => estan(r.donde)),
  ].slice(0, MAXIMO)
}
