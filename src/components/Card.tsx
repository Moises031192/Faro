import type { HTMLAttributes, ReactNode } from 'react'
import type { TablerIcon } from '@tabler/icons-react'
import { cn } from '../lib/cn'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Título de la tarjeta. */
  title?: string
  /** Frase corta bajo el título. */
  description?: string
  /** Icono opcional de Tabler, a la izquierda del título. */
  icon?: TablerIcon
  /** Contenido alineado a la derecha del título: un botón, una etiqueta... */
  action?: ReactNode
  /** Zona inferior separada por una línea. */
  footer?: ReactNode
  /** Resalta el borde al pasar el ratón. Úsalo si la tarjeta es pulsable. */
  interactive?: boolean
}

// Todos los colores, medidas, letras y sombras salen de los tokens de component.card
// (tokens/tokens.json). Las clases se generan con «npm run tokens».

export function Card({
  title,
  description,
  icon: Icon,
  action,
  footer,
  interactive = false,
  className,
  children,
  ...resto
}: CardProps) {
  const hayCabecera = Boolean(title || description || Icon || action)

  return (
    <div
      className={cn(
        'rounded-card-radius border-card-border-width border-card-border-neutral bg-card-background-neutral shadow-card-elevation',
        interactive &&
          'cursor-pointer transition-colors hover:border-card-border-brand-hover hover:shadow-card-elevation-hover',
        className,
      )}
      {...resto}
    >
      {hayCabecera && (
        <div className="flex items-start gap-card-gap p-card-padding">
          {Icon && (
            <span className="flex size-card-icon-box shrink-0 items-center justify-center rounded-card-radius-icon bg-card-background-brand-subtle text-card-icon-brand">
              <Icon className="size-card-icon-size stroke-card-icon-stroke" aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            {title && (
              <h3 className="text-card-font-size-title text-card-text-neutral">{title}</h3>
            )}
            {description && (
              <p className="mt-card-gap-description text-card-font-size-description text-card-text-neutral-subtle">
                {description}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}

      {children && (
        <div className={cn('px-card-padding pb-card-padding', !hayCabecera && 'pt-card-padding')}>
          {children}
        </div>
      )}

      {footer && (
        <div className="border-t-card-border-width border-card-border-neutral px-card-padding py-card-padding-footer">
          {footer}
        </div>
      )}
    </div>
  )
}
