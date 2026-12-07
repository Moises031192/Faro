// Lógica de Button: qué hace cada prop y cada estado de contracts/button.json.
// El teclado, el anillo de foco y la accesibilidad se prueban en Storybook («Teclado»).
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { IconChevronRight, IconPlus } from '@tabler/icons-react'
import { describe, expect, it, vi } from 'vitest'
import { Button, type ButtonSize, type ButtonVariant } from '@/components'

describe('Button', () => {
  it('pinta el texto (children) dentro de un <button>', () => {
    render(<Button>Guardar</Button>)
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeInTheDocument()
  })

  it('type es «button» por defecto y no envía formularios', async () => {
    const enviar = vi.fn((e: SubmitEvent) => e.preventDefault())
    render(
      <form onSubmit={(e) => enviar(e.nativeEvent as SubmitEvent)}>
        <Button>Guardar</Button>
      </form>,
    )
    const boton = screen.getByRole('button')
    expect(boton).toHaveAttribute('type', 'button')
    await userEvent.click(boton)
    expect(enviar).not.toHaveBeenCalled()
  })

  it('type="submit" sí envía el formulario', async () => {
    const enviar = vi.fn()
    render(
      <form
        onSubmit={(e) => {
          e.preventDefault()
          enviar()
        }}
      >
        <Button type="submit">Enviar</Button>
      </form>,
    )
    await userEvent.click(screen.getByRole('button'))
    expect(enviar).toHaveBeenCalledOnce()
  })

  it('onClick se llama al pulsarlo', async () => {
    const pulsar = vi.fn()
    render(<Button onClick={pulsar}>Guardar</Button>)
    await userEvent.click(screen.getByRole('button'))
    expect(pulsar).toHaveBeenCalledOnce()
  })

  it.each<[ButtonVariant, string]>([
    ['primary', 'bg-button-background-brand'],
    ['secondary', 'bg-button-background-neutral'],
    ['ghost', 'hover:bg-button-background-neutral-hover'],
    ['error', 'bg-button-background-error'],
  ])('variant="%s" usa sus tokens (%s)', (variant, clase) => {
    render(<Button variant={variant}>Guardar</Button>)
    expect(screen.getByRole('button')).toHaveClass(clase)
  })

  it('variant es primary por defecto', () => {
    render(<Button>Guardar</Button>)
    expect(screen.getByRole('button')).toHaveClass('bg-button-background-brand')
  })

  it.each<ButtonSize>(['sm', 'md', 'lg'])('size="%s" cambia alto, relleno y letra', (size) => {
    render(<Button size={size}>Guardar</Button>)
    expect(screen.getByRole('button')).toHaveClass(
      `h-button-height-${size}`,
      `px-button-padding-x-${size}`,
      `text-button-font-size-${size}`,
    )
  })

  it('size es md por defecto', () => {
    render(<Button>Guardar</Button>)
    expect(screen.getByRole('button')).toHaveClass('h-button-height-md')
  })

  it('iconStart va delante del texto e iconEnd detrás, ocultos al lector', () => {
    render(
      <Button iconStart={IconPlus} iconEnd={IconChevronRight}>
        Añadir
      </Button>,
    )
    const boton = screen.getByRole('button')
    const [delante, detras] = boton.querySelectorAll('svg')
    expect(delante).toHaveClass('tabler-icon-plus')
    expect(detras).toHaveClass('tabler-icon-chevron-right')
    expect(delante).toHaveAttribute('aria-hidden', 'true')
    expect(detras).toHaveAttribute('aria-hidden', 'true')
    // El texto queda entre los dos iconos.
    expect(delante.nextSibling?.textContent).toBe('Añadir')
  })

  it('sin texto es cuadrado: mismo ancho que alto y sin relleno lateral', () => {
    render(<Button iconStart={IconPlus} aria-label="Añadir" />)
    const boton = screen.getByRole('button', { name: 'Añadir' })
    expect(boton).toHaveClass('w-button-height-md')
    expect(boton).not.toHaveClass('px-button-padding-x-md')
  })

  it('fullWidth ocupa todo el ancho, salvo en un botón solo con icono', () => {
    const { rerender } = render(<Button fullWidth>Guardar</Button>)
    expect(screen.getByRole('button')).toHaveClass('w-full')
    rerender(<Button fullWidth iconStart={IconPlus} aria-label="Añadir" />)
    expect(screen.getByRole('button')).not.toHaveClass('w-full')
  })

  describe('isLoading', () => {
    it('lo marca como ocupado y no disponible, pero sin el atributo disabled', () => {
      render(<Button isLoading>Guardar</Button>)
      const boton = screen.getByRole('button')
      expect(boton).toHaveAttribute('aria-busy', 'true')
      expect(boton).toHaveAttribute('aria-disabled', 'true')
      // Sin disabled, el botón no pierde el foco al empezar a cargar.
      expect(boton).not.toBeDisabled()
    })

    it('no llama a onClick', async () => {
      const pulsar = vi.fn()
      render(
        <Button isLoading onClick={pulsar}>
          Guardar
        </Button>,
      )
      await userEvent.click(screen.getByRole('button'))
      expect(pulsar).not.toHaveBeenCalled()
    })

    it('tampoco envía el formulario si es type="submit"', async () => {
      const enviar = vi.fn()
      render(
        <form
          onSubmit={(e) => {
            e.preventDefault()
            enviar()
          }}
        >
          <Button type="submit" isLoading>
            Enviar
          </Button>
        </form>,
      )
      await userEvent.click(screen.getByRole('button'))
      expect(enviar).not.toHaveBeenCalled()
    })

    it('la rueda sustituye a iconStart y se oculta iconEnd', () => {
      render(
        <Button isLoading iconStart={IconPlus} iconEnd={IconChevronRight}>
          Guardar
        </Button>,
      )
      const iconos = screen.getByRole('button').querySelectorAll('svg')
      expect(iconos).toHaveLength(1)
      expect(iconos[0]).toHaveClass('tabler-icon-loader-2', 'animate-spin')
    })

    it('añade «(cargando)» al texto que oye el lector, sin que se vea', () => {
      render(<Button isLoading>Guardar</Button>)
      // El espacio entre las dos palabras lo pone el navegador (Chromium lee «Guardar
      // (cargando)»); jsdom no lo calcula, así que aquí solo se mira el orden.
      expect(screen.getByRole('button')).toHaveAccessibleName(/^Guardar\s?\(cargando\)$/)
      expect(screen.getByText('(cargando)')).toHaveClass('sr-only')
    })

    it('en un botón solo con icono no añade «(cargando)»: manda su aria-label', () => {
      render(<Button isLoading iconStart={IconPlus} aria-label="Guardando" />)
      expect(screen.getByRole('button')).toHaveAccessibleName('Guardando')
      expect(screen.queryByText('(cargando)')).not.toBeInTheDocument()
    })
  })

  it('disabled desactiva el botón y no llama a onClick', async () => {
    const pulsar = vi.fn()
    render(
      <Button disabled onClick={pulsar}>
        Guardar
      </Button>,
    )
    const boton = screen.getByRole('button')
    expect(boton).toBeDisabled()
    await userEvent.click(boton)
    expect(pulsar).not.toHaveBeenCalled()
  })

  it('pasa className y el resto de atributos al <button>', () => {
    render(
      <Button className="mt-space-md" data-testid="guardar" title="Guarda la nota">
        Guardar
      </Button>,
    )
    const boton = screen.getByTestId('guardar')
    expect(boton).toHaveClass('mt-space-md')
    expect(boton).toHaveAttribute('title', 'Guarda la nota')
  })
})
