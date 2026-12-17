// Lógica de la pantalla de recordatorios: cada interruptor activa y desactiva su toma.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import MedicationReminders from './recordatorios'

describe('Recordatorios de medicación', () => {
  it('tiene un solo h1 y un h2 por medicamento', () => {
    render(<MedicationReminders />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 2, name: 'Ibuprofeno 600 mg' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3)
  })

  it('cada toma tiene su interruptor, dentro del grupo de su medicamento', () => {
    render(<MedicationReminders />)
    const grupo = screen.getByRole('group', { name: 'Recordatorios de Ibuprofeno 600 mg' })
    const interruptores = within(grupo).getAllByRole<HTMLInputElement>('switch')
    expect(interruptores.map((interruptor) => interruptor.checked)).toEqual([true, true, false])
  })

  it('al pulsar un interruptor cambia solo esa toma', async () => {
    render(<MedicationReminders />)
    const grupo = screen.getByRole('group', { name: 'Recordatorios de Ibuprofeno 600 mg' })
    const noche = within(grupo).getByRole<HTMLInputElement>('switch', { name: 'Toma de las 22:00' })
    const manana = within(grupo).getByRole<HTMLInputElement>('switch', { name: 'Toma de las 08:00' })

    await userEvent.click(noche)
    expect(noche.checked).toBe(true)
    expect(manana.checked).toBe(true)

    await userEvent.click(manana)
    expect(manana.checked).toBe(false)
  })

  it('Tab recorre los interruptores en el orden en que se leen', async () => {
    render(<MedicationReminders />)
    const nombres: string[] = []
    for (let parada = 0; parada < 5; parada++) {
      await userEvent.tab()
      nombres.push((document.activeElement as HTMLInputElement).labels?.[0]?.textContent ?? '')
    }
    expect(nombres).toEqual([
      'Toma de las 08:00',
      'Toma de las 14:00',
      'Toma de las 22:00',
      'Toma de las 07:30',
      'Toma de las 10:00',
    ])
  })

  it('se activa y desactiva con Espacio desde el teclado', async () => {
    render(<MedicationReminders />)
    const interruptor = screen.getByRole<HTMLInputElement>('switch', { name: 'Toma de las 07:30' })
    interruptor.focus()
    await userEvent.keyboard(' ')
    expect(interruptor.checked).toBe(false)
  })
})
