// Las métricas que sabe enseñar el bloque Metrica. Cada una dice dónde está su dato en un día
// del histórico de metrics/metrics.json; el valor de hoy es el del último día.
import { fallosDelDia, type Dia } from '@/stories/salud/datos'

interface DefinicionDeMetrica {
  titulo: string
  valor: (dia: Dia) => number | null | undefined
  /** Va de 0 a 100. Si no, es una cuenta. */
  esNota: boolean
}

const nota = (titulo: string, valor: DefinicionDeMetrica['valor']): DefinicionDeMetrica => ({ titulo, valor, esNota: true })
const cuenta = (titulo: string, valor: DefinicionDeMetrica['valor']): DefinicionDeMetrica => ({ titulo, valor, esNota: false })

export const METRICAS = {
  'health.components': nota('Estado de componentes', (d) => d.health?.components),
  'health.a11y': nota('Accesibilidad', (d) => d.health?.a11y),
  'health.figma': nota('Figma', (d) => d.health?.figma),
  'health.evals': nota('Evals', (d) => d.health?.evals),
  'health.ai': nota('Preparación para IA', (d) => d.health?.ai),
  'a11y.contrast': nota('Contraste', (d) => d.a11y?.rules.contrast),
  'a11y.keyboard': nota('Teclado', (d) => d.a11y?.rules.keyboard),
  'a11y.name': nota('Nombre accesible', (d) => d.a11y?.rules.name),
  'a11y.screenReader': nota('Lectura con lector de pantalla', (d) => d.a11y?.rules.screenReader),
  'ai.reads': nota('Un agente puede leer Faro DS', (d) => d.ai?.reads),
  'ai.uses': nota('Un agente usa bien Faro DS', (d) => d.ai?.uses),
  'figma.aligned': cuenta('Componentes alineados con Figma', (d) => d.figma?.aligned),
  'checks.failures': cuenta('Fallos de los checks', fallosDelDia),
  'audit.open': cuenta('Hallazgos abiertos de la auditoría', (d) => d.audit?.open),
  brandTokens: cuenta('Tokens que hay que tocar para cambiar el color de marca', (d) => d.brandTokens),
} satisfies Record<string, DefinicionDeMetrica>

export type NombreDeMetrica = keyof typeof METRICAS
