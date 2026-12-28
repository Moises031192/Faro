// Enseña un campo del contrato de un componente. No copia nada: lee contracts/ en directo.
import type { ReactNode } from 'react'
import { Card } from '@/components'
import { Anatomia } from './Anatomia'
import {
  contratoDe,
  erroresDe,
  figmaDe,
  historiasDe,
  propiedadesDeFigma,
  reglaDeLaNota,
  reglasComprobadas,
  rutaDelContrato,
  type Contrato,
} from './datos'
import { Archivo, Historia, Lista, Pendiente, SinContrato, Tabla, Texto, type GrupoDeFilas } from './Piezas'

/** Qué historia enseña cada regla: el principio del texto de la regla → el nombre de la historia. */
export type Ejemplos = Record<string, string>

export type DelContratoProps = { /** El nombre del componente: «Button». */ componente: string } & (
  | { campo: 'purpose'; /** titulo: el nombre y la definición. lista: «Úsalo para». */ vista?: 'titulo' | 'lista' }
  | { campo: 'guidelines'; /** cards: Do y Don't. lista: combinaciones y errores típicos. */ vista?: 'cards'; ejemplos?: Ejemplos }
  | { campo: 'guidelines'; vista: 'lista' }
  | { campo: 'anatomy'; /** La historia que se dibuja. Por defecto: Playground. */ historia?: string }
  | { campo: 'neverUseFor' | 'props' | 'content' | 'a11y' }
)

/* ---------- Props ---------- */

const Valor = ({ children }: { children: string | number | boolean | null }) =>
  children === null ? <span className="text-text-neutral-subtle">—</span> : <code>{String(children)}</code>

function Props({ contrato }: { contrato: Contrato }) {
  const deFigma = propiedadesDeFigma(contrato.name)
  const tipo = (texto: string) => <code className="mt-space-xs block text-caption text-text-neutral-subtle">{texto}</code>
  const grupos: GrupoDeFilas[] = [
    {
      titulo: 'Props del código',
      filas: contrato.props.map((p) => ({
        clave: `codigo-${p.name}`,
        celdas: [
          <>
            <code>{p.name}</code>
            {p.required && <span className="block text-caption text-text-neutral-subtle">Obligatoria</span>}
          </>,
          <>
            <Texto>{p.description}</Texto>
            {tipo(p.type)}
          </>,
          <Valor key="defecto">{p.default}</Valor>,
          <Archivo key="archivo" ruta={rutaDelContrato(contrato.name)} />,
        ],
      })),
    },
    {
      titulo: 'Propiedades de Figma',
      filas: deFigma.map((p) => ({
        clave: `figma-${p.nombre}`,
        celdas: [
          <code key="nombre">{p.nombre}</code>,
          <>
            {p.prop && (
              <>
                Es la prop <code>{p.prop}</code>.{' '}
              </>
            )}
            {p.porQue ? <Texto>{p.porQue}</Texto> : <Pendiente>No está en docs/figma-map.md.</Pendiente>}
            {tipo([p.tipo, p.valores.join(' | ')].filter(Boolean).join(': '))}
          </>,
          <Valor key="defecto">{p.porDefecto}</Valor>,
          p.archivos.map((ruta) => (
            <span key={ruta} className="block">
              <Archivo ruta={ruta} />
            </span>
          )),
        ],
      })),
    },
  ]
  return (
    <div className="flex flex-col gap-space-md">
      <Tabla
        nombre={`Props y propiedades de ${contrato.name}`}
        columnas={['Nombre', 'Descripción', 'Por defecto', 'De dónde sale']}
        grupos={grupos.filter((g) => g.filas.length > 0)}
      />
      {!figmaDe(contrato.name) && <Pendiente>{contrato.name} todavía no está en figma/components.json.</Pendiente>}
    </div>
  )
}

/* ---------- Do's and don'ts ---------- */

function Regla({ contrato, tipo, regla, ejemplos }: { contrato: Contrato; tipo: 'do' | 'dont'; regla: string; ejemplos: Ejemplos }) {
  const historia = Object.entries(ejemplos).find(([principio]) => regla.startsWith(principio))?.[1]
  const existe = historia && historiasDe(contrato.name)?.nombres.includes(historia)
  return (
    <Card>
      {existe ? (
        <Historia componente={contrato.name} historia={historia} />
      ) : (
        <Pendiente>{historia ? `No existe la historia ${historia}.` : 'Falta el ejemplo visual.'}</Pendiente>
      )}
      <div
        className={`mt-space-lg rounded-radius-md p-space-md ${tipo === 'do' ? 'bg-background-success-subtle' : 'bg-background-error-subtle'}`}
      >
        <p className={`text-label ${tipo === 'do' ? 'text-text-success' : 'text-text-error'}`}>{tipo === 'do' ? 'Do' : 'Don’t'}</p>
        <p className="mt-space-xs text-body text-text-neutral">
          <Texto>{regla}</Texto>
        </p>
      </div>
    </Card>
  )
}

function DosAndDonts({ contrato, ejemplos }: { contrato: Contrato; ejemplos: Ejemplos }) {
  const { do: si = [], dont: no = [] } = contrato.guidelines
  // Un ejemplo que ya no encaja con ninguna regla: la regla ha cambiado de texto.
  const sueltos = Object.keys(ejemplos).filter((principio) => ![...si, ...no].some((r) => r.startsWith(principio)))
  return (
    <div className="flex flex-col gap-space-lg">
      <div className="grid items-start gap-space-lg md:grid-cols-2">
        {si.map((r) => (
          <Regla key={r} contrato={contrato} tipo="do" regla={r} ejemplos={ejemplos} />
        ))}
        {no.map((r) => (
          <Regla key={r} contrato={contrato} tipo="dont" regla={r} ejemplos={ejemplos} />
        ))}
      </div>
      {si.length === 0 && <Pendiente>El contrato no tiene ningún «Do» (guidelines.do).</Pendiente>}
      {no.length === 0 && <Pendiente>El contrato no tiene ningún «Don’t» (guidelines.dont).</Pendiente>}
      {sueltos.map((s) => (
        <Pendiente key={s}>El ejemplo «{s}» no encaja con ninguna regla del contrato.</Pendiente>
      ))}
    </div>
  )
}

function BuenasPracticas({ contrato }: { contrato: Contrato }) {
  const combinaciones = contrato.guidelines.combinations ?? []
  const errores = erroresDe(contrato)
  return (
    <div className="flex flex-col gap-space-xl">
      {combinaciones.length > 0 ? (
        <Lista
          titulo="Con otros componentes"
          puntos={combinaciones.map((c) => (
            <>
              <strong>{c.with}: </strong>
              <Texto>{c.guidance}</Texto>
            </>
          ))}
        />
      ) : (
        <Pendiente>El contrato no dice cómo se combina con otros componentes (guidelines.combinations).</Pendiente>
      )}
      {errores.length > 0 && (
        <Lista
          titulo="Errores típicos"
          puntos={errores.map((e) => (
            <Texto key={e} desde="AGENTS.md">
              {e}
            </Texto>
          ))}
        />
      )}
    </div>
  )
}

/* ---------- Cómo se escribe ---------- */

/** Con más puntos que estos, la lista se parte en tres. */
const MUCHOS_PUNTOS = 5

function ComoSeEscribe({ contrato }: { contrato: Contrato }) {
  const { rules, examples = [] } = contrato.content
  const reglas = rules.map((r) => <Texto key={r}>{r}</Texto>)
  if (rules.length + examples.length <= MUCHOS_PUNTOS) {
    return (
      <Lista
        puntos={[
          ...reglas,
          ...examples.map((e) => (
            <>
              Escribe «{e.do}», no «{e.dont}». {e.why}
            </>
          )),
        ]}
      />
    )
  }
  return (
    <div className="flex flex-col gap-space-xl">
      <Lista titulo="Reglas" puntos={reglas} />
      <Lista
        titulo="Así sí"
        puntos={examples.map((e) => (
          <>
            «{e.do}». {e.why}
          </>
        ))}
      />
      <Lista titulo="Así no" puntos={examples.map((e) => `«${e.dont}».`)} />
    </div>
  )
}

/* ---------- Accesibilidad ---------- */

const TECLADO = 2
const LECTOR = 4

function Accesibilidad({ contrato }: { contrato: Contrato }) {
  const { role, keyboard, notes } = contrato.a11y
  const fila = (clave: string, que: ReactNode, como: ReactNode) => ({ clave, celdas: [que, como] })
  const deNotas = (lista: string[]) => lista.map((n) => fila(n, 'Cómo lo cumple', <Texto>{n}</Texto>))

  const grupos = reglasComprobadas.map(({ numero, nombre }) => {
    const filas = deNotas(notes.filter((n) => reglaDeLaNota(n) === numero))
    if (numero === TECLADO) {
      filas.push(...keyboard.map((k) => fila(`tecla-${k.key}`, <kbd>{k.key}</kbd>, <Texto>{k.action}</Texto>)))
      if (keyboard.length === 0) filas.push(fila('sin-teclas', 'Teclas', 'Ninguna: el componente no es interactivo.'))
    }
    if (numero === LECTOR) {
      filas.push(fila('role', 'Papel que anuncia', role ? <code>{role}</code> : 'Ninguno.'))
    }
    if (filas.length === 0) {
      filas.push(fila('pendiente', 'Cómo lo cumple', <Pendiente>El contrato no habla de esta regla.</Pendiente>))
    }
    return { titulo: `${numero}. ${nombre}`, filas }
  })
  const otras = notes.filter((n) => !reglasComprobadas.some((r) => r.numero === reglaDeLaNota(n)))
  if (otras.length > 0) grupos.push({ titulo: 'Otras notas del contrato', filas: deNotas(otras) })

  return (
    <div className="flex flex-col gap-space-md">
      <Tabla nombre={`Accesibilidad de ${contrato.name}`} columnas={['Qué', 'Cómo']} grupos={grupos} />
      <p className="text-caption text-text-neutral-subtle">
        Las reglas están en <Archivo ruta="docs/accesibilidad.md" />.
      </p>
    </div>
  )
}

/* ---------- El bloque ---------- */

/** Las frases de un texto, una por punto. */
const frases = (texto: string) => texto.split(/(?<=\.)\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/)

export function DelContrato(props: DelContratoProps) {
  const contrato = contratoDe(props.componente)
  if (!contrato) return <SinContrato componente={props.componente} />

  switch (props.campo) {
    case 'purpose':
      return props.vista === 'lista' ? (
        <Lista titulo="Úsalo para" puntos={frases(contrato.purpose).map((f) => <Texto key={f}>{f}</Texto>)} />
      ) : (
        <header className="text-text-neutral">
          <h1 className="text-display">{contrato.name}</h1>
          <p className="mt-space-md max-w-content-width-lg text-body">
            <Texto>{contrato.purpose}</Texto>
          </p>
        </header>
      )
    case 'neverUseFor':
      return <Lista titulo="Nunca lo uses para" puntos={contrato.neverUseFor.map((n) => <Texto key={n}>{n}</Texto>)} />
    case 'anatomy':
      return <Anatomia contrato={contrato} historia={props.historia ?? 'Playground'} />
    case 'props':
      return <Props contrato={contrato} />
    case 'guidelines':
      return props.vista === 'lista' ? (
        <BuenasPracticas contrato={contrato} />
      ) : (
        <DosAndDonts contrato={contrato} ejemplos={props.ejemplos ?? {}} />
      )
    case 'content':
      return <ComoSeEscribe contrato={contrato} />
    case 'a11y':
      return <Accesibilidad contrato={contrato} />
  }
}
