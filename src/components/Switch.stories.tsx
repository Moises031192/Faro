import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { comprobarAnillo, empezarDesdeFuera, tabHasta } from '../stories/teclado'
import { Switch, type SwitchProps } from '@/components'

/** Hace de pantalla: guarda si está activado y lo cambia en onChange. */
function ConEstado({ checked, onChange, ...resto }: SwitchProps) {
  const [activado, setActivado] = useState(checked)
  return (
    <Switch
      {...resto}
      checked={activado}
      onChange={(evento) => {
        setActivado(evento.target.checked)
        onChange?.(evento)
      }}
    />
  )
}

const meta = {
  title: 'Componentes/Switch',
  component: Switch,
  tags: ['autodocs'],
  args: {
    label: 'Recordatorios de medicación',
    checked: true,
    onChange: fn(),
  },
  // Con «key», cambiar checked en los controles vuelve a empezar desde ese valor.
  render: (args) => <ConEstado key={String(args.checked)} {...args} />,
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

/** Púlsalo para cambiarlo, o toca los controles de abajo. */
export const Playground: Story = {}

export const Activado: Story = {
  name: 'Activado (checked)',
}

export const SinActivar: Story = {
  name: 'Sin activar',
  args: { checked: false },
}

/**
 * Pasa el ratón por encima del interruptor o de su texto: la pista se oscurece un paso,
 * esté activada o no. El navegador solo lo pinta con un ratón de verdad.
 */
export const Hover: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-space-md">
      <ConEstado label="Avisos de citas" checked={false} />
      <ConEstado label="Recordatorios de medicación" checked />
    </div>
  ),
}

/** No responde, y la bolita sigue diciendo si la opción estaba activada. */
export const Desactivado: Story = {
  name: 'Desactivado (disabled)',
  render: () => (
    <div className="flex flex-col items-start gap-space-md">
      <ConEstado label="Avisos por correo" checked={false} disabled />
      <ConEstado label="Resumen semanal" checked disabled />
    </div>
  ),
}

/**
 * Prueba de teclado: Tab recorre los interruptores en orden, se salta el desactivado y en
 * cada uno se ve el anillo doble alrededor de la pista. Espacio lo cambia y Enter no.
 */
export const Teclado: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-space-md">
      <ConEstado label="Recordatorios de medicación" checked={false} onChange={args.onChange} />
      <ConEstado label="Avisos por correo" checked={false} disabled />
      <ConEstado label="Avisos de citas" checked />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const lienzo = within(canvasElement)
    const medicacion = lienzo.getByRole('switch', { name: 'Recordatorios de medicación' })
    const citas = lienzo.getByRole('switch', { name: 'Avisos de citas' })
    // El <input> es transparente: el anillo lo dibuja la pista que lo rodea.
    const pista = (interruptor: HTMLElement) => ({ dibujo: interruptor.parentElement! })

    empezarDesdeFuera()
    await tabHasta(medicacion, pista(medicacion))
    await expect(medicacion).not.toBeChecked()
    await userEvent.keyboard(' ')
    await expect(medicacion).toBeChecked()
    await expect(args.onChange).toHaveBeenCalledOnce()
    // El foco no se mueve al cambiarlo.
    await expect(medicacion).toHaveFocus()
    await comprobarAnillo(medicacion, pista(medicacion))
    await userEvent.keyboard('{Enter}')
    await expect(medicacion).toBeChecked()

    await tabHasta(citas, pista(citas))
    await userEvent.keyboard(' ')
    await expect(citas).not.toBeChecked()

    await userEvent.tab({ shift: true })
    await expect(medicacion).toHaveFocus()
  },
}
