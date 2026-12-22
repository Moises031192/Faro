import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconMail, IconSearch, IconUser } from '@tabler/icons-react'
import { within } from 'storybook/test'
import { empezarDesdeFuera, tabHasta } from '../stories/teclado'
import { Input } from '@/components'

const meta = {
  title: 'Componentes/Input',
  component: Input,
  tags: ['autodocs'],
  argTypes: {
    iconStart: { control: false },
  },
  args: {
    label: 'Nombre',
    placeholder: 'Escribe tu nombre',
  },
  decorators: [
    (Story) => (
      <div className="max-w-content-width-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Input>

export default meta
// Con typeof Input y no typeof meta: las props de Input cambian según haya etiqueta
// visible (label) o no (aria-label), y así cada historia puede usar cualquiera de las dos.
type Story = StoryObj<typeof Input>

/** Toca los controles de abajo para probar cualquier combinación. */
export const Playground: Story = {}

export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="space-y-space-lg">
      <Input size="sm" label="Pequeño" placeholder="1 comprimido" />
      <Input size="md" label="Mediano" placeholder="1 comprimido" />
      <Input size="lg" label="Grande" placeholder="1 comprimido" />
    </div>
  ),
}

/**
 * Sin etiqueta visible: solo cuando el diseño no tiene sitio para ella, como un buscador
 * con su icono. El nombre va en `aria-label`; el lector lo lee aunque no se vea.
 */
export const SinEtiquetaVisible: Story = {
  name: 'Sin etiqueta visible',
  render: () => (
    <Input aria-label="Buscar medicación" iconStart={IconSearch} placeholder="Ibuprofeno..." />
  ),
}

export const ConIcono: Story = {
  name: 'Con icono',
  render: () => (
    <div className="space-y-space-lg">
      <Input label="Nombre" iconStart={IconUser} placeholder="Tu nombre" />
      <Input
        label="Correo"
        type="email"
        iconStart={IconMail}
        placeholder="tu@correo.com"
      />
      <Input
        label="Buscar medicación"
        iconStart={IconSearch}
        placeholder="Ibuprofeno..."
      />
    </div>
  ),
}

export const ConAyuda: Story = {
  name: 'Con ayuda',
  args: {
    label: 'Correo',
    type: 'email',
    placeholder: 'tu@correo.com',
    hint: 'Lo usamos para avisarte de tus citas.',
  },
}

export const ConError: Story = {
  name: 'Con error',
  args: {
    label: 'Teléfono',
    defaultValue: '123',
    errorMessage: 'El teléfono debe tener 9 cifras.',
  },
}

export const Desactivado: Story = {
  args: {
    label: 'Historial',
    defaultValue: 'No editable',
    disabled: true,
  },
}

export const Estados: Story = {
  render: () => (
    <div className="space-y-space-lg">
      <Input label="Normal" placeholder="Escribe aquí" />
      <Input label="Con ayuda" hint="Un texto que orienta." placeholder="Escribe aquí" />
      <Input label="Con error" defaultValue="123" errorMessage="Revisa este dato." />
      <Input label="No válido, sin mensaje" defaultValue="123" invalid />
      <Input label="Desactivado" defaultValue="No editable" disabled />
    </div>
  ),
}

/**
 * Prueba de teclado: Tab recorre los campos en orden y en cada uno se ve el anillo
 * doble alrededor de la caja. El desactivado se salta.
 */
export const Teclado: Story = {
  render: () => (
    <div className="space-y-space-lg">
      <Input label="Nombre" placeholder="Escribe tu nombre" />
      <Input label="Correo" iconStart={IconMail} placeholder="nombre@correo.com" />
      <Input label="Historial" placeholder="No editable" disabled />
      <Input label="Fecha" errorMessage="Escribe la fecha como dd/mm/aaaa" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const lienzo = within(canvasElement)
    empezarDesdeFuera()
    for (const nombre of ['Nombre', 'Correo', 'Fecha']) {
      const campo = lienzo.getByLabelText(nombre)
      // El anillo se dibuja en la caja que rodea al campo, no en el campo.
      await tabHasta(campo, { dibujo: campo.parentElement! })
    }
  },
}
