// Lógica de Switch: qué hace cada prop y cada estado de contracts/switch.json.
// El teclado, el anillo de foco y la accesibilidad se prueban en Storybook («Teclado»).
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Switch } from '@/components'

const sinHacerNada = () => {}

describe('Switch', () => {
  it('es una casilla nativa que se anuncia como interruptor, con label de nombre', () => {
    render(<Switch label="Avisos de citas" checked={false} onChange={sinHacerNada} />)
    const interruptor = screen.getByRole('switch', { name: 'Avisos de citas' })
    expect(interruptor.tagName).toBe('INPUT')
    expect(interruptor).toHaveAttribute('type', 'checkbox')
  })

  it.each([
    [true, 'justify-end', 'bg-switch-background-brand', 'text-switch-icon-brand-inverted'],
    [false, 'justify-start', 'bg-switch-background-neutral', 'text-switch-icon-neutral-subtle'],
  ])('checked={%s} cambia el lado de la bolita y los colores', (checked, lado, fondo, bolita) => {
    render(<Switch label="Avisos de citas" checked={checked} onChange={sinHacerNada} />)
    const interruptor = screen.getByRole<HTMLInputElement>('switch')
    expect(interruptor.checked).toBe(checked)
    expect(interruptor.parentElement).toHaveClass(lado, fondo)
    expect(interruptor.nextElementSibling).toHaveClass(bolita)
  })

  it('al pulsarlo avisa con onChange y el valor nuevo', async () => {
    const valores: boolean[] = []
    render(<Switch label="Avisos de citas" checked={false} onChange={(e) => valores.push(e.target.checked)} />)
    await userEvent.click(screen.getByRole('switch'))
    expect(valores).toEqual([true])
  })

  it('pulsar el texto también lo cambia', async () => {
    const alCambiar = vi.fn()
    render(<Switch label="Avisos de citas" checked={false} onChange={alCambiar} />)
    await userEvent.click(screen.getByText('Avisos de citas'))
    expect(alCambiar).toHaveBeenCalledOnce()
  })

  it('no cambia solo: espera a que la pantalla cambie checked', async () => {
    const { rerender } = render(<Switch label="Avisos de citas" checked={false} onChange={sinHacerNada} />)
    await userEvent.click(screen.getByRole('switch'))
    expect(screen.getByRole('switch')).not.toBeChecked()
    rerender(<Switch label="Avisos de citas" checked onChange={sinHacerNada} />)
    expect(screen.getByRole('switch')).toBeChecked()
  })

  it.each([true, false])('disabled con checked={%s}: gris, sin respuesta y con la bolita en su lado', async (checked) => {
    const alCambiar = vi.fn()
    render(<Switch label="Avisos por correo" checked={checked} disabled onChange={alCambiar} />)
    const interruptor = screen.getByRole('switch')
    expect(interruptor).toBeDisabled()
    expect(interruptor.parentElement).toHaveClass(
      'bg-switch-background-neutral-disabled',
      checked ? 'justify-end' : 'justify-start',
    )
    expect(screen.getByText('Avisos por correo')).toHaveClass('text-switch-text-neutral-disabled')
    await userEvent.click(screen.getByText('Avisos por correo'))
    await userEvent.click(interruptor)
    expect(alCambiar).not.toHaveBeenCalled()
  })

  it('no está desactivado por defecto', () => {
    render(<Switch label="Avisos de citas" checked onChange={sinHacerNada} />)
    expect(screen.getByRole('switch')).toBeEnabled()
  })

  it('className va al <label> de fuera, y el resto de atributos al <input>', () => {
    render(
      <Switch label="Avisos de citas" checked onChange={sinHacerNada} className="mt-space-sm" id="citas" name="citas" />,
    )
    const interruptor = screen.getByRole('switch')
    expect(interruptor.closest('label')).toHaveClass('mt-space-sm')
    expect(interruptor).toHaveAttribute('id', 'citas')
    expect(interruptor).toHaveAttribute('name', 'citas')
  })

  it('TypeScript no deja crearlo sin label ni con aria-label', () => {
    // @ts-expect-error: falta label
    const sinTexto = <Switch checked onChange={sinHacerNada} />
    // @ts-expect-error: el nombre es siempre label
    const conAria = <Switch label="Avisos" aria-label="Otro" checked onChange={sinHacerNada} />
    expect([sinTexto, conAria]).toHaveLength(2)
  })
})
