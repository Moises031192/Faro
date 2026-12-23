// Las piezas que comparten las páginas de Datos que leen metrics/metrics.json. Son solo de
// estas páginas: no son componentes de Faro DS ni se usan en la app.
import type { ReactNode } from 'react'
import { Badge, Card } from '@/components'
import { fecha, frase, SIN_DATO, type Metricas, type Nota } from './datos'

/** La explicación que acompaña a cada número. */
export function HowItWorks({ children }: { children: ReactNode }) {
  return (
    <p className="text-caption text-text-neutral-subtle">
      <span className="text-label">Cómo se calcula. </span>
      {children}
    </p>
  )
}

export interface PageProps {
  title: string
  intro: ReactNode
  data: Metricas
  /** De cuándo son los datos, si no son de «npm run checks». */
  source?: ReactNode
  children: ReactNode
}

export function Page({ title, intro, data, source, children }: PageProps) {
  return (
    <div className="text-text-neutral">
      <h1 className="text-heading">{title}</h1>
      <p className="mt-space-sm max-w-content-width-lg text-body text-text-neutral-subtle">
        {intro}{' '}
        {source ?? (
          <>
            Calculado el {fecha(data.generatedAt)} con <code>npm run checks</code>.
          </>
        )}
      </p>
      {children}
    </div>
  )
}

export function NoData({ children }: { children?: ReactNode }) {
  return (
    <p className="text-body text-text-neutral">
      {children ?? (
        <>
          Todavía no hay datos. Ejecuta <code>npm run checks</code>.
        </>
      )}
    </p>
  )
}

export function Section({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-space-3xl">
      <h2 className="text-title">{title}</h2>
      {intro && <p className="mt-space-xs max-w-content-width-lg text-body text-text-neutral-subtle">{intro}</p>}
      <div className="mt-space-lg flex flex-col gap-space-lg">{children}</div>
    </section>
  )
}

/** Una nota de 0 a 100, o que no se ha podido medir. */
export function Score({ value }: { value: Nota }) {
  if (value === null) return <span>Sin medir</span>
  return (
    <>
      {value}
      <span className="text-body text-text-neutral-subtle"> de 100</span>
    </>
  )
}

/** Un número grande con su nombre y, debajo, cómo se calcula. */
export function FigureCard({ title, value, how, children }: { title: string; value: ReactNode; how: ReactNode; children?: ReactNode }) {
  return (
    <Card title={title}>
      <p className="text-display">{value}</p>
      {children}
      <div className="mt-space-sm">
        <HowItWorks>{how}</HowItWorks>
      </div>
    </Card>
  )
}

export function CardGrid({ children }: { children: ReactNode }) {
  return <div className="grid items-start gap-space-lg md:grid-cols-2 lg:grid-cols-3">{children}</div>
}

export interface DataTableProps {
  /** Qué hay en la tabla. Lo oye el lector de pantalla. */
  label: string
  columns: string[]
  /** La primera celda de cada fila es su nombre. */
  rows: { key: string; cells: ReactNode[] }[]
}

/** Una tabla que, si no cabe, se desplaza dentro de su hueco (también con el teclado). */
export function DataTable({ label, columns, rows }: DataTableProps) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="overflow-x-auto focus-visible:outline-border-width-focus focus-visible:outline-border-focus"
    >
      <table className="w-full border-collapse text-body">
        <thead>
          <tr className="border-b-border-width border-border-neutral-strong text-label">
            {columns.map((c) => (
              <th key={c} scope="col" className="p-space-sm text-left align-bottom">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((fila) => (
            <tr key={fila.key} className="border-b-border-width border-border-neutral align-top">
              {fila.cells.map((celda, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="p-space-sm text-left text-label">
                    {celda}
                  </th>
                ) : (
                  <td key={i} className="p-space-sm">
                    {celda ?? SIN_DATO}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Los mismos datos de un gráfico, en tabla y plegados. */
export function ChartData(props: DataTableProps) {
  return (
    <details>
      <summary className="w-fit cursor-pointer rounded-radius-sm text-label focus-visible:outline-border-width-focus focus-visible:outline-offset-border-width-focus focus-visible:outline-border-focus">
        {props.label}
      </summary>
      <div className="mt-space-sm">
        <DataTable {...props} />
      </div>
    </details>
  )
}

/** Cómo se leen los puntos de los gráficos. */
export function ChartLegend() {
  return (
    <p className="max-w-content-width-lg text-caption text-text-neutral-subtle">
      Punto relleno: lo guardó <code>npm run checks</code> ese día. Punto hueco: se calculó después (
      <code>npm run historico</code>), pasando los checks de hoy sobre el código que había ese día. Los días en que un
      dato no se podía medir no tienen punto.
    </p>
  )
}

/**
 * El estado de una fila. Un estado de desarrollo no es de salud: va en neutral (ADR-001,
 * principio 5). No se parte en dos líneas aunque la columna sea estrecha.
 */
export function StatusBadge({ children }: { children: string }) {
  return (
    <span className="whitespace-nowrap">
      <Badge>{children}</Badge>
    </span>
  )
}

/** Una lista de fallos, uno por línea. */
export function MessageList({ messages }: { messages: string[] }) {
  return (
    <ul className="flex list-disc flex-col gap-space-xs pl-space-lg text-body">
      {messages.map((m) => (
        <li key={m} className="break-words">
          {frase(m)}
        </li>
      ))}
    </ul>
  )
}
