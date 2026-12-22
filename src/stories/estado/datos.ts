// Los datos de la página Datos/Estado de componentes. Los calcula «npm run checks» y los deja
// en metrics/metrics.json: aquí no se decide ningún estado.

export interface Criterio {
  id: string
  label: string
  /** null: no cuenta, porque ningún eval usa el componente. */
  passed: boolean | null
  missing: string[]
}

export interface EstadoDeComponente {
  status: 'draft' | 'beta' | 'stable' | 'deprecated'
  criteria: Criterio[]
  figma: { passed: boolean; missing: string[] }
}

export interface Metricas {
  /** Día en que se calculó: 2026-12-22. */
  generatedAt: string
  components: Record<string, EstadoDeComponente>
}

const json = import.meta.glob<Metricas>('../../../metrics/metrics.json', { eager: true, import: 'default' })

/** Lo que hay en metrics/metrics.json, o undefined si todavía no se ha generado. */
export const metricas: Metricas | undefined = Object.values(json)[0]

/** Los cinco criterios y, al final, Figma: las columnas de la tabla. */
export const columnas = (estado: EstadoDeComponente): Criterio[] => [
  ...estado.criteria,
  { id: 'figma', label: 'Figma', ...estado.figma },
]

/** «2026-12-22» → «22/12/2026». */
export const dia = (fecha: string) => fecha.split('-').reverse().join('/')

/** Con mayúscula al principio. */
export const frase = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1)
