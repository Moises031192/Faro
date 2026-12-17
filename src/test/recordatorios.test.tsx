// Lógica de la pantalla src/screens/recordatorios.tsx: cada recordatorio se activa y se
// desactiva con su interruptor, y si el cambio no se guarda, vuelve atrás y avisa.
// Está aquí y no junto a la pantalla porque la app de prueba convierte en página cada
// archivo de src/screens/.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MedicationReminders } from '../screens/recordatorios'

describe('Pantalla de recordatorios', () => {
  it('muestra una tarjeta por medicación y un interruptor por recordatorio', () => {
    render(<MedicationReminders saveReminder={() => Promise.resolve()} />)
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3)
    expect(screen.getByRole('heading', { name: 'Ibuprofeno 600 mg' })).toBeInTheDocument()
    expect(screen.getAllByRole('switch')).toHaveLength(6)
  })

  it('cada interruptor tiene un nombre distinto', () => {
    render(<MedicationReminders saveReminder={() => Promise.resolve()} />)
    const nombres = screen.getAllByRole('switch').map((s) => s.closest('label')?.textContent)
    expect(new Set(nombres).size).toBe(nombres.length)
  })

  it('al pulsar un interruptor cambia al momento y guarda el valor nuevo', async () => {
    const saveReminder = vi.fn(() => Promise.resolve())
    render(<MedicationReminders saveReminder={saveReminder} />)
    const interruptor = screen.getByRole<HTMLInputElement>('switch', { name: 'Ibuprofeno a las 21:00' })
    expect(interruptor.checked).toBe(false)

    await userEvent.click(interruptor)

    expect(interruptor.checked).toBe(true)
    expect(saveReminder).toHaveBeenCalledWith('ibuprofen-2100', true)
    expect(screen.queryByText('No se ha podido guardar el cambio')).not.toBeInTheDocument()
  })

  it('si no se puede guardar, el interruptor vuelve a como estaba y avisa con un Toast de error', async () => {
    render(<MedicationReminders saveReminder={() => Promise.reject(new Error('Sin conexión'))} />)
    const interruptor = screen.getByRole<HTMLInputElement>('switch', { name: 'Omeprazol a las 07:30' })

    await userEvent.click(interruptor)

    expect(interruptor.checked).toBe(true)
    const aviso = await screen.findByRole('alert')
    expect(aviso).toHaveTextContent('No se ha podido guardar el cambio')
    expect(aviso).toHaveTextContent('El recordatorio «Omeprazol a las 07:30» sigue activado.')

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }))
    expect(screen.queryByText('No se ha podido guardar el cambio')).not.toBeInTheDocument()
  })
})
