import { type InputHTMLAttributes } from 'react';
import type { TablerIcon } from '@tabler/icons-react';
export type InputSize = 'sm' | 'md' | 'lg';
interface InputBase extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'aria-label' | 'aria-labelledby'> {
    /** Texto de ayuda bajo el campo. Se oculta si hay errorMessage. */
    hint?: string;
    /**
     * El valor no es válido: pinta el campo en rojo y avisa al lector de pantalla
     * (aria-invalid). Si hay errorMessage, se activa solo.
     */
    invalid?: boolean;
    /** Texto que explica el error, bajo el campo. Sustituye al hint y activa invalid. */
    errorMessage?: string;
    /** Icono opcional de Tabler dentro del campo, delante del texto. */
    iconStart?: TablerIcon;
    /** Alto y tipografía del campo. Por defecto: md. */
    size?: InputSize;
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
    label: string;
    'aria-label'?: never;
    'aria-labelledby'?: never;
};
type SinEtiquetaVisible = {
    label?: undefined;
} & ({
    'aria-label': string;
    'aria-labelledby'?: never;
} | {
    'aria-labelledby': string;
    'aria-label'?: never;
});
export type InputProps = InputBase & (ConEtiqueta | SinEtiquetaVisible);
export declare function Input({ label, hint, invalid, errorMessage, iconStart: IconStart, size, id, className, disabled, ...resto }: InputProps): import("react").JSX.Element;
export {};
