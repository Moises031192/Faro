import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Switch } from './Switch'

const meta = {
  title: 'Componentes/Switch',
  component: Switch,
  tags: ['autodocs'],
  argTypes: {
    onCheckedChange: { action: 'onCheckedChange' },
  },
  args: {
    checked: true,
    label: 'Recordatorio de las 8:00',
  },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Toca los controles de abajo para probar cualquier combinación. El valor de
 * `checked` se cambia desde los controles: el interruptor no guarda su estado.
 */
export const Playground: Story = {}

export const Estados: Story = {
  render: () => (
    <div className="max-w-sm space-y-4">
      <Switch checked label="Encendido" />
      <Switch checked={false} label="Apagado" />
      <Switch checked disabled label="Encendido y bloqueado" />
      <Switch checked={false} disabled label="Apagado y bloqueado" />
    </div>
  ),
}

export const ConDescripcion: Story = {
  name: 'Con descripción',
  render: function Render() {
    const [activo, setActivo] = useState(true)
    return (
      <div className="max-w-sm">
        <Switch
          checked={activo}
          onCheckedChange={setActivo}
          label="Avisos de medicación"
          description="Te avisamos en el móvil a la hora de cada toma."
        />
      </div>
    )
  },
}

export const SinEtiqueta: Story = {
  name: 'Sin etiqueta visible',
  render: function Render() {
    const [activo, setActivo] = useState(false)
    return (
      <Switch
        checked={activo}
        onCheckedChange={setActivo}
        aria-label="Recordatorio de Omeprazol a las 8:00"
      />
    )
  },
}
