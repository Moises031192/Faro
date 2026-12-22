// Pinta Datos/Accesibilidad. Los datos están en ./datos.ts: este archivo solo sabe dibujarlos.
import type { ReactNode } from 'react'
import { Card } from '@/components'
import { fecha, metricas, serie, SIN_DATO, type IdDeRegla, type Metricas } from './datos'
import { CardGrid, ChartData, ChartLegend, DataTable, FigureCard, HowItWorks, MessageList, NoData, Page, Score, Section } from './Piezas'
import { TrendChart } from './TrendChart'

const COMO: Record<IdDeRegla, ReactNode> = {
  contrast:
    'que lleguen al mínimo las parejas de colores de los tokens del componente (4,5:1 en texto, 3:1 en iconos y bordes), más la revisión de contraste de cada historia. El color desactivado no cuenta, porque la norma no se lo pide.',
  keyboard: 'que su historia «Teclado» se recorra entera con Tab y se vea el anillo de foco, más las reglas de teclado que se revisan en cada historia.',
  name: 'que en cada historia los botones, enlaces y campos tengan un nombre que el lector de pantalla pueda leer.',
  screenReader: 'que en cada historia los encabezados vayan en orden, las imágenes tengan texto y los avisos para el lector de pantalla estén bien puestos.',
}

export interface AccessibilityPageProps {
  /** Lo que hay en metrics/metrics.json. */
  data?: Metricas
}

export function AccessibilityPage({ data = metricas }: AccessibilityPageProps) {
  if (!data?.a11y) return <NoData />
  const { a11y, history } = data
  const filas = Object.entries(a11y.components)
  const fallos = filas.flatMap(([nombre, c]) => {
    const mensajes = [...a11y.rules.flatMap((r) => c.rules[r.id].missing.map((m) => `${r.label}: ${m}`)), ...c.other.map((m) => `Otras reglas (no bajan la nota): ${m}`)]
    return mensajes.length > 0 ? [{ nombre, mensajes }] : []
  })

  return (
    <Page
      title="Accesibilidad"
      intro="Cuánto cumple cada componente de las cuatro reglas comprobadas de docs/accesibilidad.md."
      data={data}
    >
      <Section
        title="Nota de cada regla"
        intro="Un 100 dice que no falla nada de lo que una máquina puede mirar. No sustituye a probar los componentes con un lector de pantalla de verdad."
      >
        <CardGrid>
          <FigureCard title="Todas las reglas" value={<Score value={a11y.score} />} how="La media de las notas de los componentes. Las pantallas no cuentan: esta nota es del design system." />
          {a11y.rules.map((r) => (
            <FigureCard
              key={r.id}
              title={r.label}
              value={<Score value={r.score} />}
              how={<>Media de los componentes. De cada uno, el porcentaje de comprobaciones que pasa. Se mira {COMO[r.id]}</>}
            />
          ))}
        </CardGrid>
      </Section>

      <Section title="Nota por componente y por regla" intro="Debajo de cada nota, cuántas comprobaciones pasa de las que tiene.">
        <DataTable
          label="Nota por componente y por regla"
          columns={['Componente', 'Nota', ...a11y.rules.map((r) => r.label)]}
          rows={filas.map(([nombre, c]) => ({
            key: nombre,
            cells: [
              nombre,
              c.score ?? SIN_DATO,
              ...a11y.rules.map(({ id }) => {
                const { score, passed, total } = c.rules[id]
                return score === null ? (
                  SIN_DATO
                ) : (
                  <>
                    <span className="block">{score}</span>
                    <span className="block text-caption text-text-neutral-subtle">
                      {passed} de {total}
                    </span>
                  </>
                )
              }),
            ],
          }))}
        />
        <HowItWorks>
          La nota de una regla es el porcentaje de comprobaciones que pasa. La del componente es la media de sus cuatro
          reglas. Una historia que no se ha podido abrir cuenta como fallo en las cuatro. {SIN_DATO}: no hay nada que comprobar.
        </HowItWorks>
      </Section>

      <Section title="Qué falla">
        {fallos.length === 0 ? (
          <p className="text-body">Hoy no falla ninguna comprobación.</p>
        ) : (
          fallos.map(({ nombre, mensajes }) => (
            <Card key={nombre} title={nombre}>
              <MessageList messages={mensajes} />
            </Card>
          ))
        )}
      </Section>

      <Section title="Evolución por día" intro="Un gráfico por regla, todos de 0 a 100. Cada punto es la nota de la regla ese día, calculada igual que arriba. Los primeros días aún no había parejas de colores definidas, así que el contraste solo cuenta lo que se ve en las historias.">
        <ChartLegend />
        <CardGrid>
          <TrendChart label="Todas las reglas" points={serie(history, (d) => d.health?.a11y)} max={100} />
          {a11y.rules.map((r) => (
            <TrendChart key={r.id} label={r.label} points={serie(history, (d) => d.a11y?.rules[r.id])} max={100} />
          ))}
        </CardGrid>
        <ChartData
          label="Ver las notas en una tabla"
          columns={['Día', 'Todas', ...a11y.rules.map((r) => r.label)]}
          rows={history.map((d) => ({
            key: d.date,
            cells: [fecha(d.date), d.health?.a11y ?? SIN_DATO, ...a11y.rules.map((r) => d.a11y?.rules[r.id] ?? SIN_DATO)],
          }))}
        />
      </Section>
    </Page>
  )
}
