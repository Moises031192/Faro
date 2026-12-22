// Pinta los resultados de evals/. Los datos y las cuentas están en ./datos.ts: este archivo
// solo sabe dibujarlos, así que si cambia evals/resultados.json, cambia la página.
import type { ReactNode } from 'react'
import { Badge, Card } from '@/components'
import {
  compararModelos,
  deEncargo,
  dolares,
  leerEncargo,
  porcentaje,
  puntosQueMasFallan,
  resultados,
  resumir,
  revisados,
  segundos,
  textos,
  type Encargo,
  type Intento,
  type Resultados,
  type Resumen,
} from './datos'

const SIN_DATO = '—'

/** Pinta lo que va entre `comillas invertidas` como código. */
function InlineCode({ text }: { text: string }) {
  return text.split('`').map((trozo, i) => (i % 2 === 1 ? <code key={i}>{trozo}</code> : trozo))
}

/** Una casilla por intento previsto: acierta, falla o todavía no cuenta. */
function SuccessBar({ label, attempts, planned }: { label: string; attempts: Intento[]; planned: number }) {
  const cuentan = revisados(attempts)
  const aciertos = cuentan.filter((i) => i.passed).length
  return (
    <div>
      <div className="flex items-baseline justify-between gap-space-sm">
        <span className="text-label text-text-neutral">{label}</span>
        <span className="text-label text-text-neutral">
          {cuentan.length > 0 ? `${aciertos} de ${planned}` : 'Sin datos'}
        </span>
      </div>
      {/* La barra repite lo que ya dice el texto, así que se oculta al lector de pantalla. */}
      <div className="mt-space-xs flex gap-space-2xs" aria-hidden="true">
        {Array.from({ length: planned }, (_, i) => (
          <span
            key={i}
            className={
              i < aciertos
                ? 'h-space-md flex-1 rounded-radius-sm border-border-width border-border-success bg-background-success'
                : i < cuentan.length
                  ? 'h-space-md flex-1 rounded-radius-sm border-border-width border-border-neutral-strong bg-background-neutral-strong'
                  : 'h-space-md flex-1 rounded-radius-sm border-border-width border-dashed border-border-neutral-strong'
            }
          />
        ))}
      </div>
      <p className="mt-space-xs text-caption text-text-neutral-subtle">
        {attempts.length === 0
          ? `No se ha pasado ninguno de los ${planned} intentos.`
          : `Pasados: ${attempts.length} de ${planned}. Revisados: ${cuentan.length} de ${planned}.`}
      </p>
    </div>
  )
}

/** En qué punto está un encargo, en dos palabras. */
function estado(intentos: Intento[], previstos: number) {
  if (intentos.length === 0) return 'Sin pasar'
  if (revisados(intentos).length < intentos.length) return 'Falta revisar'
  return intentos.length < previstos ? 'A medias' : 'Revisado'
}

function PromptCard({ prompt, data }: { prompt: Encargo; data: Resultados }) {
  const antes = deEncargo(data.before, prompt.id)
  const despues = deEncargo(data.after, prompt.id)
  const arreglo = revisados(deEncargo(data.afterFix, prompt.id))
  return (
    <Card
      title={prompt.titulo}
      action={<Badge>{estado([...antes, ...despues], data.runsPerPrompt * 2)}</Badge>}
    >
      <div className="flex flex-col gap-space-lg">
        <SuccessBar label="Antes" attempts={antes} planned={data.runsPerPrompt} />
        <SuccessBar label="Después" attempts={despues} planned={data.runsPerPrompt} />
        {arreglo.length > 0 && (
          <p className="text-caption text-text-neutral-subtle">
            Repetido tras un arreglo: {arreglo.filter((i) => i.passed).length} de {data.runsPerPrompt}.
          </p>
        )}
      </div>
    </Card>
  )
}

const FILAS: { nombre: string; valor: (r: Resumen) => ReactNode }[] = [
  { nombre: 'Aciertos', valor: (r) => `${r.aciertos} de ${r.revisados}` },
  { nombre: 'Porcentaje de acierto', valor: (r) => porcentaje(r.aciertos / r.revisados) },
  { nombre: 'Encargos con datos', valor: (r) => r.encargos },
  { nombre: 'Tiempo medio', valor: (r) => segundos(r.tiempoMedio) },
  { nombre: 'Coste medio', valor: (r) => dolares(r.costeMedio) },
  {
    nombre: 'Coste por intento que acierta',
    valor: (r) =>
      r.costePorAcierto === Infinity ? (
        <>
          <span aria-hidden="true">∞</span>
          <span className="sr-only">Infinito: no acierta ninguno</span>
        </>
      ) : (
        dolares(r.costePorAcierto)
      ),
  },
  { nombre: 'Consistencia', valor: (r) => porcentaje(r.consistencia) },
]

/** El resumen de un bloque o de un modelo, con un dato por línea. */
function SummaryCard({ title, summary }: { title: string; summary: Resumen | undefined }) {
  return (
    <Card title={title}>
      <dl className="text-body text-text-neutral">
        {FILAS.map((fila) => (
          <div
            key={fila.nombre}
            className="flex items-baseline justify-between gap-space-md border-t-border-width border-border-neutral py-space-sm"
          >
            <dt>{fila.nombre}</dt>
            <dd className="shrink-0 text-right">{summary ? fila.valor(summary) : SIN_DATO}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

function WorstPoints({ prompt, data }: { prompt: Encargo; data: Resultados }) {
  const antes = revisados(deEncargo(data.before, prompt.id)).length
  const despues = revisados(deEncargo(data.after, prompt.id)).length
  const fallos = puntosQueMasFallan(prompt, data.before, data.after)
  return (
    <Card title={prompt.titulo}>
      {antes + despues === 0 ? (
        <p className="text-body text-text-neutral">Todavía no hay intentos revisados.</p>
      ) : fallos.length === 0 ? (
        <p className="text-body text-text-neutral">No ha fallado ningún punto.</p>
      ) : (
        <>
          {fallos.length > 1 && (
            <p className="mb-space-md text-caption text-text-neutral-subtle">
              Empatan {fallos.length} puntos.
            </p>
          )}
          <ul className="flex flex-col gap-space-md">
            {fallos.map((fallo) => (
              <li key={fallo.numero}>
                <p className="text-body text-text-neutral">
                  Punto {fallo.numero}. <InlineCode text={fallo.texto} />
                </p>
                <p className="mt-space-2xs text-caption text-text-neutral-subtle">
                  Falla {fallo.antes} de {antes} antes y {fallo.despues} de {despues} después.
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  )
}

function Section({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-space-3xl">
      <h2 className="text-title text-text-neutral">{title}</h2>
      <p className="mt-space-xs mb-space-lg max-w-content-width-lg text-body text-text-neutral-subtle">{intro}</p>
      {children}
    </section>
  )
}

export interface EvalsPageProps {
  /** Lo que hay en evals/resultados.json. */
  data?: Resultados
  /** El texto de cada encargo de evals/prompts/, por su nombre. */
  promptTexts?: Record<string, string>
}

export function EvalsPage({ data = resultados, promptTexts = textos }: EvalsPageProps) {
  if (!data) {
    return <p className="text-body text-text-neutral">No se encuentra evals/resultados.json.</p>
  }

  const encargos = data.prompts.map((id) => leerEncargo(id, promptTexts[id]))
  const modelos = compararModelos(data)
  const bloques: { title: string; summary: Resumen | undefined }[] = [
    { title: 'Antes', summary: resumir(data.before) },
    { title: 'Después', summary: resumir(data.after) },
  ]
  if (data.afterFix?.length) bloques.push({ title: 'Tras un arreglo', summary: resumir(data.afterFix) })

  return (
    <div className="text-text-neutral">
      <h1 className="text-heading text-text-neutral">Evals</h1>
      <p className="mt-space-sm max-w-content-width-lg text-body text-text-neutral-subtle">
        Un eval es un examen que se repite: Claude hace el mismo encargo {data.runsPerPrompt} veces sin
        Faro DS (antes) y {data.runsPerPrompt} con Faro DS (después). Solo cuentan los intentos revisados
        por una persona.
      </p>

      <Section
        title="Acierto por encargo"
        intro="Cada casilla es un intento. Verde: acierta. Gris: falla. Con borde discontinuo: todavía no se ha pasado o no se ha revisado."
      >
        <div className="grid gap-space-lg md:grid-cols-2">
          {encargos.map((encargo) => (
            <PromptCard key={encargo.id} prompt={encargo} data={data} />
          ))}
        </div>
      </Section>

      <Section
        title="Total de cada bloque"
        intro="El coste es una estimación. La consistencia dice si Claude responde siempre igual, no si responde bien: fallar siempre también es un 100 %."
      >
        <div className="grid gap-space-lg md:grid-cols-3">
          {bloques.map((bloque) => (
            <SummaryCard key={bloque.title} {...bloque} />
          ))}
        </div>
      </Section>

      <Section
        title="Comparación con un modelo más barato"
        intro={
          modelos
            ? 'Los dos con Faro DS, y solo con los encargos que se han pasado y revisado con ambos.'
            : 'Todavía no hay intentos revisados con un modelo más barato.'
        }
      >
        {modelos && (
          <div className="grid gap-space-lg md:grid-cols-2">
            {modelos.map(({ modelo, resumen }) => (
              <SummaryCard key={modelo} title={modelo} summary={resumen} />
            ))}
          </div>
        )}
      </Section>

      <Section
        title="El punto que más falla en cada encargo"
        intro="Suma los fallos de antes y de después. Si empatan, sale el que más falla después; si siguen empatados, salen todos."
      >
        <div className="grid items-start gap-space-lg md:grid-cols-2">
          {encargos.map((encargo) => (
            <WorstPoints key={encargo.id} prompt={encargo} data={data} />
          ))}
        </div>
      </Section>
    </div>
  )
}
