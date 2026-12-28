// La web de documentación, con sus páginas de verdad: que todas se dibujan, que ningún enlace
// interno está roto y que el buscador encuentra.
import { readFileSync } from 'node:fs'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { componentesConContrato } from '../bloques/datos'
import { METRICAS } from '../bloques/metricas'
import { buscar } from './buscar'
import { grupos, paginaDe, todas } from './paginas'
import { apartadosDe, entradaDe, idDe, rutaDe, tituloDe } from './texto'
import { Contenido, Layout } from '.'

const DIRECCIONES = todas.map((p) => p.ruta)

async function dibujar(ruta: string) {
  const { default: Pagina } = await paginaDe(ruta)!.cargar()
  return render(
    <Layout ruta={ruta}>
      <Contenido Pagina={Pagina} />
    </Layout>,
  )
}

describe('Las páginas', () => {
  it.each(DIRECCIONES)('%s tiene un título, sus secciones y ningún enlace interno roto', async (ruta) => {
    const { container } = await dibujar(ruta)
    const pagina = paginaDe(ruta)!
    expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual([pagina.titulo])
    // Los apartados que salen en el buscador tienen que llevar a una sección que exista.
    for (const a of pagina.apartados) expect(document.getElementById(idDe(a)), a).toHaveTextContent(a)
    for (const enlace of container.querySelectorAll('a[href^="/"]')) {
      expect(DIRECCIONES).toContain(enlace.getAttribute('href')!.split('#')[0])
    }
    // Lo pendiente de un componente está contado; en las demás páginas no falta ningún dato.
    if (!ruta.startsWith('/componentes/')) expect(screen.queryByText('Pendiente')).toBeNull()
  })

  it('hay una por componente y todas salen en el menú', () => {
    for (const c of componentesConContrato) expect(DIRECCIONES).toContain(`/componentes/${c.toLowerCase()}/`)
    expect(['/', ...grupos.flatMap((g) => g.paginas.map((p) => p.ruta))].sort()).toEqual([...DIRECCIONES].sort())
  })

  it('cada métrica sale en alguna página de Métricas, y Estado de los componentes es la primera', () => {
    const { paginas } = grupos.find((g) => g.carpeta === 'metricas')!
    const texto = paginas.map((p) => readFileSync(`docs-site/paginas${p.ruta.slice(0, -1)}${p.ruta === '/metricas/' ? '/index' : ''}.mdx`, 'utf8')).join()
    for (const nombre of Object.keys(METRICAS)) expect(texto).toContain(`nombre="${nombre}"`)
    expect(paginas[1].titulo).toBe('Estado de los componentes')
  })

  it('el manual de tokens es el de tokens/README.md, sin su título', async () => {
    await dibujar('/tokens/como-crear-tokens/')
    for (const a of apartadosDe(readFileSync('tokens/README.md', 'utf8'))) expect(screen.getByRole('heading', { level: 2, name: a })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'ADR-001' })[0]).toHaveAttribute('href', expect.stringContaining('/docs/adr/001-alcance.md'))
  })

  it('una dirección que no existe lo dice', () => {
    expect(paginaDe('/nada/')).toBeUndefined()
    render(<Contenido />)
    expect(screen.getByRole('heading', { level: 1, name: 'No existe esta página' })).toBeInTheDocument()
  })
})

describe('El layout', () => {
  it('lleva a la portada, marca la página en el menú y nombra el buscador sin enseñar la etiqueta', async () => {
    await dibujar('/componentes/button/')
    expect(screen.getByRole('link', { name: 'Faro DS' })).toHaveAttribute('href', '/')
    const menu = screen.getByRole('navigation', { name: 'Páginas' })
    expect(within(menu).getByRole('link', { name: 'Button' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('combobox', { name: 'Buscar en la documentación' })).toBeInTheDocument()
  })
})

describe('El buscador', () => {
  it('encuentra páginas y secciones sin mirar tildes ni mayúsculas', () => {
    expect(buscar('METRICAS')[0]).toMatchObject({ ruta: '/metricas/', titulo: 'Métricas' })
    expect(buscar('button anatomia')).toEqual([{ ruta: '/componentes/button/#anatomía', titulo: 'Anatomía', donde: 'Button' }])
    expect(buscar('  ')).toEqual([])
  })

  it('dice en qué nivel están los tokens que se buscan', () => {
    expect(buscar('content-width').map((r) => r.ruta)).toContain('/tokens/semanticos/')
  })

  it('enseña los resultados al escribir y los cierra con Esc', async () => {
    // jsdom no dibuja: cmdk mide la lista y baja hasta el resultado elegido.
    window.ResizeObserver ??= class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    Element.prototype.scrollIntoView ??= () => {}
    render(<Layout>{null}</Layout>)
    const campo = screen.getByRole('combobox')
    await userEvent.type(campo, 'toast')
    expect(screen.getAllByRole('option')[0]).toHaveTextContent('Toast')
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('option')).toBeNull()
    expect(campo).toHaveAttribute('aria-expanded', 'false')
  })
})

describe('Lo que se saca del texto', () => {
  it('título, primer párrafo, secciones y dirección', () => {
    const texto = "import { A } from 'a'\n\n# Hola `x`\n\nUn [enlace](/a/) y **más**.\n\n## Uno\n\n```bash\n## no es un título\n```\n\n## Dos"
    expect(tituloDe(texto)).toBe('Hola `x`')
    expect(entradaDe(texto)).toBe('Un enlace y más.')
    expect(apartadosDe(texto)).toEqual(['Uno', 'Dos'])
    expect(rutaDe('docs-site/paginas/index.mdx')).toBe('/')
    expect(rutaDe('../paginas/metricas/index.mdx')).toBe('/metricas/')
    expect(rutaDe('docs-site/paginas/tokens/primitivos.mdx')).toBe('/tokens/primitivos/')
  })
})
