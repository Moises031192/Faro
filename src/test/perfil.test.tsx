// Lógica de la pantalla «Editar perfil» (src/screens/perfil.tsx): cuándo sale el error
// del correo y qué pasa al guardar. Está fuera de src/screens/ porque cada archivo de
// esa carpeta se convierte en una página de la app.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import EditProfile from '@/screens/perfil'

const nameField = () => screen.getByRole('textbox', { name: 'Nombre' })
const emailField = () => screen.getByRole('textbox', { name: 'Correo' })
const saveButton = () => screen.getByRole('button', { name: 'Guardar cambios' })

describe('Editar perfil', () => {
  it('muestra el nombre y el correo actuales, sin errores', () => {
    render(<EditProfile />)
    expect(screen.getByRole('heading', { level: 1, name: 'Editar perfil' })).toBeInTheDocument()
    expect(nameField()).toHaveValue('Lucía Martín')
    expect(emailField()).toHaveValue('lucia.martin@ejemplo.com')
    expect(emailField()).not.toHaveAttribute('aria-invalid')
  })

  it('un correo sin @ da error al salir del campo, unido al campo', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)
    await user.clear(emailField())
    await user.type(emailField(), 'lucia.ejemplo.com')
    expect(emailField()).not.toHaveAttribute('aria-invalid')

    await user.tab()
    expect(emailField()).toHaveAttribute('aria-invalid', 'true')
    expect(emailField()).toHaveAccessibleDescription(
      'Escribe un correo con @, como nombre@ejemplo.com',
    )
  })

  it('un correo sin dominio completo también da error', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)
    await user.clear(emailField())
    await user.type(emailField(), 'lucia@ejemplo')
    await user.click(saveButton())
    expect(emailField()).toHaveAccessibleDescription(
      'Revisa el correo: tiene que ser como nombre@ejemplo.com',
    )
    expect(emailField()).toHaveFocus()
    expect(screen.queryByText('Perfil guardado')).toBeNull()
  })

  it('el error desaparece en cuanto el correo está bien', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)
    await user.clear(emailField())
    await user.type(emailField(), 'lucia')
    await user.click(saveButton())
    expect(emailField()).toHaveAttribute('aria-invalid', 'true')

    await user.type(emailField(), '@ejemplo.com')
    expect(emailField()).not.toHaveAttribute('aria-invalid')
    expect(emailField()).toHaveAccessibleDescription('Por ejemplo, nombre@ejemplo.com')
  })

  it('el nombre vacío no se guarda', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)
    await user.clear(nameField())
    await user.click(saveButton())
    expect(nameField()).toHaveAccessibleDescription('Escribe tu nombre')
    expect(nameField()).toHaveFocus()
  })

  it('con los datos bien, guarda y lo confirma', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)
    await user.clear(emailField())
    await user.type(emailField(), 'lucia@faro.es')
    await user.click(saveButton())
    expect(screen.getByText('Perfil guardado')).toBeInTheDocument()
    expect(emailField()).not.toHaveAttribute('aria-invalid')
  })
})
