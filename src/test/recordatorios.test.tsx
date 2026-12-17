// Lógica de la pantalla de recordatorios de medicación (src/screens/recordatorios.tsx).
// Está aquí y no junto a la pantalla porque cada archivo de src/screens/ se convierte en
// una página de la app de prueba.
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Recordatorios from '../screens/recordatorios'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Pantalla de recordatorios', () => {
  it('tiene un solo h1 y una tarjeta h2 por medicación', () => {
    render(<Recordatorios />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 2, name: 'Metformina 850 mg' })).toBeInTheDocument()
  })

  it('cada recordatorio es un interruptor con un nombre propio', () => {
    render(<Recordatorios />)
    // El nombre de cada interruptor es el texto de su <label>: no se repite ninguno.
    const nombres = screen.getAllByRole('switch').map((interruptor) => interruptor.closest('label')?.textContent)
    expect(new Set(nombres).size).toBe(nombres.length)
    expect(screen.getByRole('switch', { name: 'Metformina a las 21:00' })).toBeChecked()
    expect(screen.getByRole('switch', { name: 'Atorvastatina a las 22:30' })).not.toBeChecked()
  })

  it('al pulsar un interruptor cambia en el momento y se queda así', async () => {
    render(<Recordatorios />)
    const interruptor = screen.getByRole('switch', { name: 'Atorvastatina a las 22:30' })
    await userEvent.click(interruptor)
    expect(interruptor).toBeChecked()
    await new Promise((fin) => setTimeout(fin, 400))
    expect(interruptor).toBeChecked()
    expect(screen.queryByRole('alert')).toBeEmptyDOMElement()
  })

  it('si no se puede guardar, vuelve a como estaba y avisa con un Toast de error', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    render(<Recordatorios />)
    const interruptor = screen.getByRole('switch', { name: 'Enalapril a las 09:00' })
    await userEvent.click(interruptor)
    expect(interruptor).not.toBeChecked()
    await waitFor(() => expect(interruptor).toBeChecked())
    expect(screen.getByRole('alert')).toHaveTextContent('No se ha guardado el cambio')
  })
})
