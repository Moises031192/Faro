import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Switch, type SwitchProps } from './Switch'

/** El interruptor no guarda su estado: este envoltorio lo hace por él. */
function ConEstado(props: SwitchProps) {
  const [checked, setChecked] = useState(props.checked)
  return <Switch {...props} checked={checked} onCheckedChange={setChecked} />
}

const meta: Meta<typeof Switch> = {
  title: 'Componentes/Switch',
  component: Switch,
  tags: ['autodocs'],
  args: {
    checked: true,
    onCheckedChange: () => {},
    label: 'Omeprazol 20 mg',
    description: '08:00 · 1 comprimido en ayunas',
  },
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof Switch>

/** Toca los controles de abajo para probar cualquier combinación. */
export const Playground: Story = {
  render: (args) => <ConEstado {...args} />,
}

export const Estados: Story = {
  render: () => (
    <div className="space-y-4">
      <ConEstado checked label="Encendido" onCheckedChange={() => {}} />
      <ConEstado checked={false} label="Apagado" onCheckedChange={() => {}} />
      <ConEstado
        checked
        disabled
        label="Desactivado y encendido"
        onCheckedChange={() => {}}
      />
      <ConEstado
        checked={false}
        disabled
        label="Desactivado y apagado"
        onCheckedChange={() => {}}
      />
    </div>
  ),
}

export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="space-y-4">
      <ConEstado checked size="sm" label="Pequeño" onCheckedChange={() => {}} />
      <ConEstado checked size="md" label="Mediano" onCheckedChange={() => {}} />
    </div>
  ),
}

/** Sin etiqueta visible hace falta aria-label para los lectores de pantalla. */
export const SinEtiqueta: Story = {
  name: 'Sin etiqueta',
  render: () => (
    <ConEstado
      checked
      aria-label="Recordatorio de Omeprazol"
      onCheckedChange={() => {}}
    />
  ),
}
