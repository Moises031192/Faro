import { useId, type InputHTMLAttributes } from 'react'
import type { TablerIcon } from '@tabler/icons-react'
import { cn } from '../lib/cn'

export type InputSize = 'sm' | 'md' | 'lg'

// Todos los colores, medidas y letras salen de los tokens de component.input
// (tokens/tokens.json). Las clases se generan con «npm run tokens».

const TAMANOS: Record<InputSize, string> = {
  sm: 'h-8 rounded-input-radius-sm text-input-font-size-sm',
  md: 'h-10 rounded-input-radius-md text-input-font-size-md',
  lg: 'h-12 rounded-input-radius-lg text-input-font-size-lg',
}

const TAMANO_ICONO: Record<InputSize, number> = { sm: 16, md: 18, lg: 20 }

/** Hueco a la izquierda para que el texto no se monte sobre el icono. */
const SANGRIA_CON_ICONO: Record<InputSize, string> = {
  sm: 'pl-8',
  md: 'pl-10',
  lg: 'pl-11',
}

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Etiqueta visible encima del campo. */
  label?: string
  /** Texto de ayuda bajo el campo. Se oculta si hay error. */
  hint?: string
  /** Mensaje de error. Pinta el campo en rojo y sustituye al hint. */
  error?: string
  /** Icono opcional de Tabler dentro del campo, a la izquierda. */
  icon?: TablerIcon
  /** Alto y tipografía del campo. Por defecto: md. */
  size?: InputSize
}

export function Input({
  label,
  hint,
  error,
  icon: Icon,
  size = 'md',
  id,
  className,
  disabled,
  ...resto
}: InputProps) {
  const idAuto = useId()
  const idCampo = id ?? idAuto
  const idMensaje = `${idCampo}-mensaje`
  const hayError = Boolean(error)
  const mensaje = error ?? hint

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={idCampo}
          className="mb-input-gap-label block text-input-font-size-label text-input-text-neutral"
        >
          {label}
        </label>
      )}

      <div className="relative">
        {Icon && (
          <Icon
            size={TAMANO_ICONO[size]}
            stroke={2}
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute top-1/2 left-input-padding-x -translate-y-1/2',
              hayError ? 'text-input-icon-error' : 'text-input-icon-neutral-subtle',
            )}
          />
        )}
        <input
          id={idCampo}
          disabled={disabled}
          aria-invalid={hayError || undefined}
          aria-describedby={mensaje ? idMensaje : undefined}
          className={cn(
            'block w-full border-input-border-width bg-input-background-neutral px-input-padding-x font-input-font-weight text-input-text-neutral transition-colors',
            'placeholder:text-input-text-neutral-subtle',
            'focus:outline-input-border-width-focus focus:outline-input-border-focus',
            'disabled:cursor-not-allowed disabled:bg-input-background-neutral-disabled disabled:text-input-text-neutral-disabled',
            hayError ? 'border-input-border-error' : 'border-input-border-neutral-strong',
            TAMANOS[size],
            Icon && SANGRIA_CON_ICONO[size],
            className,
          )}
          {...resto}
        />
      </div>

      {mensaje && (
        <p
          id={idMensaje}
          className={cn(
            'mt-input-gap-message text-input-font-size-message',
            hayError ? 'text-input-text-error' : 'text-input-text-neutral-subtle',
          )}
        >
          {mensaje}
        </p>
      )}
    </div>
  )
}
