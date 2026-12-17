import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Switch } from './Switch'

// Se anota el tipo en vez de usar `satisfies` porque las props son una unión
// (con etiqueta o con aria-label) y Storybook no sabe deducirla.
const meta: Meta<typeof Switch> = {
  title: 'Componentes/Switch',
  component: Switch,
  tags: ['autodocs'],
  args: {
    label: 'Recordatorio de las 8:00',
    description: 'Omeprazol 20 mg · 1 comprimido en ayunas',
    checked: true,
    onCheckedChange: () => {},
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
  // El interruptor no guarda su estado: aquí lo guarda la propia historia
  // para que se pueda pulsar y ver el cambio.
  render: function Render(args) {
    const [encendido, setEncendido] = useState(args.checked)
    return (
      <Switch {...args} checked={encendido} onCheckedChange={setEncendido} />
    )
  },
}

export default meta
type Story = StoryObj<typeof Switch>

/** Toca los controles de abajo para probar cualquier combinación. */
export const Playground: Story = {}

export const Apagado: Story = {
  args: { checked: false },
}

export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="flex items-center gap-4">
      <Switch size="sm" checked onCheckedChange={() => {}} aria-label="Pequeño" />
      <Switch size="md" checked onCheckedChange={() => {}} aria-label="Mediano" />
    </div>
  ),
}

/**
 * Sin etiqueta visible, `aria-label` es obligatorio: TypeScript da error si
 * falta.
 */
export const SinEtiqueta: Story = {
  name: 'Sin etiqueta',
  args: {
    label: undefined,
    description: undefined,
    'aria-label': 'Avisos de medicación',
  },
}

export const Desactivado: Story = {
  args: { disabled: true },
}
