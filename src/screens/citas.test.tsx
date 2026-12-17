// Lógica de la pantalla «Mis citas»: cancelar una cita pide confirmación antes.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Appointments from './citas'

const dialogo = () => document.querySelector('dialog')!

describe('Mis citas', () => {
  it('cada cita confirmada tiene su botón para cancelarla', () => {
    render(<Appointments />)
    expect(
      screen.getByRole('button', { name: 'Cancelar cita de Dermatología' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('Confirmada')).toHaveLength(3)
  })

  it('al pulsar «Cancelar cita» pide confirmación y no cancela todavía', async () => {
    render(<Appointments />)
    await userEvent.click(
      screen.getByRole('button', { name: 'Cancelar cita de Dermatología' }),
    )
    expect(dialogo()).toHaveAttribute('open')
    expect(screen.queryByText('Cancelada')).not.toBeInTheDocument()
  })

  it('con «Mantener cita» se cierra el diálogo y la cita sigue confirmada', async () => {
    render(<Appointments />)
    await userEvent.click(
      screen.getByRole('button', { name: 'Cancelar cita de Dermatología' }),
    )
    await userEvent.click(screen.getByRole('button', { name: 'Mantener cita' }))
    expect(dialogo()).not.toHaveAttribute('open')
    expect(screen.getAllByText('Confirmada')).toHaveLength(3)
  })

  it('al confirmar, la cita pasa a «Cancelada», pierde su botón y sale el aviso', async () => {
    render(<Appointments />)
    await userEvent.click(
      screen.getByRole('button', { name: 'Cancelar cita de Dermatología' }),
    )
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar cita' }))
    expect(screen.getByText('Cancelada')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Cancelar cita de Dermatología' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('Cita cancelada')).toBeInTheDocument()
  })
})
