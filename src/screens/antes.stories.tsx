import type { Meta, StoryObj } from '@storybook/react-vite'
import { userEvent, within } from 'storybook/test'
import { empezarDesdeFuera, tabHasta } from '../stories/teclado'
import AssistantScreen from './antes'

// La pantalla de antes de las reglas (docs/audit.md), con las mismas pruebas que cualquier otra.
const meta = {
  title: 'Pantallas/Asistente (antes)',
  component: AssistantScreen,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof AssistantScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Conversacion: Story = { name: 'Conversación' }

export const Vacia: Story = {
  name: 'Vacía',
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Vaciar conversación' }))
  },
}

/**
 * Prueba de teclado: Tab recorre lo pulsable en el orden en que se lee, y en cada parada se
 * ve el anillo doble. El botón de enviar se salta hasta que hay algo escrito.
 */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const lienzo = within(canvasElement)
    const campo = lienzo.getByRole('textbox', { name: 'Escribe tu mensaje' })
    empezarDesdeFuera()
    await tabHasta(lienzo.getByRole('button', { name: 'Vaciar conversación' }))
    await tabHasta(campo, { dibujo: campo.parentElement! })
    await userEvent.keyboard('Hoy estoy mejor')
    await tabHasta(lienzo.getByRole('button', { name: 'Enviar mensaje' }))
    await userEvent.keyboard('{Enter}')
    await lienzo.findByText('Hoy estoy mejor')
  },
}
