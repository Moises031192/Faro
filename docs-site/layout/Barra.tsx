// La barra de arriba: el nombre, que lleva a la portada, y el buscador. En una pantalla pequeña,
// donde no cabe el menú, también el botón que lo abre.
import { IconMenu2 } from '@tabler/icons-react'
import { Button } from '@/components'
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet'
import { Buscador } from './Buscador'
import { Menu } from './Menu'

export function Barra({ ruta }: { ruta?: string }) {
  return (
    <header className="sticky top-space-none z-40 border-b-border-width border-border-neutral bg-web-background">
      <div className="mx-auto flex h-web-bar max-w-web-page items-center gap-space-md px-web-gutter">
        <div className="lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" iconStart={IconMenu2} aria-label="Abrir el menú" />
            </SheetTrigger>
            <SheetContent title="Menú">
              <Menu ruta={ruta} />
            </SheetContent>
          </Sheet>
        </div>
        <a
          href="/"
          className="flex min-h-size-sm shrink-0 items-center rounded-radius-sm text-title text-text-neutral focus-visible:outline-border-width-focus focus-visible:outline-offset-border-width-focus focus-visible:outline-border-focus focus-visible:shadow-elevation-focus"
        >
          Faro DS
        </a>
        <div className="ml-auto w-full max-w-web-search">
          <Buscador />
        </div>
      </div>
    </header>
  )
}
