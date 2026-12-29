import type { ReactNode } from 'react'

/** Coloca lo que lleva dentro en dos columnas, o en una si la pantalla es pequeña. */
export function Rejilla({ children }: { children: ReactNode }) {
  return <div className="grid items-start gap-web-block md:grid-cols-2">{children}</div>
}
