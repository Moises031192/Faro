// Los ADR que afectan a un componente: los que lo nombran en lo que deciden y los que cita su
// contrato.
import { Badge } from '@/components'
import { contratoDe, decisionesDe, enlaceAlRepositorio, type Decision } from './datos'
import { Archivo, Enlace, Lista, Pendiente, SinContrato, Texto } from './Piezas'

const enumerar = (lista: string[]) => new Intl.ListFormat('es').format(lista)

function EnQue({ decision: d, componente }: { decision: Decision; componente: string }) {
  return (
    <>
      <Texto>{d.titulo}</Texto>.
      {d.apartados.length > 0 && (
        <>
          {' '}
          Lo nombra en <Texto>{enumerar(d.apartados.map((a) => `«${a}»`))}</Texto>.
        </>
      )}
      {d.citadoEn.length > 0 && ` El contrato de ${componente} lo cita en ${enumerar(d.citadoEn)}.`}
      {d.cambiadoPor.length > 0 && ` Después lo ${d.cambiadoPor.length > 1 ? 'cambian o amplían' : 'cambia o amplía'} ${enumerar(d.cambiadoPor.map((id) => `el ${id}`))}.`}
    </>
  )
}

export function Decisiones({ componente }: { componente: string }) {
  const contrato = contratoDe(componente)
  if (!contrato) return <SinContrato componente={componente} />
  const decisiones = decisionesDe(contrato)
  return (
    <div className="flex flex-col gap-space-md">
      {decisiones.length === 0 ? (
        <Pendiente>Ningún ADR nombra a {componente} y su contrato no cita ninguno.</Pendiente>
      ) : (
        <Lista
          puntos={decisiones.map((d) => (
            <>
              Le afecta el <Enlace href={enlaceAlRepositorio(d.ruta)}>{d.id}</Enlace>: <EnQue decision={d} componente={componente} />{' '}
              {d.estado ? <Badge>{d.estado}</Badge> : <Badge>Estado pendiente</Badge>}
            </>
          ))}
        />
      )}
      <p className="text-caption text-text-neutral-subtle">
        Salen los ADR que nombran a {componente} en lo que deciden y los que cita su contrato. Las decisiones generales están en{' '}
        <Archivo ruta="docs/adr/" />.
      </p>
    </div>
  )
}
