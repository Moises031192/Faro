// Pinta Datos/Figma. Los datos están en ./datos.ts: este archivo solo sabe dibujarlos.
import { fecha, frase, metricas, serie, SIN_DATO, type ComponenteEnFigma, type Metricas } from './datos'
import { CardGrid, ChartData, ChartLegend, DataTable, FigureCard, HowItWorks, MessageList, NoData, Page, Score, Section, StatusBadge } from './Piezas'
import { TrendChart } from './TrendChart'

const ESTADO: Record<ComponenteEnFigma['status'], string> = { aligned: 'Alineado', outdated: 'Desfasado', missing: 'Sin pasar' }

/** En qué propiedades difiere, una por línea. */
function Differences({ component }: { component: ComponenteEnFigma }) {
  if (component.status === 'missing') return 'No está en Figma, así que no hay nada que comparar.'
  if (component.properties.length === 0) return 'En ninguna.'
  return (
    <ul className="flex flex-col gap-space-xs">
      {component.properties.map((p) => (
        <li key={p.message} className="break-words">
          <span className="text-label">{p.name}: </span>
          {p.message}
        </li>
      ))}
    </ul>
  )
}

export interface FigmaPageProps {
  /** Lo que hay en metrics/metrics.json. */
  data?: Metricas
}

export function FigmaPage({ data = metricas }: FigmaPageProps) {
  if (!data?.figma) return <NoData />
  const { figma, history } = data
  const { aligned, outdated, missing } = figma.totals
  const total = aligned + outdated + missing

  return (
    <Page
      title="Figma"
      intro="Si Figma dice lo mismo que el código. Manda el código: si no coinciden, se actualiza Figma (ADR-007)."
      data={data}
    >
      <Section
        title="Cómo está Figma"
        intro="Se compara con lo que quedó apuntado en figma/ la última vez que se pasó cada cosa. No abre Figma, así que un cambio hecho a mano allí no sale aquí."
      >
        <CardGrid>
          <FigureCard title="Nota" value={<Score value={figma.score} />} how={`Componentes alineados entre todos los que hay: ${aligned} de ${total}.`} />
          <FigureCard title="Alineados" value={aligned} how="Están en Figma con las mismas propiedades, y ni su código, ni su contrato, ni sus tokens han cambiado desde que se pasaron." />
          <FigureCard title="Desfasados" value={outdated} how="Están en Figma, pero alguna propiedad difiere o han cambiado después de pasarlos." />
          <FigureCard title="Sin pasar" value={missing} how="No están en figma/components.json, el registro de lo que se ha pasado a Figma." />
          <FigureCard
            title="Diferencias en los tokens"
            value={figma.tokens.failures}
            how={`Veces que un token no tiene su variable en Figma o no coincide en nombre, colección o valor, entre los ${figma.tokens.total} tokens que hay. No entra en la nota.`}
          >
            {figma.tokens.missing.length > 0 && (
              <div className="mt-space-sm">
                <MessageList messages={figma.tokens.missing} />
              </div>
            )}
          </FigureCard>
        </CardGrid>
      </Section>

      <Section title="Componente a componente">
        <DataTable
          label="Componentes en Figma"
          columns={['Componente', 'Estado', 'En qué propiedades difiere', 'Qué más ha cambiado']}
          rows={Object.entries(figma.components).map(([nombre, c]) => ({
            key: nombre,
            cells: [
              nombre,
              <StatusBadge key="estado">{ESTADO[c.status]}</StatusBadge>,
              <Differences key="propiedades" component={c} />,
              c.reasons.length > 0 ? c.reasons.map(frase).join(' ') : c.status === 'missing' ? SIN_DATO : 'Nada.',
            ],
          }))}
        />
        <HowItWorks>
          De cada propiedad se comparan el nombre, el tipo, los valores, el valor por defecto y el orden con docs/figma-map.md,
          que sale de los contratos.
        </HowItWorks>
      </Section>

      <Section title="Evolución por día" intro="Empieza el primer día que hubo algo en Figma. Cada punto es la nota de ese día, calculada igual que arriba.">
        <ChartLegend />
        <TrendChart label="Componentes alineados, de 0 a 100" points={serie(history, (d) => d.health?.figma)} max={100} />
        <ChartData
          label="Ver los datos en una tabla"
          columns={['Día', 'Nota', 'Alineados', 'Desfasados', 'Sin pasar']}
          rows={history.map((d) => ({
            key: d.date,
            cells: [
              fecha(d.date),
              d.health?.figma ?? SIN_DATO,
              d.figma?.aligned ?? SIN_DATO,
              d.figma?.outdated ?? SIN_DATO,
              d.figma?.missing ?? SIN_DATO,
            ],
          }))}
        />
      </Section>
    </Page>
  )
}
