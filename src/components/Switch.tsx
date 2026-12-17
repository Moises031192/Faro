import { useId, type ButtonHTMLAttributes } from 'react'
import { cn } from '../lib/cn'

export type SwitchSize = 'sm' | 'md'

/** Carril del interruptor: alto, ancho y relleno interior. */
const CARRIL: Record<SwitchSize, string> = {
  sm: 'h-5 w-9 p-0.5',
  md: 'h-6 w-11 p-0.5',
}

/** La bolita y cuánto se desplaza al encenderse. */
const BOLITA: Record<SwitchSize, string> = {
  sm: 'size-4',
  md: 'size-5',
}

const DESPLAZAMIENTO: Record<SwitchSize, string> = {
  sm: 'translate-x-4',
  md: 'translate-x-5',
}

export interface SwitchProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'onChange' | 'children' | 'role' | 'type'
  > {
  /** Si está encendido. El interruptor es controlado: siempre se le pasa. */
  checked: boolean
  /** Se llama con el nuevo valor cada vez que se pulsa. */
  onChange: (checked: boolean) => void
  /**
   * Qué enciende o apaga. Obligatorio: es lo que leen los lectores de
   * pantalla. Si ya se ve en otro sitio (el título de una Card, por ejemplo),
   * usa `hideLabel` para no repetirlo en pantalla.
   */
  label: string
  /** Frase corta bajo la etiqueta. */
  description?: string
  /** Oculta la etiqueta en pantalla, pero la sigue leyendo en voz alta. */
  hideLabel?: boolean
  /** Alto del interruptor. Por defecto: md. */
  size?: SwitchSize
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  hideLabel = false,
  size = 'md',
  id,
  disabled,
  className,
  onClick,
  ...resto
}: SwitchProps) {
  const idAuto = useId()
  const idBoton = id ?? idAuto
  const idEtiqueta = `${idBoton}-etiqueta`
  const idDescripcion = `${idBoton}-descripcion`

  const boton = (
    <button
      id={idBoton}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={idEtiqueta}
      aria-describedby={description ? idDescripcion : undefined}
      disabled={disabled}
      onClick={(evento) => {
        onClick?.(evento)
        if (!evento.defaultPrevented) onChange(!checked)
      }}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center rounded-full transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600',
        'disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-teal-600' : 'bg-gray-300',
        CARRIL[size],
        hideLabel && className,
      )}
      {...resto}
    >
      <span
        aria-hidden="true"
        className={cn(
          'rounded-full bg-white shadow-sm transition-transform',
          BOLITA[size],
          checked ? DESPLAZAMIENTO[size] : 'translate-x-0',
        )}
      />
    </button>
  )

  if (hideLabel) {
    return (
      <>
        <span id={idEtiqueta} className="sr-only">
          {label}
        </span>
        {description && (
          <span id={idDescripcion} className="sr-only">
            {description}
          </span>
        )}
        {boton}
      </>
    )
  }

  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        <label
          id={idEtiqueta}
          htmlFor={idBoton}
          className={cn(
            'block text-sm font-medium text-gray-800',
            disabled ? 'cursor-not-allowed' : 'cursor-pointer',
          )}
        >
          {label}
        </label>
        {description && (
          <p id={idDescripcion} className="mt-0.5 text-xs text-gray-500">
            {description}
          </p>
        )}
      </div>
      {boton}
    </div>
  )
}
