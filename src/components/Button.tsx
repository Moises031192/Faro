import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { IconLoader2, type TablerIcon } from '@tabler/icons-react'
import { cn } from '../lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

// Todos los colores, medidas y letras salen de los tokens de component.button
// (tokens/tokens.json). Las clases se generan con «npm run tokens».

const VARIANTES: Record<ButtonVariant, string> = {
  primary:
    'bg-button-background-brand text-button-text-brand-inverted hover:bg-button-background-brand-hover active:bg-button-background-brand-pressed',
  secondary:
    'border-button-border-width border-button-border-neutral-strong bg-button-background-neutral text-button-text-neutral hover:bg-button-background-neutral-hover active:bg-button-background-neutral-pressed',
  ghost:
    'text-button-text-neutral hover:bg-button-background-neutral-hover active:bg-button-background-neutral-pressed',
  danger:
    'bg-button-background-error text-button-text-error-inverted hover:bg-button-background-error-hover active:bg-button-background-error-pressed',
}

/** Color de los iconos y de la rueda de carga en cada variante. */
const ICONOS: Record<ButtonVariant, string> = {
  primary: 'text-button-icon-brand-inverted',
  secondary: 'text-button-icon-neutral',
  ghost: 'text-button-icon-neutral',
  danger: 'text-button-icon-error-inverted',
}

/** Alto, hueco entre icono y texto, y letra. */
const TAMANOS: Record<ButtonSize, string> = {
  sm: 'h-button-height-sm gap-button-gap-sm text-button-font-size-sm',
  md: 'h-button-height-md gap-button-gap-md text-button-font-size-md',
  lg: 'h-button-height-lg gap-button-gap-lg text-button-font-size-lg',
}

/** Relleno lateral cuando el botón lleva texto. */
const RELLENO: Record<ButtonSize, string> = {
  sm: 'px-button-padding-x-sm',
  md: 'px-button-padding-x-md',
  lg: 'px-button-padding-x-lg',
}

/** Sin texto el botón es cuadrado: mismo ancho que alto. */
const CUADRADO: Record<ButtonSize, string> = {
  sm: 'w-button-height-sm',
  md: 'w-button-height-md',
  lg: 'w-button-height-lg',
}

/** Tamaño de los iconos y de la rueda de carga. */
const TAMANO_ICONO: Record<ButtonSize, string> = {
  sm: 'size-button-icon-size-sm',
  md: 'size-button-icon-size-md',
  lg: 'size-button-icon-size-lg',
}

type ButtonBase = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  /** Qué peso visual tiene el botón. Por defecto: primary. */
  variant?: ButtonVariant
  /** Alto y tipografía del botón. Por defecto: md. */
  size?: ButtonSize
  /** Icono de Tabler a la izquierda del texto: iconLeft={IconPlus} */
  iconLeft?: TablerIcon
  /** Icono de Tabler a la derecha del texto: iconRight={IconChevronRight} */
  iconRight?: TablerIcon
  /** Muestra una rueda girando y bloquea el botón. */
  loading?: boolean
  /** Ocupa todo el ancho disponible. */
  fullWidth?: boolean
}

/** Contenido que se lee en voz alta: texto o elementos, pero no un hueco vacío. */
type Contenido = Exclude<ReactNode, null | undefined | boolean>

/**
 * Un botón sin texto no se puede leer en voz alta, así que en ese caso necesita
 * aria-label (o aria-labelledby, el id de un texto que ya está en pantalla).
 * TypeScript avisa si falta.
 */
export type ButtonProps = ButtonBase &
  (
    | { children: Contenido }
    | { children?: undefined; 'aria-label': string }
    | { children?: undefined; 'aria-labelledby': string }
  )

export function Button({
  variant = 'primary',
  size = 'md',
  iconLeft: IconLeft,
  iconRight: IconRight,
  loading = false,
  fullWidth = false,
  type = 'button',
  disabled,
  onClick,
  className,
  children,
  ...resto
}: ButtonProps) {
  const soloIcono = children === undefined
  // Tamaño, grosor y color del icono. Desactivado, toma el color de desactivado como el texto.
  const claseIcono = cn(
    TAMANO_ICONO[size],
    'stroke-button-icon-stroke',
    ICONOS[variant],
    'group-disabled:text-button-icon-neutral-disabled group-aria-disabled:text-button-icon-neutral-disabled',
  )

  const rueda = (
    <IconLoader2 className={cn('animate-spin', claseIcono)} aria-hidden="true" />
  )

  return (
    <button
      type={type}
      // Mientras carga, el botón no se desactiva del todo: si lo hiciera, quien usa el
      // teclado perdería el foco al pulsarlo. Se marca como no disponible y no responde.
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      // preventDefault: si es el botón de un formulario, tampoco lo envía otra vez.
      onClick={loading ? (evento) => evento.preventDefault() : onClick}
      className={cn(
        'group inline-flex shrink-0 items-center justify-center rounded-button-radius font-button-font-weight transition-colors',
        // Anillo de foco doble: el de color (outline) y, por fuera, un aro blanco (sombra)
        // para que se vea sobre cualquier fondo, también sobre el color de marca.
        'focus-visible:outline-button-border-width-focus focus-visible:outline-offset-button-border-width-focus focus-visible:outline-button-border-focus focus-visible:shadow-button-elevation-focus',
        'disabled:pointer-events-none disabled:bg-button-background-neutral-disabled disabled:text-button-text-neutral-disabled',
        'aria-disabled:pointer-events-none aria-disabled:bg-button-background-neutral-disabled aria-disabled:text-button-text-neutral-disabled',
        VARIANTES[variant],
        TAMANOS[size],
        soloIcono ? CUADRADO[size] : RELLENO[size],
        fullWidth && !soloIcono && 'w-full',
        className,
      )}
      {...resto}
    >
      {loading
        ? rueda
        : IconLeft && (
            <IconLeft className={claseIcono} aria-hidden="true" />
          )}

      {children}
      {/*
        La rueda es solo un dibujo y se oculta al lector de pantalla; este texto, que no
        se ve, le dice que está cargando: «Guardar (cargando)». En un botón de solo icono
        manda su aria-label, así que ahí el aria-label debe decirlo («Guardando»).
      */}
      {loading && children !== undefined && <span className="sr-only">(cargando)</span>}

      {!loading && IconRight && (
        <IconRight className={claseIcono} aria-hidden="true" />
      )}
    </button>
  )
}
