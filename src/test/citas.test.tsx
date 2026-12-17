// Pantalla de citas (src/screens/citas.tsx): cancelar una cita pide confirmación.
// Vive aquí y no en src/screens/ porque cada .tsx de esa carpeta se vuelve una página.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Appointments from '../screens/citas'

const dialog = () => document.querySelector('dialog')!

describe('Pantalla de citas', () => {
  it('tiene un solo h1 y una tarjeta h2 por cita', () => {
    render(<Appointments />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3)
  })

  it('«Mantener cita» cierra la confirmación sin cancelar nada', async () => {
    const user = userEvent.setup()
    render(<Appointments />)

    await user.click(screen.getAllByRole('button', { name: 'Cancelar cita' })[0])
    expect(dialog()).toHaveAttribute('open')

    await user.click(within(dialog()).getByRole('button', { name: 'Mantener cita' }))
    expect(dialog()).not.toHaveAttribute('open')
    expect(screen.queryByText('Cancelada')).not.toBeInTheDocument()
  })

  it('confirmar cancela la cita, quita su botón y avisa', async () => {
    const user = userEvent.setup()
    render(<Appointments />)

    await user.click(screen.getAllByRole('button', { name: 'Cancelar cita' })[0])
    await user.click(within(dialog()).getByRole('button', { name: 'Cancelar cita' }))

    expect(dialog()).not.toHaveAttribute('open')
    expect(screen.getByText('Cancelada')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Cancelar cita' })).toHaveLength(2)
    expect(screen.getByText('Cita cancelada')).toBeInTheDocument()
  })
})
