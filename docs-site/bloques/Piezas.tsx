// Las piezas que comparten los bloques. Son solo de la documentación: no son componentes de
// Faro DS ni se usan en la app.
import { Fragment, useEffect, useState, type ComponentType, type ReactNode } from 'react'
import { composeStories } from '@storybook/react-vite'
import { Badge } from '@/components'
import { cn } from '@/lib/cn'
import { enlaceAlRepositorio, rutaDeHistorias } from './datos'

/** El anillo de foco doble de Faro DS: el de color y, por fuera, un aro blanco. */
const FOCO =
  'focus-visible:outline-border-width-focus focus-visible:outline-offset-border-width-focus focus-visible:outline-border-focus focus-visible:shadow-elevation-focus'

/** Un dato que no está en el sistema: se dice cuál y dónde falta, nunca se inventa. */
export function Pendiente({ children }: { children: ReactNode }) {
  return (
    <p className="flex flex-wrap items-center gap-space-sm text-body text-text-neutral-subtle">
      {/* Un dato pendiente no es un aviso de salud: va en neutral (ADR-001, principio 5). */}
      <Badge>Pendiente</Badge>
      <span className="min-w-0 break-words">{children}</span>
    </p>
  )
}

export function SinContrato({ componente }: { componente: string }) {
  return <Pendiente>{componente} no tiene contrato en contracts/.</Pendiente>
}

export function Enlace({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className={cn('rounded-radius-sm text-text-brand underline', FOCO)}>
      {children}
    </a>
  )
}

/** Un archivo del repositorio, enlazado a GitHub. */
export function Archivo({ ruta }: { ruta: string }) {
  return (
    <Enlace href={enlaceAlRepositorio(ruta)}>
      <code>{ruta}</code>
    </Enlace>
  )
}

/** Un texto con el Markdown que usan los documentos: `código`, **negrita** y [enlaces](…). */
export function Texto({ children, desde = '' }: { children: string; desde?: string }) {
  return children.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((trozo, i) => {
    if (/^`.+`$/.test(trozo)) return <code key={i}>{trozo.slice(1, -1)}</code>
    if (/^\*\*.+\*\*$/.test(trozo)) return <strong key={i}>{trozo.slice(2, -2)}</strong>
    const enlace = /^\[(.+)\]\((.+)\)$/.exec(trozo)
    if (enlace) {
      return (
        <Enlace key={i} href={new URL(enlace[2], enlaceAlRepositorio(desde)).href}>
          <Texto>{enlace[1]}</Texto>
        </Enlace>
      )
    }
    return <Fragment key={i}>{trozo}</Fragment>
  })
}

/** Una lista de puntos, con su título si lleva. */
export function Lista({ titulo, puntos }: { titulo?: string; puntos: ReactNode[] }) {
  return (
    <div className="text-text-neutral">
      {titulo && <h3 className="mb-space-sm text-title">{titulo}</h3>}
      <ul className="flex list-disc flex-col gap-space-sm pl-space-lg text-body">
        {puntos.map((punto, i) => (
          <li key={i}>{punto}</li>
        ))}
      </ul>
    </div>
  )
}

export interface GrupoDeFilas {
  titulo?: string
  /** La primera celda de cada fila es su nombre. */
  filas: { clave: string; celdas: ReactNode[] }[]
}

export interface TablaProps {
  /** Qué hay en la tabla. Lo oye el lector de pantalla. */
  nombre: string
  columnas: string[]
  grupos: GrupoDeFilas[]
}

/** Una tabla con la cabecera gris y el resto en blanco. Si no cabe, se desplaza dentro de su hueco. */
export function Tabla({ nombre, columnas, grupos }: TablaProps) {
  return (
    <div
      role="region"
      aria-label={nombre}
      tabIndex={0}
      className={cn('overflow-x-auto rounded-radius-lg border-border-width border-border-neutral bg-background-neutral text-text-neutral', FOCO)}
    >
      <table className="w-full border-collapse text-left text-body">
        <thead className="bg-background-neutral-subtle text-label">
          <tr>
            {columnas.map((c) => (
              <th key={c} scope="col" className="p-space-md">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        {grupos.map((grupo, i) => (
          <tbody key={i}>
            {grupo.titulo && (
              <tr className="border-t-border-width border-border-neutral">
                <th scope="rowgroup" colSpan={columnas.length} className="px-space-md pt-space-lg pb-space-sm text-title">
                  {grupo.titulo}
                </th>
              </tr>
            )}
            {grupo.filas.map((fila) => (
              <tr key={fila.clave} className="border-t-border-width border-border-neutral align-top">
                {fila.celdas.map((celda, j) =>
                  j === 0 ? (
                    <th key={j} scope="row" className="p-space-md text-label">
                      {celda}
                    </th>
                  ) : (
                    <td key={j} className="p-space-md">
                      {celda}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  )
}

/** Un trozo plegado, que se abre con el ratón, con Enter o con Espacio. */
export function Desplegable({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <details className="text-text-neutral">
      <summary className={cn('w-fit cursor-pointer rounded-radius-sm text-label', FOCO)}>{titulo}</summary>
      <div className="mt-space-md">{children}</div>
    </details>
  )
}

const modulos = import.meta.glob<Parameters<typeof composeStories>[0]>('../../src/components/*.stories.tsx')

/** Una historia de Storybook dibujada en la propia página, con el componente de verdad. */
export function Historia({ componente, historia }: { componente: string; historia: string }) {
  const [cargada, setCargada] = useState<{ clave: string; Dibujo?: ComponentType } | null>(null)
  const clave = `${componente}/${historia}`

  useEffect(() => {
    let vigente = true
    const cargar = modulos[`../../${rutaDeHistorias(componente)}`]
    Promise.resolve(cargar?.()).then(
      (modulo) => {
        const historias = modulo ? (composeStories(modulo) as Record<string, ComponentType>) : {}
        if (vigente) setCargada({ clave, Dibujo: historias[historia] })
      },
      () => vigente && setCargada({ clave }),
    )
    return () => {
      vigente = false
    }
  }, [clave, componente, historia])

  if (cargada?.clave !== clave) return null
  const { Dibujo } = cargada
  if (!Dibujo) {
    return (
      <Pendiente>
        No se ha podido dibujar la historia {historia} de {rutaDeHistorias(componente)}.
      </Pendiente>
    )
  }
  return <Dibujo />
}
