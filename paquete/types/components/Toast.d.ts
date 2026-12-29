import { type HTMLAttributes, type ReactNode } from 'react';
export type ToastVariant = 'neutral' | 'info' | 'success' | 'warning' | 'error';
export interface ToastProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
    /**
     * Si el aviso se ve. Toast se queda montado aunque esté cerrado: así el lector de
     * pantalla anuncia el aviso al abrirse.
     */
    open: boolean;
    /**
     * Se llama al pulsar el botón de cerrar, con Esc dentro del aviso o al acabar
     * `duration`. Si falta, no hay botón de cerrar ni cierre automático.
     */
    onClose?: () => void;
    /** Qué comunica el aviso: cambia el icono y su color. Por defecto: neutral. */
    variant?: ToastVariant;
    /** Título visible del aviso: qué ha pasado, en pocas palabras. */
    title: string;
    /** Frase de detalle bajo el título. */
    description?: string;
    /** Una acción bajo el texto, normalmente un Button sm: «Deshacer». Con acción no se cierra solo. */
    action?: ReactNode;
    /**
     * Milisegundos hasta que se cierra solo. null: no se cierra solo. Por defecto 5000,
     * salvo con `action` o con variant="error", que no se cierran solos.
     */
    duration?: number | null;
}
export declare function Toast({ open, variant, ...resto }: ToastProps): import("react").JSX.Element;
