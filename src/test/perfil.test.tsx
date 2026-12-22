// Test de la pantalla de editar perfil (src/screens/perfil.tsx). Vive aquí y no junto a
// la pantalla porque App.tsx convierte en página cada archivo de src/screens/.
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EditProfile from '../screens/perfil'
import { isValidEmail } from '../lib/email'

describe('isValidEmail', () => {
  it('acepta correos bien escritos', () => {
    expect(isValidEmail('lucia@correo.es')).toBe(true)
    expect(isValidEmail('  lucia.martin+citas@salud.correo.com ')).toBe(true)
  })

  it('rechaza correos mal escritos', () => {
    for (const value of ['', 'lucia', 'lucia@', '@correo.es', 'lucia@correo', 'lucia @correo.es', 'lucia@@correo.es', 'lucia@correo.']) {
      expect(isValidEmail(value)).toBe(false)
    }
  })
})

describe('EditProfile', () => {
  it('muestra el nombre y el correo con su etiqueta', () => {
    render(<EditProfile />)
    expect(screen.getByLabelText('Nombre')).toHaveValue('Lucía Martín')
    expect(screen.getByLabelText('Correo')).toHaveValue('lucia.martin@correo.es')
  })

  it('avisa de un correo mal escrito al salir del campo', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)
    const email = screen.getByLabelText('Correo')

    await user.clear(email)
    await user.type(email, 'lucia.correo.es')
    expect(email).not.toHaveAttribute('aria-invalid')

    await user.tab()
    expect(email).toHaveAttribute('aria-invalid', 'true')
    expect(email).toHaveAccessibleDescription(
      'Escribe un correo con @ y un dominio, como nombre@ejemplo.com',
    )
  })

  it('no guarda con el correo mal escrito y lleva el foco al campo', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)
    const email = screen.getByLabelText('Correo')

    await user.clear(email)
    await user.type(email, 'lucia@correo')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(email).toHaveFocus()
    expect(email).toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByText('Perfil guardado')).not.toBeInTheDocument()
  })

  it('pide el nombre si se deja vacío', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)

    await user.clear(screen.getByLabelText('Nombre'))
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(screen.getByLabelText('Nombre')).toHaveAccessibleDescription('Escribe tu nombre')
  })

  it('guarda con datos correctos y lo confirma', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)

    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Perfil guardado')).toBeInTheDocument()
    expect(screen.getByLabelText('Correo')).not.toHaveAttribute('aria-invalid')
  })
})
