import { useId, type ButtonHTMLAttributes } from 'react'
import { cn } from '../lib/cn'

export type SwitchSize = 'sm' | 'md'

/** Tamaño del carril (la pastilla de fondo). */
const CARRIL: Record<SwitchSize, string> = {
  sm: 'h-5 w-9',
  md: 'h-6 w-11',
}

/** Tamaño del círculo que se desliza. */
const BOLA: Record<SwitchSize, string> = {
  sm: 'size-4',
  md: 'size-5',
}

/** Cuánto se desplaza el círculo al encenderse. */
const DESPLAZAMIENTO: Record<SwitchSize, string> = {
  sm: 'translate-x-4',
  md: 'translate-x-5',
}

type SwitchBase = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'onChange' | 'value' | 'role'
> & {
  /** Si está encendido. El interruptor no guarda estado propio: lo decides tú. */
  checked: boolean
  /** Se llama con el valor nuevo cada vez que se pulsa. */
  onCheckedChange?: (checked: boolean) => void
  /** Texto de ayuda bajo la etiqueta. */
  hint?: string
  /** Alto del interruptor. Por defecto: md. */
  size?: SwitchSize
}

/**
 * Un interruptor sin etiqueta visible no se puede leer en voz alta, así que
 * en ese caso aria-label es obligatorio: TypeScript avisa si falta.
 */
export type SwitchProps = SwitchBase &
  ({ label: string } | { label?: undefined; 'aria-label': string })

export function Switch({
  checked,
  onCheckedChange,
  label,
  hint,
  size = 'md',
  id,
  disabled,
  className,
  onClick,
  ...resto
}: SwitchProps) {
  const idAuto = useId()
  const idInterruptor = id ?? idAuto
  const idAyuda = `${idInterruptor}-ayuda`

  const interruptor = (
    <button
      type="button"
      role="switch"
      id={idInterruptor}
      aria-checked={checked}
      aria-describedby={hint ? idAyuda : undefined}
      disabled={disabled}
      onClick={(evento) => {
        onClick?.(evento)
        if (!evento.defaultPrevented) onCheckedChange?.(!checked)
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
          'rounded-full bg-white shadow-sm transition-transform',
          BOLA[size],
          checked && DESPLAZAMIENTO[size],
        )}
      />
    </button>
  )

  if (!label) return interruptor

  return (
    <div className={cn('flex items-start justify-between gap-3', className)}>
      <div className="min-w-0">
        <label
          htmlFor={idInterruptor}
          className={cn(
            'block text-sm font-medium text-gray-800',
            disabled ? 'cursor-not-allowed' : 'cursor-pointer',
          )}
        >
          {label}
        </label>
        {hint && (
          <p id={idAyuda} className="mt-0.5 text-xs text-gray-500">
            {hint}
          </p>
        )}
      </div>
      {interruptor}
    </div>
  )
}
