import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Toast } from './Toast'
import { Button } from './Button'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { empezarDesdeFuera, tabHasta } from '../stories/teclado'

const meta = {
  title: 'Componentes/Toast',
  component: Toast,
  tags: ['autodocs'],
  argTypes: {
    action: { control: false },
    onClose: { control: false },
  },
  args: {
    open: true,
    title: 'Nota guardada',
    description: 'La encontrarás en tus notas de la consulta.',
    variant: 'success',
    duration: null,
  },
} satisfies Meta<typeof Toast>

export default meta
type Story = StoryObj<typeof meta>

/** Toca los controles de abajo para probar cualquier combinación. */
export const Playground: Story = {}

export const Variantes: Story = {
  render: () => (
    <div className="space-y-space-md">
      <Toast open variant="neutral" title="Tienes un mensaje nuevo" description="De la Dra. Lucía Marín." />
      <Toast open variant="info" title="Cita programada" description="Revisión dental, jueves 12 a las 17:30." />
      <Toast open variant="success" title="Nota guardada" />
      <Toast open variant="warning" title="Tu receta caduca pronto" description="Pide una nueva antes del día 20." />
      <Toast open variant="error" title="No se ha podido guardar" description="Revisa tu conexión y vuelve a intentarlo." />
    </div>
  ),
}

/** Con una acción, el aviso no se cierra solo: la persona necesita tiempo para usarla. */
export const ConAccion: Story = {
  name: 'Con acción',
  render: () => (
    <Toast
      open
      variant="neutral"
      title="Cita cancelada"
      description="Revisión dental, jueves 12."
      action={
        <Button variant="secondary" size="sm">
          Deshacer
        </Button>
      }
      onClose={() => {}}
    />
  ),
}

/**
 * Así se usa en una pantalla: Toast se queda montado y se abre con `open`. Se cierra solo
 * a los 5 segundos (la cuenta atrás se para con el ratón encima o con el foco dentro), con
 * su botón de cerrar o con Esc.
 */
export const SeCierraSolo: Story = {
  name: 'Se cierra solo',
  render: () => {
    function Ejemplo() {
      const [abierto, setAbierto] = useState(false)
      return (
        <div className="space-y-space-md">
          <Button onClick={() => setAbierto(true)}>Guardar nota</Button>
          <Toast open={abierto} onClose={() => setAbierto(false)} variant="success" title="Nota guardada" />
        </div>
      )
    }
    return <Ejemplo />
  },
}

/**
 * Prueba de teclado: el aviso no se lleva el foco al aparecer. Con Tab se llega a su
 * acción y a su botón de cerrar, con el anillo doble, y Esc lo cierra.
 */
export const Teclado: Story = {
  render: () => {
    function Ejemplo() {
      const [abierto, setAbierto] = useState(false)
      const cerrar = () => setAbierto(false)
      return (
        <div className="space-y-space-md">
          <Button onClick={() => setAbierto(true)}>Cancelar cita</Button>
          <Toast
            open={abierto}
            onClose={cerrar}
            title="Cita cancelada"
            action={
              <Button variant="secondary" size="sm" onClick={cerrar}>
                Deshacer
              </Button>
            }
          />
        </div>
      )
    }
    return <Ejemplo />
  },
  play: async ({ canvasElement }) => {
    const lienzo = within(canvasElement)
    const abrir = lienzo.getByRole('button', { name: 'Cancelar cita' })
    empezarDesdeFuera()
    await tabHasta(abrir)
    await userEvent.keyboard('{Enter}')

    await lienzo.findByText('Cita cancelada')
    // El foco no se mueve al aparecer el aviso.
    await expect(abrir).toHaveFocus()

    await tabHasta(lienzo.getByRole('button', { name: 'Deshacer' }))
    await tabHasta(lienzo.getByRole('button', { name: 'Cerrar aviso' }))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(lienzo.queryByText('Cita cancelada')).not.toBeInTheDocument())
  },
}
