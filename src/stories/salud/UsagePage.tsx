// Pinta Datos/Uso: el resumen de la última auditoría de uso, que escribe la skill ds-audit en
// metrics/metrics.json. Los datos están en ./datos.ts: este archivo solo sabe dibujarlos.
import { Card } from '@/components'
import {
  fecha, metricas, SIN_DATO, type Gravedad, type HallazgoDeUso, type IdDeCategoria, type Metricas, type UsoDeComponente,
} from './datos'
import { CardGrid, DataTable, FigureCard, HowItWorks, NoData, Page, Score, Section, StatusBadge } from './Piezas'

const RESTA = 'Empieza en 100 y resta 15 por hallazgo crítico, 5 por aviso y 1 por info.'

const CATEGORIAS: { id: IdDeCategoria; title: string; how: string }[] = [
  { id: 'usage', title: 'Uso de componentes', how: 'Porcentaje de componentes que se usan donde deberían.' },
  {
    id: 'componentsVsHtml',
    title: 'Componentes frente a HTML hecho a mano',
    how: 'De los elementos de las pantallas que podrían ser un componente, qué porcentaje es de Faro DS.',
  },
  { id: 'tokens', title: 'Tokens', how: 'De las clases que ponen un color, una medida o una letra, qué porcentaje sale de un token que existe.' },
  { id: 'usageRules', title: 'Reglas de uso', how: RESTA },
  { id: 'duplicates', title: 'Duplicados', how: RESTA },
]
const NOMBRE_DE_CATEGORIA = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c.title]))

const GRAVEDADES: { id: Gravedad; title: string; how: string }[] = [
  { id: 'critical', title: 'Críticos', how: 'Quien usa Faro sale perjudicado, o lo que se ve no es lo que se quería.' },
  { id: 'warning', title: 'Avisos', how: 'Funciona, pero se sale del sistema.' },
  { id: 'info', title: 'Info', how: 'Conviene saberlo, pero no hay nada mal hecho.' },
]

const TIPOS: Record<NonNullable<HallazgoDeUso['type']>, string> = {
  docs: 'Falta documentación',
  api: 'API confusa',
  missing: 'Falta un componente',
}
const SIN_COMPONENTE = 'Sin componente'

const LETRAS = 'A desde 90, B desde 80, C desde 70, D desde 60, E desde 50 y F por debajo.'

/** La letra y, al lado, los puntos. */
function Grade({ grade, score }: { grade: string | null; score: number | null }) {
  if (grade === null || score === null) return 'Sin medir'
  return (
    <>
      {grade}
      <span className="text-body text-text-neutral-subtle"> · </span>
      <Score value={score} />
    </>
  )
}

/** «Dialog (1), Toast (1)». */
const lugares = (usos: UsoDeComponente['screens']) =>
  usos.length === 0 ? 'En ninguno' : usos.map((u) => `${u.name} (${u.times})`).join(', ')

/** Los componentes con hallazgos, de más a menos; si empatan, antes el que los tiene más graves. */
function friccion(list: HallazgoDeUso[]) {
  const grupos = new Map<string, HallazgoDeUso[]>()
  for (const h of list) {
    const nombre = h.component ?? SIN_COMPONENTE
    grupos.set(nombre, [...(grupos.get(nombre) ?? []), h])
  }
  const cuantos = (hs: HallazgoDeUso[], g: Gravedad) => hs.filter((h) => h.severity === g).length
  return [...grupos].sort(
    ([a, x], [b, y]) =>
      y.length - x.length ||
      cuantos(y, 'critical') - cuantos(x, 'critical') ||
      cuantos(y, 'warning') - cuantos(x, 'warning') ||
      Number(a === SIN_COMPONENTE) - Number(b === SIN_COMPONENTE) ||
      a.localeCompare(b),
  )
}

function Finding({ finding: h }: { finding: HallazgoDeUso }) {
  return (
    <Card
      headingLevel={4}
      title={`${h.id}. ${h.component ?? SIN_COMPONENTE}`}
      action={<StatusBadge>{NOMBRE_DE_CATEGORIA[h.category]}</StatusBadge>}
    >
      <div className="flex flex-col gap-space-sm text-body">
        <p>{h.problem}</p>
        <p>
          <span className="text-label">Cómo se arreglaría. </span>
          {h.fix}
        </p>
        <p className="break-words text-caption text-text-neutral-subtle">{h.where.join(', ')}</p>
      </div>
    </Card>
  )
}

export interface UsagePageProps {
  /** Lo que hay en metrics/metrics.json. */
  data?: Metricas
}

export function UsagePage({ data = metricas }: UsagePageProps) {
  if (!data?.usageAudit) {
    return <NoData>Todavía no se ha hecho ninguna auditoría de uso. Pídela con la skill ds-audit.</NoData>
  }
  const { date, commit, overall, categories, findings, usage, screens, list } = data.usageAudit
  const sinMedir = CATEGORIAS.filter((c) => categories[c.id].score === null).length
  const pantallas = Object.entries(screens)
  const componentes = Object.entries(usage)
  const sinUsar = componentes.filter(([, u]) => u.direct + u.nested === 0)

  return (
    <Page
      title="Uso"
      intro="Si Faro DS se usa, si se usa bien y dónde se queda corto."
      data={data}
      source={
        <>
          Última auditoría: {fecha(date)}, sobre el commit {commit}. La hace la skill ds-audit y el informe completo está en
          docs/auditoria.md.
        </>
      }
    >
      <Section title="Notas" intro="De la A a la F. Lo que no se ha podido medir no es ni un cero ni una A.">
        <CardGrid>
          <FigureCard
            title="Nota global"
            value={<Grade {...overall} />}
            how={`La media de los puntos de las categorías medidas, redondeada hacia abajo. ${LETRAS} Con un hallazgo crítico, no pasa de B.`}
          >
            {sinMedir > 0 && (
              <p className="mt-space-sm text-body">
                Faltan por medir {sinMedir} de {CATEGORIAS.length} categorías: esta nota no habla de ellas.
              </p>
            )}
          </FigureCard>
          {CATEGORIAS.map((c) => (
            <FigureCard
              key={c.id}
              title={c.title}
              value={<Grade {...categories[c.id]} />}
              how={`${c.how} Con un hallazgo crítico, no pasa de C.`}
            >
              <p className="mt-space-sm text-body">{categories[c.id].reason}</p>
            </FigureCard>
          ))}
        </CardGrid>
      </Section>

      <Section title="Uso por pantalla">
        {pantallas.length === 0 ? (
          <p className="text-body">El día de la auditoría no había ninguna pantalla, así que no hay porcentajes.</p>
        ) : (
          <DataTable
            label="Uso por pantalla"
            columns={['Pantalla', 'Porcentaje de Faro DS', 'De Faro DS', 'Hechos a mano']}
            rows={pantallas.map(([nombre, p]) => ({
              key: nombre,
              cells: [nombre, p.percent === null ? SIN_DATO : `${p.percent} %`, p.ds, p.byHand],
            }))}
          />
        )}
        <HowItWorks>
          Los elementos de Faro DS, entre esos más el HTML que podría ser un componente: botones, enlaces, campos y cajas con
          fondo o borde. Los títulos, los párrafos y lo que solo coloca no cuentan.
        </HowItWorks>
      </Section>

      <Section title="Dónde se usa cada componente">
        <DataTable
          label="Dónde se usa cada componente"
          columns={['Componente', 'Usos en pantallas', 'Dentro de otros', 'En qué pantallas', 'En qué componentes']}
          rows={componentes.map(([nombre, u]) => ({
            key: nombre,
            cells: [nombre, u.direct, u.nested, u.screens.length === 0 ? 'En ninguna' : lugares(u.screens), lugares(u.components)],
          }))}
        />
        <HowItWorks>
          Usos en pantallas: veces que está escrito en una. Dentro de otros: veces que llega a una pantalla dentro de otro
          componente. Entre paréntesis, cuántas veces aparece en cada sitio. No cuentan ni las historias ni los tests.
        </HowItWorks>
      </Section>

      <Section title={`Sin usar en ninguna pantalla: ${sinUsar.length} de ${componentes.length}`}>
        {pantallas.length === 0 && (
          <p className="text-body">Como no hay pantallas, están todos: hoy no dice nada malo de ninguno.</p>
        )}
        {sinUsar.length === 0 ? (
          <p className="text-body">Todos se usan.</p>
        ) : (
          <DataTable
            label="Componentes sin usar"
            columns={['Componente', 'Para qué pantallas es', 'Lo usa otro componente']}
            rows={sinUsar.map(([nombre, u]) => ({
              key: nombre,
              cells: [nombre, u.scope === 'general' ? 'Cualquiera' : 'Solo algunas', u.components.length > 0 ? lugares(u.components) : 'No'],
            }))}
          />
        )}
        <HowItWorks>
          Si es para cualquier pantalla y ninguna lo usa, es un problema. Si es solo para algunas que todavía no existen, es lo
          correcto. Lo dice el campo usage de su contrato.
        </HowItWorks>
      </Section>

      <Section title="Fricción" intro="Qué componentes dan más problemas y qué los habría evitado.">
        {list.length === 0 ? (
          <p className="text-body">Ningún hallazgo.</p>
        ) : (
          <DataTable
            label="Componentes por número de hallazgos"
            columns={['Componente', 'Hallazgos', 'Cuáles y de qué tipo']}
            rows={friccion(list).map(([nombre, hs]) => ({
              key: nombre,
              cells: [
                nombre,
                hs.length,
                <ul key="tipos" className="flex flex-col gap-space-xs">
                  {hs.map((h) => (
                    <li key={h.id}>
                      N.º {h.id}: {h.type ? TIPOS[h.type].toLowerCase().replace('api', 'API') : 'no es de fricción'}
                    </li>
                  ))}
                </ul>,
              ],
            }))}
          />
        )}
        <HowItWorks>Ordenados por número de hallazgos; si empatan, antes el que los tiene más graves.</HowItWorks>
      </Section>

      <Section title="Hallazgos por gravedad" intro="Cada uno se ha comprobado abriendo el archivo. La auditoría no arregla nada.">
        <CardGrid>
          {GRAVEDADES.map((g) => (
            <FigureCard key={g.id} title={g.title} value={findings[g.id]} how={g.how} />
          ))}
        </CardGrid>
        {GRAVEDADES.filter((g) => findings[g.id] > 0).map((g) => (
          <div key={g.id}>
            <h3 className="text-title">{g.title}</h3>
            <ul className="mt-space-sm grid gap-space-lg md:grid-cols-2" aria-label={`Hallazgos: ${g.title.toLowerCase()}`}>
              {list
                .filter((h) => h.severity === g.id)
                .map((h) => (
                  <li key={h.id}>
                    <Finding finding={h} />
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </Section>
    </Page>
  )
}
