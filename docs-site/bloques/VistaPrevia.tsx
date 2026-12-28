// Todos los componentes de Faro DS, dibujados con su historia Playground. El nombre lleva a su página.
import { componentesConContrato, historiasDe, rutaDeHistorias } from './datos'
import { Enlace, Historia, Pendiente } from './Piezas'

const HISTORIA = 'Playground'

export function VistaPrevia() {
  return (
    <ul className="grid gap-space-xl md:grid-cols-2">
      {componentesConContrato.map((componente) => (
        <li key={componente} className="flex min-w-0 flex-col gap-space-sm">
          {/* Es solo una muestra: inert la deja fuera del teclado y del lector de pantalla. */}
          <div
            inert
            className="flex h-web-preview items-center justify-center overflow-hidden rounded-radius-lg border-border-width border-border-neutral bg-background-neutral p-space-xl"
          >
            <div className="flex w-full justify-center">
              {historiasDe(componente)?.nombres.includes(HISTORIA) ? (
                <Historia componente={componente} historia={HISTORIA} />
              ) : (
                <Pendiente>
                  No existe la historia {HISTORIA} en {rutaDeHistorias(componente)}.
                </Pendiente>
              )}
            </div>
          </div>
          <h3 className="text-title">
            <Enlace href={`/componentes/${componente.toLowerCase()}/`}>{componente}</Enlace>
          </h3>
        </li>
      ))}
    </ul>
  )
}
