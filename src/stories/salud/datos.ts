// Los datos de las páginas Salud del DS, Accesibilidad, Figma, Preparación para IA y Uso. Todo
// sale de metrics/metrics.json, que escriben «npm run checks» y, en usageAudit, la skill
// ds-audit: aquí no se calcula ninguna nota.

/** De 0 a 100. null: no se ha podido medir. */
export type Nota = number | null

export type IdDeArea = 'components' | 'a11y' | 'figma' | 'evals' | 'ai'
export type IdDeRegla = 'contrast' | 'keyboard' | 'name' | 'screenReader'

export interface Regla {
  score: Nota
  passed: number
  total: number
  missing: string[]
}

export interface NotaDeComponente {
  score: Nota
  rules: Record<IdDeRegla, Regla>
  /** Fallos que no son de ninguna de las cuatro reglas. */
  other: string[]
}

export interface ComponenteEnFigma {
  status: 'aligned' | 'outdated' | 'missing'
  properties: { name: string; message: string }[]
  reasons: string[]
}

export interface Parte extends Regla {
  id: string
  label: string
  how: string
}

export interface EvalDeEncargo {
  id: string
  title: string
  passed: number
  total: number
  /** null: todavía no se ha pasado desde main. */
  commit: string | null
  before: { passed: number; total: number } | null
}

export interface Hallazgo {
  section: string
  title: string
  status: 'open' | 'fixed' | 'retired'
}

export interface Dia {
  date: string
  /** true: se calculó después, con el código de ese día (scripts/historico.mjs). */
  reconstructed?: boolean
  /** failures es null si ese día el check no se podía pasar. */
  checks: Record<string, { failures: number | null }>
  health?: Record<IdDeArea, Nota>
  a11y?: { rules: Record<IdDeRegla, Nota> } | null
  figma?: { aligned: number; outdated: number; missing: number } | null
  ai?: { reads: Nota; uses: Nota } | null
  audit?: { open: number; total: number } | null
  brandTokens?: number | null
}

export type Gravedad = 'critical' | 'warning' | 'info'
export type IdDeCategoria = 'usage' | 'componentsVsHtml' | 'tokens' | 'usageRules' | 'duplicates'

export interface HallazgoDeUso {
  id: number
  severity: Gravedad
  category: IdDeCategoria
  /** null: no es de ningún componente. */
  component: string | null
  /** Falta documentación, API confusa o falta un componente. null: no es de fricción. */
  type: 'docs' | 'api' | 'missing' | null
  where: string[]
  problem: string
  fix: string
}

type Usos = { name: string; times: number }[]

export interface UsoDeComponente {
  scope: 'general' | 'specific'
  /** Veces que está escrito en las pantallas. */
  direct: number
  /** Veces que llega a una pantalla dentro de otro componente. */
  nested: number
  components: Usos
  screens: Usos
}

/** El resumen de la última auditoría de uso (docs/auditoria.md). */
export interface AuditoriaDeUso {
  date: string
  commit: string
  /** grade: de la A a la F. */
  overall: { grade: string | null; score: Nota }
  categories: Record<IdDeCategoria, { grade: string | null; score: Nota; reason: string }>
  findings: Record<Gravedad, number>
  usage: Record<string, UsoDeComponente>
  screens: Record<string, { ds: number; byHand: number; percent: Nota }>
  list: HallazgoDeUso[]
}

export interface Metricas {
  generatedAt: string
  health: Record<IdDeArea, Nota>
  audit: { open: number; total: number; findings: Hallazgo[] } | null
  brand: { tokens: string[]; count: number; target: number } | null
  a11y: {
    score: Nota
    rules: { id: IdDeRegla; label: string; score: Nota }[]
    components: Record<string, NotaDeComponente>
  } | null
  figma: {
    score: Nota
    totals: { aligned: number; outdated: number; missing: number }
    tokens: { total: number; failures: number; missing: string[] }
    components: Record<string, ComponenteEnFigma>
  } | null
  ai: {
    score: Nota
    reads: { score: Nota; parts: Parte[] }
    uses: { score: Nota; prompts: EvalDeEncargo[] }
  } | null
  /** Falta si todavía no se ha hecho ninguna auditoría de uso. */
  usageAudit?: AuditoriaDeUso
  history: Dia[]
}

const json = import.meta.glob<Metricas>('../../../metrics/metrics.json', { eager: true, import: 'default' })

/** Lo que hay en metrics/metrics.json, o undefined si todavía no se ha generado. */
export const metricas: Metricas | undefined = Object.values(json)[0]

/** Un valor de un día, listo para dibujar. */
export interface Punto {
  date: string
  value: number
  reconstructed: boolean
}

/** Un dato a lo largo del histórico. Los días en que no se pudo medir no salen. */
export const serie = (dias: Dia[], valor: (dia: Dia) => number | null | undefined): Punto[] =>
  dias.flatMap((dia) => {
    const value = valor(dia)
    return value === null || value === undefined ? [] : [{ date: dia.date, value, reconstructed: Boolean(dia.reconstructed) }]
  })

/** Los fallos de todos los checks de un día. Los que no se podían pasar no suman. */
export const fallosDelDia = (dia: Dia): number =>
  Object.values(dia.checks).reduce((total, c) => total + (c.failures ?? 0), 0)

/** «2026-12-22» → «22/12/2026». */
export const fecha = (texto: string) => texto.split('-').reverse().join('/')
/** «2026-12-22» → «22/12». */
export const fechaCorta = (texto: string) => fecha(texto).slice(0, 5)
/** Con mayúscula al principio. */
export const frase = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1)
export const SIN_DATO = '—'
