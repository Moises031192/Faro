// Sheet de shadcn/ui, con los tokens de Faro DS: un panel que sale por la izquierda. Falta en Faro
// DS: Dialog se abre en el centro y es para una decisión o un dato corto, no para un menú.
import type { ComponentProps } from 'react'
import { IconX } from '@tabler/icons-react'
import { Dialog as SheetPrimitive } from 'radix-ui'
import { Button } from '@/components'
import { cn } from '@/lib/cn'

function Sheet(props: ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root {...props} />
}

function SheetTrigger(props: ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger {...props} />
}

function SheetContent({ className, children, title, ...props }: ComponentProps<typeof SheetPrimitive.Content> & { title: string }) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Overlay className="fixed inset-space-none z-50 bg-backdrop-neutral" />
      <SheetPrimitive.Content
        // El título ya dice qué es: no hace falta una descripción.
        aria-describedby={undefined}
        className={cn(
          'fixed inset-y-space-none left-space-none z-50 flex w-full max-w-web-menu flex-col overflow-y-auto border-r-border-width border-border-neutral bg-web-background p-web-gutter shadow-elevation-lg outline-none',
          className,
        )}
        {...props}
      >
        <div className="flex items-center justify-between pb-space-lg">
          <SheetPrimitive.Title className="text-title text-text-neutral">{title}</SheetPrimitive.Title>
          <SheetPrimitive.Close asChild>
            <Button variant="ghost" size="sm" iconStart={IconX} aria-label="Cerrar" />
          </SheetPrimitive.Close>
        </div>
        {children}
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  )
}

export { Sheet, SheetContent, SheetTrigger }
