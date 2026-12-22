// Lógica de la pantalla «Editar perfil» (src/screens/perfil.tsx).
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import EditProfile from '@/screens/perfil'

const ERROR_FORMATO = 'Escribe un correo con @ y un dominio, como nombre@ejemplo.com'

describe('Editar perfil', () => {
  it('empieza con el nombre y el correo rellenos y sin errores', () => {
    render(<EditProfile />)
    expect(screen.getByRole('heading', { level: 1, name: 'Editar perfil' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre')).toHaveValue('Lucía Martín')
    expect(screen.getByLabelText('Correo electrónico')).toHaveValue('lucia.martin@ejemplo.com')
    expect(screen.getByLabelText('Correo electrónico')).not.toHaveAttribute('aria-invalid')
  })

  it('un correo mal escrito muestra el error al salir del campo', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)
    const correo = screen.getByLabelText('Correo electrónico')

    await user.clear(correo)
    await user.type(correo, 'lucia.ejemplo.com')
    expect(screen.queryByText(ERROR_FORMATO)).toBeNull()

    await user.tab()
    expect(correo).toHaveAttribute('aria-invalid', 'true')
    expect(correo).toHaveAccessibleDescription(ERROR_FORMATO)
  })

  it('al guardar con el correo mal, avisa, lleva el foco al campo y no guarda', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)
    const correo = screen.getByLabelText('Correo electrónico')

    await user.clear(correo)
    await user.type(correo, 'lucia@ejemplo')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(correo).toHaveFocus()
    expect(correo).toHaveAccessibleDescription(ERROR_FORMATO)
    expect(screen.queryByText('Perfil guardado')).toBeNull()
  })

  it('el error desaparece en cuanto el correo está bien escrito', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)
    const correo = screen.getByLabelText('Correo electrónico')

    await user.clear(correo)
    await user.type(correo, 'lucia@')
    await user.tab()
    expect(correo).toHaveAttribute('aria-invalid', 'true')

    await user.type(correo, 'ejemplo.com')
    expect(correo).not.toHaveAttribute('aria-invalid')
    expect(correo).toHaveAccessibleDescription('Por ejemplo, nombre@ejemplo.com')
  })

  it('pide el nombre y el correo si se dejan vacíos', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)

    await user.clear(screen.getByLabelText('Nombre'))
    await user.clear(screen.getByLabelText('Correo electrónico'))
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(screen.getByLabelText('Nombre')).toHaveFocus()
    expect(screen.getByText('Escribe tu nombre')).toBeInTheDocument()
    expect(screen.getByText('Escribe tu correo electrónico')).toBeInTheDocument()
  })

  it('con los datos bien escritos, guarda y lo confirma', async () => {
    const user = userEvent.setup()
    render(<EditProfile />)

    await user.clear(screen.getByLabelText('Nombre'))
    await user.type(screen.getByLabelText('Nombre'), 'Lucía Martín Gómez')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(screen.getByRole('status')).toHaveTextContent('Perfil guardado')
  })
})
