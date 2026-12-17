import {
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { IconX } from '@tabler/icons-react'
import { cn } from '../lib/cn'
import { Button } from '@/components'

export type DialogSize = 'sm' | 'md' | 'lg'

// Todos los colores, medidas, letras y sombras salen de los tokens de component.dialog
// (tokens/tokens.json). Las clases se generan con «npm run tokens».

/** Ancho máximo del panel. */
const ANCHOS: Record<DialogSize, string> = {
  sm: 'max-w-dialog-content-width-sm',
  md: 'max-w-dialog-content-width-md',
  lg: 'max-w-dialog-content-width-lg',
}

export interface DialogProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  /** Si el diálogo está abierto. Lo controla la pantalla. */
  open: boolean
  /**
   * Se llama cuando la persona pide cerrarlo: con Esc, con el botón de cerrar o
   * pulsando fuera del panel. La pantalla tiene que poner `open` a false.
   */
  onClose: () => void
  /** Título visible del diálogo. También es su nombre para el lector de pantalla. */
  title: string
  /** Frase corta bajo el título. El lector de pantalla la lee al abrirlo. */
  description?: string
  /** Ancho máximo del panel. Por defecto: md. */
  size?: DialogSize
  /** Cuerpo del diálogo. */
  children?: ReactNode
  /**
   * Pie con las acciones, alineadas a la derecha: normalmente uno o dos Button. Si la
   * acción no se puede deshacer, el botón de cancelar lleva `autoFocus` y el de
   * confirmar, `variant="error"`: así pulsar Enter sin querer no la confirma.
   */
  footer?: ReactNode
}

/**
 * Usa el elemento <dialog> nativo, abierto con showModal(). Así el navegador hace solo
 * lo difícil: deja el resto de la página inerte (ni se pulsa ni se llega con Tab),
 * mantiene el foco dentro, lo cierra con Esc y pinta el velo (::backdrop).
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  size = 'md',
  children,
  footer,
  className,
  ...resto
}: DialogProps) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const idTitulo = useId()
  const idDescripcion = useId()

  // Lo último que ha pedido la pantalla, para saber si un cierre lo ha pedido la persona
  // (Esc, botón, fuera del panel) o la propia pantalla (open pasa a false).
  const abierto = useRef(open)
  // Dónde estaba el foco antes de abrir, para devolverlo al cerrar.
  const focoPrevio = useRef<HTMLElement | null>(null)
  // Si el clic empezó en el velo: así arrastrar desde el panel hacia fuera no lo cierra.
  const pulsadoFuera = useRef(false)
  // El cuerpo y el pie se montan justo después de abrir el <dialog>. Así un elemento con
  // autoFocus (por ejemplo, «Cancelar») recibe el foco: React lo enfoca al montarlo, y
  // dentro de un <dialog> cerrado no podría. Sin autoFocus, el foco se queda en el
  // primer elemento pulsable, el botón de cerrar.
  const [contenidoMontado, setContenidoMontado] = useState(false)

  useEffect(() => {
    abierto.current = open
    const elemento = dialogo.current
    if (!elemento) return
    if (open && !elemento.open) {
      focoPrevio.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      elemento.showModal()
      setContenidoMontado(true)
    } else if (!open && elemento.open) {
      elemento.close()
    }
  }, [open])

  const alCerrar = () => {
    setContenidoMontado(false)
    // El navegador suele devolver el foco solo; esto lo asegura en todos. Solo actúa si
    // el foco se ha quedado en el diálogo cerrado o en ningún sitio (el body).
    const previo = focoPrevio.current
    const activo = document.activeElement
    if (previo?.isConnected && (!activo || activo === document.body || dialogo.current?.contains(activo))) {
      previo.focus()
    }
    // Si el cierre no lo ha pedido la pantalla, la avisa para que ponga open a false.
    if (abierto.current) onClose()
  }

  // El <dialog> ocupa toda la pantalla y el panel va dentro: un clic en el propio
  // <dialog> es un clic fuera del panel, sobre el velo.
  const alPulsarAbajo = (evento: MouseEvent<HTMLDialogElement>) => {
    pulsadoFuera.current = evento.target === evento.currentTarget
  }
  const alPulsar = (evento: MouseEvent<HTMLDialogElement>) => {
    if (pulsadoFuera.current && evento.target === evento.currentTarget) onClose()
    pulsadoFuera.current = false
  }

  return (
    <dialog
      ref={dialogo}
      aria-labelledby={idTitulo}
      aria-describedby={description ? idDescripcion : undefined}
      onClose={alCerrar}
      onMouseDown={alPulsarAbajo}
      onClick={alPulsar}
      className={cn(
        // Transparente y a pantalla completa; centra el panel y deja un margen en el móvil.
        // «open:flex» y no «flex»: cerrado, el <dialog> tiene que seguir oculto.
        'size-full max-h-none max-w-none items-center justify-center bg-transparent p-dialog-padding-viewport open:flex',
        'backdrop:bg-dialog-backdrop-neutral',
      )}
    >
      <div
        className={cn(
          'max-h-full w-full overflow-y-auto rounded-dialog-radius bg-dialog-background-neutral p-dialog-padding text-dialog-text-neutral shadow-dialog-elevation',
          ANCHOS[size],
          className,
        )}
        {...resto}
      >
        <div className="flex items-start gap-dialog-gap-header">
          <div className="min-w-0 flex-1">
            <h2 id={idTitulo} className="text-dialog-font-size-title">
              {title}
            </h2>
            {description && (
              <p
                id={idDescripcion}
                className="mt-dialog-gap-description text-dialog-font-size-description text-dialog-text-neutral-subtle"
              >
                {description}
              </p>
            )}
          </div>
          <Button variant="ghost" size="sm" iconStart={IconX} aria-label="Cerrar" onClick={onClose} />
        </div>

        {contenidoMontado && children && <div className="mt-dialog-gap text-dialog-font-size-body">{children}</div>}

        {contenidoMontado && footer && (
          <div className="mt-dialog-gap flex flex-wrap justify-end gap-dialog-gap-footer">{footer}</div>
        )}
      </div>
    </dialog>
  )
}
