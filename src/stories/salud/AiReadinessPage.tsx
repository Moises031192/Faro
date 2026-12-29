// Pinta Datos/Preparación para IA. Los datos están en ./datos.ts: este archivo solo sabe
// dibujarlos.
import { fecha, metricas, serie, SIN_DATO, type Metricas } from './datos'
import { CardGrid, ChartData, ChartLegend, DataTable, FigureCard, HowItWorks, MessageList, NoData, Page, Score, Section } from './Piezas'
import { TrendChart } from './TrendChart'

const intentos = ({ passed, total }: { passed: number; total: number }) => `${passed} de ${total}`

export interface AiReadinessPageProps {
  /** Lo que hay en metrics/metrics.json. */
  data?: Metricas
}

export function AiReadinessPage({ data = metricas }: AiReadinessPageProps) {
  if (!data?.ai) return <NoData />
  const { ai, history } = data

  return (
    <Page
      title="Preparación para IA"
      intro="Si un agente de IA puede leer Faro DS y si, después de leerlo, lo usa bien. Son dos preguntas distintas: una guía perfecta no sirve si no se le hace caso."
      data={data}
    >
      <Section title="Las notas">
        <CardGrid>
          <FigureCard title="Preparación para IA" value={<Score value={ai.score} />} how="La media de las otras dos. Si falta una, no hay nota." />
          <FigureCard title="Puede leerlo" value={<Score value={ai.reads.score} />} how="La media de seis partes: AGENTS.md, índice, contratos, mapa de props, skills y MCP." />
          <FigureCard
            title="Lo usa bien"
            value={<Score value={ai.uses.score} />}
            how="De cada encargo, el porcentaje de intentos que acierta en su última ronda con Faro DS. La nota es la media de los encargos. Sale de evals/resultados.json."
          />
        </CardGrid>
      </Section>

      <Section title="¿Puede leerlo?" intro="Cada parte tiene que existir y estar al día.">
        <div className="grid items-start gap-space-lg md:grid-cols-2">
          {ai.reads.parts.map((p) => (
            <FigureCard key={p.id} title={p.label} value={<Score value={p.score} />} how={p.how}>
              <p className="mt-space-xs text-body">
                Pasa {p.passed} de {p.total} comprobaciones.
              </p>
              {p.missing.length > 0 && (
                <div className="mt-space-sm">
                  <MessageList messages={p.missing} />
                </div>
              )}
            </FigureCard>
          ))}
        </div>
        <HowItWorks>
          La nota de cada parte es el porcentaje de comprobaciones que pasa. Miran que nada falte ni se contradiga, no si los
          textos se entienden bien: eso lo dicen los evals.
        </HowItWorks>
      </Section>

      <Section title="¿Lo usa bien?" intro="Cada encargo se le pide a Claude varias veces, siempre empezando de cero.">
        {ai.uses.prompts.length === 0 ? (
          <NoData>No se encuentra evals/resultados.json.</NoData>
        ) : (
          <>
            <DataTable
              label="Aciertos por encargo"
              columns={['Encargo', 'Sin Faro DS', 'Con Faro DS, última ronda', 'Versión de main']}
              rows={ai.uses.prompts.map((p) => ({
                key: p.id,
                cells: [
                  p.title,
                  p.before ? intentos(p.before) : 'Sin pasar',
                  p.commit ? intentos(p) : 'Sin pasar',
                  p.commit ? <code key="commit">{p.commit}</code> : SIN_DATO,
                ],
              }))}
            />
            <HowItWorks>
              Un intento acierta solo si cumple todo su checklist y lo ha revisado una persona. Cuenta la última ronda, que es
              la que se hizo con las reglas más nuevas: las anteriores están en Datos/Evals. Son pocos intentos por encargo, así
              que un fallo mueve mucho la nota.
            </HowItWorks>
          </>
        )}
      </Section>

      <Section title="Evolución por día" intro="Los tres van de 0 a 100 y se calculan igual que arriba.">
        <ChartLegend />
        <CardGrid>
          <TrendChart label="Preparación para IA" points={serie(history, (d) => d.health?.ai)} max={100} />
          <TrendChart label="Puede leerlo" points={serie(history, (d) => d.ai?.reads)} max={100} />
          <TrendChart label="Lo usa bien" points={serie(history, (d) => d.ai?.uses)} max={100} />
        </CardGrid>
        <ChartData
          label="Ver las notas en una tabla"
          columns={['Día', 'Preparación para IA', 'Puede leerlo', 'Lo usa bien']}
          rows={history.map((d) => ({
            key: d.date,
            cells: [fecha(d.date), d.health?.ai ?? SIN_DATO, d.ai?.reads ?? SIN_DATO, d.ai?.uses ?? SIN_DATO],
          }))}
        />
      </Section>
    </Page>
  )
}
