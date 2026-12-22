/**
 * Dice si un correo está bien escrito: algo delante de la @, algo detrás y un punto
 * en la parte de detrás (nombre@ejemplo.com). No comprueba que el correo exista,
 * solo su forma. Los espacios al principio y al final no cuentan.
 */
export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value.trim())
}
