// Pantalla de citas (src/screens/citas.tsx): cancelar una cita pide confirmación.
// El test vive aquí y no en src/screens/ porque cada archivo de esa carpeta se
// convierte en una página de la app.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Citas from '../screens/citas'

const tarjeta = (titulo: string) => screen.getByRole('heading', { level: 2, name: titulo }).closest('li')!

describe('Pantalla de citas', () => {
  it('tiene un solo h1 y un botón de cancelar por cita', () => {
    render(<Citas />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getAllByRole('button', { name: 'Cancelar cita' })).toHaveLength(3)
  })

  it('«Mantener cita» cierra la confirmación sin cancelar nada', async () => {
    const usuario = userEvent.setup()
    render(<Citas />)
    await usuario.click(within(tarjeta('Oftalmología')).getByRole('button', { name: 'Cancelar cita' }))
    await usuario.click(screen.getByRole('button', { name: 'Mantener cita' }))
    expect(document.querySelector('dialog')).not.toHaveAttribute('open')
    expect(within(tarjeta('Oftalmología')).getByText('Programada')).toBeInTheDocument()
  })

  it('al confirmar, la cita pasa a cancelada y aparece el aviso', async () => {
    const usuario = userEvent.setup()
    render(<Citas />)
    await usuario.click(within(tarjeta('Oftalmología')).getByRole('button', { name: 'Cancelar cita' }))
    const dialogo = within(document.querySelector('dialog')!)
    await usuario.click(dialogo.getByRole('button', { name: 'Cancelar cita' }))

    const cita = within(tarjeta('Oftalmología'))
    expect(cita.getByText('Cancelada')).toBeInTheDocument()
    expect(cita.queryByRole('button', { name: 'Cancelar cita' })).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Cita cancelada')
  })
})
