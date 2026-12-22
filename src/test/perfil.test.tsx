// Test de la pantalla «Editar perfil» (src/screens/perfil.tsx). Vive aquí y no en
// src/screens/ porque cada archivo de esa carpeta se convierte en una página de la app.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import EditProfile from '../screens/perfil'

describe('EditProfile', () => {
  it('muestra los campos de nombre y correo con su etiqueta', () => {
    render(<EditProfile />)
    expect(screen.getByRole('heading', { level: 1, name: 'Editar perfil' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Nombre' })).toHaveValue('Lucía Martín')
    expect(screen.getByRole('textbox', { name: 'Correo electrónico' })).toHaveValue(
      'lucia.martin@correo.com',
    )
  })

  it('avisa con texto si el correo no está bien escrito al salir del campo', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)
    const email = screen.getByRole('textbox', { name: 'Correo electrónico' })

    await user.clear(email)
    await user.type(email, 'lucia.correo.com')
    await user.tab()

    expect(email).toHaveAttribute('aria-invalid', 'true')
    expect(email).toHaveAccessibleDescription('Escribe un correo con @, como nombre@correo.com')
  })

  it('no guarda con el correo mal y lleva el foco al campo', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)
    const email = screen.getByRole('textbox', { name: 'Correo electrónico' })

    await user.clear(email)
    await user.type(email, 'lucia@correo')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(email).toHaveFocus()
    expect(email).toHaveAccessibleDescription(
      'Revisa el correo: tiene que ser como nombre@correo.com, sin espacios',
    )
    expect(screen.queryByText('Perfil guardado')).not.toBeInTheDocument()
  })

  it('quita el error en cuanto el correo está bien', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)
    const email = screen.getByRole('textbox', { name: 'Correo electrónico' })

    await user.clear(email)
    await user.tab()
    expect(email).toHaveAccessibleDescription('Escribe tu correo electrónico')

    await user.type(email, 'ana@correo.es')
    expect(email).not.toHaveAttribute('aria-invalid')
    expect(email).toHaveAccessibleDescription('Por ejemplo, nombre@correo.com')
  })

  it('pide el nombre si se deja vacío', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)
    const name = screen.getByRole('textbox', { name: 'Nombre' })

    await user.clear(name)
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(name).toHaveFocus()
    expect(name).toHaveAccessibleDescription('Escribe tu nombre')
  })

  it('confirma con un aviso al guardar datos correctos', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)

    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(screen.getByText('Perfil guardado')).toBeInTheDocument()
  })
})
