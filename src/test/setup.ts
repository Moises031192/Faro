// Preparación de los tests de lógica (npm test).
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Desmonta lo que haya dibujado cada test, para que el siguiente empiece de cero.
afterEach(() => cleanup())

// jsdom no sabe abrir ni cerrar un <dialog>. Esta versión mínima hace lo que Dialog
// necesita del navegador: showModal() lo abre y close() lo cierra y lanza el evento
// «close». Lo demás (foco atrapado, Esc, velo) lo hace el navegador de verdad y se
// comprueba en la historia «Teclado» de Storybook.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    if (!this.hasAttribute('open')) return
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
}
