// Lógica de Card: qué hace cada prop y cada estado de contracts/card.json.
// El teclado, el anillo de foco y la accesibilidad se prueban en Storybook («Teclado»).
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { IconPill } from '@tabler/icons-react'
import { describe, expect, it, vi } from 'vitest'
import { Badge, Button, Card } from '@/components'

describe('Card', () => {
  it('title se pinta como encabezado h3 por defecto', () => {
    render(<Card title="Omeprazol 20 mg" />)
    expect(screen.getByRole('heading', { level: 3, name: 'Omeprazol 20 mg' })).toBeInTheDocument()
  })

  it.each([2, 3, 4, 5, 6] as const)('headingLevel={%i} cambia el nivel del encabezado', (nivel) => {
    render(<Card title="Análisis" headingLevel={nivel} />)
    expect(screen.getByRole('heading', { level: nivel, name: 'Análisis' })).toBeInTheDocument()
  })

  it('description se pinta bajo el título', () => {
    render(<Card title="Análisis" description="Realizado el 2 de noviembre" />)
    const descripcion = screen.getByText('Realizado el 2 de noviembre')
    expect(descripcion.tagName).toBe('P')
    expect(screen.getByRole('heading').nextElementSibling).toBe(descripcion)
  })

  it('iconStart va en su recuadro, delante del título y oculto al lector', () => {
    const { container } = render(<Card title="Omeprazol" iconStart={IconPill} />)
    const icono = container.querySelector('svg')!
    expect(icono).toHaveClass('tabler-icon-pill')
    expect(icono).toHaveAttribute('aria-hidden', 'true')
    expect(icono.parentElement).toHaveClass('bg-card-background-brand-subtle')
  })

  it('action se pinta en la cabecera', () => {
    render(<Card title="Omeprazol" action={<Badge variant="success">Al día</Badge>} />)
    expect(screen.getByText('Al día')).toBeInTheDocument()
  })

  it('children va en el cuerpo, y sin cabecera el cuerpo lleva relleno arriba', () => {
    const { rerender } = render(<Card title="Análisis">Todo en rango.</Card>)
    expect(screen.getByText('Todo en rango.')).not.toHaveClass('pt-card-padding')
    rerender(<Card>Todo en rango.</Card>)
    expect(screen.getByText('Todo en rango.')).toHaveClass('pt-card-padding')
  })

  it('sin title, description, iconStart ni action no hay cabecera', () => {
    render(<Card>Solo contenido</Card>)
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
  })

  it('footer va al final, separado por una línea', () => {
    render(
      <Card title="Análisis" footer={<Button size="sm">Descargar PDF</Button>}>
        Todo en rango.
      </Card>,
    )
    const pie = screen.getByRole('button', { name: 'Descargar PDF' }).parentElement!
    expect(pie).toHaveClass('border-t-card-border-width')
    expect(pie.parentElement!.lastElementChild).toBe(pie)
  })

  describe('sin interactive', () => {
    it('el título es texto: ni botón ni enlace', () => {
      render(<Card title="Revisión dental" />)
      const titulo = screen.getByRole('heading')
      expect(titulo.querySelector('button, a')).toBeNull()
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })

    it('no reacciona al ratón', () => {
      const { container } = render(<Card title="Revisión dental" />)
      expect(container.firstElementChild).not.toHaveClass('hover:border-card-border-brand-hover')
    })
  })

  describe('interactive', () => {
    it('con onClick, el título pasa a ser un botón y al pulsarlo llama a onClick', async () => {
      const pulsar = vi.fn()
      render(<Card title="Revisión dental" interactive onClick={pulsar} />)
      const boton = screen.getByRole('button', { name: 'Revisión dental' })
      expect(boton).toHaveAttribute('type', 'button')
      expect(boton.closest('h3')).not.toBeNull()
      await userEvent.click(boton)
      expect(pulsar).toHaveBeenCalledOnce()
    })

    it('con href, el título pasa a ser un enlace', () => {
      render(<Card title="Análisis de sangre" interactive href="/analisis/12" />)
      expect(screen.getByRole('link', { name: 'Análisis de sangre' })).toHaveAttribute('href', '/analisis/12')
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })

    it('reacciona al ratón (borde de marca y sombra mayor)', () => {
      const { container } = render(<Card title="Revisión dental" interactive onClick={() => {}} />)
      expect(container.firstElementChild).toHaveClass(
        'hover:border-card-border-brand-hover',
        'hover:shadow-card-elevation-hover',
      )
    })

    it('la acción se pulsa por separado: no llama al onClick de la tarjeta', async () => {
      const pulsarTarjeta = vi.fn()
      const pulsarAccion = vi.fn()
      render(
        <Card
          title="Revisión dental"
          interactive
          onClick={pulsarTarjeta}
          action={
            <Button size="sm" variant="ghost" onClick={pulsarAccion}>
              Cambiar
            </Button>
          }
        />,
      )
      await userEvent.click(screen.getByRole('button', { name: 'Cambiar' }))
      expect(pulsarAccion).toHaveBeenCalledOnce()
      expect(pulsarTarjeta).not.toHaveBeenCalled()
    })
  })

  it('pasa className y el resto de atributos a la tarjeta', () => {
    const { container } = render(<Card title="Análisis" className="mt-space-lg" data-testid="tarjeta" />)
    expect(container.firstElementChild).toHaveClass('mt-space-lg')
    expect(screen.getByTestId('tarjeta')).toBe(container.firstElementChild)
  })
})
