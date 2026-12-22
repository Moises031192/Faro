// Pinta el estado de cada componente (docs/adr/008-estado-de-componentes.md). Los datos están
// en ./datos.ts: este archivo solo sabe dibujarlos.
import { Badge } from '@/components'
import { columnas, dia, frase, metricas, type Criterio, type Metricas } from './datos'

/** ✅, ❌ o —. En un ❌, qué falta sale al pasar el ratón o al llegar con el teclado. */
function CriterionMark({ criterion }: { criterion: Criterio }) {
  if (criterion.passed === null) {
    return (
      <span role="img" aria-label="No cuenta">
        —
      </span>
    )
  }
  if (criterion.passed) {
    return (
      <span role="img" aria-label="Cumple">
        ✅
      </span>
    )
  }
  const falta = criterion.missing.map(frase)
  return (
    <span className="group relative inline-block">
      <span
        role="img"
        aria-label={`No cumple. ${falta.join(' ')}`}
        tabIndex={0}
        className="rounded-radius-sm focus-visible:outline-border-width-focus focus-visible:outline-offset-border-width-focus focus-visible:outline-border-focus"
      >
        ❌
      </span>
      {/* El lector de pantalla ya lo oye en el nombre de la marca. */}
      <span
        aria-hidden="true"
        className="absolute top-full right-0 z-10 hidden w-content-width-sm rounded-radius-md border-border-width border-border-neutral bg-background-neutral p-space-md text-left text-caption text-text-neutral shadow-elevation-md group-focus-within:block group-hover:block"
      >
        {falta.map((texto) => (
          <span key={texto} className="block break-words">
            {texto}
          </span>
        ))}
      </span>
    </span>
  )
}

export interface ComponentStatusPageProps {
  /** Lo que hay en metrics/metrics.json. */
  data?: Metricas
}

export function ComponentStatusPage({ data = metricas }: ComponentStatusPageProps) {
  if (!data) {
    return (
      <p className="text-body text-text-neutral">
        Todavía no hay datos. Ejecuta <code>npm run checks</code>.
      </p>
    )
  }
  const filas = Object.entries(data.components)

  return (
    <div className="text-text-neutral">
      <h1 className="text-heading text-text-neutral">Estado de componentes</h1>
      <p className="mt-space-sm max-w-content-width-lg text-body text-text-neutral-subtle">
        Lo calcula <code>npm run checks</code>; nadie lo pone a mano. Pasa el ratón por un ❌, o llega con
        Tab, para ver qué falta. Calculado el {dia(data.generatedAt)}.
      </p>

      <table className="mt-space-xl w-full border-collapse text-body">
        <thead>
          <tr className="border-b-border-width border-border-neutral-strong text-label">
            <th scope="col" className="p-space-sm text-left">
              Componente
            </th>
            <th scope="col" className="p-space-sm text-left">
              Estado
            </th>
            {filas.length > 0 &&
              columnas(filas[0][1]).map((c) => (
                <th key={c.id} scope="col" className="p-space-sm text-center">
                  {c.label}
                </th>
              ))}
          </tr>
        </thead>
        <tbody>
          {filas.map(([nombre, estado]) => (
            <tr key={nombre} className="border-b-border-width border-border-neutral">
              <th scope="row" className="p-space-sm text-left text-label">
                {nombre}
              </th>
              <td className="p-space-sm">
                {/* Un estado de desarrollo no es de salud: va en neutral (ADR-001, principio 5). */}
                <Badge>{estado.status}</Badge>
              </td>
              {columnas(estado).map((c) => (
                <td key={c.id} className="p-space-sm text-center">
                  <CriterionMark criterion={c} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="mt-space-xl max-w-content-width-lg text-body text-text-neutral-subtle">
        {[
          ['draft', 'Falla algún criterio.'],
          ['beta', 'Cumple los cinco criterios.'],
          ['stable', 'Es beta y además está en Figma, alineado con el código.'],
          ['deprecated', 'Se ha decidido retirarlo. Es el único que se pone a mano.'],
        ].map(([nombre, texto]) => (
          <div key={nombre} className="mt-space-xs">
            <dt className="inline text-label text-text-neutral">{nombre}: </dt>
            <dd className="inline">{texto}</dd>
          </div>
        ))}
        <div className="mt-space-xs">
          <dt className="inline text-label text-text-neutral">—: </dt>
          <dd className="inline">No cuenta, porque ningún eval usa ese componente.</dd>
        </div>
      </dl>
    </div>
  )
}
