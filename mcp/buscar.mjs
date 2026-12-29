// El buscador de faro_search_tokens y faro_get_docs: encuentra textos con palabras normales, sin
// tildes ni plurales. No lleva ninguna lista de palabras: las que no dicen nada («para», «sobre»)
// son las que salen en casi todos los documentos del repositorio, y se calculan cada vez.
import { readdirSync } from 'node:fs'
import { enRaiz, leer } from './leer.mjs'

/** «Fondos» → «fond», «suave» → «suav»: la palabra sin tildes, sin plural y sin la vocal final. */
function raizDe(palabra) {
  const plana = palabra.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  return plana.length > 4 ? plana.replace(/(?:es|s)$/, '').replace(/[aeo]$/, '') : plana
}

/** Las palabras de un texto: [{ palabra, raiz }]. */
const palabras = (texto) => (texto.match(/[\p{L}\p{N}]+/gu) ?? []).map((palabra) => ({ palabra, raiz: raizDe(palabra) }))
export const raices = (texto) => new Set(palabras(texto).map((p) => p.raiz))

/** Las palabras que salen en casi todos los documentos: no ayudan a distinguir nada. */
function palabrasVacias() {
  const documentos = ['docs', 'docs/adr', 'contracts'].flatMap((carpeta) =>
    readdirSync(enRaiz(carpeta)).filter((f) => /\.md$|^(?!contract\.schema).*\.json$/.test(f)).map((f) => raices(leer(`${carpeta}/${f}`))),
  )
  const veces = new Map()
  for (const d of documentos) for (const r of d) veces.set(r, (veces.get(r) ?? 0) + 1)
  return (raiz) => (veces.get(raiz) ?? 0) >= documentos.length * 0.7
}

/**
 * Busca en una lista de { nombre, fuerte, normal, ... }: nombre son las palabras de su nombre;
 * fuerte, las que dicen qué es, y normal, las de su descripción. Devuelve:
 *   - desconocidas: las palabras que no salen en ningún sitio. Con una sola ya no hay resultado;
 *   - resultados: de mejor a peor, solo los que tienen todas las palabras. Si ninguno las tiene
 *     todas, los que más tienen, con las que les faltan en `faltan`.
 */
export function buscar(consulta, lista) {
  const esVacia = palabrasVacias()
  const cuantos = (raiz) => lista.filter((x) => x.fuerte.has(raiz) || x.normal.has(raiz)).length
  const esNombre = (raiz) => lista.some((x) => x.nombre.has(raiz))
  const pedidas = [...new Map(palabras(consulta).map((p) => [p.raiz, p])).values()]
    // Una palabra muy corta solo cuenta si es parte de un nombre, como «sm».
    .filter(({ raiz }) => esNombre(raiz) || (raiz.length > 3 && !esVacia(raiz)))
    .map((p) => ({ ...p, cuantos: cuantos(p.raiz) }))
  const desconocidas = pedidas.filter((p) => p.cuantos === 0).map((p) => p.palabra)
  if (pedidas.length === 0 || desconocidas.length > 0) return { desconocidas, resultados: [] }

  // Lo que se dice al principio de una descripción es lo que es; lo del final suele ser un ejemplo.
  const antes = (x, raiz) => 1 / (1 + [...x.normal].indexOf(raiz))

  const puntuados = lista
    .map((x) => {
      const estan = pedidas.filter((p) => x.fuerte.has(p.raiz) || x.normal.has(p.raiz))
      const peso = (p) => Math.log(1 + lista.length / p.cuantos)
      return {
        ...x,
        estan: estan.length,
        faltan: pedidas.filter((p) => !estan.includes(p)).map((p) => p.palabra),
        puntos: estan.reduce((total, p) => total + peso(p) * (x.fuerte.has(p.raiz) ? 3 : 1 + antes(x, p.raiz)), 0),
      }
    })
    .filter((x) => x.estan > 0)
  const maximo = Math.max(...puntuados.map((x) => x.estan))
  return { desconocidas, resultados: puntuados.filter((x) => x.estan === maximo).toSorted((a, b) => b.puntos - a.puntos) }
}
