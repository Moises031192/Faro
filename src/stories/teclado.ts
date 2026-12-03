import { expect, userEvent } from 'storybook/test'

/**
 * Ayudas para las historias «Teclado» de cada componente. Comprueban la regla 2 de
 * docs/accesibilidad.md: todo lo pulsable se alcanza con Tab, en orden, y al llegar se
 * ve el anillo de foco doble (el de color por dentro y el aro blanco por fuera).
 */

// El aro blanco es una sombra sin desplazamiento ni desenfoque y con extensión.
const ARO_BLANCO = /(oklch\(1 0 0\)|rgb\(255, 255, 255\)) 0px 0px 0px [1-9]/

interface Opciones {
  /**
   * Dónde se dibuja el anillo, si no es en el propio elemento: en la caja del campo
   * (Input) o en el ::after que cubre la tarjeta (Card).
   */
  dibujo?: Element
  pseudo?: '::after'
}

/** Comprueba que el anillo doble se ve en el elemento enfocado. */
export async function comprobarAnillo(elemento: Element, { dibujo, pseudo }: Opciones = {}) {
  await expect(elemento.matches(':focus-visible')).toBe(true)
  const estilo = getComputedStyle(dibujo ?? elemento, pseudo)
  // Por dentro, el anillo de color.
  await expect(estilo.outlineStyle).not.toBe('none')
  await expect(parseFloat(estilo.outlineWidth)).toBeGreaterThan(0)
  // Por fuera, el aro blanco.
  await expect(estilo.boxShadow).toMatch(ARO_BLANCO)
}

/** Pulsa Tab y comprueba que el foco llega a `elemento` con el anillo doble visible. */
export async function tabHasta(elemento: HTMLElement, opciones: Opciones = {}) {
  await userEvent.tab()
  await expect(elemento).toHaveFocus()
  await comprobarAnillo(elemento, opciones)
}

/** Quita el foco de la historia para empezar el recorrido desde el principio. */
export function empezarDesdeFuera() {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}
