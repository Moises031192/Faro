// Lógica de Badge: qué hace cada prop de contracts/badge.json.
// La accesibilidad se prueba en Storybook.
import { render, screen } from '@testing-library/react'
import { IconCheck } from '@tabler/icons-react'
import { describe, expect, it } from 'vitest'
import { Badge, type BadgeSize, type BadgeVariant } from '@/components'

describe('Badge', () => {
  it('pinta el texto (children) dentro de un <span>', () => {
    render(<Badge>Al día</Badge>)
    expect(screen.getByText('Al día').tagName).toBe('SPAN')
  })

  it.each<BadgeVariant>(['neutral', 'info', 'success', 'warning', 'error'])(
    'variant="%s" usa los tokens de su role en fondo, texto, borde e icono',
    (variant) => {
      render(
        <Badge variant={variant} iconStart={IconCheck}>
          Estado
        </Badge>,
      )
      const etiqueta = screen.getByText('Estado')
      expect(etiqueta).toHaveClass(`bg-badge-background-${variant}-subtle`, `text-badge-text-${variant}`, `border-badge-border-${variant}`)
      expect(etiqueta.querySelector('svg')).toHaveClass(`text-badge-icon-${variant}`)
    },
  )

  it('variant es neutral por defecto', () => {
    render(<Badge>Nuevo</Badge>)
    expect(screen.getByText('Nuevo')).toHaveClass('bg-badge-background-neutral-subtle')
  })

  it.each<BadgeSize>(['sm', 'md'])('size="%s" cambia el alto, el relleno, la letra y el icono', (size) => {
    render(
      <Badge size={size} iconStart={IconCheck}>
        Al día
      </Badge>,
    )
    const etiqueta = screen.getByText('Al día')
    expect(etiqueta).toHaveClass(`h-badge-height-${size}`, `px-badge-padding-x-${size}`, `text-badge-font-size-${size}`)
    expect(etiqueta.querySelector('svg')).toHaveClass(`size-badge-icon-size-${size}`)
  })

  it('size es sm por defecto', () => {
    render(<Badge>Al día</Badge>)
    expect(screen.getByText('Al día')).toHaveClass('h-badge-height-sm')
  })

  it('iconStart va delante del texto y oculto al lector', () => {
    render(<Badge iconStart={IconCheck}>Al día</Badge>)
    const icono = screen.getByText('Al día').firstElementChild!
    expect(icono).toHaveClass('tabler-icon-check')
    expect(icono).toHaveAttribute('aria-hidden', 'true')
  })

  it('sin iconStart no pinta ningún icono', () => {
    render(<Badge>Al día</Badge>)
    expect(screen.getByText('Al día').querySelector('svg')).toBeNull()
  })

  it('pasa className y el resto de atributos al <span>', () => {
    render(
      <Badge className="ml-space-sm" data-testid="estado" title="Revisado hoy">
        Al día
      </Badge>,
    )
    const etiqueta = screen.getByTestId('estado')
    expect(etiqueta).toHaveClass('ml-space-sm')
    expect(etiqueta).toHaveAttribute('title', 'Revisado hoy')
  })
})
