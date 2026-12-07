// Lógica de Input: qué hace cada prop y cada estado de contracts/input.json.
// El teclado, el anillo de foco y la accesibilidad se prueban en Storybook («Teclado»).
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { IconSearch } from '@tabler/icons-react'
import { describe, expect, it, vi } from 'vitest'
import { Input, type InputSize } from '@/components'

/** La caja que rodea al campo: lleva el borde, el fondo y el anillo. */
const caja = (campo: HTMLElement) => campo.parentElement!

describe('Input', () => {
  it('label se pinta encima y queda unida al campo', () => {
    render(<Input label="Nombre" />)
    const campo = screen.getByLabelText('Nombre')
    expect(campo.tagName).toBe('INPUT')
    expect(screen.getByText('Nombre').tagName).toBe('LABEL')
  })

  it('crea un id automático si falta, y usa el que se le pase', () => {
    const { rerender } = render(<Input label="Nombre" />)
    expect(screen.getByLabelText('Nombre').id).not.toBe('')
    rerender(<Input label="Nombre" id="nombre" />)
    expect(screen.getByLabelText('Nombre')).toHaveAttribute('id', 'nombre')
  })

  it('sin label, el nombre va en aria-label y no hay <label>', () => {
    const { container } = render(<Input aria-label="Buscar medicación" />)
    expect(screen.getByRole('textbox', { name: 'Buscar medicación' })).toBeInTheDocument()
    expect(container.querySelector('label')).toBeNull()
  })

  it('hint se pinta bajo el campo y queda enlazado con aria-describedby', () => {
    render(<Input label="Correo" hint="Lo usamos para avisarte." />)
    const campo = screen.getByLabelText('Correo')
    expect(campo).toHaveAccessibleDescription('Lo usamos para avisarte.')
    expect(campo).not.toHaveAttribute('aria-invalid')
  })

  it('sin hint ni errorMessage no hay mensaje ni aria-describedby', () => {
    render(<Input label="Correo" />)
    expect(screen.getByLabelText('Correo')).not.toHaveAttribute('aria-describedby')
  })

  it('errorMessage sustituye al hint, se enlaza al campo y activa invalid', () => {
    render(<Input label="Teléfono" hint="9 cifras" errorMessage="Faltan cifras." />)
    const campo = screen.getByLabelText('Teléfono')
    expect(campo).toHaveAccessibleDescription('Faltan cifras.')
    expect(screen.queryByText('9 cifras')).not.toBeInTheDocument()
    expect(campo).toHaveAttribute('aria-invalid', 'true')
    expect(caja(campo)).toHaveClass('border-input-border-error')
    expect(screen.getByText('Faltan cifras.')).toHaveClass('text-input-text-error')
  })

  it('invalid sin mensaje marca el error, pero no pinta ningún texto', () => {
    render(<Input label="Teléfono" invalid />)
    const campo = screen.getByLabelText('Teléfono')
    expect(campo).toHaveAttribute('aria-invalid', 'true')
    expect(caja(campo)).toHaveClass('border-input-border-error')
    expect(campo).not.toHaveAttribute('aria-describedby')
  })

  it('sin error el borde es el neutral', () => {
    render(<Input label="Teléfono" />)
    expect(caja(screen.getByLabelText('Teléfono'))).toHaveClass('border-input-border-neutral-strong')
  })

  it('iconStart va dentro de la caja, delante del campo y oculto al lector', () => {
    render(<Input label="Buscar" iconStart={IconSearch} />)
    const campo = screen.getByLabelText('Buscar')
    const icono = caja(campo).querySelector('svg')!
    expect(icono).toHaveClass('tabler-icon-search', 'text-input-icon-neutral-subtle')
    expect(icono).toHaveAttribute('aria-hidden', 'true')
    expect(icono.nextElementSibling).toBe(campo)
  })

  it('con error, el icono toma el color de error', () => {
    render(<Input label="Buscar" iconStart={IconSearch} invalid />)
    expect(caja(screen.getByLabelText('Buscar')).querySelector('svg')).toHaveClass('text-input-icon-error')
  })

  it.each<InputSize>(['sm', 'md', 'lg'])('size="%s" cambia el alto, las esquinas, la letra y el icono', (size) => {
    render(<Input label="Nombre" size={size} iconStart={IconSearch} />)
    const campo = screen.getByLabelText('Nombre')
    expect(caja(campo)).toHaveClass(`h-input-height-${size}`, `rounded-input-radius-${size}`)
    expect(campo).toHaveClass(`text-input-font-size-${size}`)
    expect(caja(campo).querySelector('svg')).toHaveClass(`size-input-icon-size-${size}`)
  })

  it('size es md por defecto y sustituye al atributo size de HTML', () => {
    render(<Input label="Nombre" />)
    const campo = screen.getByLabelText('Nombre')
    expect(caja(campo)).toHaveClass('h-input-height-md')
    expect(campo).not.toHaveAttribute('size')
  })

  it('disabled desactiva el campo y pinta la caja en gris', async () => {
    const cambiar = vi.fn()
    render(<Input label="Historial" disabled onChange={cambiar} />)
    const campo = screen.getByLabelText('Historial')
    expect(campo).toBeDisabled()
    expect(caja(campo)).toHaveClass('bg-input-background-neutral-disabled')
    await userEvent.type(campo, 'hola')
    expect(cambiar).not.toHaveBeenCalled()
  })

  it('onChange se llama al escribir, con el valor del campo', async () => {
    const cambiar = vi.fn()
    render(<Input label="Nombre" onChange={(e) => cambiar(e.target.value)} />)
    await userEvent.type(screen.getByLabelText('Nombre'), 'Ana')
    expect(cambiar).toHaveBeenLastCalledWith('Ana')
  })

  it('pasa type, placeholder, className y el resto de atributos al <input>', () => {
    render(
      <Input label="Correo" type="email" placeholder="tu@correo.com" className="text-left" required />,
    )
    const campo = screen.getByLabelText('Correo')
    expect(campo).toHaveAttribute('type', 'email')
    expect(campo).toHaveAttribute('placeholder', 'tu@correo.com')
    expect(campo).toHaveClass('text-left')
    expect(campo).toBeRequired()
  })
})
