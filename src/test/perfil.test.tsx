import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import EditProfile from '../screens/perfil'
import { emailError, nameError } from '../lib/profile'

// Va en src/test/ y no en src/screens/: la app convierte cada archivo de src/screens/
// en una página.

describe('emailError', () => {
  it.each(['lucia@ejemplo.com', 'a.b+c@sub.dominio.es', '  lucia@ejemplo.com  '])(
    'acepta %s',
    (email) => expect(emailError(email)).toBeUndefined(),
  )

  it.each([
    ['', 'Escribe tu correo electrónico'],
    ['lucia.ejemplo.com', 'Escribe un correo con @, como nombre@ejemplo.com'],
    ['lucia@ejemplo', 'Revisa el correo: tiene que ser como nombre@ejemplo.com'],
    ['lucia@@ejemplo.com', 'Revisa el correo: tiene que ser como nombre@ejemplo.com'],
    ['lu cia@ejemplo.com', 'Revisa el correo: tiene que ser como nombre@ejemplo.com'],
    ['lucia@ejemplo.', 'Revisa el correo: tiene que ser como nombre@ejemplo.com'],
  ])('rechaza «%s»', (email, mensaje) => expect(emailError(email)).toBe(mensaje))
})

describe('nameError', () => {
  it('pide el nombre si está vacío o solo tiene espacios', () => {
    expect(nameError('   ')).toBe('Escribe tu nombre')
    expect(nameError('Lucía')).toBeUndefined()
  })
})

describe('EditProfile', () => {
  it('muestra el error del correo mal escrito, lo une al campo y le lleva el foco', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)

    const correo = screen.getByRole('textbox', { name: 'Correo electrónico' })
    await user.clear(correo)
    await user.type(correo, 'lucia.ejemplo.com')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(correo).toHaveAttribute('aria-invalid', 'true')
    expect(correo).toHaveAccessibleDescription('Escribe un correo con @, como nombre@ejemplo.com')
    expect(correo).toHaveFocus()
    expect(screen.queryByText('Perfil guardado')).not.toBeInTheDocument()
  })

  it('avisa al salir del campo y quita el error en cuanto el correo es correcto', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)

    const correo = screen.getByRole('textbox', { name: 'Correo electrónico' })
    await user.clear(correo)
    await user.type(correo, 'lucia@ejemplo')
    await user.tab()
    expect(correo).toHaveAttribute('aria-invalid', 'true')

    await user.type(correo, '.com')
    expect(correo).not.toHaveAttribute('aria-invalid')
    expect(correo).toHaveAccessibleDescription('Por ejemplo, nombre@ejemplo.com')
  })

  it('guarda los cambios correctos y lo confirma con un aviso', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)

    const nombre = screen.getByRole('textbox', { name: 'Nombre' })
    await user.clear(nombre)
    await user.type(nombre, 'Lucía Martín Ruiz')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(screen.getByRole('status')).toHaveTextContent('Perfil guardado')
    expect(screen.queryByRole('button', { name: 'Descartar cambios' })).not.toBeInTheDocument()
  })

  it('descarta los cambios y vuelve a los datos guardados', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)

    const nombre = screen.getByRole('textbox', { name: 'Nombre' })
    await user.clear(nombre)
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(nombre).toHaveAccessibleDescription('Escribe tu nombre')
    expect(nombre).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Descartar cambios' }))
    expect(nombre).toHaveValue('Lucía Martín')
    expect(nombre).not.toHaveAttribute('aria-invalid')
  })
})
