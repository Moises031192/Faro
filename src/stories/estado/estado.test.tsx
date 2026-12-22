// La página Datos/Estado de componentes, con datos inventados para no depender del estado real.
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ComponentStatusPage } from './ComponentStatusPage'
import type { Metricas } from './datos'

const datos: Metricas = {
  generatedAt: '2026-12-22',
  components: {
    Pieza: {
      status: 'draft',
      criteria: [
        { id: 'contract', label: 'Contrato', passed: true, missing: [] },
        { id: 'a11y', label: 'Accesibilidad', passed: false, missing: ['no tiene la historia «Teclado».'] },
        { id: 'evals', label: 'Evals', passed: null, missing: [] },
      ],
      figma: { passed: false, missing: ['todavía no está en Figma.'] },
    },
  },
}

describe('ComponentStatusPage', () => {
  it('pinta una fila por componente, con su estado y una marca por criterio y por Figma', () => {
    render(<ComponentStatusPage data={datos} />)
    const fila = within(screen.getByRole('row', { name: /^Pieza/ }))
    expect(fila.getByText('draft')).toBeInTheDocument()
    expect(fila.getAllByRole('img').map((m) => m.textContent)).toEqual(['✅', '❌', '—', '❌'])
    expect(screen.getByRole('columnheader', { name: 'Figma' })).toBeInTheDocument()
    expect(screen.getByText(/22\/12\/2026/)).toBeInTheDocument()
  })

  it('en un ❌ dice qué falta, también con el teclado y con el lector de pantalla', () => {
    render(<ComponentStatusPage data={datos} />)
    const marca = screen.getByRole('img', { name: 'No cumple. Todavía no está en Figma.' })
    expect(marca).toHaveAttribute('tabindex', '0')
    expect(screen.getByText('No tiene la historia «Teclado».')).toBeInTheDocument()
  })
})
