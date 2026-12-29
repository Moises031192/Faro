import type { InputHTMLAttributes } from 'react';
export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'role' | 'size' | 'children' | 'checked' | 'defaultChecked' | 'aria-label' | 'aria-labelledby'> {
    /**
     * Texto al lado del interruptor, que dice qué opción es. Es obligatorio: también es su
     * nombre para el lector de pantalla (regla 3 de docs/accesibilidad.md).
     */
    label: string;
    /** Si la opción está activada. Lo controla la pantalla, que lo cambia en onChange. */
    checked: boolean;
    /** No se usa: el nombre es siempre `label`, para que lo que se oye sea lo que se ve. */
    'aria-label'?: never;
    /** No se usa: el nombre es siempre `label`. */
    'aria-labelledby'?: never;
}
/**
 * Por dentro es una casilla nativa (<input type="checkbox">) con role="switch", invisible
 * y del tamaño de la pista. Así el navegador hace solo lo difícil: se alcanza con Tab, se
 * cambia con Espacio o con un clic, y el lector de pantalla dice si está activado.
 */
export declare function Switch({ label, checked, disabled, className, ...resto }: SwitchProps): import("react").JSX.Element;
