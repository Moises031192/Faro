import type { Meta, StoryObj } from '@storybook/react-vite'
import { within } from 'storybook/test'
import { empezarDesdeFuera, tabHasta } from '../stories/teclado'
import { Textarea } from '@/components'

const meta = {
  title: 'Componentes/Textarea',
  component: Textarea,
  tags: ['autodocs'],
  args: {
    label: 'Notas de la consulta',
    placeholder: 'Qué te ha dicho el médico, qué tienes que hacer…',
  },
  decorators: [
    (Story) => (
      <div className="max-w-content-width-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Textarea>

export default meta
// Con typeof Textarea y no typeof meta: sus props cambian según haya etiqueta visible
// (label) o no (aria-label), y así cada historia puede usar cualquiera de las dos.
type Story = StoryObj<typeof Textarea>

/** Toca los controles de abajo para probar cualquier combinación. */
export const Playground: Story = {}

export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="space-y-space-lg">
      <Textarea size="sm" rows={2} label="Pequeño" placeholder="Cómo te encuentras hoy" />
      <Textarea size="md" rows={2} label="Mediano" placeholder="Cómo te encuentras hoy" />
      <Textarea size="lg" rows={2} label="Grande" placeholder="Cómo te encuentras hoy" />
    </div>
  ),
}

export const ConAyuda: Story = {
  name: 'Con ayuda',
  args: {
    label: 'Mensaje para tu médico',
    placeholder: 'Escribe tu pregunta',
    hint: 'Te responderá en un plazo de 48 horas.',
  },
}

export const ConError: Story = {
  name: 'Con error',
  args: {
    label: 'Motivo de la cita',
    defaultValue: 'Dolor',
    errorMessage: 'Cuéntanos un poco más: al menos 20 letras.',
  },
}

/**
 * Sin etiqueta visible: solo cuando el diseño no tiene sitio para ella. El nombre va en
 * `aria-label`; el lector lo lee aunque no se vea.
 */
export const SinEtiquetaVisible: Story = {
  name: 'Sin etiqueta visible',
  args: {
    label: undefined,
    'aria-label': 'Cómo te encuentras hoy',
    placeholder: 'Cómo te encuentras hoy',
  },
}

export const Desactivado: Story = {
  args: {
    label: 'Notas del médico',
    defaultValue: 'Solo el médico puede cambiar estas notas.',
    disabled: true,
  },
}

/**
 * Prueba de teclado: Tab recorre los campos en orden y en cada uno se ve el anillo doble.
 * El desactivado se salta.
 */
export const Teclado: Story = {
  render: () => (
    <div className="space-y-space-lg">
      <Textarea label="Síntomas" rows={2} />
      <Textarea label="Notas del médico" rows={2} disabled />
      <Textarea label="Preguntas" rows={2} errorMessage="Escribe al menos una pregunta." />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const lienzo = within(canvasElement)
    empezarDesdeFuera()
    for (const nombre of ['Síntomas', 'Preguntas']) {
      await tabHasta(lienzo.getByLabelText(nombre))
    }
  },
}
