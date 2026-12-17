import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Switch, type SwitchProps } from './Switch'

/** El interruptor es controlado: este envoltorio guarda si está encendido. */
function SwitchConEstado(props: SwitchProps) {
  const [checked, setChecked] = useState(props.checked)
  return (
    <Switch
      {...props}
      checked={checked}
      onChange={(valor) => {
        setChecked(valor)
        props.onChange(valor)
      }}
    />
  )
}

const meta = {
  title: 'Componentes/Switch',
  component: Switch,
  tags: ['autodocs'],
  args: {
    label: 'Avisarme de cada toma',
    checked: true,
    onChange: fn(),
  },
  render: (args) => <SwitchConEstado {...args} />,
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

/** Toca los controles de abajo para probar cualquier combinación. */
export const Playground: Story = {}

export const Estados: Story = {
  render: () => (
    <div className="space-y-4">
      <SwitchConEstado label="Encendido" checked onChange={fn()} />
      <SwitchConEstado label="Apagado" checked={false} onChange={fn()} />
      <SwitchConEstado
        label="Encendido y desactivado"
        checked
        disabled
        onChange={fn()}
      />
      <SwitchConEstado
        label="Apagado y desactivado"
        checked={false}
        disabled
        onChange={fn()}
      />
    </div>
  ),
}

export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="space-y-4">
      <SwitchConEstado label="Pequeño" size="sm" checked onChange={fn()} />
      <SwitchConEstado label="Mediano" size="md" checked onChange={fn()} />
    </div>
  ),
}

export const ConDescripcion: Story = {
  name: 'Con descripción',
  args: {
    label: 'Recordatorio de Omeprazol',
    description: 'Todos los días a las 8:00',
  },
}

/**
 * Cuando la etiqueta ya se ve en otro sitio, `hideLabel` la quita de la
 * pantalla pero la sigue leyendo en voz alta.
 */
export const EtiquetaOculta: Story = {
  name: 'Etiqueta oculta',
  args: {
    label: 'Recordatorio de Omeprazol a las 8:00',
    hideLabel: true,
  },
}
