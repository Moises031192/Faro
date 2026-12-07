import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  IconCalendarEvent,
  IconChevronDown,
  IconChevronRight,
  IconDotsVertical,
  IconDownload,
  IconFilter,
  IconPencil,
  IconPlus,
  IconTrash,
} from '@tabler/icons-react'
import { expect, fn, userEvent, within } from 'storybook/test'
import { empezarDesdeFuera, tabHasta } from '../stories/teclado'
import { Button } from '@/components'

const meta = {
  title: 'Componentes/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    // Los iconos son componentes, no valores que se puedan elegir en un menú.
    iconStart: { control: false },
    iconEnd: { control: false },
  },
  args: {
    children: 'Guardar',
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

/** Toca los controles de abajo para probar cualquier combinación. */
export const Playground: Story = {}

export const Variantes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-md">
      <Button variant="primary">Guardar</Button>
      <Button variant="secondary">Cancelar</Button>
      <Button variant="ghost">Ver más</Button>
      <Button variant="error" iconStart={IconTrash}>
        Eliminar
      </Button>
    </div>
  ),
}

export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="flex flex-wrap items-center gap-space-md">
      <Button size="sm" iconStart={IconPlus}>
        Pequeño
      </Button>
      <Button size="md" iconStart={IconPlus}>
        Mediano
      </Button>
      <Button size="lg" iconStart={IconPlus}>
        Grande
      </Button>
    </div>
  ),
}

export const IconoDelante: Story = {
  name: 'Icono delante (iconStart)',
  render: () => (
    <div className="flex flex-wrap items-center gap-space-md">
      <Button iconStart={IconDownload}>Descargar PDF</Button>
      <Button variant="secondary" iconStart={IconPlus}>
        Añadir cita
      </Button>
    </div>
  ),
}

export const IconoDetras: Story = {
  name: 'Icono detrás (iconEnd)',
  render: () => (
    <div className="flex flex-wrap items-center gap-space-md">
      <Button iconEnd={IconChevronRight}>Siguiente</Button>
      <Button variant="secondary" iconEnd={IconChevronDown}>
        Ver opciones
      </Button>
    </div>
  ),
}

/**
 * Un icono a cada lado del texto. Útil cuando el de delante dice de qué
 * trata el botón y el de detrás, qué va a pasar al pulsarlo.
 */
export const DosIconos: Story = {
  name: 'Dos iconos',
  render: () => (
    <div className="flex flex-wrap items-center gap-space-md">
      <Button iconStart={IconCalendarEvent} iconEnd={IconChevronRight}>
        Próxima cita
      </Button>
      <Button
        variant="secondary"
        iconStart={IconFilter}
        iconEnd={IconChevronDown}
      >
        Filtrar análisis
      </Button>
      <Button
        variant="ghost"
        size="sm"
        iconStart={IconDownload}
        iconEnd={IconChevronDown}
      >
        Exportar
      </Button>
    </div>
  ),
}

/**
 * Sin texto, el botón se vuelve cuadrado. Como no hay nada que leer en voz
 * alta, `aria-label` es obligatorio: TypeScript da error si falta.
 */
export const SoloIcono: Story = {
  name: 'Solo icono',
  render: () => (
    <div className="flex flex-wrap items-center gap-space-md">
      <Button iconStart={IconPlus} aria-label="Añadir medicación" />
      <Button variant="secondary" iconStart={IconPencil} aria-label="Editar" />
      <Button
        variant="ghost"
        iconStart={IconDotsVertical}
        aria-label="Más opciones"
      />
      <Button variant="error" iconStart={IconTrash} aria-label="Eliminar" />
    </div>
  ),
}

export const SoloIconoTamanos: Story = {
  name: 'Solo icono · tamaños',
  render: () => (
    <div className="flex flex-wrap items-center gap-space-md">
      <Button size="sm" iconStart={IconPlus} aria-label="Añadir (pequeño)" />
      <Button size="md" iconStart={IconPlus} aria-label="Añadir (mediano)" />
      <Button size="lg" iconStart={IconPlus} aria-label="Añadir (grande)" />
    </div>
  ),
}

export const Estados: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-space-md">
      <Button isLoading>Guardando</Button>
      <Button disabled>Desactivado</Button>
      <Button variant="secondary" disabled>
        Desactivado
      </Button>
      <Button isLoading iconStart={IconPlus} aria-label="Guardando" />
    </div>
  ),
}

export const AnchoCompleto: Story = {
  name: 'Ancho completo',
  render: () => (
    <div className="max-w-content-width-sm">
      <Button fullWidth iconStart={IconPlus}>
        Añadir medicación
      </Button>
    </div>
  ),
}

/**
 * Prueba de teclado: Tab recorre los botones en orden y en cada uno se ve el anillo
 * doble. Enter y Espacio lo pulsan. El desactivado se salta, y el que está cargando se
 * puede enfocar (así no se pierde el foco al pulsarlo) pero no responde.
 */
export const Teclado: Story = {
  args: { onClick: fn() },
  render: (args) => (
    <div className="flex flex-wrap items-center gap-space-md">
      <Button onClick={args.onClick}>Guardar</Button>
      <Button variant="secondary">Cancelar</Button>
      <Button variant="ghost">Ver más</Button>
      <Button variant="error">Borrar</Button>
      <Button iconStart={IconPencil} aria-label="Editar" variant="secondary" />
      <Button disabled>Desactivado</Button>
      <Button isLoading onClick={args.onClick}>
        Guardando
      </Button>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const lienzo = within(canvasElement)
    empezarDesdeFuera()

    const guardar = lienzo.getByRole('button', { name: 'Guardar' })
    await tabHasta(guardar)
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    await expect(args.onClick).toHaveBeenCalledTimes(2)

    await tabHasta(lienzo.getByRole('button', { name: 'Cancelar' }))
    await tabHasta(lienzo.getByRole('button', { name: 'Ver más' }))
    await tabHasta(lienzo.getByRole('button', { name: 'Borrar' }))
    await tabHasta(lienzo.getByRole('button', { name: 'Editar' }))
    // El desactivado no recibe el foco: el siguiente Tab va al que está cargando, que
    // avisa al lector de pantalla de que está cargando.
    await tabHasta(lienzo.getByRole('button', { name: 'Guardando (cargando)' }))
    await userEvent.keyboard('{Enter}')
    await expect(args.onClick).toHaveBeenCalledTimes(2)
  },
}
