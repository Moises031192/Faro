// Pinta Datos/Salud del DS. Los datos están en ./datos.ts: este archivo solo sabe dibujarlos.
import type { ReactNode } from 'react'
import { Card } from '@/components'
import { fallosDelDia, fecha, metricas, serie, SIN_DATO, type Hallazgo, type IdDeArea, type Metricas } from './datos'
import { CardGrid, ChartData, ChartLegend, DataTable, FigureCard, HowItWorks, NoData, Page, Score, Section, StatusBadge } from './Piezas'
import { TrendChart } from './TrendChart'

const AREAS: { id: IdDeArea; title: string; how: ReactNode }[] = [
  {
    id: 'components',
    title: 'Estado de componentes',
    how: 'De cada componente, el porcentaje que cumple de los cinco criterios del ADR-008 (contrato, historias y test, solo tokens, accesibilidad y evals; este último, solo si algún encargo lo usa). La nota es la media. Figma no cuenta aquí, porque tiene su propia nota.',
  },
  {
    id: 'a11y',
    title: 'Accesibilidad',
    how: 'De cada componente, la media de sus cuatro reglas. La nota es la media de los componentes. El detalle está en Datos/Accesibilidad.',
  },
  {
    id: 'figma',
    title: 'Figma',
    how: 'Porcentaje de componentes que están en Figma y dicen lo mismo que el código. El detalle está en Datos/Figma.',
  },
  {
    id: 'evals',
    title: 'Evals',
    how: 'De cada encargo, el porcentaje de intentos que Claude acierta en su última ronda con Faro DS, contando solo los revisados por una persona. La nota es la media de los encargos.',
  },
  {
    id: 'ai',
    title: 'Preparación para IA',
    how: 'La media de dos notas: si un agente puede leer Faro DS y si lo usa bien. La segunda es la de Evals, así que esa nota pesa en las dos áreas. El detalle está en Datos/Preparación para IA.',
  },
]

const CHECKS: Record<string, string> = {
  'raw-values': 'Valores a mano',
  'prop-map': 'Nombres de props',
  contracts: 'Contratos',
  accesibilidad: 'Accesibilidad',
  drift: 'Figma',
}

const ESTADO_DE_HALLAZGO: Record<Hallazgo['status'], string> = {
  open: 'Abierto',
  fixed: 'Corregido',
  retired: 'Ya no aplica',
}
const ORDEN: Hallazgo['status'][] = ['open', 'retired', 'fixed']

export interface HealthPageProps {
  /** Lo que hay en metrics/metrics.json. */
  data?: Metricas
}

export function HealthPage({ data = metricas }: HealthPageProps) {
  if (!data?.health) return <NoData />
  const { audit, brand, history } = data
  const porArea = AREAS.map((a) => ({ ...a, points: serie(history, (d) => d.health?.[a.id]) }))
  // El primer día en que se pudieron pasar todos los checks: antes, el total suma menos.
  const completo = history.find((d) => Object.values(d.checks).every((c) => c.failures !== null))
  const incompletos = history.filter((d) => Object.values(d.checks).some((c) => c.failures === null))

  return (
    <Page
      title="Salud del DS"
      intro="Una nota por área, de 0 a 100, y lo que tiene que bajar. El número de componentes no cuenta: tener más no sube ninguna nota."
      data={data}
    >
      <Section title="Nota de cada área" intro="Todas las notas se redondean hacia abajo, así que 100 quiere decir que no falla nada de lo que se mira.">
        <CardGrid>
          {AREAS.map((a) => (
            <FigureCard key={a.id} title={a.title} value={<Score value={data.health[a.id]} />} how={a.how} />
          ))}
        </CardGrid>
      </Section>

      <Section title="Evolución de las notas" intro="Todos los gráficos van de 0 a 100. Pasa el ratón por uno para ver el valor de cada día.">
        <ChartLegend />
        <CardGrid>
          {porArea.map((a) => (
            <TrendChart key={a.id} label={a.title} points={a.points} max={100} />
          ))}
        </CardGrid>
        <ChartData
          label="Ver las notas en una tabla"
          columns={['Día', ...AREAS.map((a) => a.title)]}
          rows={history.map((d) => ({ key: d.date, cells: [fecha(d.date), ...AREAS.map((a) => d.health?.[a.id] ?? SIN_DATO)] }))}
        />
      </Section>

      <Section title="Lo que tiene que bajar" intro="Estos dos números van al revés que las notas: cuanto más bajos, mejor, y el objetivo es 0.">
        <div className="grid items-start gap-space-lg md:grid-cols-2">
          <Card>
            <TrendChart label="Fallos de los checks" points={serie(history, fallosDelDia)} />
            <div className="mt-space-sm">
              <HowItWorks>
                Suma de los fallos de los cinco checks de <code>npm run checks</code> que miran los componentes.
                {incompletos.length > 0 &&
                  (completo
                    ? ` El de Figma se suma desde el ${fecha(completo.date)}: antes no había nada en Figma con lo que comparar.`
                    : ' Algún check no se ha podido pasar y no suma.')}
              </HowItWorks>
            </div>
          </Card>
          <Card>
            <TrendChart label="Hallazgos abiertos de la auditoría" points={serie(history, (d) => d.audit?.open)} />
            <div className="mt-space-sm">
              <HowItWorks>
                Problemas de docs/audit.md que siguen en el código. Cada uno tiene su comprobación automática. Cuentan los
                de las secciones 3, 4 y 5; no cuentan los apartados que solo describen cómo funciona algo.
              </HowItWorks>
            </div>
          </Card>
        </div>
        <ChartData
          label="Ver los fallos en una tabla"
          columns={['Día', ...Object.values(CHECKS), 'Total', 'Hallazgos abiertos']}
          rows={history.map((d) => ({
            key: d.date,
            cells: [
              fecha(d.date),
              ...Object.keys(CHECKS).map((id) => d.checks[id]?.failures ?? SIN_DATO),
              fallosDelDia(d),
              d.audit?.open ?? SIN_DATO,
            ],
          }))}
        />
      </Section>

      {audit && (
        <Section
          title="Hallazgos de la auditoría"
          intro={`Siguen abiertos ${audit.open} de ${audit.total}. «Ya no aplica» quiere decir que el problema estaba en la pantalla de muestra, que salió del sistema: no se corrigió ahí.`}
        >
          <DataTable
            label="Hallazgos de la auditoría"
            columns={['Hallazgo', 'Sección', 'Cómo está']}
            rows={[...audit.findings]
              .sort((a, b) => ORDEN.indexOf(a.status) - ORDEN.indexOf(b.status))
              .map((h) => ({ key: h.title, cells: [h.title, h.section, <StatusBadge key="estado">{ESTADO_DE_HALLAZGO[h.status]}</StatusBadge>] }))}
          />
        </Section>
      )}

      <Section title="Cambiar el color de marca">
        {brand ? (
          <div className="max-w-content-width-lg">
            <FigureCard
              title="Tokens que hay que tocar"
              value={
                <>
                  {brand.count}
                  <span className="text-body text-text-neutral-subtle"> · el objetivo es {brand.target}</span>
                </>
              }
              how="Tokens con un color escrito, no copiado de otro, de los que sale algún token de marca (brand). Los demás los siguen solos."
            >
              {brand.count > brand.target && (
                <p className="mt-space-sm text-body">
                  Todavía no se cumple: la marca usa {brand.count} tonos y cada uno se escribe por separado.
                </p>
              )}
              <ul className="mt-space-sm list-disc pl-space-lg text-body">
                {brand.tokens.map((t) => (
                  <li key={t} className="break-words">
                    <code>{t}</code>
                  </li>
                ))}
              </ul>
            </FigureCard>
          </div>
        ) : (
          <NoData>No hay tokens de marca que contar.</NoData>
        )}
      </Section>
    </Page>
  )
}
