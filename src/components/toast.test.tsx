// Lógica de Toast: qué hace cada prop y cada estado de contracts/toast.json.
// El teclado (Tab y Esc) y la accesibilidad se prueban en Storybook («Teclado»).
import type { ComponentProps } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Button, Toast, type ToastVariant } from '@/components'

function Aviso(props: Partial<ComponentProps<typeof Toast>>) {
  return <Toast open title="Nota guardada" {...props} />
}

/** La caja del aviso: lo que hay dentro de la zona que anuncia. */
const caja = () => screen.getByText('Nota guardada').closest('.shadow-toast-elevation') as HTMLElement
/** Deja pasar el tiempo del reloj de mentira. */
const esperar = (ms: number) => act(() => vi.advanceTimersByTime(ms))

describe('Toast', () => {
  it('con open pinta el título y la descripción', () => {
    render(<Aviso description="La encontrarás en tus notas." />)
    expect(screen.getByText('Nota guardada')).toBeInTheDocument()
    expect(screen.getByText('La encontrarás en tus notas.')).toBeInTheDocument()
  })

  it('con open={false} no pinta el aviso, pero deja la zona que anuncia', () => {
    render(<Aviso open={false} />)
    expect(screen.queryByText('Nota guardada')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('al abrirse, el aviso aparece dentro de la zona que ya estaba', () => {
    const { rerender } = render(<Aviso open={false} />)
    const zona = screen.getByRole('status')
    rerender(<Aviso open />)
    expect(screen.getByRole('status')).toBe(zona)
    expect(zona).toHaveTextContent('Nota guardada')
  })

  it.each<[ToastVariant, string, string]>([
    ['neutral', 'tabler-icon-bell', 'text-toast-icon-neutral-subtle'],
    ['info', 'tabler-icon-info-circle', 'text-toast-icon-info'],
    ['success', 'tabler-icon-circle-check', 'text-toast-icon-success'],
    ['warning', 'tabler-icon-alert-triangle', 'text-toast-icon-warning'],
    ['error', 'tabler-icon-alert-circle', 'text-toast-icon-error'],
  ])('variant="%s" pinta su icono (%s) con su color, oculto al lector', (variant, icono, color) => {
    render(<Aviso variant={variant} />)
    const svg = caja().querySelector('svg')!
    expect(svg).toHaveClass(icono, color)
    expect(svg).toHaveAttribute('aria-hidden', 'true')
  })

  it('variant es neutral por defecto', () => {
    render(<Aviso />)
    expect(caja().querySelector('svg')).toHaveClass('tabler-icon-bell')
  })

  it('variant="error" se anuncia de inmediato (alert); las demás, con status', () => {
    const { rerender } = render(<Aviso variant="success" />)
    expect(screen.getByRole('status')).toHaveAttribute('aria-atomic', 'true')
    rerender(<Aviso variant="error" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Nota guardada')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('action se pinta bajo el texto', () => {
    render(<Aviso action={<Button size="sm">Deshacer</Button>} />)
    expect(screen.getByRole('button', { name: 'Deshacer' })).toBeInTheDocument()
  })

  it('sin onClose no hay botón de cerrar', () => {
    render(<Aviso />)
    expect(screen.queryByRole('button', { name: 'Cerrar aviso' })).not.toBeInTheDocument()
  })

  it('con onClose hay botón de cerrar, y al pulsarlo llama a onClose', () => {
    const cerrar = vi.fn()
    render(<Aviso onClose={cerrar} />)
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }))
    expect(cerrar).toHaveBeenCalledOnce()
  })

  describe('duration (cierre automático)', () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })
    afterEach(() => {
      vi.useRealTimers()
    })

    it('por defecto llama a onClose a los 5 segundos, ni antes ni dos veces', () => {
      const cerrar = vi.fn()
      render(<Aviso onClose={cerrar} />)
      esperar(4999)
      expect(cerrar).not.toHaveBeenCalled()
      esperar(1)
      expect(cerrar).toHaveBeenCalledOnce()
      esperar(10000)
      expect(cerrar).toHaveBeenCalledOnce()
    })

    it('duration cambia el tiempo', () => {
      const cerrar = vi.fn()
      render(<Aviso onClose={cerrar} duration={1000} />)
      esperar(1000)
      expect(cerrar).toHaveBeenCalledOnce()
    })

    it('duration={null} no se cierra solo', () => {
      const cerrar = vi.fn()
      render(<Aviso onClose={cerrar} duration={null} />)
      esperar(60000)
      expect(cerrar).not.toHaveBeenCalled()
    })

    it('con action no se cierra solo, salvo que se pida con duration', () => {
      const cerrar = vi.fn()
      const accion = <Button size="sm">Deshacer</Button>
      const { rerender } = render(<Aviso onClose={cerrar} action={accion} />)
      esperar(60000)
      expect(cerrar).not.toHaveBeenCalled()
      rerender(<Aviso onClose={cerrar} action={accion} duration={2000} />)
      esperar(2000)
      expect(cerrar).toHaveBeenCalledOnce()
    })

    it('variant="error" no se cierra solo', () => {
      const cerrar = vi.fn()
      render(<Aviso onClose={cerrar} variant="error" />)
      esperar(60000)
      expect(cerrar).not.toHaveBeenCalled()
    })

    it('cerrado (open={false}) no cuenta el tiempo', () => {
      const cerrar = vi.fn()
      render(<Aviso open={false} onClose={cerrar} />)
      esperar(60000)
      expect(cerrar).not.toHaveBeenCalled()
    })

    it('con el ratón encima se pausa, y al salir vuelve a contar desde el principio', () => {
      const cerrar = vi.fn()
      render(<Aviso onClose={cerrar} />)
      esperar(4000)
      fireEvent.mouseEnter(caja())
      esperar(60000)
      expect(cerrar).not.toHaveBeenCalled()
      fireEvent.mouseLeave(caja())
      esperar(4999)
      expect(cerrar).not.toHaveBeenCalled()
      esperar(1)
      expect(cerrar).toHaveBeenCalledOnce()
    })

    it('con el foco dentro se pausa, aunque pase de la acción al botón de cerrar', () => {
      const cerrar = vi.fn()
      render(<Aviso onClose={cerrar} duration={1000} action={<Button size="sm">Deshacer</Button>} />)
      const accion = screen.getByRole('button', { name: 'Deshacer' })
      const botonCerrar = screen.getByRole('button', { name: 'Cerrar aviso' })
      fireEvent.focus(accion)
      // El foco se mueve dentro del aviso: sigue en pausa.
      fireEvent.blur(accion, { relatedTarget: botonCerrar })
      fireEvent.focus(botonCerrar)
      esperar(60000)
      expect(cerrar).not.toHaveBeenCalled()
      // El foco sale del aviso: vuelve a contar.
      fireEvent.blur(botonCerrar, { relatedTarget: document.body })
      esperar(1000)
      expect(cerrar).toHaveBeenCalledOnce()
    })

    it('si la pantalla cambia onClose, la cuenta no se reinicia y llama al nuevo', () => {
      const primero = vi.fn()
      const segundo = vi.fn()
      const { rerender } = render(<Aviso onClose={primero} />)
      esperar(3000)
      rerender(<Aviso onClose={segundo} />)
      esperar(2000)
      expect(primero).not.toHaveBeenCalled()
      expect(segundo).toHaveBeenCalledOnce()
    })

    it('al volver a abrirse, la pausa y la cuenta empiezan de cero', () => {
      const cerrar = vi.fn()
      const { rerender } = render(<Aviso onClose={cerrar} />)
      fireEvent.mouseEnter(caja())
      // Se cierra con el ratón encima (por ejemplo, con su botón)…
      rerender(<Aviso open={false} onClose={cerrar} />)
      // …y al volver a abrirse ya no está en pausa.
      rerender(<Aviso open onClose={cerrar} />)
      esperar(5000)
      expect(cerrar).toHaveBeenCalledOnce()
    })
  })

  it('pasa className y el resto de atributos a la caja del aviso', () => {
    render(<Aviso className="fixed" data-testid="aviso" />)
    expect(screen.getByTestId('aviso')).toBe(caja())
    expect(caja()).toHaveClass('fixed')
  })

  it('sigue llamando a los onMouseEnter, onFocus… que le pase la pantalla', () => {
    const entrar = vi.fn()
    const enfocar = vi.fn()
    render(<Aviso onMouseEnter={entrar} onFocus={enfocar} action={<Button size="sm">Deshacer</Button>} />)
    fireEvent.mouseEnter(caja())
    fireEvent.focus(screen.getByRole('button', { name: 'Deshacer' }))
    expect(entrar).toHaveBeenCalledOnce()
    expect(enfocar).toHaveBeenCalledOnce()
  })
})
