import { type HTMLAttributes, type ReactNode } from 'react';
export type DialogSize = 'sm' | 'md' | 'lg';
export interface DialogProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
    /** Si el diálogo está abierto. Lo controla la pantalla. */
    open: boolean;
    /**
     * Se llama cuando la persona pide cerrarlo: con Esc, con el botón de cerrar o
     * pulsando fuera del panel. La pantalla tiene que poner `open` a false.
     */
    onClose: () => void;
    /** Título visible del diálogo. También es su nombre para el lector de pantalla. */
    title: string;
    /** Frase corta bajo el título. El lector de pantalla la lee al abrirlo. */
    description?: string;
    /** Ancho máximo del panel. Por defecto: md. */
    size?: DialogSize;
    /** Cuerpo del diálogo. */
    children?: ReactNode;
    /**
     * Pie con las acciones, alineadas a la derecha: normalmente uno o dos Button. Si la
     * acción no se puede deshacer, el botón de cancelar lleva `autoFocus` y el de
     * confirmar, `variant="error"`: así pulsar Enter sin querer no la confirma.
     */
    footer?: ReactNode;
}
/**
 * Usa el elemento <dialog> nativo, abierto con showModal(). Así el navegador hace solo
 * lo difícil: deja el resto de la página inerte (ni se pulsa ni se llega con Tab),
 * mantiene el foco dentro, lo cierra con Esc y pinta el velo (::backdrop).
 */
export declare function Dialog({ open, onClose, title, description, size, children, footer, className, ...resto }: DialogProps): import("react").JSX.Element;
