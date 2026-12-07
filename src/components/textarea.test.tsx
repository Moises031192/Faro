// Lógica de Textarea: qué hace cada prop y cada estado de contracts/textarea.json.
// El teclado, el anillo de foco y la accesibilidad se prueban en Storybook («Teclado»).
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Textarea, type TextareaSize } from '@/components'

describe('Textarea', () => {
  it('label se pinta encima y queda unida a un <textarea>', () => {
    render(<Textarea label="Notas" />)
    expect(screen.getByLabelText('Notas').tagName).toBe('TEXTAREA')
    expect(screen.getByText('Notas').tagName).toBe('LABEL')
  })

  it('crea un id automático si falta, y usa el que se le pase', () => {
    const { rerender } = render(<Textarea label="Notas" />)
    expect(screen.getByLabelText('Notas').id).not.toBe('')
    rerender(<Textarea label="Notas" id="notas" />)
    expect(screen.getByLabelText('Notas')).toHaveAttribute('id', 'notas')
  })

  it('sin label, el nombre va en aria-label y no hay <label>', () => {
    const { container } = render(<Textarea aria-label="Cómo te encuentras" />)
    expect(screen.getByRole('textbox', { name: 'Cómo te encuentras' })).toBeInTheDocument()
    expect(container.querySelector('label')).toBeNull()
  })

  it('rows es 4 por defecto y se puede cambiar', () => {
    const { rerender } = render(<Textarea label="Notas" />)
    expect(screen.getByLabelText('Notas')).toHaveAttribute('rows', '4')
    rerender(<Textarea label="Notas" rows={8} />)
    expect(screen.getByLabelText('Notas')).toHaveAttribute('rows', '8')
  })

  it('solo se estira hacia abajo', () => {
    render(<Textarea label="Notas" />)
    expect(screen.getByLabelText('Notas')).toHaveClass('resize-y')
  })

  it('hint se pinta bajo el campo y queda enlazado con aria-describedby', () => {
    render(<Textarea label="Mensaje" hint="Te responderá en 48 horas." />)
    const campo = screen.getByLabelText('Mensaje')
    expect(campo).toHaveAccessibleDescription('Te responderá en 48 horas.')
    expect(campo).not.toHaveAttribute('aria-invalid')
  })

  it('sin hint ni errorMessage no hay mensaje ni aria-describedby', () => {
    render(<Textarea label="Mensaje" />)
    expect(screen.getByLabelText('Mensaje')).not.toHaveAttribute('aria-describedby')
  })

  it('errorMessage sustituye al hint, se enlaza al campo y activa invalid', () => {
    render(<Textarea label="Motivo" hint="Cuéntanos qué te pasa." errorMessage="Escribe al menos 20 letras." />)
    const campo = screen.getByLabelText('Motivo')
    expect(campo).toHaveAccessibleDescription('Escribe al menos 20 letras.')
    expect(screen.queryByText('Cuéntanos qué te pasa.')).not.toBeInTheDocument()
    expect(campo).toHaveAttribute('aria-invalid', 'true')
    expect(campo).toHaveClass('border-textarea-border-error')
    expect(screen.getByText('Escribe al menos 20 letras.')).toHaveClass('text-textarea-text-error')
  })

  it('invalid sin mensaje marca el error, pero no pinta ningún texto', () => {
    render(<Textarea label="Motivo" invalid />)
    const campo = screen.getByLabelText('Motivo')
    expect(campo).toHaveAttribute('aria-invalid', 'true')
    expect(campo).toHaveClass('border-textarea-border-error')
    expect(campo).not.toHaveAttribute('aria-describedby')
  })

  it('sin error el borde es el neutral', () => {
    render(<Textarea label="Motivo" />)
    expect(screen.getByLabelText('Motivo')).toHaveClass('border-textarea-border-neutral-strong')
  })

  it.each<TextareaSize>(['sm', 'md', 'lg'])('size="%s" cambia el relleno, las esquinas y la letra', (size) => {
    render(<Textarea label="Notas" size={size} />)
    expect(screen.getByLabelText('Notas')).toHaveClass(
      `py-textarea-padding-y-${size}`,
      `rounded-textarea-radius-${size}`,
      `text-textarea-font-size-${size}`,
    )
  })

  it('size es md por defecto', () => {
    render(<Textarea label="Notas" />)
    expect(screen.getByLabelText('Notas')).toHaveClass('py-textarea-padding-y-md')
  })

  it('disabled desactiva el campo y no se puede escribir', async () => {
    const cambiar = vi.fn()
    render(<Textarea label="Notas del médico" disabled onChange={cambiar} />)
    const campo = screen.getByLabelText('Notas del médico')
    expect(campo).toBeDisabled()
    expect(campo).toHaveClass('disabled:bg-textarea-background-neutral-disabled')
    await userEvent.type(campo, 'hola')
    expect(cambiar).not.toHaveBeenCalled()
  })

  it('onChange se llama al escribir, también con saltos de línea', async () => {
    const cambiar = vi.fn()
    render(<Textarea label="Notas" onChange={(e) => cambiar(e.target.value)} />)
    await userEvent.type(screen.getByLabelText('Notas'), 'Uno{Enter}Dos')
    expect(cambiar).toHaveBeenLastCalledWith('Uno\nDos')
  })

  it('maxLength limita las letras que se pueden escribir', async () => {
    render(<Textarea label="Notas" maxLength={5} />)
    const campo = screen.getByLabelText('Notas')
    await userEvent.type(campo, 'Demasiado largo')
    expect(campo).toHaveValue('Demas')
  })

  it('pasa placeholder, value, className y el resto de atributos al <textarea>', () => {
    render(
      <Textarea label="Notas" placeholder="Qué recordar" value="Hola" onChange={() => {}} className="font-mono" required />,
    )
    const campo = screen.getByLabelText('Notas')
    expect(campo).toHaveAttribute('placeholder', 'Qué recordar')
    expect(campo).toHaveValue('Hola')
    expect(campo).toHaveClass('font-mono')
    expect(campo).toBeRequired()
  })
})
