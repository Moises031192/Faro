import type { HTMLAttributes, MouseEventHandler, ReactNode } from 'react';
import type { TablerIcon } from '@tabler/icons-react';
interface CardBase extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick' | 'title'> {
    /** Título de la tarjeta. */
    title?: string;
    /** Frase corta bajo el título. */
    description?: string;
    /**
     * Nivel de encabezado del título: 2 para h2, 3 para h3… Depende de dónde va la
     * tarjeta, no del tamaño de la letra (que es siempre el mismo): bajo el h1 de la
     * pantalla, 2; dentro de una sección con h2, 3. Por defecto: 3.
     */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    /** Icono opcional de Tabler, delante del título. */
    iconStart?: TablerIcon;
    /** Contenido alineado a la derecha del título: un botón, una etiqueta... */
    action?: ReactNode;
    /** Zona inferior separada por una línea. */
    footer?: ReactNode;
}
/**
 * Una tarjeta pulsable tiene que poder usarse con el teclado, así que su título pasa a
 * ser un botón (con onClick) o un enlace (con href) que ocupa toda la tarjeta.
 * TypeScript avisa si falta el título o la acción.
 */
type CardPulsable = {
    /** La tarjeta entera se puede pulsar: con el ratón, con Tab + Enter o con Espacio. */
    interactive: true;
    title: string;
} & ({
    onClick: MouseEventHandler<HTMLButtonElement>;
    href?: never;
} | {
    href: string;
    onClick?: never;
});
type CardFija = {
    interactive?: false;
    title?: string;
    onClick?: never;
    href?: never;
};
export type CardProps = CardBase & (CardPulsable | CardFija);
export declare function Card({ title, description, iconStart: IconStart, action, footer, headingLevel, interactive, onClick, href, className, children, ...resto }: CardProps): import("react").JSX.Element;
export {};
