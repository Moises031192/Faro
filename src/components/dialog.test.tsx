// Lógica de Dialog: qué hace cada prop y cada estado de contracts/dialog.json.
// jsdom no abre <dialog> de verdad: src/test/setup.ts le da un showModal() y un close()
// mínimos. El foco atrapado, Esc y la vuelta del foco son del navegador y se prueban en
// Storybook («Teclado»).
import type { ComponentProps } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button, Dialog, type DialogSize } from '@/components'

/** El <dialog>, aunque esté cerrado (cerrado, no tiene role accesible). */
const elDialogo = () => document.querySelector('dialog')!
/** El panel: la caja blanca dentro del <dialog>. */
const panel = () => elDialogo().firstElementChild as HTMLElement

function Abierto(props: Partial<ComponentProps<typeof Dialog>>) {
  return <Dialog open onClose={() => {}} title="Cambiar la cita" {...props} />
}

describe('Dialog', () => {
  it('con open={false} no se abre', () => {
    render(<Dialog open={false} onClose={() => {}} title="Cambiar la cita" />)
    expect(elDialogo()).not.toHaveAttribute('open')
  })

  it('con open se abre como modal (showModal)', () => {
    const abrir = vi.spyOn(HTMLDialogElement.prototype, 'showModal')
    render(<Abierto />)
    expect(abrir).toHaveBeenCalledOnce()
    expect(elDialogo()).toHaveAttribute('open')
    abrir.mockRestore()
  })

  it('al pasar open de true a false se cierra, sin llamar a onClose', () => {
    const cerrar = vi.fn()
    const { rerender } = render(<Abierto onClose={cerrar} />)
    rerender(<Abierto open={false} onClose={cerrar} />)
    expect(elDialogo()).not.toHaveAttribute('open')
    expect(cerrar).not.toHaveBeenCalled()
  })

  it('se vuelve a abrir al pasar open otra vez a true', () => {
    const { rerender } = render(<Abierto />)
    rerender(<Abierto open={false} />)
    rerender(<Abierto open />)
    expect(elDialogo()).toHaveAttribute('open')
  })

  it('title se pinta en un h2 y nombra al diálogo', () => {
    render(<Abierto />)
    const titulo = screen.getByRole('heading', { level: 2, name: 'Cambiar la cita' })
    expect(elDialogo()).toHaveAttribute('aria-labelledby', titulo.id)
    expect(screen.getByRole('dialog', { name: 'Cambiar la cita' })).toBe(elDialogo())
  })

  it('description se pinta bajo el título y describe al diálogo', () => {
    render(<Abierto description="Revisión dental · Jueves 12" />)
    expect(screen.getByRole('dialog')).toHaveAccessibleDescription('Revisión dental · Jueves 12')
  })

  it('sin description no hay aria-describedby', () => {
    render(<Abierto />)
    expect(elDialogo()).not.toHaveAttribute('aria-describedby')
  })

  it('children va en el cuerpo y footer en el pie, alineado a la derecha', () => {
    render(<Abierto footer={<Button>Elegir otra hora</Button>}>Puedes cambiarla hasta 24 h antes.</Abierto>)
    expect(screen.getByText('Puedes cambiarla hasta 24 h antes.')).toHaveClass('text-dialog-font-size-body')
    expect(screen.getByRole('button', { name: 'Elegir otra hora' }).parentElement).toHaveClass('justify-end')
  })

  it('el cuerpo y el pie se montan al abrir y se desmontan al cerrar', () => {
    const { rerender } = render(
      <Dialog open={false} onClose={() => {}} title="Nota" footer={<Button>Guardar</Button>}>
        Cuerpo
      </Dialog>,
    )
    expect(screen.queryByText('Cuerpo')).not.toBeInTheDocument()
    rerender(
      <Dialog open onClose={() => {}} title="Nota" footer={<Button>Guardar</Button>}>
        Cuerpo
      </Dialog>,
    )
    expect(screen.getByText('Cuerpo')).toBeInTheDocument()
    rerender(
      <Dialog open={false} onClose={() => {}} title="Nota" footer={<Button>Guardar</Button>}>
        Cuerpo
      </Dialog>,
    )
    expect(screen.queryByText('Cuerpo')).not.toBeInTheDocument()
  })

  it('un elemento del cuerpo con autoFocus recibe el foco al abrir', () => {
    render(
      <Abierto footer={<Button autoFocus>Cancelar</Button>}>
        <p>¿Borrar esta nota?</p>
      </Abierto>,
    )
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus()
  })

  describe('onClose', () => {
    it('se llama al pulsar el botón de cerrar', async () => {
      const cerrar = vi.fn()
      render(<Abierto onClose={cerrar} />)
      await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
      expect(cerrar).toHaveBeenCalledOnce()
    })

    it('se llama cuando el navegador lo cierra (por ejemplo, con Esc)', () => {
      const cerrar = vi.fn()
      render(<Abierto onClose={cerrar} />)
      elDialogo().close()
      expect(cerrar).toHaveBeenCalledOnce()
    })

    it('se llama al pulsar fuera del panel, sobre el velo', () => {
      const cerrar = vi.fn()
      render(<Abierto onClose={cerrar} />)
      fireEvent.mouseDown(elDialogo())
      fireEvent.click(elDialogo())
      expect(cerrar).toHaveBeenCalledOnce()
    })

    it('no se llama al pulsar dentro del panel', () => {
      const cerrar = vi.fn()
      render(<Abierto onClose={cerrar}>Texto</Abierto>)
      fireEvent.mouseDown(screen.getByText('Texto'))
      fireEvent.click(screen.getByText('Texto'))
      expect(cerrar).not.toHaveBeenCalled()
    })

    it('no se llama si se arrastra desde dentro del panel y se suelta fuera', () => {
      const cerrar = vi.fn()
      render(<Abierto onClose={cerrar}>Texto</Abierto>)
      fireEvent.mouseDown(screen.getByText('Texto'))
      // Al soltar fuera, el navegador lanza el clic en el ancestro común: el <dialog>.
      fireEvent.click(elDialogo())
      expect(cerrar).not.toHaveBeenCalled()
    })
  })

  it.each<DialogSize>(['sm', 'md', 'lg'])('size="%s" cambia el ancho máximo del panel', (size) => {
    render(<Abierto size={size} />)
    expect(panel()).toHaveClass(`max-w-dialog-content-width-${size}`)
  })

  it('size es md por defecto', () => {
    render(<Abierto />)
    expect(panel()).toHaveClass('max-w-dialog-content-width-md')
  })

  it('pasa className y el resto de atributos al panel', () => {
    render(<Abierto className="text-center" data-testid="panel" />)
    expect(screen.getByTestId('panel')).toBe(panel())
    expect(panel()).toHaveClass('text-center')
  })
})
