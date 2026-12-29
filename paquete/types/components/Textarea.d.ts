import { type TextareaHTMLAttributes } from 'react';
export type TextareaSize = 'sm' | 'md' | 'lg';
interface TextareaBase extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'aria-label' | 'aria-labelledby'> {
    /** Texto de ayuda bajo el campo. Se oculta si hay errorMessage. */
    hint?: string;
    /**
     * El valor no es válido: pinta el borde de error y avisa al lector de pantalla
     * (aria-invalid). Si hay errorMessage, se activa solo.
     */
    invalid?: boolean;
    /** Texto que explica el error, bajo el campo. Sustituye al hint y activa invalid. */
    errorMessage?: string;
    /** Rellenos, letra y esquinas del campo. Por defecto: md. */
    size?: TextareaSize;
}
/**
 * Igual que en Input: todo campo necesita un nombre que lea el lector de pantalla
 * (regla 3 de docs/accesibilidad.md). Lo normal es la etiqueta visible, `label`. Solo si
 * el diseño no tiene sitio para ella, el nombre va en `aria-label` o en `aria-labelledby`.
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
export type TextareaProps = TextareaBase & (ConEtiqueta | SinEtiquetaVisible);
export declare function Textarea({ label, hint, invalid, errorMessage, size, rows, id, className, ...resto }: TextareaProps): import("react").JSX.Element;
export {};
