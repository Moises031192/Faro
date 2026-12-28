// La estructura de todas las páginas: la barra arriba, el menú a la izquierda y la página.
import type { ReactNode } from 'react'
import { Barra } from './Barra'
import { Menu } from './Menu'

export interface LayoutProps {
  /** La dirección de la página, para marcarla en el menú. */
  ruta?: string
  children: ReactNode
}

export function Layout({ ruta, children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-web-background text-text-neutral">
      <a
        href="#contenido"
        className="sr-only z-50 rounded-radius-md bg-web-background text-label focus-visible:not-sr-only focus-visible:fixed focus-visible:top-space-sm focus-visible:left-space-sm focus-visible:p-space-md focus-visible:outline-border-width-focus focus-visible:outline-border-focus"
      >
        Saltar al contenido
      </a>
      <Barra ruta={ruta} />
      <div className="mx-auto flex max-w-web-page">
        <aside className="sticky top-web-bar hidden h-web-below-bar w-full max-w-web-menu shrink-0 overflow-y-auto border-r-border-width border-border-neutral p-web-gutter lg:block">
          <Menu ruta={ruta} />
        </aside>
        <main id="contenido" tabIndex={-1} className="min-w-0 flex-1 px-web-gutter py-web-gutter outline-none md:px-web-gutter-wide md:py-web-gutter-wide">
          <div className="mx-auto flex max-w-web-content flex-col gap-web-section pb-web-section">{children}</div>
        </main>
      </div>
    </div>
  )
}
