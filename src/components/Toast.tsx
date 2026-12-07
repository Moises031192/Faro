import { useEffect, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react'
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconBell,
  IconCircleCheck,
  IconInfoCircle,
  IconX,
  type TablerIcon,
} from '@tabler/icons-react'
import { cn } from '../lib/cn'
import { Button } from '@/components'

export type ToastVariant = 'neutral' | 'info' | 'success' | 'warning' | 'error'

// Todos los colores, medidas, letras y sombras salen de los tokens de component.toast
// (tokens/tokens.json). Las clases se generan con «npm run tokens».

/** Icono de cada variante. El significado lo dice el título; el icono lo refuerza. */
const ICONOS: Record<ToastVariant, TablerIcon> = {
  neutral: IconBell,
  info: IconInfoCircle,
  success: IconCircleCheck,
  warning: IconAlertTriangle,
  error: IconAlertCircle,
}

/** Color del icono en cada variante. */
const COLORES: Record<ToastVariant, string> = {
  neutral: 'text-toast-icon-neutral-subtle',
  info: 'text-toast-icon-info',
  success: 'text-toast-icon-success',
  warning: 'text-toast-icon-warning',
  error: 'text-toast-icon-error',
}

/** Tiempo por defecto antes de cerrarse solo, en milisegundos. */
const DURACION = 5000

export interface ToastProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  /**
   * Si el aviso se ve. Toast se queda montado aunque esté cerrado: así el lector de
   * pantalla anuncia el aviso al abrirse.
   */
  open: boolean
  /**
   * Se llama al pulsar el botón de cerrar, con Esc dentro del aviso o al acabar
   * `duration`. Si falta, no hay botón de cerrar ni cierre automático.
   */
  onClose?: () => void
  /** Qué comunica el aviso: cambia el icono y su color. Por defecto: neutral. */
  variant?: ToastVariant
  /** Título visible del aviso: qué ha pasado, en pocas palabras. */
  title: string
  /** Frase de detalle bajo el título. */
  description?: string
  /** Una acción bajo el texto, normalmente un Button sm: «Deshacer». Con acción no se cierra solo. */
  action?: ReactNode
  /**
   * Milisegundos hasta que se cierra solo. null: no se cierra solo. Por defecto 5000,
   * salvo con `action` o con variant="error", que no se cierran solos.
   */
  duration?: number | null
}

export function Toast({ open, variant = 'neutral', ...resto }: ToastProps) {
  return (
    // La zona que anuncia está siempre en la página: si apareciera a la vez que el aviso,
    // muchos lectores de pantalla no lo leerían. error se anuncia de inmediato (alert);
    // el resto, al terminar lo que se esté leyendo (status).
    <div role={variant === 'error' ? 'alert' : 'status'} aria-atomic="true">
      {/* La caja se monta al abrir: así la pausa y la cuenta atrás empiezan de cero. */}
      {open && <CajaDelAviso variant={variant} {...resto} />}
    </div>
  )
}

function CajaDelAviso({
  onClose,
  variant,
  title,
  description,
  action,
  duration,
  className,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...resto
}: Omit<ToastProps, 'open' | 'variant'> & { variant: ToastVariant }) {
  // Un aviso con acción o de error no se cierra solo: la persona necesita tiempo para
  // leerlo y actuar (WCAG 2.2.1, «Tiempo ajustable»).
  const espera = duration !== undefined ? duration : action || variant === 'error' ? null : DURACION
  // La cuenta atrás se para con el ratón encima o con el foco dentro.
  const [ratonEncima, setRatonEncima] = useState(false)
  const [focoDentro, setFocoDentro] = useState(false)
  const enPausa = ratonEncima || focoDentro

  // onClose puede cambiar en cada render de la pantalla; la cuenta atrás no se reinicia.
  const cerrar = useRef(onClose)
  useEffect(() => {
    cerrar.current = onClose
  })

  useEffect(() => {
    if (espera === null || enPausa || !cerrar.current) return
    const reloj = window.setTimeout(() => cerrar.current?.(), espera)
    return () => window.clearTimeout(reloj)
  }, [espera, enPausa])

  const alPulsarTecla = (evento: KeyboardEvent<HTMLDivElement>) => {
    if (evento.key === 'Escape' && onClose) {
      evento.stopPropagation()
      onClose()
    }
  }

  const Icono = ICONOS[variant]

  return (
    <div
      onKeyDown={alPulsarTecla}
      onMouseEnter={(e) => {
        setRatonEncima(true)
        onMouseEnter?.(e)
      }}
      onMouseLeave={(e) => {
        setRatonEncima(false)
        onMouseLeave?.(e)
      }}
      onFocus={(e) => {
        setFocoDentro(true)
        onFocus?.(e)
      }}
      onBlur={(e) => {
        // Solo si el foco sale del aviso, no si pasa de la acción al botón de cerrar.
        if (!e.currentTarget.contains(e.relatedTarget)) setFocoDentro(false)
        onBlur?.(e)
      }}
      className={cn(
        'flex w-full max-w-toast-content-width items-start gap-toast-gap rounded-toast-radius border-toast-border-width border-toast-border-neutral bg-toast-background-neutral p-toast-padding shadow-toast-elevation',
        className,
      )}
      {...resto}
    >
      <Icono
        aria-hidden="true"
        className={cn('size-toast-icon-size shrink-0 stroke-toast-icon-stroke', COLORES[variant])}
      />
      <div className="min-w-0 flex-1">
        <p className="text-toast-font-size-title text-toast-text-neutral">{title}</p>
        {description && (
          <p className="mt-toast-gap-description text-toast-font-size-description text-toast-text-neutral-subtle">
            {description}
          </p>
        )}
        {action && <div className="mt-toast-gap-action">{action}</div>}
      </div>
      {onClose && (
        <Button variant="ghost" size="sm" iconStart={IconX} aria-label="Cerrar aviso" onClick={onClose} />
      )}
    </div>
  )
}
