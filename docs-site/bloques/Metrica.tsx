// Una métrica de metrics/metrics.json: su valor de hoy y cómo ha cambiado.
import { Card } from '@/components'
import { fecha, metricas, serie, type Metricas } from '@/stories/salud/datos'
import { TrendChart } from '@/stories/salud/TrendChart'
import { METRICAS, type NombreDeMetrica } from './metricas'
import { Desplegable, Pendiente, Tabla } from './Piezas'

export interface MetricaProps {
  nombre: NombreDeMetrica
  /** Lo que hay en metrics/metrics.json. */
  datos?: Metricas
}

/** «Ha subido 12 desde el 01/12/2026.» */
function cambio(antes: { value: number; date: string }, hoy: number) {
  const diferencia = hoy - antes.value
  if (diferencia === 0) return `Igual que el ${fecha(antes.date)}.`
  return `Ha ${diferencia > 0 ? 'subido' : 'bajado'} ${Math.abs(diferencia)} desde el ${fecha(antes.date)}.`
}

export function Metrica({ nombre, datos = metricas }: MetricaProps) {
  const metrica = METRICAS[nombre]
  if (!metrica) return <Pendiente>No existe la métrica «{nombre}». Las que hay están en docs-site/bloques/metricas.ts.</Pendiente>
  if (!datos) return <Pendiente>No existe metrics/metrics.json. Ejecuta npm run checks.</Pendiente>

  const puntos = serie(datos.history, metrica.valor)
  const ultimoDia = datos.history.at(-1)
  const hoy = ultimoDia && metrica.valor(ultimoDia)
  return (
    <Card title={metrica.titulo}>
      {hoy === null || hoy === undefined ? (
        <Pendiente>Hoy no se ha podido medir.</Pendiente>
      ) : (
        <>
          <p className="text-display text-text-neutral">
            {hoy}
            {metrica.esNota && <span className="text-body text-text-neutral-subtle"> de 100</span>}
          </p>
          <p className="text-body text-text-neutral-subtle">
            Medido el {fecha(datos.generatedAt)}. {puntos.length > 1 && cambio(puntos[0], hoy)}
          </p>
        </>
      )}
      <div className="mt-space-lg flex flex-col gap-space-md">
        <TrendChart label={metrica.titulo} points={puntos} max={metrica.esNota ? 100 : undefined} />
        {puntos.length > 0 && (
          <Desplegable titulo="Ver los datos en una tabla">
            <Tabla
              nombre={`${metrica.titulo}, por día`}
              columnas={['Día', 'Valor']}
              grupos={[{ filas: puntos.map((p) => ({ clave: p.date, celdas: [fecha(p.date), p.value] })) }]}
            />
          </Desplegable>
        )}
      </div>
    </Card>
  )
}
