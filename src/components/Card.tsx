import type { HTMLAttributes, MouseEventHandler, ReactNode } from 'react'
import type { TablerIcon } from '@tabler/icons-react'
import { cn } from '../lib/cn'

interface CardBase extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick' | 'title'> {
  /** Título de la tarjeta. */
  title?: string
  /** Frase corta bajo el título. */
  description?: string
  /**
   * Nivel de encabezado del título: 2 para h2, 3 para h3… Depende de dónde va la
   * tarjeta, no del tamaño de la letra (que es siempre el mismo): bajo el h1 de la
   * pantalla, 2; dentro de una sección con h2, 3. Por defecto: 3.
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** Icono opcional de Tabler, delante del título. */
  iconStart?: TablerIcon
  /** Contenido alineado a la derecha del título: un botón, una etiqueta... */
  action?: ReactNode
  /** Zona inferior separada por una línea. */
  footer?: ReactNode
}

/**
 * Una tarjeta pulsable tiene que poder usarse con el teclado, así que su título pasa a
 * ser un botón (con onClick) o un enlace (con href) que ocupa toda la tarjeta.
 * TypeScript avisa si falta el título o la acción.
 */
type CardPulsable = {
  /** La tarjeta entera se puede pulsar: con el ratón, con Tab + Enter o con Espacio. */
  interactive: true
  title: string
} & (
  | { /** Qué pasa al pulsarla. */ onClick: MouseEventHandler<HTMLButtonElement>; href?: never }
  | { /** Adónde lleva al pulsarla. */ href: string; onClick?: never }
)

type CardFija = {
  interactive?: false
  title?: string
  onClick?: never
  href?: never
}

export type CardProps = CardBase & (CardPulsable | CardFija)

// La parte pulsable se estira sobre toda la tarjeta con un ::after, y el anillo de foco
// doble se dibuja en ese ::after: por dentro el de color y por fuera el aro blanco.
const PULSABLE = cn(
  'cursor-pointer text-left outline-none',
  'after:absolute after:inset-space-none after:rounded-card-radius',
  'focus-visible:after:outline-card-border-width-focus focus-visible:after:outline-offset-card-border-width-focus focus-visible:after:outline-card-border-focus focus-visible:after:shadow-card-elevation-focus',
)

// Todos los colores, medidas, letras y sombras salen de los tokens de component.card
// (tokens/tokens.json). Las clases se generan con «npm run tokens».

export function Card({
  title,
  description,
  iconStart: IconStart,
  action,
  footer,
  headingLevel = 3,
  interactive = false,
  onClick,
  href,
  className,
  children,
  ...resto
}: CardProps) {
  const hayCabecera = Boolean(title || description || IconStart || action)
  const Encabezado = `h${headingLevel}` as const

  const titulo = !interactive ? (
    title
  ) : href !== undefined ? (
    <a href={href} className={PULSABLE}>
      {title}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={PULSABLE}>
      {title}
    </button>
  )

  return (
    <div
      className={cn(
        'rounded-card-radius border-card-border-width border-card-border-neutral bg-card-background-neutral shadow-card-elevation',
        interactive &&
          'relative transition-colors hover:border-card-border-brand-hover hover:shadow-card-elevation-hover',
        className,
      )}
      {...resto}
    >
      {hayCabecera && (
        <div className="flex items-start gap-card-gap p-card-padding">
          {IconStart && (
            <span className="flex size-card-icon-box shrink-0 items-center justify-center rounded-card-radius-icon bg-card-background-brand-subtle text-card-icon-brand">
              <IconStart className="size-card-icon-size stroke-card-icon-stroke" aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            {title && (
              <Encabezado className="text-card-font-size-title text-card-text-neutral">
                {titulo}
              </Encabezado>
            )}
            {description && (
              <p className="mt-card-gap-description text-card-font-size-description text-card-text-neutral-subtle">
                {description}
              </p>
            )}
          </div>
          {/* «relative» deja la acción por encima de la parte pulsable: se pulsa por separado. */}
          {action && <div className="relative shrink-0">{action}</div>}
        </div>
      )}

      {children && (
        <div className={cn('px-card-padding pb-card-padding', !hayCabecera && 'pt-card-padding')}>
          {children}
        </div>
      )}

      {footer && (
        <div className="relative border-t-card-border-width border-card-border-neutral px-card-padding py-card-padding-footer">
          {footer}
        </div>
      )}
    </div>
  )
}
