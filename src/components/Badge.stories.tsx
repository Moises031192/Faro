import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  IconAlertTriangle,
  IconCheck,
  IconClock,
} from '@tabler/icons-react'
import { Badge } from './Badge'
import { within } from 'storybook/test'
import { Button } from './Button'
import { empezarDesdeFuera, tabHasta } from '../stories/teclado'

const meta = {
  title: 'Componentes/Badge',
  component: Badge,
  tags: ['autodocs'],
  argTypes: {
    iconStart: { control: false },
  },
  args: {
    children: 'Al día',
  },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

/** Toca los controles de abajo para probar cualquier combinación. */
export const Playground: Story = {}

export const Variantes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-md">
      <Badge variant="neutral">Sin empezar</Badge>
      <Badge variant="info">Programado</Badge>
      <Badge variant="success">Al día</Badge>
      <Badge variant="warning">Caduca pronto</Badge>
      <Badge variant="error">Fuera de rango</Badge>
    </div>
  ),
}

export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="flex flex-wrap items-center gap-space-md">
      <Badge size="sm" variant="success">
        Pequeña
      </Badge>
      <Badge size="md" variant="success">
        Mediana
      </Badge>
    </div>
  ),
}

export const ConIcono: Story = {
  name: 'Con icono',
  render: () => (
    <div className="flex flex-wrap items-center gap-space-md">
      <Badge variant="success" iconStart={IconCheck}>
        Al día
      </Badge>
      <Badge variant="warning" iconStart={IconAlertTriangle}>
        Caduca pronto
      </Badge>
      <Badge variant="info" iconStart={IconClock}>
        En 3 días
      </Badge>
    </div>
  ),
}

/**
 * Prueba de teclado: la etiqueta no es pulsable, así que Tab no se para en ella. Pasa
 * directamente del botón de antes al de después.
 */
export const Teclado: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-md">
      <Button variant="secondary">Antes</Button>
      <Badge variant="success">Al día</Badge>
      <Badge variant="warning">Caduca pronto</Badge>
      <Button variant="secondary">Después</Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const lienzo = within(canvasElement)
    empezarDesdeFuera()
    await tabHasta(lienzo.getByRole('button', { name: 'Antes' }))
    await tabHasta(lienzo.getByRole('button', { name: 'Después' }))
  },
}
