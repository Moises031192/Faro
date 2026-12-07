import { useId, type InputHTMLAttributes } from 'react'
import type { TablerIcon } from '@tabler/icons-react'
import { cn } from '../lib/cn'

export type InputSize = 'sm' | 'md' | 'lg'

// Todos los colores, medidas y letras salen de los tokens de component.input
// (tokens/tokens.json). Las clases se generan con «npm run tokens».

/** Alto y esquinas de la caja que rodea al campo. */
const CAJA: Record<InputSize, string> = {
  sm: 'h-input-height-sm rounded-input-radius-sm',
  md: 'h-input-height-md rounded-input-radius-md',
  lg: 'h-input-height-lg rounded-input-radius-lg',
}

/** Tamaño de la letra escrita. */
const TEXTO: Record<InputSize, string> = {
  sm: 'text-input-font-size-sm',
  md: 'text-input-font-size-md',
  lg: 'text-input-font-size-lg',
}

const TAMANO_ICONO: Record<InputSize, string> = {
  sm: 'size-input-icon-size-sm',
  md: 'size-input-icon-size-md',
  lg: 'size-input-icon-size-lg',
}

interface InputBase
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'aria-label' | 'aria-labelledby'> {
  /** Texto de ayuda bajo el campo. Se oculta si hay errorMessage. */
  hint?: string
  /**
   * El valor no es válido: pinta el campo en rojo y avisa al lector de pantalla
   * (aria-invalid). Si hay errorMessage, se activa solo.
   */
  invalid?: boolean
  /** Texto que explica el error, bajo el campo. Sustituye al hint y activa invalid. */
  errorMessage?: string
  /** Icono opcional de Tabler dentro del campo, delante del texto. */
  iconStart?: TablerIcon
  /** Alto y tipografía del campo. Por defecto: md. */
  size?: InputSize
}

/**
 * Todo campo necesita un nombre que lea el lector de pantalla (regla 3 de
 * docs/accesibilidad.md). Lo normal es la etiqueta visible, `label`. Solo si el diseño
 * no tiene sitio para ella, el nombre va en `aria-label` (un texto que no se ve) o en
 * `aria-labelledby` (el id de un texto que ya está en pantalla). El placeholder no
 * sirve: desaparece al escribir. TypeScript avisa si falta el nombre, y no deja poner
 * `aria-label` si ya hay `label`, para que lo que se oye sea lo mismo que se ve.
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

export type InputProps = InputBase & (ConEtiqueta | SinEtiquetaVisible)

export function Input({
  label,
  hint,
  invalid = false,
  errorMessage,
  iconStart: IconStart,
  size = 'md',
  id,
  className,
  disabled,
  ...resto
}: InputProps) {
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
          className="mb-input-gap-label block text-input-font-size-label text-input-text-neutral"
        >
          {label}
        </label>
      )}

      {/*
        La caja lleva el borde, el fondo y el anillo de foco. Dentro, el icono y el campo
        van uno al lado del otro, así el texto nunca se monta sobre el icono.
      */}
      <div
        className={cn(
          'flex items-center gap-input-gap border-input-border-width px-input-padding-x transition-colors',
          // Anillo de foco doble, igual que el del botón: el de color y un aro blanco por fuera.
          // Usa el mismo criterio que el botón (:focus-visible). En un campo de texto el
          // navegador lo activa también al hacer clic, porque se escribe con el teclado.
          'has-[input:focus-visible]:outline-input-border-width-focus has-[input:focus-visible]:outline-offset-input-border-width-focus has-[input:focus-visible]:outline-input-border-focus has-[input:focus-visible]:shadow-input-elevation-focus',
          disabled
            ? 'cursor-not-allowed bg-input-background-neutral-disabled'
            : 'bg-input-background-neutral',
          hayError ? 'border-input-border-error' : 'border-input-border-neutral-strong',
          CAJA[size],
        )}
      >
        {IconStart && (
          <IconStart
            aria-hidden="true"
            className={cn(
              'pointer-events-none shrink-0 stroke-input-icon-stroke',
              TAMANO_ICONO[size],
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
            'h-full min-w-0 flex-1 bg-transparent font-input-font-weight text-input-text-neutral outline-none',
            'placeholder:text-input-text-neutral-subtle',
            'disabled:cursor-not-allowed disabled:text-input-text-neutral-disabled',
            TEXTO[size],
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
            errorMessage ? 'text-input-text-error' : 'text-input-text-neutral-subtle',
          )}
        >
          {mensaje}
        </p>
      )}
    </div>
  )
}
