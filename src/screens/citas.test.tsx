// Lógica de la pantalla de citas: cancelar una cita pide confirmación antes de quitarla.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Citas from './citas'

const dialogo = () => document.querySelector('dialog')!

describe('Pantalla de citas', () => {
  it('enseña una tarjeta por cita, con su botón para cancelarla', () => {
    render(<Citas />)
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3)
    expect(screen.getAllByRole('button', { name: 'Cancelar cita' })).toHaveLength(3)
  })

  it('al pulsar «Cancelar cita» pide confirmación y no borra nada todavía', async () => {
    const user = userEvent.setup()
    render(<Citas />)
    await user.click(screen.getAllByRole('button', { name: 'Cancelar cita' })[0])
    expect(dialogo()).toHaveAttribute('open')
    expect(within(dialogo()).getByText(/Medicina general/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Medicina general' })).toBeInTheDocument()
  })

  it('«Mantener cita» cierra el diálogo y la cita sigue', async () => {
    const user = userEvent.setup()
    render(<Citas />)
    await user.click(screen.getAllByRole('button', { name: 'Cancelar cita' })[0])
    await user.click(within(dialogo()).getByRole('button', { name: 'Mantener cita' }))
    expect(dialogo()).not.toHaveAttribute('open')
    expect(screen.getByRole('heading', { name: 'Medicina general' })).toBeInTheDocument()
  })

  it('confirmar quita la cita y avisa de que se ha cancelado', async () => {
    const user = userEvent.setup()
    render(<Citas />)
    await user.click(screen.getAllByRole('button', { name: 'Cancelar cita' })[0])
    await user.click(within(dialogo()).getByRole('button', { name: 'Cancelar cita' }))
    expect(dialogo()).not.toHaveAttribute('open')
    expect(screen.queryByRole('heading', { name: 'Medicina general' })).not.toBeInTheDocument()
    expect(screen.getByText('Cita cancelada')).toBeInTheDocument()
  })
})
