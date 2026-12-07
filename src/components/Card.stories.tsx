import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  IconCalendarEvent,
  IconDownload,
  IconFlask,
  IconPill,
} from '@tabler/icons-react'
import { Badge } from './Badge'
import { Button } from './Button'
import { Card } from './Card'
import { expect, fn, userEvent, within } from 'storybook/test'
import { empezarDesdeFuera, tabHasta } from '../stories/teclado'

const meta = {
  title: 'Componentes/Card',
  component: Card,
  tags: ['autodocs'],
  argTypes: {
    iconStart: { control: false },
    action: { control: false },
    footer: { control: false },
  },
  args: {
    title: 'Omeprazol 20 mg',
    description: '1 comprimido en ayunas',
    children: 'Quedan 12 comprimidos.',
  },
  decorators: [
    (Story) => (
      <div className="max-w-content-width-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Card>

export default meta
// Con typeof Card y no typeof meta: las props de Card cambian según «interactive», y así
// cada historia puede elegir si la tarjeta es fija o pulsable.
type Story = StoryObj<typeof Card>

/** Toca los controles de abajo para probar cualquier combinación. */
export const Playground: Story = {}

export const Completa: Story = {
  render: () => (
    <Card
      iconStart={IconPill}
      title="Omeprazol 20 mg"
      description="1 comprimido en ayunas"
      action={<Badge variant="success">Al día</Badge>}
      footer={
        <div className="flex items-center justify-between">
          <span className="text-caption text-text-neutral-subtle">
            Próxima toma: mañana, 8:00
          </span>
          <Button size="sm" variant="ghost">
            Ver receta
          </Button>
        </div>
      }
    >
      <p className="text-body text-text-neutral-subtle">
        Recetado por Dra. Lucía Marín el 4 de marzo. Quedan 12 comprimidos.
      </p>
    </Card>
  ),
}

export const SoloContenido: Story = {
  name: 'Solo contenido',
  render: () => (
    <Card>
      <p className="text-body text-text-neutral-subtle">
        Una tarjeta sin cabecera ni pie: solo lo que le pases dentro.
      </p>
    </Card>
  ),
}

export const SinPie: Story = {
  name: 'Sin pie',
  render: () => (
    <Card
      iconStart={IconFlask}
      title="Análisis de sangre"
      description="Realizado el 2 de noviembre"
      action={<Badge variant="warning">2 valores a revisar</Badge>}
    >
      <p className="text-body text-text-neutral-subtle">
        Colesterol y vitamina D fuera del rango de referencia.
      </p>
    </Card>
  ),
}

export const ConPie: Story = {
  name: 'Con pie',
  render: () => (
    <Card
      iconStart={IconFlask}
      title="Análisis de sangre"
      description="Realizado el 2 de noviembre"
      footer={
        <Button size="sm" variant="secondary" iconStart={IconDownload}>
          Descargar PDF
        </Button>
      }
    >
      <p className="text-body text-text-neutral-subtle">
        Todos los valores dentro del rango de referencia.
      </p>
    </Card>
  ),
}

/**
 * Con `interactive`, el título pasa a ser un botón (`onClick`) o un enlace (`href`) que
 * cubre toda la tarjeta: se pulsa con el ratón o con Tab + Enter.
 */
export const Pulsable: Story = {
  render: () => (
    <Card
      iconStart={IconCalendarEvent}
      title="Revisión dental"
      description="Jueves 12, a las 17:30"
      interactive
      onClick={fn()}
    >
      <p className="text-body text-text-neutral-subtle">
        Clínica Sanz · Calle Mayor 14. Pasa el ratón por encima o llega con Tab.
      </p>
    </Card>
  ),
}

/**
 * Prueba de teclado: Tab llega a la tarjeta pulsable (el anillo doble rodea la tarjeta
 * entera), Enter y Espacio la pulsan, y después llega por separado a su acción y a su
 * pie. La tarjeta que es un enlace también se alcanza.
 */
export const Teclado: Story = {
  args: { onClick: fn() },
  render: (args) => (
    <div className="space-y-space-lg">
      <Card
        iconStart={IconCalendarEvent}
        title="Revisión dental"
        description="Jueves 12, a las 17:30"
        interactive
        onClick={args.onClick!}
        action={
          <Button size="sm" variant="ghost">
            Cambiar
          </Button>
        }
        footer={
          <Button size="sm" variant="secondary">
            Cómo llegar
          </Button>
        }
      >
        <p className="text-body text-text-neutral-subtle">Clínica Sanz · Calle Mayor 14.</p>
      </Card>
      <Card
        iconStart={IconFlask}
        title="Análisis de sangre"
        description="2 de noviembre"
        interactive
        href="#analisis"
      />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const lienzo = within(canvasElement)
    empezarDesdeFuera()

    const tarjeta = lienzo.getByRole('button', { name: 'Revisión dental' })
    // El anillo se dibuja en el ::after que cubre toda la tarjeta.
    await tabHasta(tarjeta, { pseudo: '::after' })
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    await expect(args.onClick).toHaveBeenCalledTimes(2)

    await tabHasta(lienzo.getByRole('button', { name: 'Cambiar' }))
    await tabHasta(lienzo.getByRole('button', { name: 'Cómo llegar' }))
    await tabHasta(lienzo.getByRole('link', { name: 'Análisis de sangre' }), { pseudo: '::after' })
  },
}
