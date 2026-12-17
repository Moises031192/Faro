import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Switch, type SwitchProps } from './Switch'

/** El interruptor no guarda estado propio: estas historias lo guardan por él. */
function ConEstado(props: SwitchProps) {
  const [encendido, setEncendido] = useState(props.checked)
  return (
    <Switch
      {...props}
      checked={encendido}
      onCheckedChange={(valor) => {
        setEncendido(valor)
        props.onCheckedChange?.(valor)
      }}
    />
  )
}

const meta = {
  title: 'Componentes/Switch',
  component: Switch,
  tags: ['autodocs'],
  args: {
    checked: true,
    label: 'Recordatorio de las 8:00',
    hint: 'Te avisamos cuando toque la toma.',
  },
  render: (args) => <ConEstado {...args} />,
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

/** Toca los controles de abajo para probar cualquier combinación. */
export const Playground: Story = {}

export const Estados: Story = {
  render: () => (
    <div className="max-w-sm space-y-4">
      <ConEstado checked label="Encendido" />
      <ConEstado checked={false} label="Apagado" />
      <ConEstado checked disabled label="Desactivado y encendido" />
      <ConEstado checked={false} disabled label="Desactivado y apagado" />
    </div>
  ),
}

export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="flex items-center gap-4">
      <ConEstado checked size="sm" aria-label="Pequeño" />
      <ConEstado checked size="md" aria-label="Mediano" />
    </div>
  ),
}

export const SinEtiqueta: Story = {
  name: 'Sin etiqueta',
  render: () => (
    <ConEstado checked aria-label="Recordatorio de Omeprazol a las 8:00" />
  ),
}
