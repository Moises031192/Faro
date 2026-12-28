// Command de shadcn/ui, con los tokens de Faro DS: un campo con una lista de resultados que se
// recorre con las flechas. El campo es el Input de Faro DS. Falta en Faro DS: una lista de opciones.
import type { ComponentProps } from 'react'
import { Command as CommandPrimitive } from 'cmdk'
import { cn } from '@/lib/cn'

function Command(props: ComponentProps<typeof CommandPrimitive>) {
  return <CommandPrimitive {...props} />
}

/** Con asChild, le pasa a otro campo lo que necesita para mover la lista. */
function CommandInput(props: ComponentProps<typeof CommandPrimitive.Input>) {
  return <CommandPrimitive.Input {...props} />
}

function CommandList({ className, ...props }: ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      className={cn(
        'max-h-web-results-height overflow-y-auto rounded-radius-lg border-border-width border-border-neutral bg-web-background p-space-sm shadow-elevation-lg',
        className,
      )}
      {...props}
    />
  )
}

function CommandEmpty(props: ComponentProps<typeof CommandPrimitive.Empty>) {
  return <CommandPrimitive.Empty className="p-space-md text-body text-text-neutral-subtle" {...props} />
}

function CommandItem({ className, ...props }: ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      className={cn(
        'flex cursor-pointer flex-col rounded-radius-md px-space-md py-space-sm text-label text-text-neutral data-[selected=true]:bg-web-selected',
        className,
      )}
      {...props}
    />
  )
}

export { Command, CommandEmpty, CommandInput, CommandItem, CommandList }
