import { useId, type TextareaHTMLAttributes } from 'react'
import { cn } from '../lib/cn'

export type TextareaSize = 'sm' | 'md' | 'lg'

// Todos los colores, medidas y letras salen de los tokens de component.textarea
// (tokens/tokens.json). Las clases se generan con «npm run tokens».

/** Relleno de arriba y abajo, esquinas y tamaño de la letra escrita. */
const TAMANOS: Record<TextareaSize, string> = {
  sm: 'py-textarea-padding-y-sm rounded-textarea-radius-sm text-textarea-font-size-sm',
  md: 'py-textarea-padding-y-md rounded-textarea-radius-md text-textarea-font-size-md',
  lg: 'py-textarea-padding-y-lg rounded-textarea-radius-lg text-textarea-font-size-lg',
}

interface TextareaBase
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'aria-label' | 'aria-labelledby'> {
  /** Texto de ayuda bajo el campo. Se oculta si hay errorMessage. */
  hint?: string
  /**
   * El valor no es válido: pinta el borde de error y avisa al lector de pantalla
   * (aria-invalid). Si hay errorMessage, se activa solo.
   */
  invalid?: boolean
  /** Texto que explica el error, bajo el campo. Sustituye al hint y activa invalid. */
  errorMessage?: string
  /** Rellenos, letra y esquinas del campo. Por defecto: md. */
  size?: TextareaSize
}

/**
 * Igual que en Input: todo campo necesita un nombre que lea el lector de pantalla
 * (regla 3 de docs/accesibilidad.md). Lo normal es la etiqueta visible, `label`. Solo si
 * el diseño no tiene sitio para ella, el nombre va en `aria-label` o en `aria-labelledby`.
 */
type ConEtiqueta = {
  /** Etiqueta visible encima del campo. */
  label: string
  'aria-label'?: never
  'aria-labelledby'?: never
}

type SinEtiquetaVisible = { label?: undefined } & (
  | { /** Nombre del campo cuando no hay etiqueta visible. */ 'aria-label': string; 'aria-labelledby'?: never }
  | { /** Id del texto en pantalla que nombra al campo. */ 'aria-labelledby': string; 'aria-label'?: never }
)

export type TextareaProps = TextareaBase & (ConEtiqueta | SinEtiquetaVisible)

export function Textarea({
  label,
  hint,
  invalid = false,
  errorMessage,
  size = 'md',
  rows = 4,
  id,
  className,
  ...resto
}: TextareaProps) {
  const idAuto = useId()
  const idCampo = id ?? idAuto
  const idMensaje = `${idCampo}-mensaje`
  const hayError = invalid || Boolean(errorMessage)
  const mensaje = errorMessage || hint

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={idCampo}
          className="mb-textarea-gap-label block text-textarea-font-size-label text-textarea-text-neutral"
        >
          {label}
        </label>
      )}

      <textarea
        id={idCampo}
        rows={rows}
        aria-invalid={hayError || undefined}
        aria-describedby={mensaje ? idMensaje : undefined}
        className={cn(
          // Se estira solo hacia abajo: a lo ancho ocupa siempre su sitio.
          'block w-full resize-y border-textarea-border-width bg-textarea-background-neutral px-textarea-padding-x font-textarea-font-weight text-textarea-text-neutral transition-colors',
          'placeholder:text-textarea-text-neutral-subtle',
          // Anillo de foco doble, igual que el de Input: el de color y un aro blanco por fuera.
          'focus-visible:outline-textarea-border-width-focus focus-visible:outline-offset-textarea-border-width-focus focus-visible:outline-textarea-border-focus focus-visible:shadow-textarea-elevation-focus',
          'disabled:cursor-not-allowed disabled:bg-textarea-background-neutral-disabled disabled:text-textarea-text-neutral-disabled',
          hayError ? 'border-textarea-border-error' : 'border-textarea-border-neutral-strong',
          TAMANOS[size],
          className,
        )}
        {...resto}
      />

      {mensaje && (
        <p
          id={idMensaje}
          className={cn(
            'mt-textarea-gap-message text-textarea-font-size-message',
            errorMessage ? 'text-textarea-text-error' : 'text-textarea-text-neutral-subtle',
          )}
        >
          {mensaje}
        </p>
      )}
    </div>
  )
}
