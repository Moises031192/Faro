import type { InputHTMLAttributes } from 'react'
import { cn } from '../lib/cn'

// Todos los colores, medidas y letras salen de los tokens de component.switch
// (tokens/tokens.json). Las clases se generan con «npm run tokens».

export interface SwitchProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'role' | 'size' | 'children' | 'checked' | 'defaultChecked' | 'aria-label' | 'aria-labelledby'
  > {
  /**
   * Texto al lado del interruptor, que dice qué opción es. Es obligatorio: también es su
   * nombre para el lector de pantalla (regla 3 de docs/accesibilidad.md).
   */
  label: string
  /** Si la opción está activada. Lo controla la pantalla, que lo cambia en onChange. */
  checked: boolean
  /** No se usa: el nombre es siempre `label`, para que lo que se oye sea lo que se ve. */
  'aria-label'?: never
  /** No se usa: el nombre es siempre `label`. */
  'aria-labelledby'?: never
}

/** El dibujo de la pista y de la bolita según esté activado, sin activar o desactivado. */
function colores(checked: boolean, disabled: boolean) {
  if (disabled) {
    return {
      pista: 'border-switch-border-neutral-strong bg-switch-background-neutral-disabled',
      bolita: 'text-switch-icon-neutral-disabled',
    }
  }
  if (checked) {
    return {
      pista: 'border-transparent bg-switch-background-brand group-hover:bg-switch-background-brand-hover',
      bolita: 'text-switch-icon-brand-inverted',
    }
  }
  return {
    pista:
      'border-switch-border-neutral-strong bg-switch-background-neutral group-hover:bg-switch-background-neutral-hover',
    bolita: 'text-switch-icon-neutral-subtle',
  }
}

/**
 * Por dentro es una casilla nativa (<input type="checkbox">) con role="switch", invisible
 * y del tamaño de la pista. Así el navegador hace solo lo difícil: se alcanza con Tab, se
 * cambia con Espacio o con un clic, y el lector de pantalla dice si está activado.
 */
export function Switch({ label, checked, disabled = false, className, ...resto }: SwitchProps) {
  const { pista, bolita } = colores(checked, disabled)
  const cursor = disabled ? 'cursor-not-allowed' : 'cursor-pointer'

  return (
    // El <label> rodea todo: pulsar el texto también cambia el interruptor.
    <label
      className={cn(
        'group inline-flex items-center gap-switch-gap',
        cursor,
        className,
      )}
    >
      <span
        className={cn(
          'relative flex h-switch-height w-switch-width shrink-0 items-center rounded-switch-radius border-switch-border-width p-switch-padding transition-colors',
          // Anillo de foco doble, igual que el del botón: el de color y un aro blanco por fuera.
          'has-[input:focus-visible]:outline-switch-border-width-focus has-[input:focus-visible]:outline-offset-switch-border-width-focus has-[input:focus-visible]:outline-switch-border-focus has-[input:focus-visible]:shadow-switch-elevation-focus',
          checked ? 'justify-end' : 'justify-start',
          pista,
        )}
      >
        <input
          {...resto}
          type="checkbox"
          role="switch"
          checked={checked}
          disabled={disabled}
          // El navegador le pone su propio cursor a una casilla: hay que repetirlo aquí.
          className={cn('absolute inset-0 size-full opacity-0', cursor)}
        />
        <span
          aria-hidden="true"
          className={cn('pointer-events-none size-switch-icon-size rounded-switch-radius bg-current', bolita)}
        />
      </span>
      <span
        className={cn(
          'text-switch-font-size-label',
          disabled ? 'text-switch-text-neutral-disabled' : 'text-switch-text-neutral',
        )}
      >
        {label}
      </span>
    </label>
  )
}
