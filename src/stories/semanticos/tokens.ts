// Lee la capa semantic de tokens/tokens.json y resuelve cada alias hasta su primitivo.
// Aquí no se dibuja nada: eso lo hace Muestras.tsx.
import json from '../../../tokens/tokens.json'
import type { Color } from '../primitivos/tokens'
import { clasesPorToken } from '../../../scripts/tokens-lib.mjs'

export type Alias = { $value: string; $description: string }
export type Sombra = Record<'color' | 'offsetX' | 'offsetY' | 'blur' | 'spread', string>

/** Un token semantic ya leído: su ruta, su alias y su descripción. */
export type Hoja = { ruta: string; alias: string; descripcion: string }

/** La capa semantic de tokens/tokens.json. */
export const semantic = json.semantic

/** La capa component de tokens/tokens.json. */
export const component = json.component

/** La clase de Tailwind de cada token, con las mismas reglas que «npm run tokens». */
const clases = clasesPorToken(json)
export const claseDe = (ruta: string) => clases.get(ruta) ?? ''

type Grupo = { [clave: string]: unknown }

/** Busca un token por su ruta completa: «primitive.color.gray.50». */
export function porRuta<T = unknown>(ruta: string): T {
  return ruta.split('.').reduce<unknown>((n, clave) => (n as Grupo)[clave], json) as T
}

/** «{primitive.color.gray.50}» → «primitive.color.gray.50». */
export const sinLlaves = (alias: string) => alias.replace(/^\{|\}$/g, '')

/** El valor del primitivo al que apunta un alias. */
export const resolver = <T,>(alias: string): T => porRuta<{ $value: T }>(sinLlaves(alias)).$value

/** El valor final de un alias: sigue la cadena de alias (component → semantic → primitive). */
export function valorFinal(alias: string): unknown {
  const v = porRuta<{ $value: unknown }>(sinLlaves(alias)).$value
  if (typeof v === 'string' && v.startsWith('{')) return valorFinal(v)
  // Un token compuesto (como una sombra): se resuelve cada pieza.
  if (typeof v === 'object' && v !== null && !('colorSpace' in v) && !('unit' in v)) {
    return Object.fromEntries(Object.entries(v).map(([pieza, a]) => [pieza, valorFinal(a as string)]))
  }
  return v
}

/** Todas las hojas (tokens) de un grupo, en el orden en que están escritas en el JSON. */
export function hojas(grupo: object, prefijo: string): Hoja[] {
  return Object.entries(grupo).flatMap(([clave, nodo]) => {
    if (clave.startsWith('$')) return []
    const ruta = `${prefijo}.${clave}`
    if (typeof nodo === 'object' && nodo !== null && '$value' in nodo) {
      const t = nodo as Alias
      return [{ ruta, alias: t.$value, descripcion: t.$description }]
    }
    return hojas(nodo as object, ruta)
  })
}

/** Contraste WCAG entre dos colores (de 1 a 21). */
export function contraste(a: Color, b: Color): number {
  const luminancia = (c: Color) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const x = parseInt(c.hex.slice(i, i + 2), 16) / 255
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x)
  return (claro + 0.05) / (oscuro + 0.05)
}
