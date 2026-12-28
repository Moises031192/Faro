// De dónde lee cada bloque de la documentación. Aquí no se dibuja nada ni se copia ningún dato:
// todo sale de los archivos del repositorio, así que si cambian, cambia la página.
import { storyNameFromExport, toId } from 'storybook/internal/csf'
import tokensJson from '../../tokens/tokens.json'
import figmaJson from '../../figma/components.json'
import relacionesJson from '../../docs/relaciones.json'
import agentsMd from '../../AGENTS.md?raw'
import figmaMapMd from '../../docs/figma-map.md?raw'
import tokensMd from '../../docs/tokens.md?raw'
import accesibilidadMd from '../../docs/accesibilidad.md?raw'
import { aplanar, valorCss, type TokenPlano } from '../../scripts/tokens-lib.mjs'

/* ---------- Direcciones ---------- */

/** El código en GitHub, para enlazar cada archivo. */
export const REPOSITORIO = 'https://github.com/Moises031192/Faro/blob/main/'
/** Dónde está abierto Storybook. Se cambia con la variable de entorno VITE_STORYBOOK_URL. */
export const STORYBOOK: string = (import.meta.env.VITE_STORYBOOK_URL ?? 'http://localhost:6006').replace(/\/$/, '')

export const enlaceAlRepositorio = (ruta: string) => new URL(ruta, REPOSITORIO).href

/* ---------- Contratos ---------- */

export interface Contrato {
  name: string
  file: string
  import: string
  purpose: string
  neverUseFor: string[]
  props: { name: string; type: string; default: string | number | boolean | null; required: boolean; description: string; inherited: boolean }[]
  states: { intrinsic?: { name: string }[]; authored?: { name: string }[] }
  anatomy: Parte[]
  tokens: string[]
  a11y: { role: string | null; keyboard: { key: string; action: string }[]; notes: string[] }
  guidelines: { do?: string[]; dont?: string[]; combinations?: { with: string; guidance: string }[] }
  content: { rules: string[]; examples?: { do: string; dont: string; why?: string }[] }
}
export interface Parte {
  part: string
  element: string
  optional: boolean
  description: string
}

const contratos = import.meta.glob<Contrato>(['../../contracts/*.json', '!../../contracts/*.schema.json'], {
  eager: true,
  import: 'default',
})
export const rutaDelContrato = (componente: string) => `contracts/${componente.toLowerCase()}.json`
export const contratoDe = (componente: string): Contrato | undefined => contratos[`../../${rutaDelContrato(componente)}`]
/** Los nombres de todos los componentes, por orden alfabético. */
export const componentesConContrato = Object.values(contratos)
  .map((c) => c.name)
  .sort()

/* ---------- Historias y código ---------- */

const codigo = import.meta.glob<string>(['../../src/components/*.tsx', '!../../src/components/*.test.tsx'], {
  eager: true,
  query: '?raw',
  import: 'default',
})
export const rutaDeHistorias = (componente: string) => `src/components/${componente}.stories.tsx`

/** Qué historias tiene un componente y sus direcciones en Storybook. undefined: no tiene archivo de historias. */
export function historiasDe(componente: string) {
  const texto = codigo[`../../${rutaDeHistorias(componente)}`]
  const titulo = texto && /^\s*title:\s*['"]([^'"]+)['"]/m.exec(texto)?.[1]
  if (!titulo) return undefined
  return {
    nombres: [...texto.matchAll(/^export const (\w+)/gm)].map((m) => m[1]),
    /** El id sale del title y del nombre con el que se exporta: componentes-button--playground. */
    id: (historia: string) => toId(titulo, storyNameFromExport(historia)),
    idDeDocs: toId(titulo, 'docs'),
  }
}

/** Las partes del contrato que el código marca con data-part="…". */
export const partesMarcadas = (contrato: Contrato): Parte[] =>
  contrato.anatomy.filter((p) => codigo[`../../${contrato.file}`]?.includes(`data-part="${p.part}"`))

/* ---------- Markdown ---------- */

/** Las celdas de las filas de una tabla de Markdown, sin la cabecera. */
const filasDeTabla = (texto: string): string[][] =>
  texto
    .split('\n')
    .filter((l) => l.startsWith('|'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
    .slice(2)

/** Lo que hay bajo un encabezado «## …», hasta el siguiente del mismo nivel. */
const seccion = (texto: string, titulo: string) =>
  texto.split(/^## /m).find((s) => s.slice(0, s.indexOf('\n')).trim() === titulo)

const sinComillas = (texto: string) => texto.replaceAll('`', '')

/* ---------- Figma ---------- */

export interface PropiedadDeFigma {
  nombre: string
  tipo: string
  valores: string[]
  porDefecto: string | null
  /** La prop del código de la que sale. null: solo existe en Figma. */
  prop: string | null
  porQue: string | null
  archivos: string[]
}

interface ComponenteDeFigma {
  nodeId: string
  properties: { name: string; type: string; values: string[] | null; default: string | boolean | null }[]
}
const enFigma: Record<string, ComponenteDeFigma | undefined> = figmaJson.components
export const figmaDe = (componente: string) => enFigma[componente]
export const enlaceAFigma = (nodeId: string) =>
  `https://www.figma.com/design/${figmaJson.fileKey}?node-id=${nodeId.replace(':', '-')}`

/** Las propiedades que tiene en Figma (figma/components.json) y las que tiene que tener (docs/figma-map.md). */
export function propiedadesDeFigma(componente: string): PropiedadDeFigma[] {
  const lista = new Map<string, PropiedadDeFigma>()
  for (const fila of filasDeTabla(seccion(figmaMapMd, componente) ?? '')) {
    const [prop, nombres, tipos, valores, defectos, , porQue] = fila
    const de = (celda: string, i: number) => {
      const valor = sinComillas(celda.split('<br>')[i] ?? '—')
      return valor === '—' ? null : valor
    }
    nombres.split('<br>').forEach((_, i) => {
      const nombre = de(nombres, i)
      if (!nombre) return
      lista.set(nombre, {
        nombre,
        tipo: de(tipos, i) ?? '',
        valores: de(valores, i)?.split(', ') ?? [],
        porDefecto: de(defectos, i),
        prop: prop.startsWith('`') ? sinComillas(prop) : null,
        porQue,
        archivos: ['docs/figma-map.md'],
      })
    })
  }
  for (const p of figmaDe(componente)?.properties ?? []) {
    const enElMapa = lista.get(p.name)
    // Si los dos dicen algo distinto, vale lo que hay de verdad en Figma.
    lista.set(p.name, {
      nombre: p.name,
      tipo: p.type,
      valores: p.values ?? [],
      porDefecto: p.default === null ? null : String(p.default),
      prop: enElMapa?.prop ?? null,
      porQue: enElMapa?.porQue ?? null,
      archivos: [...(enElMapa?.archivos ?? []), 'figma/components.json'],
    })
  }
  return [...lista.values()]
}

/* ---------- Tokens ---------- */

export type Nivel = 'primitive' | 'semantic' | 'component'

export const tokens = aplanar(tokensJson)
const porRuta = new Map(tokens.map((t) => [t.ruta, t]))
export const tokenDe = (ruta: string) => porRuta.get(ruta)

/** La clase de Tailwind de cada token, como la dice docs/tokens.md (que escribe la ruta sin el nivel). */
const clases = new Map<string, string>(
  (['semantic', 'component'] as const).flatMap((nivel) =>
    filasDeTabla(seccion(tokensMd, nivel === 'semantic' ? 'Semánticos' : 'Componentes') ?? '').map(
      ([token, clase]) => [`${nivel}.${sinComillas(token)}`, sinComillas(clase)] as const,
    ),
  ),
)
export const claseDe = (ruta: string) => clases.get(ruta)

const esAlias = (valor: unknown): valor is string => typeof valor === 'string' && /^\{.+\}$/.test(valor)

/** A qué tokens apunta uno: ninguno si es un valor en bruto, varios si es compuesto (una sombra). */
export function apuntaA({ valor, tipo }: TokenPlano): string[] {
  const alias = tipo === 'shadow' && !esAlias(valor) ? Object.values(valor as object) : [valor]
  return [...new Set(alias.filter(esAlias).map((a) => a.slice(1, -1)))]
}

/** Los primitivos de los que sale un token, siguiendo todos los alias. */
export function primitivosDe(ruta: string): string[] {
  const token = tokenDe(ruta)
  if (!token) return []
  if (ruta.startsWith('primitive.')) return [ruta]
  return [...new Set(apuntaA(token).flatMap(primitivosDe))]
}

/** El valor final de un token, escrito para leerlo: «#032E15», «1rem · 16px», «600». */
export function valorLegible(token: TokenPlano): string {
  const { tipo, valor } = token
  if (esAlias(valor)) {
    const destino = tokenDe(valor.slice(1, -1))
    return destino ? valorLegible(destino) : valor
  }
  if (tipo === 'shadow') {
    const { color, offsetX, offsetY, blur, spread } = valor as Record<string, string>
    return [offsetX, offsetY, blur, spread, color].map((v) => valorLegible({ ruta: '', tipo: '', valor: v })).join(' ')
  }
  if (tipo === 'color') {
    const { hex, alpha } = valor as { hex: string; alpha?: number }
    return alpha === undefined ? hex : `${hex} al ${alpha * 100} %`
  }
  if (tipo === 'dimension') {
    const { value, unit } = valor as { value: number; unit: string }
    return unit === 'rem' ? `${value}rem · ${value * 16}px` : `${value}${unit}`
  }
  return valorCss(token)
}

/* ---------- Accesibilidad ---------- */

/** Las reglas de docs/accesibilidad.md, con su número: «1. Contraste». */
const reglas = [...accesibilidadMd.matchAll(/^## (\d+)\. (.+)$/gm)].map((m) => ({ numero: Number(m[1]), nombre: m[2] }))
/** Las cuatro que se comprueban. */
export const reglasComprobadas = reglas.slice(0, 4)

/** El número de la regla de la que habla una nota del contrato: «Contraste (regla 1): …». */
export const reglaDeLaNota = (nota: string) => Number(/\(regla (\d+)/.exec(nota)?.[1] ?? 0)

/* ---------- AGENTS.md ---------- */

const erroresTipicos = [...(seccion(agentsMd, 'Errores típicos') ?? '').matchAll(/^\d+\. (.+)$/gm)].map((m) => m[1])

/**
 * Los errores típicos que le aplican: los que nombran, entre comillas invertidas, al
 * componente o una de sus props, sus valores o sus estados.
 */
export function erroresDe(contrato: Contrato): string[] {
  const suyos = new Set([
    contrato.name,
    ...contrato.props.flatMap((p) => [p.name, ...[...p.type.matchAll(/'([^']+)'/g)].map((m) => m[1])]),
    ...[...(contrato.states.intrinsic ?? []), ...(contrato.states.authored ?? [])].map((e) => e.name),
  ])
  return erroresTipicos.filter((error) =>
    [...error.matchAll(/`([^`]+)`/g)].some((m) => suyos.has(m[1].replace(/=.*$|:$/, ''))),
  )
}

/* ---------- Decisiones ---------- */

const adrs = import.meta.glob<string>('../../docs/adr/*.md', { eager: true, query: '?raw', import: 'default' })

export interface Decision {
  id: string
  titulo: string
  ruta: string
  estado: string | null
  /** Los apartados de su decisión que nombran al componente. */
  apartados: string[]
  /** Los campos del contrato que lo citan. */
  citadoEn: string[]
  /** Los ADR que lo cambian o lo amplían después. */
  cambiadoPor: string[]
}

const cabeceraDe = (texto: string) => texto.slice(0, texto.indexOf('\n---'))

/** Los ADR que nombran al componente en su título o en su decisión, y los que cita su contrato. */
export function decisionesDe(contrato: Contrato): Decision[] {
  const nombra = new RegExp(`\\b${contrato.name}\\b`)
  return Object.entries(adrs).flatMap(([archivo, texto]) => {
    const [, id, titulo] = /^# (ADR-\d+) · (.+)$/m.exec(texto) ?? []
    if (!id) return []
    // Lo que se cuenta en Contexto o en Consecuencias no es lo que se decide.
    const apartados = (seccion(texto, 'Decisión') ?? '')
      .split(/^#{3,} /m)
      .slice(1)
      .filter((a) => nombra.test(a))
      .map((a) => a.slice(0, a.indexOf('\n')).trim())
    const citadoEn = Object.entries(contrato)
      .filter(([, valor]) => JSON.stringify(valor).includes(id))
      .map(([campo]) => campo)
    if (apartados.length === 0 && citadoEn.length === 0 && !nombra.test(titulo)) return []
    const cambiadoPor = Object.values(adrs).flatMap((otro) => {
      const cambios = /\*\*(?:Cambia|Amplía|Sustituye):\*\*[\s\S]*/.exec(cabeceraDe(otro))?.[0] ?? ''
      return cambios.includes(`[${id}]`) ? [/^# (ADR-\d+)/m.exec(otro)![1]] : []
    })
    return [
      {
        id,
        titulo,
        ruta: archivo.replace('../../', ''),
        estado: /\*\*Estado:\*\* (.+)/.exec(texto)?.[1] ?? null,
        apartados,
        citadoEn,
        cambiadoPor,
      },
    ]
  })
}

/* ---------- Relaciones ---------- */

type Usos = { name: string; times: number }[]
interface Relaciones {
  uses: Usos
  usedBy: { components: Usos; screens: Usos }
  timesUsed: number
}
const relaciones: Record<string, Relaciones | undefined> = relacionesJson.components
export const relacionesDe = (componente: string) => relaciones[componente]
