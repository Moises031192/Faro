import { useState, type ComponentProps, type ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconTrash } from '@tabler/icons-react'
import { Dialog } from './Dialog'
import { Button } from './Button'
import { Textarea } from './Textarea'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { comprobarAnillo, empezarDesdeFuera, tabHasta } from '../stories/teclado'

type Props = ComponentProps<typeof Dialog>

/**
 * Dialog lo controla la pantalla con `open` y `onClose`. En las historias, este botón
 * hace de pantalla: lo abre, y el diálogo pide cerrarse con onClose.
 */
function ConBoton({
  textoBoton = 'Abrir diálogo',
  pie,
  ...props
}: Partial<Props> & { textoBoton?: string; pie?: (cerrar: () => void) => ReactNode }) {
  const [abierto, setAbierto] = useState(false)
  const cerrar = () => setAbierto(false)
  return (
    <>
      <Button variant="secondary" onClick={() => setAbierto(true)}>
        {textoBoton}
      </Button>
      <Dialog title="Título" {...props} footer={pie?.(cerrar)} open={abierto} onClose={cerrar} />
    </>
  )
}

const meta = {
  title: 'Componentes/Dialog',
  component: Dialog,
  tags: ['autodocs'],
  argTypes: {
    open: { control: false },
    onClose: { control: false },
    children: { control: false },
    footer: { control: false },
  },
  args: {
    // La historia los sustituye por su propio estado (ConBoton); están para TypeScript.
    open: false,
    onClose: fn(),
    title: 'Cambiar la cita',
    description: 'Revisión dental · Jueves 12, a las 17:30',
    size: 'md',
  },
  render: (args) => (
    <ConBoton
      {...args}
      pie={(cerrar) => (
        <>
          <Button variant="ghost" onClick={cerrar}>
            Cancelar
          </Button>
          <Button onClick={cerrar}>Elegir otra hora</Button>
        </>
      )}
    >
      <p>Puedes cambiarla hasta 24 horas antes. Después, llama a la clínica.</p>
    </ConBoton>
  ),
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

/** Pulsa el botón para abrirlo y prueba los controles de abajo. */
export const Playground: Story = {}

/**
 * Una acción que no se puede deshacer: el foco empieza en «Cancelar» (`autoFocus`) y la
 * confirmación usa la variante `error`.
 */
export const Confirmacion: Story = {
  name: 'Confirmación',
  render: () => {
    function Ejemplo() {
      const [abierto, setAbierto] = useState(false)
      const cerrar = () => setAbierto(false)
      return (
        <>
          <Button variant="error" iconStart={IconTrash} onClick={() => setAbierto(true)}>
            Borrar nota
          </Button>
          <Dialog
            open={abierto}
            onClose={cerrar}
            size="sm"
            title="¿Borrar esta nota?"
            description="Se borrará para siempre y no se puede recuperar."
            footer={
              <>
                <Button variant="secondary" autoFocus onClick={cerrar}>
                  Cancelar
                </Button>
                <Button variant="error" onClick={cerrar}>
                  Borrar nota
                </Button>
              </>
            }
          />
        </>
      )
    }
    return <Ejemplo />
  },
}

export const ConFormulario: Story = {
  name: 'Con formulario',
  render: () => {
    function Ejemplo() {
      const [abierto, setAbierto] = useState(false)
      const cerrar = () => setAbierto(false)
      return (
        <>
          <Button onClick={() => setAbierto(true)}>Añadir nota</Button>
          <Dialog
            open={abierto}
            onClose={cerrar}
            title="Nueva nota"
            description="Solo la ves tú."
            footer={
              <>
                <Button variant="ghost" onClick={cerrar}>
                  Cancelar
                </Button>
                <Button type="submit" form="nota-nueva">
                  Guardar nota
                </Button>
              </>
            }
          >
            <form
              id="nota-nueva"
              onSubmit={(evento) => {
                evento.preventDefault()
                cerrar()
              }}
            >
              <Textarea label="Nota" autoFocus placeholder="Qué quieres recordar" />
            </form>
          </Dialog>
        </>
      )
    }
    return <Ejemplo />
  },
}

/** Si el contenido no cabe en la pantalla, el panel se desplaza por dentro. */
export const TextoLargo: Story = {
  name: 'Texto largo',
  args: {
    size: 'lg',
    title: 'Cómo preparar el análisis de sangre',
    description: 'Lee esto el día antes.',
  },
  render: (args) => (
    <ConBoton {...args} textoBoton="Ver instrucciones" pie={(cerrar) => <Button onClick={cerrar}>Entendido</Button>}>
      <div className="space-y-space-md">
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i}>
            Paso {i + 1}. No comas nada en las 8 horas anteriores. Puedes beber agua. Si tomas
            medicación por la mañana, pregunta a tu médico si debes esperar a después del
            análisis.
          </p>
        ))}
      </div>
    </ConBoton>
  ),
}

/**
 * Prueba de teclado: Tab llega al botón que lo abre y Enter lo abre. El foco entra en el
 * diálogo (en el botón de cerrar, el primero), Tab recorre sus botones con el anillo doble,
 * y al cerrarlo con el teclado el foco vuelve al botón que lo abrió. Esc lo cierra el
 * propio navegador, que el teclado simulado de la prueba no puede pulsar: se prueba a mano.
 */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const lienzo = within(canvasElement)
    // El diálogo abierto está en la capa superior de la página, pero dentro del lienzo.
    const abrir = lienzo.getByRole('button', { name: 'Abrir diálogo' })
    empezarDesdeFuera()
    await tabHasta(abrir)
    await userEvent.keyboard('{Enter}')

    const dialogo = await lienzo.findByRole('dialog', { name: 'Cambiar la cita' })
    await waitFor(() => expect(dialogo).toHaveAttribute('open'))
    const enDialogo = within(dialogo)
    const cerrar = enDialogo.getByRole('button', { name: 'Cerrar' })
    await expect(cerrar).toHaveFocus()

    await tabHasta(enDialogo.getByRole('button', { name: 'Cancelar' }))
    await tabHasta(enDialogo.getByRole('button', { name: 'Elegir otra hora' }))

    // Vuelve al botón de cerrar y lo pulsa con Enter.
    cerrar.focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(dialogo).not.toHaveAttribute('open'))
    await expect(abrir).toHaveFocus()
    await comprobarAnillo(abrir)
  },
}
