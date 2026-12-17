import { useId, type ButtonHTMLAttributes } from 'react'
import { IconCheck } from '@tabler/icons-react'
import { cn } from '../lib/cn'

type SwitchBase = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'onChange' | 'role' | 'type'
> & {
  /** Si está encendido. El estado lo guarda quien usa el interruptor. */
  checked: boolean
  /** Se llama con el valor nuevo cada vez que se pulsa. */
  onCheckedChange?: (checked: boolean) => void
  /** Texto de ayuda bajo la etiqueta. Solo se ve si hay label. */
  description?: string
}

/**
 * Un interruptor sin texto no se puede leer en voz alta, así que si no hay
 * label visible, aria-label es obligatorio: TypeScript avisa si falta.
 */
export type SwitchProps = SwitchBase &
  ({ label: string } | { label?: undefined; 'aria-label': string })

export function Switch({
  checked,
  onCheckedChange,
  label,
  description,
  disabled,
  id,
  className,
  onClick,
  ...resto
}: SwitchProps) {
  const idAuto = useId()
  const idInterruptor = id ?? idAuto
  const idDescripcion = `${idInterruptor}-descripcion`
  const hayDescripcion = Boolean(label && description)

  const interruptor = (
    <button
      type="button"
      role="switch"
      id={idInterruptor}
      aria-checked={checked}
      aria-describedby={hayDescripcion ? idDescripcion : undefined}
      disabled={disabled}
      onClick={(evento) => {
        onClick?.(evento)
        if (!evento.defaultPrevented) onCheckedChange?.(!checked)
      }}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600',
        'disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-teal-600' : 'bg-gray-300',
        !label && className,
      )}
      {...resto}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex size-5 items-center justify-center rounded-full bg-white text-teal-600 shadow-sm transition-transform',
          checked ? 'translate-x-5' : 'translate-x-0',
        )}
      >
        {checked && <IconCheck size={12} stroke={3} />}
      </span>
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
            disabled ? 'cursor-not-allowed text-gray-500' : 'cursor-pointer',
          )}
        >
          {label}
        </label>
        {hayDescripcion && (
          <p id={idDescripcion} className="mt-0.5 text-xs text-gray-500">
            {description}
          </p>
        )}
      </div>
      {interruptor}
    </div>
  )
}
