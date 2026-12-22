// Las páginas que leen metrics/metrics.json, con datos inventados para no depender del estado real.
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AccessibilityPage } from './AccessibilityPage'
import { AiReadinessPage } from './AiReadinessPage'
import { fallosDelDia, serie, type Dia, type Metricas, type Regla } from './datos'
import { FigmaPage } from './FigmaPage'
import { HealthPage } from './HealthPage'
import { TrendChart } from './TrendChart'

const regla = (passed: number, total: number, missing: string[] = []): Regla => ({
  score: total === 0 ? null : Math.floor((passed / total) * 100),
  passed,
  total,
  missing,
})

const history: Dia[] = [
  {
    date: '2026-12-01',
    reconstructed: true,
    checks: { contracts: { failures: 7 }, drift: { failures: null } },
    health: { components: 40, a11y: 60, figma: null, evals: null, ai: null },
    audit: { open: 9, total: 10 },
  },
  {
    date: '2026-12-22',
    checks: { contracts: { failures: 1 }, drift: { failures: 2 } },
    health: { components: 90, a11y: 80, figma: 33, evals: 50, ai: 70 },
    audit: { open: 1, total: 3 },
  },
]

const datos: Metricas = {
  generatedAt: '2026-12-22',
  health: { components: 90, a11y: 80, figma: 33, evals: null, ai: 70 },
  audit: {
    open: 1,
    total: 3,
    findings: [
      { section: '3.1', title: 'Corregido uno', status: 'fixed' },
      { section: '4.3', title: 'Abierto uno', status: 'open' },
      { section: '5.1', title: 'Retirado uno', status: 'retired' },
    ],
  },
  brand: { tokens: ['primitive.color.brand.50', 'primitive.color.brand.700'], count: 2, target: 1 },
  a11y: {
    score: 80,
    rules: [
      { id: 'contrast', label: 'Contraste', score: 75 },
      { id: 'keyboard', label: 'Teclado', score: null },
      { id: 'name', label: 'Nombre accesible', score: 100 },
      { id: 'screenReader', label: 'Lectura con lector de pantalla', score: 100 },
    ],
    components: {
      Pieza: {
        score: 91,
        rules: { contrast: regla(3, 4, ['un color no llega.']), keyboard: regla(0, 0), name: regla(2, 2), screenReader: regla(5, 5) },
        other: [],
      },
    },
  },
  figma: {
    score: 33,
    totals: { aligned: 1, outdated: 1, missing: 1 },
    tokens: { total: 10, failures: 0, missing: [] },
    components: {
      Una: { status: 'aligned', properties: [], reasons: [] },
      Dos: { status: 'outdated', properties: [{ name: 'size', message: 'falta en Figma.' }], reasons: ['su código cambió.'] },
      Tres: { status: 'missing', properties: [], reasons: [] },
    },
  },
  ai: {
    score: 70,
    reads: { score: 90, parts: [{ id: 'skills', label: 'Skills', how: 'Así.', ...regla(9, 10, ['una skill nombra algo que no existe.']) }] },
    uses: {
      score: 50,
      prompts: [
        { id: 'uno', title: 'Encargo uno', passed: 4, total: 5, commit: 'abc1234', before: { passed: 0, total: 5 } },
        { id: 'dos', title: 'Encargo dos', passed: 0, total: 5, commit: null, before: null },
      ],
    },
  },
  history,
}

const fila = (nombre: RegExp) => within(screen.getByRole('row', { name: nombre }))

describe('los datos por fecha', () => {
  it('un día que no se pudo medir no tiene punto, en vez de contar como cero', () => {
    expect(serie(history, (d) => d.health?.figma)).toEqual([{ date: '2026-12-22', value: 33, reconstructed: false }])
  })

  it('el total de fallos suma solo los checks que se pudieron pasar', () => {
    expect(history.map(fallosDelDia)).toEqual([7, 3])
  })
})

describe('TrendChart', () => {
  it('dice con palabras de dónde a dónde va, y también con un solo día o ninguno', () => {
    const puntos = serie(history, (d) => d.audit?.open)
    const { rerender } = render(<TrendChart label="Hallazgos" points={puntos} />)
    expect(screen.getByRole('img', { name: 'Hallazgos, por fecha: de 9 el 01/12/2026 a 1 el 22/12/2026.' })).toBeInTheDocument()
    rerender(<TrendChart label="Hallazgos" points={puntos.slice(1)} />)
    expect(screen.getByRole('img', { name: 'Hallazgos, por fecha: 1 el 22/12/2026.' })).toBeInTheDocument()
    rerender(<TrendChart label="Hallazgos" points={[]} />)
    expect(screen.getByText('Todavía no hay ningún día con este dato.')).toBeInTheDocument()
  })
})

describe('HealthPage', () => {
  it('enseña la nota de cada área y dice cuál no se ha podido medir', () => {
    render(<HealthPage data={datos} />)
    expect(screen.getByRole('heading', { level: 1, name: 'Salud del DS' })).toBeInTheDocument()
    expect(screen.getAllByText('Sin medir')).toHaveLength(1)
  })

  it('separa lo corregido de lo que ya no aplica, con lo abierto primero', () => {
    render(<HealthPage data={datos} />)
    const tabla = screen.getByRole('region', { name: 'Hallazgos de la auditoría' })
    expect(within(tabla).getAllByRole('rowheader').map((c) => c.textContent)).toEqual(['Abierto uno', 'Retirado uno', 'Corregido uno'])
    expect(fila(/^Retirado uno/).getByText('Ya no aplica')).toBeInTheDocument()
  })

  it('dice si cambiar el color de marca pide tocar más de un token', () => {
    const { rerender } = render(<HealthPage data={datos} />)
    expect(screen.getByText(/Todavía no se cumple/)).toBeInTheDocument()
    rerender(<HealthPage data={{ ...datos, brand: { tokens: ['uno'], count: 1, target: 1 } }} />)
    expect(screen.queryByText(/Todavía no se cumple/)).not.toBeInTheDocument()
  })
})

describe('AccessibilityPage', () => {
  it('pinta la nota por componente y por regla, y qué falla', () => {
    render(<AccessibilityPage data={datos} />)
    const pieza = fila(/^Pieza/)
    expect(pieza.getByText('3 de 4')).toBeInTheDocument()
    expect(pieza.getByText('—')).toBeInTheDocument()
    expect(screen.getByText('Contraste: un color no llega.')).toBeInTheDocument()
  })
})

describe('FigmaPage', () => {
  it('dice cómo está cada componente y en qué propiedades difiere', () => {
    render(<FigmaPage data={datos} />)
    expect(fila(/^Una/).getByText('Alineado')).toBeInTheDocument()
    expect(fila(/^Dos/).getByText('Desfasado')).toBeInTheDocument()
    expect(fila(/^Dos/).getByText('size:')).toBeInTheDocument()
    expect(fila(/^Dos/).getByText('Su código cambió.')).toBeInTheDocument()
    expect(fila(/^Tres/).getByText('Sin pasar')).toBeInTheDocument()
  })
})

describe('AiReadinessPage', () => {
  it('separa si se puede leer de si se usa bien', () => {
    render(<AiReadinessPage data={datos} />)
    expect(screen.getByText('Pasa 9 de 10 comprobaciones.')).toBeInTheDocument()
    expect(screen.getByText('Una skill nombra algo que no existe.')).toBeInTheDocument()
    expect(fila(/^Encargo uno/).getByText('4 de 5')).toBeInTheDocument()
    expect(fila(/^Encargo dos/).getAllByText('Sin pasar')).toHaveLength(2)
  })
})
