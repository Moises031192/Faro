import type { HTMLAttributes, ReactNode } from 'react'
import type { TablerIcon } from '@tabler/icons-react'
import { cn } from '../lib/cn'

export type BadgeVariant =
  | 'neutral'
  | 'info'
  | 'success'
  | 'warning'
  | 'error'
export type BadgeSize = 'sm' | 'md'

// Todos los colores, medidas y letras salen de los tokens de component.badge
// (tokens/tokens.json). Cada variante usa los tokens del role del mismo nombre.

const VARIANTES: Record<BadgeVariant, string> = {
  neutral: 'bg-badge-background-neutral-subtle text-badge-text-neutral border-badge-border-neutral',
  info: 'bg-badge-background-info-subtle text-badge-text-info border-badge-border-info',
  success: 'bg-badge-background-success-subtle text-badge-text-success border-badge-border-success',
  warning: 'bg-badge-background-warning-subtle text-badge-text-warning border-badge-border-warning',
  error: 'bg-badge-background-error-subtle text-badge-text-error border-badge-border-error',
}

/** Color del icono en cada variante. */
const ICONOS: Record<BadgeVariant, string> = {
  neutral: 'text-badge-icon-neutral',
  info: 'text-badge-icon-info',
  success: 'text-badge-icon-success',
  warning: 'text-badge-icon-warning',
  error: 'text-badge-icon-error',
}

const TAMANOS: Record<BadgeSize, string> = {
  sm: 'h-badge-height-sm gap-badge-gap-sm px-badge-padding-x-sm text-badge-font-size-sm',
  md: 'h-badge-height-md gap-badge-gap-md px-badge-padding-x-md text-badge-font-size-md',
}

const TAMANO_ICONO: Record<BadgeSize, string> = {
  sm: 'size-badge-icon-size-sm',
  md: 'size-badge-icon-size-md',
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Color según lo que se quiera comunicar. Por defecto: neutral. */
  variant?: BadgeVariant
  /** Alto y tipografía de la etiqueta. Por defecto: sm. */
  size?: BadgeSize
  /** Icono opcional de Tabler, delante del texto. */
  iconStart?: TablerIcon
  /**
   * El texto de la etiqueta. Es obligatorio: el icono es decorativo y se oculta al
   * lector de pantalla, y el color nunca es la única señal (docs/accesibilidad.md).
   */
  children: Exclude<ReactNode, null | undefined | boolean>
}

export function Badge({
  variant = 'neutral',
  size = 'sm',
  iconStart: IconStart,
  className,
  children,
  ...resto
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-badge-radius border-badge-border-width font-badge-font-weight',
        VARIANTES[variant],
        TAMANOS[size],
        className,
      )}
      {...resto}
    >
      {IconStart && (
        <IconStart
          className={cn(TAMANO_ICONO[size], 'stroke-badge-icon-stroke', ICONOS[variant])}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  )
}
