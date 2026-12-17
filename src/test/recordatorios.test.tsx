// Test de la pantalla de recordatorios (src/screens/recordatorios.tsx). Vive aquí y no
// junto a la pantalla porque App.tsx convierte en página cada archivo de src/screens/.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Recordatorios from '../screens/recordatorios'

describe('Pantalla de recordatorios', () => {
  it('tiene un solo h1 y un h2 por medicamento', () => {
    render(<Recordatorios />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3)
  })

  it('cada recordatorio es un interruptor con nombre', () => {
    render(<Recordatorios />)
    expect(screen.getAllByRole('switch')).toHaveLength(4)
    expect(screen.getByRole('switch', { name: 'Enalapril 10 mg a las 08:00' })).toBeChecked()
  })

  it('el tabulador recorre los interruptores en el orden de lectura', async () => {
    const user = userEvent.setup()
    render(<Recordatorios />)
    const switches = screen.getAllByRole('switch')

    for (const item of switches) {
      await user.tab()
      expect(item).toHaveFocus()
    }
  })

  it('activa y desactiva un recordatorio con un clic o con Espacio', async () => {
    const user = userEvent.setup()
    render(<Recordatorios />)
    const cena = screen.getByRole('switch', { name: 'Metformina 850 mg a las 21:00' })

    expect(cena).not.toBeChecked()
    await user.click(cena)
    expect(cena).toBeChecked()
    await user.keyboard(' ')
    expect(cena).not.toBeChecked()
  })
})
