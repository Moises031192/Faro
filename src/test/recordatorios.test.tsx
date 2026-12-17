// Lógica de la pantalla de recordatorios (src/screens/recordatorios.tsx).
// Va aquí y no en src/screens/ porque allí cada archivo .tsx se convierte en una página.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import MedicationReminders from '../screens/recordatorios'

describe('Pantalla de recordatorios de medicación', () => {
  it('agrupa los recordatorios por momento del día, con encabezados h2', () => {
    render(<MedicationReminders />)
    const titulos = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(titulos).toEqual(['Mañana', 'Tarde', 'Noche'])
  })

  it('cada recordatorio es un interruptor con un nombre distinto', () => {
    render(<MedicationReminders />)
    const nombres = screen.getAllByRole('switch').map((s) => s.closest('label')?.textContent)
    expect(nombres).toHaveLength(6)
    expect(new Set(nombres).size).toBe(6)
    expect(screen.getByRole('switch', { name: 'Metformina 850 mg a las 08:00' })).toBeChecked()
    expect(screen.getByRole('switch', { name: 'Omeprazol 20 mg a las 08:30' })).not.toBeChecked()
  })

  it('al pulsar un interruptor se activa o se desactiva al momento y cambia el resumen', async () => {
    render(<MedicationReminders />)
    const omeprazol = screen.getByRole('switch', { name: 'Omeprazol 20 mg a las 08:30' })
    const manana = screen.getByRole('heading', { name: 'Mañana' }).closest('div.rounded-card-radius')
    expect(within(manana as HTMLElement).getByText('2 de 3 activados')).toBeInTheDocument()

    await userEvent.click(omeprazol)
    expect(omeprazol).toBeChecked()
    expect(within(manana as HTMLElement).getByText('3 de 3 activados')).toBeInTheDocument()

    await userEvent.click(omeprazol)
    expect(omeprazol).not.toBeChecked()
    expect(within(manana as HTMLElement).getByText('2 de 3 activados')).toBeInTheDocument()
  })

  it('solo cambia el recordatorio pulsado, aunque otro sea de la misma medicación', async () => {
    render(<MedicationReminders />)
    await userEvent.click(screen.getByRole('switch', { name: 'Metformina 850 mg a las 08:00' }))
    expect(screen.getByRole('switch', { name: 'Metformina 850 mg a las 08:00' })).not.toBeChecked()
    expect(screen.getByRole('switch', { name: 'Metformina 850 mg a las 21:00' })).toBeChecked()
  })

  it('el singular del resumen: «1 de 1 activado»', () => {
    render(<MedicationReminders />)
    expect(screen.getByText('1 de 1 activado')).toBeInTheDocument()
  })
})
