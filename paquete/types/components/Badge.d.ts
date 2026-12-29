import type { HTMLAttributes, ReactNode } from 'react';
import type { TablerIcon } from '@tabler/icons-react';
export type BadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'error';
export type BadgeSize = 'sm' | 'md';
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    /** Color según lo que se quiera comunicar. Por defecto: neutral. */
    variant?: BadgeVariant;
    /** Alto y tipografía de la etiqueta. Por defecto: sm. */
    size?: BadgeSize;
    /** Icono opcional de Tabler, delante del texto. */
    iconStart?: TablerIcon;
    /**
     * El texto de la etiqueta. Es obligatorio: el icono es decorativo y se oculta al
     * lector de pantalla, y el color nunca es la única señal (docs/accesibilidad.md).
     */
    children: Exclude<ReactNode, null | undefined | boolean>;
}
export declare function Badge({ variant, size, iconStart: IconStart, className, children, ...resto }: BadgeProps): import("react").JSX.Element;
