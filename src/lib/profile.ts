// Comprobaciones de los datos del perfil. Solo lógica, sin nada visible: la usa la
// pantalla src/screens/perfil.tsx para decidir qué errorMessage enseña cada campo.
// Los textos siguen el contrato de Input: dicen cómo arreglarlo, sin culpar.

/**
 * Un correo bien escrito: algo antes de la @, una sola @, y después un dominio con al
 * menos un punto, sin espacios. No comprueba que el correo exista, solo su forma.
 */
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/

/** El mensaje de error del nombre, o undefined si está bien. */
export function nameError(name: string): string | undefined {
  if (name.trim() === '') return 'Escribe tu nombre'
}

/** El mensaje de error del correo, o undefined si está bien. */
export function emailError(email: string): string | undefined {
  const value = email.trim()
  if (value === '') return 'Escribe tu correo electrónico'
  if (!value.includes('@')) return 'Escribe un correo con @, como nombre@ejemplo.com'
  if (!EMAIL.test(value)) return 'Revisa el correo: tiene que ser como nombre@ejemplo.com'
}
