// Lógica de la pantalla de citas (src/screens/citas.tsx): cancelar una cita pide
// confirmación, y al confirmar la cita queda cancelada, se avisa y el foco no se pierde.
// Va aquí y no en src/screens/ porque App convierte cada archivo de esa carpeta en una
// página.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Appointments from '../screens/citas'

const tarjeta = (titulo: string) =>
  screen.getByRole('heading', { level: 2, name: titulo }).closest('li')!

describe('Pantalla de citas', () => {
  it('tiene un solo h1 y una tarjeta con h2 por cita', () => {
    render(<Appointments />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3)
  })

  it('el botón de cancelar dice qué cita cancela', () => {
    render(<Appointments />)
    expect(
      screen.getByRole('button', { name: 'Cancelar cita de Dermatología' }),
    ).toBeInTheDocument()
  })

  it('«Mantener cita» cierra el diálogo sin cancelar nada', async () => {
    const usuario = userEvent.setup()
    render(<Appointments />)
    await usuario.click(screen.getByRole('button', { name: 'Cancelar cita de Dermatología' }))

    const dialogo = screen.getByRole('dialog', { name: '¿Cancelar esta cita?' })
    await usuario.click(within(dialogo).getByRole('button', { name: 'Mantener cita' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(within(tarjeta('Dermatología')).getByText('Programada')).toBeInTheDocument()
  })

  it('al confirmar, la cita queda cancelada, se avisa y el foco va a su tarjeta', async () => {
    const usuario = userEvent.setup()
    render(<Appointments />)
    await usuario.click(screen.getByRole('button', { name: 'Cancelar cita de Dermatología' }))

    const dialogo = screen.getByRole('dialog', { name: '¿Cancelar esta cita?' })
    // El botón seguro tiene el foco: pulsar Enter sin querer no cancela la cita.
    expect(within(dialogo).getByRole('button', { name: 'Mantener cita' })).toHaveFocus()
    await usuario.click(within(dialogo).getByRole('button', { name: 'Cancelar cita' }))

    const cancelada = tarjeta('Dermatología')
    expect(within(cancelada).getByText('Cancelada')).toBeInTheDocument()
    expect(within(cancelada).queryByRole('button')).not.toBeInTheDocument()
    expect(cancelada).toHaveFocus()
    expect(screen.getByText('Cita cancelada')).toBeInTheDocument()
    // Las demás siguen programadas.
    expect(within(tarjeta('Medicina general')).getByText('Programada')).toBeInTheDocument()
  })
})
