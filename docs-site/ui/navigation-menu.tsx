// NavigationMenu de shadcn/ui, con los tokens de Faro DS. Aquí solo están las piezas que usa el
// menú de la web: en vertical y sin submenús. Falta en Faro DS: un menú de navegación.
import type { ComponentProps } from 'react'
import { NavigationMenu as NavigationMenuPrimitive } from 'radix-ui'
import { cn } from '@/lib/cn'

function NavigationMenu({ className, ...props }: ComponentProps<typeof NavigationMenuPrimitive.Root>) {
  return <NavigationMenuPrimitive.Root orientation="vertical" className={cn('flex flex-col', className)} {...props} />
}

function NavigationMenuList({ className, ...props }: ComponentProps<typeof NavigationMenuPrimitive.List>) {
  return <NavigationMenuPrimitive.List className={cn('flex flex-col gap-space-2xs', className)} {...props} />
}

function NavigationMenuItem(props: ComponentProps<typeof NavigationMenuPrimitive.Item>) {
  return <NavigationMenuPrimitive.Item {...props} />
}

function NavigationMenuLink({ className, ...props }: ComponentProps<typeof NavigationMenuPrimitive.Link>) {
  return (
    <NavigationMenuPrimitive.Link
      className={cn(
        'flex min-h-size-md items-center rounded-radius-md px-space-md py-space-xs text-label text-text-neutral-subtle transition-colors hover:bg-web-hover hover:text-text-neutral',
        'data-[active]:bg-web-selected data-[active]:text-text-neutral',
        'focus-visible:outline-border-width-focus focus-visible:outline-offset-border-width-focus focus-visible:outline-border-focus focus-visible:shadow-elevation-focus',
        className,
      )}
      {...props}
    />
  )
}

export { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList }
