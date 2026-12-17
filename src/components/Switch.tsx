import { useId, type ButtonHTMLAttributes } from 'react'
import { cn } from '../lib/cn'

export type SwitchSize = 'sm' | 'md'

/** Carril: el fondo alargado por el que se desliza la bolita. */
const CARRIL: Record<SwitchSize, string> = {
  sm: 'h-5 w-9',
  md: 'h-6 w-11',
}

const BOLITA: Record<SwitchSize, string> = {
  sm: 'size-4',
  md: 'size-5',
}

/** Cuánto se desplaza la bolita al encenderse. */
const DESPLAZAMIENTO: Record<SwitchSize, string> = {
  sm: 'translate-x-4',
  md: 'translate-x-5',
}

type SwitchBase = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onChange' | 'children' | 'role' | 'aria-checked'
> & {
  /** Si está encendido. El interruptor no guarda su estado: lo decide quien lo usa. */
  checked: boolean
  /** Se llama con el nuevo valor cada vez que se pulsa. */
  onCheckedChange: (checked: boolean) => void
  /** Frase corta bajo la etiqueta. Se lee en voz alta junto a ella. Solo se muestra si hay label. */
  description?: string
  /** Alto y ancho del interruptor. Por defecto: md. */
  size?: SwitchSize
}

/**
 * Sin etiqueta visible no hay nada que leer en voz alta, así que en ese caso
 * aria-label es obligatorio: TypeScript avisa si falta.
 */
export type SwitchProps = SwitchBase &
  ({ label: string } | { label?: undefined; 'aria-label': string })

export function Switch({
  checked,
  onCheckedChange,
  label,
  description,
  size = 'md',
  disabled,
  id,
  className,
  onClick,
  ...resto
}: SwitchProps) {
  const idAuto = useId()
  const idBoton = id ?? idAuto
  const idDescripcion = `${idBoton}-descripcion`

  const boton = (
    <button
      type="button"
      role="switch"
      id={idBoton}
      aria-checked={checked}
      aria-describedby={label && description ? idDescripcion : undefined}
      disabled={disabled}
      onClick={(evento) => {
        onClick?.(evento)
        if (!evento.defaultPrevented) onCheckedChange(!checked)
      }}
      className={cn(
        'relative inline-flex shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600',
        'disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-teal-600' : 'bg-gray-300',
        CARRIL[size],
        !label && className,
      )}
      {...resto}
    >
      <span
        aria-hidden="true"
        className={cn(
          'rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none',
          BOLITA[size],
          checked ? DESPLAZAMIENTO[size] : 'translate-x-0',
        )}
      />
    </button>
  )

  if (!label) return boton

  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        <label
          htmlFor={idBoton}
          className={cn(
            'block text-sm font-medium text-gray-900',
            disabled ? 'cursor-not-allowed text-gray-500' : 'cursor-pointer',
          )}
        >
          {label}
        </label>
        {description && (
          <p id={idDescripcion} className="mt-0.5 text-sm text-gray-600">
            {description}
          </p>
        )}
      </div>
      {boton}
    </div>
  )
}
