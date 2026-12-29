// El menú de la izquierda. Sale solo de los archivos de docs-site/paginas/ (paginas.ts).
import { useEffect, useId, useRef } from 'react'
import { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList } from '../ui/navigation-menu'
import { esVistaGeneral, grupos } from './paginas'

export function Menu({ ruta }: { ruta?: string }) {
  const id = useId()
  const actual = useRef<HTMLAnchorElement>(null)

  // Si la página actual queda abajo del menú, se baja hasta ella sin mover la página.
  useEffect(() => {
    const hueco = actual.current?.closest('aside')
    if (hueco) hueco.scrollTop = actual.current!.offsetTop - hueco.clientHeight / 2
  }, [])

  return (
    <NavigationMenu aria-label="Páginas" className="gap-space-xl">
      {grupos.map((grupo) => (
        <div key={grupo.carpeta}>
          <p id={`${id}-${grupo.carpeta}`} className="px-space-md pb-space-sm text-label text-text-neutral">
            {grupo.titulo}
          </p>
          <NavigationMenuList aria-labelledby={`${id}-${grupo.carpeta}`}>
            {grupo.paginas.map((p) => (
              <NavigationMenuItem key={p.ruta}>
                <NavigationMenuLink href={p.ruta} active={p.ruta === ruta} ref={p.ruta === ruta ? actual : undefined}>
                  {esVistaGeneral(p, grupo) ? 'Vista general' : p.titulo}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </div>
      ))}
    </NavigationMenu>
  )
}
