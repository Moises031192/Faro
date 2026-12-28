// Incrusta la historia de un componente: es Storybook dentro de un marco, con sus controles, así
// que se puede tocar igual que allí.
import { historiasDe, rutaDeHistorias, STORYBOOK } from './datos'
import { Enlace, Pendiente } from './Piezas'

export interface EjemploEnVivoProps {
  componente: string
  /** El nombre con el que se exporta la historia: «Playground». */
  historia: string
}

export function EjemploEnVivo({ componente, historia }: EjemploEnVivoProps) {
  const historias = historiasDe(componente)
  if (!historias) return <Pendiente>{componente} no tiene historias en src/components/.</Pendiente>
  if (!historias.nombres.includes(historia)) {
    return (
      <Pendiente>
        No existe la historia {historia} en {rutaDeHistorias(componente)}. Tiene: {historias.nombres.join(', ')}.
      </Pendiente>
    )
  }
  const pagina = `${STORYBOOK}/?path=/story/${historias.id(historia)}`
  return (
    <figure>
      {/* Sin el menú lateral y con el panel de controles debajo. */}
      <iframe
        src={`${pagina}&nav=false&panel=bottom`}
        title={`${componente} en Storybook, historia ${historia}`}
        loading="lazy"
        className="aspect-square w-full rounded-radius-lg border-border-width border-border-neutral bg-background-neutral md:aspect-video"
      />
      <figcaption className="mt-space-sm text-body text-text-neutral">
        <Enlace href={pagina}>Abrir en Storybook</Enlace>
        {STORYBOOK.startsWith('http://localhost') && (
          <span className="text-text-neutral-subtle">
            {' '}
            · Si el marco sale vacío, ábrelo antes con <code>npm run storybook</code>.
          </span>
        )}
      </figcaption>
    </figure>
  )
}
