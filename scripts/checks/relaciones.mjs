// El mapa del design system (docs/relaciones.json): qué componentes usa cada uno, quién lo
// usa, cuántas veces aparece y qué tokens usa. Se lee del código; no cuentan ni las
// historias ni los tests.
import { componentes, esJsx, fuenteDe, importadosDelDs, pantallas, recorrer } from './lib.mjs'
import { clasesDeTokens, tokensDelCodigo } from './raw-values.mjs'

/** Cuántas veces pinta un archivo cada componente de Faro DS: Map nombre → veces. */
function usosEn(archivo) {
  const fuente = fuenteDe(archivo)
  const delDs = importadosDelDs(fuente)
  const usos = new Map()
  recorrer(fuente, (n) => {
    const nombre = esJsx(n) && delDs.get(n.tagName.getText())
    if (nombre) usos.set(nombre, (usos.get(nombre) ?? 0) + 1)
  })
  return usos
}

export function calcularRelaciones() {
  const clases = clasesDeTokens()
  const enComponentes = componentes.map((c) => ({ name: c.nombre, usos: usosEn(c.archivo) }))
  const enPantallas = pantallas.map((p) => ({ name: p.nombre, usos: usosEn(p.archivo) }))
  const quienUsa = (lista, nombre) => lista.filter((x) => x.usos.has(nombre)).map((x) => ({ name: x.name, times: x.usos.get(nombre) }))

  return Object.fromEntries(
    componentes.map((c, i) => {
      const usedBy = { components: quienUsa(enComponentes, c.nombre), screens: quienUsa(enPantallas, c.nombre) }
      return [
        c.nombre,
        {
          uses: [...enComponentes[i].usos].map(([name, times]) => ({ name, times })),
          usedBy,
          timesUsed: [...usedBy.components, ...usedBy.screens].reduce((total, u) => total + u.times, 0),
          tokens: tokensDelCodigo(c, clases),
        },
      ]
    }),
  )
}
