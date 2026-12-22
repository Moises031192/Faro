import { useEffect, useState, type ComponentType } from 'react'
import { IconArrowRight, IconDeviceDesktop } from '@tabler/icons-react'
import { Card } from '@/components'
import { ComponentsPreview } from './ComponentsPreview'
import TailwindTokens from './TailwindTokens'
import BeforeScreen, { titulo as tituloAntes } from './ejemplos/antes'
import { cn } from './lib/cn'

type Pagina = {
  /** La dirección, con su almohadilla: '#/tailwind'. */
  ruta: string
  titulo: string
  Componente: ComponentType
}

/**
 * Cada archivo de src/screens/ se convierte solo en una página con su propia
 * dirección. No hay que apuntarlo en ninguna lista: basta con crear el archivo,
 * exportar el componente con `export default` y, si quieres un nombre bonito
 * para el menú, exportar también `titulo`. Sus historias y sus tests van al lado y no
 * son páginas.
 *
 * El archivo y `titulo` van en español, porque los ve la persona en la dirección y en
 * el menú. El componente, sus piezas y sus props van en inglés (ADR-001, «Idioma»):
 * historial.tsx exporta `MedicalHistory`, no `Historial`.
 */
const MODULOS = import.meta.glob<{
  default: ComponentType
  titulo?: string
}>(['./screens/*.tsx', '!./screens/*.stories.tsx', '!./screens/*.test.tsx'], { eager: true })

const PANTALLAS: Pagina[] = Object.entries(MODULOS)
  .map(([archivo, modulo]) => {
    const nombre = archivo.slice('./screens/'.length, -'.tsx'.length)
    return {
      ruta: `#/${nombre}`,
      titulo: modulo.titulo ?? nombre,
      Componente: modulo.default,
    }
  })
  .sort((a, b) => a.ruta.localeCompare(b.ruta))

const PAGINAS: Pagina[] = [
  { ruta: '#/tailwind', titulo: 'Tailwind', Componente: TailwindTokens },
  {
    ruta: '#/componentes',
    titulo: 'Componentes',
    Componente: ComponentsPreview,
  },
  // Fuera del sistema: la muestra de antes de las reglas (docs/audit.md).
  { ruta: '#/antes', titulo: tituloAntes, Componente: BeforeScreen },
  ...PANTALLAS,
]

/** Devuelve la dirección actual y se entera cuando cambia. */
function useRuta() {
  const [ruta, setRuta] = useState(() => window.location.hash || '#/')

  useEffect(() => {
    const alCambiar = () => setRuta(window.location.hash || '#/')
    window.addEventListener('hashchange', alCambiar)
    return () => window.removeEventListener('hashchange', alCambiar)
  }, [])

  return ruta
}

function Menu({ ruta }: { ruta: string }) {
  return (
    <nav className="sticky top-0 z-10 border-b-border-width border-border-neutral bg-background-neutral">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-1 px-6 py-3">
        <a
          href="#/"
          className="mr-3 text-label tracking-wide text-text-neutral uppercase"
        >
          Faro DS
        </a>
        {PAGINAS.map((pagina) => {
          const activa = ruta === pagina.ruta
          return (
            <a
              key={pagina.ruta}
              href={pagina.ruta}
              aria-current={activa ? 'page' : undefined}
              className={cn(
                'rounded-radius-full px-3 py-1.5 text-label transition-colors',
                activa
                  ? 'bg-background-brand-subtle text-text-brand'
                  : 'text-text-neutral-subtle hover:bg-background-neutral-hover',
              )}
            >
              {pagina.titulo}
            </a>
          )
        })}
      </div>
    </nav>
  )
}

function Indice() {
  return (
    <div>
      <header className="pb-6">
        <h1 className="text-heading text-text-neutral">Índice</h1>
        <p className="mt-2 max-w-2xl text-body text-text-neutral-subtle">
          El catálogo de Faro DS y las pantallas construidas con él. Cada una
          tiene su propia dirección, así que se puede compartir el enlace.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {PAGINAS.map((pagina) => (
          <Card
            key={pagina.ruta}
            headingLevel={2}
            interactive
            href={pagina.ruta}
            iconStart={IconDeviceDesktop}
            title={pagina.titulo}
            action={
              <IconArrowRight
                className="size-card-icon-size stroke-card-icon-stroke text-icon-neutral-subtle"
                aria-hidden="true"
              />
            }
            description={pagina.ruta}
          />
        ))}
      </div>
    </div>
  )
}

function NoEncontrada({ ruta }: { ruta: string }) {
  return (
    <div>
      <h1 className="text-heading text-text-neutral">Aquí no hay nada</h1>
      <p className="mt-2 text-body text-text-neutral-subtle">
        La dirección <code className="text-text-neutral">{ruta}</code> no
        corresponde a ninguna página.
      </p>
      <p className="mt-4">
        <a href="#/" className="text-label text-text-brand">
          Volver al índice
        </a>
      </p>
    </div>
  )
}

export default function App() {
  const ruta = useRuta()
  const pagina = PAGINAS.find((candidata) => candidata.ruta === ruta)

  return (
    <>
      <Menu ruta={ruta} />
      <main className="mx-auto max-w-5xl px-6 py-10">
        {pagina ? (
          <pagina.Componente />
        ) : ruta === '#/' ? (
          <Indice />
        ) : (
          <NoEncontrada ruta={ruta} />
        )}
      </main>
    </>
  )
}
