// Cómo se ve lo que se escribe en una página .mdx: el banner, las secciones, los párrafos, las
// listas, las tablas y el código. Quién reparte la página en banner y secciones es docs-site/mdx.ts.
import { useEffect, type ComponentProps, type ReactNode } from 'react'
import { MDXProvider } from '@mdx-js/react'
import type { MDXComponents, MDXContent } from 'mdx/types'
import { enlaceAlRepositorio } from '../bloques/datos'
import { Enlace } from '../bloques/Piezas'

const FOCO =
  'focus-visible:outline-border-width-focus focus-visible:outline-offset-border-width-focus focus-visible:outline-border-focus focus-visible:shadow-elevation-focus'

/** Lo primero de cada página, con su título. */
function Banner({ children }: { children?: ReactNode }) {
  return <div className="flex flex-col gap-space-md rounded-radius-xl bg-web-banner p-web-banner-padding">{children}</div>
}

/** Una sección con su subtítulo, separada de la siguiente. */
function Seccion({ titulo, children }: { titulo?: string; children?: ReactNode }) {
  return (
    <section aria-labelledby={titulo} className="flex min-w-0 flex-col gap-web-block">
      {children}
    </section>
  )
}

/** Un trozo que no es de ninguna sección. */
const Suelto = ({ children }: { children?: ReactNode }) => <div className="flex min-w-0 flex-col gap-web-block">{children}</div>

/** Una caja que se desplaza por dentro si no cabe, también con el teclado. */
const Desplazable = ({ nombre, className, children }: { nombre: string; className: string; children?: ReactNode }) => (
  <div role="region" aria-label={nombre} tabIndex={0} className={`overflow-x-auto rounded-radius-lg ${className} ${FOCO}`}>
    {children}
  </div>
)

const COMPONENTES: MDXComponents = {
  banner: Banner,
  seccion: Seccion,
  suelto: Suelto,
  h1: (p: ComponentProps<'h1'>) => <h1 className="text-display" {...p} />,
  h2: (p: ComponentProps<'h2'>) => <h2 className="border-b-border-width border-border-neutral pb-space-md text-heading" {...p} />,
  h3: (p: ComponentProps<'h3'>) => <h3 className="text-title" {...p} />,
  p: (p: ComponentProps<'p'>) => <p className="max-w-content-width-lg text-body" {...p} />,
  ul: (p: ComponentProps<'ul'>) => <ul className="flex max-w-content-width-lg list-disc flex-col gap-space-sm pl-space-xl text-body" {...p} />,
  ol: (p: ComponentProps<'ol'>) => <ol className="flex max-w-content-width-lg list-decimal flex-col gap-space-sm pl-space-xl text-body" {...p} />,
  a: ({ href = '', children }: ComponentProps<'a'>) => (
    <Enlace href={href.startsWith('repo:') ? enlaceAlRepositorio(href.slice('repo:'.length)) : href}>{children}</Enlace>
  ),
  // Las casillas de una lista de comprobación: aquí no se pueden marcar, así que es una lista normal.
  input: () => null,
  code: (p: ComponentProps<'code'>) => <code className="rounded-radius-sm bg-web-code px-space-xs break-words" {...p} />,
  pre: ({ nombre, ...p }: ComponentProps<'pre'> & { nombre: string }) => (
    <Desplazable nombre={nombre} className="bg-web-code p-space-lg text-label [&_code]:p-space-none">
      <pre {...p} />
    </Desplazable>
  ),
  table: ({ nombre, ...p }: ComponentProps<'table'> & { nombre: string }) => (
    <Desplazable nombre={nombre} className="border-border-width border-border-neutral">
      <table className="w-full border-collapse text-left text-body" {...p} />
    </Desplazable>
  ),
  thead: (p: ComponentProps<'thead'>) => <thead className="bg-background-neutral-subtle text-label" {...p} />,
  tr: (p: ComponentProps<'tr'>) => <tr className="border-t-border-width border-border-neutral align-top first:border-t-0" {...p} />,
  th: (p: ComponentProps<'th'>) => <th scope="col" className="p-space-md" {...p} />,
  td: (p: ComponentProps<'td'>) => <td className="p-space-md" {...p} />,
}

/** La página, con el aspecto de la web. Sin ella, dice que no existe. */
export function Contenido({ Pagina }: { Pagina?: MDXContent }) {
  // La página se dibuja después de cargar, así que el navegador no encuentra solo la sección.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (id) document.getElementById(id)?.scrollIntoView()
  }, [])

  if (!Pagina) {
    return (
      <Banner>
        <h1 className="text-display">No existe esta página</h1>
        <p className="text-body">
          Búscala arriba o vuelve a la <Enlace href="/">portada</Enlace>.
        </p>
      </Banner>
    )
  }
  return (
    <MDXProvider components={COMPONENTES}>
      <Pagina />
    </MDXProvider>
  )
}
