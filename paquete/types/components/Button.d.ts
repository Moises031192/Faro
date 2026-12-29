import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { type TablerIcon } from '@tabler/icons-react';
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'error';
export type ButtonSize = 'sm' | 'md' | 'lg';
type ButtonBase = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
    /** Qué peso visual tiene el botón. Por defecto: primary. */
    variant?: ButtonVariant;
    /** Alto y tipografía del botón. Por defecto: md. */
    size?: ButtonSize;
    /** Icono de Tabler delante del texto: iconStart={IconPlus} */
    iconStart?: TablerIcon;
    /** Icono de Tabler detrás del texto: iconEnd={IconChevronRight} */
    iconEnd?: TablerIcon;
    /** Muestra una rueda girando y bloquea el botón. */
    isLoading?: boolean;
    /** Ocupa todo el ancho disponible. */
    fullWidth?: boolean;
};
/** Contenido que se lee en voz alta: texto o elementos, pero no un hueco vacío. */
type Contenido = Exclude<ReactNode, null | undefined | boolean>;
/**
 * Un botón sin texto no se puede leer en voz alta, así que en ese caso necesita
 * aria-label (o aria-labelledby, el id de un texto que ya está en pantalla).
 * TypeScript avisa si falta.
 */
export type ButtonProps = ButtonBase & ({
    children: Contenido;
} | {
    children?: undefined;
    'aria-label': string;
} | {
    children?: undefined;
    'aria-labelledby': string;
});
export declare function Button({ variant, size, iconStart: IconStart, iconEnd: IconEnd, isLoading, fullWidth, type, disabled, onClick, className, children, ...resto }: ButtonProps): import("react").JSX.Element;
export {};
