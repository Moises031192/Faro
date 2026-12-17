import { useId, type ButtonHTMLAttributes } from 'react'
import { IconCheck } from '@tabler/icons-react'
import { cn } from '../lib/cn'

export type SwitchSize = 'sm' | 'md'

/** Carril: la pista por la que se desliza el círculo. */
const CARRIL: Record<SwitchSize, string> = {
  sm: 'h-5 w-9',
  md: 'h-6 w-11',
}

/** Círculo que se mueve de izquierda (apagado) a derecha (encendido). */
const CIRCULO: Record<SwitchSize, string> = {
  sm: 'size-4',
  md: 'size-5',
}

/** Cuánto se desplaza el círculo cuando está encendido. */
const DESPLAZAMIENTO: Record<SwitchSize, string> = {
  sm: 'translate-x-4',
  md: 'translate-x-5',
}

const TAMANO_ICONO: Record<SwitchSize, number> = { sm: 10, md: 12 }

type SwitchBase = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'onChange' | 'role' | 'aria-checked'
> & {
  /** Si está encendido. El componente no guarda el estado: se lo pasas tú. */
  checked: boolean
  /** Se llama con el valor nuevo cada vez que la persona lo pulsa. */
  onCheckedChange: (checked: boolean) => void
  /** Tamaño del interruptor. Por defecto: md. */
  size?: SwitchSize
  /** Frase de ayuda bajo la etiqueta. Solo se muestra si hay etiqueta. */
  description?: string
}

/**
 * Sin etiqueta visible el interruptor no se puede leer en voz alta, así que en
 * ese caso aria-label es obligatorio: TypeScript avisa si falta.
 */
export type SwitchProps = SwitchBase &
  ({ label: string } | { label?: undefined; 'aria-label': string })

export function Switch({
  checked,
  onCheckedChange,
  size = 'md',
  label,
  description,
  disabled,
  id,
  className,
  onClick,
  ...resto
}: SwitchProps) {
  const idAuto = useId()
  const idControl = id ?? idAuto
  const idDescripcion = `${idControl}-descripcion`
  const hayDescripcion = Boolean(label && description)

  const control = (
    <button
      type="button"
      role="switch"
      id={idControl}
      aria-checked={checked}
      aria-describedby={hayDescripcion ? idDescripcion : undefined}
      disabled={disabled}
      onClick={(evento) => {
        onClick?.(evento)
        if (!evento.defaultPrevented) onCheckedChange(!checked)
      }}
      className={cn(
        'relative inline-flex shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-50',
        checked
          ? 'bg-teal-600 outline-teal-600'
          : 'bg-gray-500 outline-gray-500',
        CARRIL[size],
        !label && className,
      )}
      {...resto}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex items-center justify-center rounded-full bg-white text-teal-700 shadow-sm transition-transform',
          CIRCULO[size],
          checked ? DESPLAZAMIENTO[size] : 'translate-x-0',
        )}
      >
        {checked && <IconCheck size={TAMANO_ICONO[size]} stroke={3} />}
      </span>
    </button>
  )

  if (!label) return control

  return (
    <div className={cn('flex items-center justify-between gap-4', className)}>
      <div className="min-w-0">
        <label
          htmlFor={idControl}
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
      {control}
    </div>
  )
}
