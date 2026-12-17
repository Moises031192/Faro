// Pantalla «Mis citas»: cancelar una cita pide confirmación y solo la quita al confirmar.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Appointments from './citas'

const tarjetas = () => screen.getAllByRole('listitem')

describe('Mis citas', () => {
  it('tiene un solo h1 y una tarjeta h2 por cita', () => {
    render(<Appointments />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(tarjetas().length)
  })

  it('«Mantener cita» cierra el diálogo sin cancelar nada', async () => {
    const usuario = userEvent.setup()
    render(<Appointments />)
    const antes = tarjetas().length

    await usuario.click(within(tarjetas()[0]).getByRole('button', { name: 'Cancelar cita' }))
    const dialogo = document.querySelector('dialog')!
    expect(dialogo).toHaveAttribute('open')
    expect(within(dialogo).getByRole('button', { name: 'Mantener cita' })).toHaveFocus()

    await usuario.click(within(dialogo).getByRole('button', { name: 'Mantener cita' }))
    expect(dialogo).not.toHaveAttribute('open')
    expect(tarjetas()).toHaveLength(antes)
  })

  it('al confirmar, quita la cita y avisa de que está cancelada', async () => {
    const usuario = userEvent.setup()
    render(<Appointments />)
    const antes = tarjetas().length

    await usuario.click(within(tarjetas()[0]).getByRole('button', { name: 'Cancelar cita' }))
    const dialogo = document.querySelector('dialog')!
    await usuario.click(within(dialogo).getByRole('button', { name: 'Cancelar cita' }))

    expect(tarjetas()).toHaveLength(antes - 1)
    expect(screen.queryByRole('heading', { name: 'Medicina general' })).not.toBeInTheDocument()
    expect(screen.getByText('Cita cancelada')).toBeInTheDocument()
  })
})
