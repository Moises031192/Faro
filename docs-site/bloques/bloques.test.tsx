// Los bloques de la documentación, con los datos de verdad del repositorio: lo que se comprueba
// sale de los mismos archivos, para que un cambio en un contrato no rompa el test.
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import plantilla from '../plantillas/componente.mdx?raw'
import button from '../../contracts/button.json'
import { decisionesDe, contratoDe, erroresDe, historiasDe, partesMarcadas, primitivosDe, propiedadesDeFigma, tokens, valorLegible, tokenDe } from './datos'
import { Decisiones, DelContrato, EjemploEnVivo, FichaTecnica, Metrica, TablaDeTokens, TokensDelComponente } from '.'
import type { Metricas } from '@/stories/salud/datos'

const COMPONENTES = ['Badge', 'Button', 'Card', 'Dialog', 'Input', 'Switch', 'Textarea', 'Toast']

describe('DelContrato', () => {
  it('purpose enseña el nombre como título y su definición', () => {
    render(<DelContrato componente="Button" campo="purpose" />)
    expect(screen.getByRole('heading', { level: 1, name: 'Button' })).toBeInTheDocument()
    expect(screen.getByText(button.purpose)).toBeInTheDocument()
  })

  it('props enseña todas las del código y, después, todas las de Figma', () => {
    render(<DelContrato componente="Button" campo="props" />)
    const nombres = screen.getAllByRole('rowheader').map((c) => c.querySelector('code')?.textContent ?? c.textContent)
    expect(nombres).toEqual([
      'Props del código',
      ...button.props.map((p) => p.name),
      'Propiedades de Figma',
      ...propiedadesDeFigma('Button').map((p) => p.nombre),
    ])
  })

  it('guidelines reparte las reglas en Do y Don’t, y marca el ejemplo que falta', () => {
    render(<DelContrato componente="Button" campo="guidelines" />)
    expect(screen.getAllByText('Do')).toHaveLength(button.guidelines.do.length)
    expect(screen.getAllByText('Don’t')).toHaveLength(button.guidelines.dont.length)
    expect(screen.getAllByText('Falta el ejemplo visual.')).toHaveLength(button.guidelines.do.length + button.guidelines.dont.length)
  })

  it('guidelines avisa si un ejemplo no encaja con ninguna regla', () => {
    render(<DelContrato componente="Button" campo="guidelines" ejemplos={{ 'Regla que ya no está': 'Variantes' }} />)
    expect(screen.getByText(/«Regla que ya no está» no encaja/)).toBeInTheDocument()
  })

  it('a11y no pierde ninguna nota del contrato', () => {
    for (const componente of COMPONENTES) {
      const { unmount } = render(<DelContrato componente={componente} campo="a11y" />)
      const tabla = screen.getByRole('region')
      const filas = within(tabla).getAllByRole('row').length
      const { notes, keyboard } = contratoDe(componente)!.a11y
      expect(within(tabla).getAllByText('Cómo lo cumple').length).toBeGreaterThanOrEqual(notes.length)
      expect(filas).toBeGreaterThan(notes.length + keyboard.length)
      unmount()
    }
  })

  it('anatomy enseña cada parte, y dice cuáles no marca el código', () => {
    render(<DelContrato componente="Button" campo="anatomy" />)
    for (const { part } of button.anatomy) expect(screen.getByText(part)).toBeInTheDocument()
    const faltan = button.anatomy.length - partesMarcadas(contratoDe('Button')!).length
    expect(screen.queryAllByText(/no marca con data-part/)).toHaveLength(faltan > 0 ? 1 : 0)
  })

  it('un componente sin contrato sale como pendiente', () => {
    render(<DelContrato componente="NoExiste" campo="props" />)
    expect(screen.getByText('Pendiente')).toBeInTheDocument()
  })
})

describe('EjemploEnVivo', () => {
  it('abre la historia por su id de Storybook', () => {
    render(<EjemploEnVivo componente="Button" historia="SoloIconoTamanos" />)
    expect(screen.getByTitle(/Button en Storybook/)).toHaveAttribute('src', expect.stringContaining('/story/componentes-button--solo-icono-tamanos'))
    expect(screen.getByRole('link', { name: 'Abrir en Storybook' })).toBeInTheDocument()
  })

  it('marca como pendiente una historia que no existe', () => {
    render(<EjemploEnVivo componente="Button" historia="NoExiste" />)
    expect(screen.getByText(/No existe la historia NoExiste/)).toBeInTheDocument()
    expect(document.querySelector('iframe')).toBeNull()
  })
})

describe('TokensDelComponente', () => {
  it('enseña cada token del contrato y pide el porqué si falta', () => {
    render(<TokensDelComponente componente="Button" />)
    for (const ruta of button.tokens) expect(screen.getByText(ruta.replace('component.', ''))).toBeInTheDocument()
    expect(screen.getByText('Falta explicar por qué usa cada token.')).toBeInTheDocument()
  })

  it('enseña el texto que se escribe en la página', () => {
    render(<TokensDelComponente componente="Button">El porqué.</TokensDelComponente>)
    expect(screen.getByText('El porqué.')).toBeInTheDocument()
    expect(screen.queryByText('Falta explicar por qué usa cada token.')).toBeNull()
  })
})

describe('Los demás bloques', () => {
  it('todos los componentes se pueden documentar', () => {
    for (const componente of COMPONENTES) {
      const contrato = contratoDe(componente)!
      expect(historiasDe(componente)?.nombres).toContain('Playground')
      expect(propiedadesDeFigma(componente).length).toBeGreaterThan(0)
      expect(decisionesDe(contrato).length).toBeGreaterThan(0)
      for (const ruta of contrato.tokens) expect(primitivosDe(ruta), ruta).not.toHaveLength(0)
    }
  })

  it('Decisiones enseña cada ADR con su estado', () => {
    render(<Decisiones componente="Card" />)
    const lista = screen.getAllByRole('listitem')
    expect(lista).toHaveLength(decisionesDe(contratoDe('Card')!).length)
    for (const punto of lista) expect(punto).toHaveTextContent(/^Le afecta el ADR-\d+: .+Aceptado$/)
  })

  it('un error típico sale solo donde aplica', () => {
    const deEstado = (e: string) => e.includes('«Disponible»')
    expect(erroresDe(contratoDe('Badge')!).some(deEstado)).toBe(true)
    expect(erroresDe(contratoDe('Input')!).some(deEstado)).toBe(false)
  })

  it('FichaTecnica enlaza el código, Figma y Storybook, y dice quién lo usa', () => {
    render(<FichaTecnica componente="Button" />)
    expect(screen.getByRole('link', { name: button.file })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Button en Figma' })).toHaveAttribute('href', expect.stringContaining('node-id=18-1179'))
    expect(screen.getByRole('link', { name: 'Button en Storybook' })).toHaveAttribute('href', expect.stringContaining('/docs/componentes-button--docs'))
    expect(screen.getByRole('rowheader', { name: 'Se usa en otros componentes' })).toBeInTheDocument()
  })

  it.each(['primitive', 'semantic', 'component'] as const)('TablaDeTokens enseña todos los de %s, sin nada pendiente', (nivel) => {
    const { container } = render(<TablaDeTokens nivel={nivel} />)
    // Se lee la tabla una vez: buscar cada token por separado la recorre entera cientos de veces.
    const textos = new Set([...container.querySelectorAll('*')].map((e) => e.textContent))
    const rutas = tokens.map((t) => t.ruta).filter((r) => r.startsWith(`${nivel}.`))
    expect(rutas.length).toBeGreaterThan(0)
    expect(rutas.filter((r) => !textos.has(r))).toEqual([])
    expect(screen.queryByText('Pendiente')).toBeNull()
  })

  it('un token se lee con su valor final', () => {
    expect(valorLegible(tokenDe('component.button.padding-x.md')!)).toMatch(/^[\d.]+rem · \d+px$/)
    expect(valorLegible(tokenDe('component.button.background.brand.default')!)).toMatch(/^#[0-9A-F]{6}$/i)
  })
})

describe('Metrica', () => {
  const datos = {
    generatedAt: '2026-12-22',
    history: [
      { date: '2026-12-01', checks: {}, health: { components: 40, a11y: 60, figma: null, evals: null, ai: null } },
      { date: '2026-12-22', checks: {}, health: { components: 90, a11y: 60, figma: null, evals: null, ai: null } },
    ],
  } as unknown as Metricas

  it('enseña el valor de hoy y cuánto ha cambiado', () => {
    render(<Metrica nombre="health.components" datos={datos} />)
    expect(screen.getByText(/Ha subido 50 desde el 01\/12\/2026/)).toBeInTheDocument()
  })

  it('marca como pendiente lo que hoy no se ha podido medir', () => {
    render(<Metrica nombre="health.figma" datos={datos} />)
    expect(screen.getByText('Hoy no se ha podido medir.')).toBeInTheDocument()
  })
})

describe('La plantilla', () => {
  it('enseña una historia que tienen todos los componentes', () => {
    const historias = [...plantilla.matchAll(/historia="(\w+)"/g)].map((m) => m[1])
    expect(historias).toHaveLength(2)
    for (const componente of COMPONENTES) expect(historiasDe(componente)?.nombres).toEqual(expect.arrayContaining(historias))
  })

  it('tiene todas las secciones, en su orden', () => {
    const titulos = [...plantilla.matchAll(/^## (.+)$/gm)].map((m) => m[1])
    expect(titulos).toEqual([
      'Ejemplo en vivo',
      'Cuándo usarlo y cuándo no',
      'Anatomía',
      'Props y variantes',
      'Tokens que usa y por qué',
      "Do's and don'ts",
      'Buenas prácticas',
      'Cómo se escribe',
      'Accesibilidad',
      'Decisiones',
      'Ficha técnica',
    ])
    // «Qué es» va lo primero y su título es el nombre del componente, que pone el bloque.
    expect(plantilla.indexOf('campo="purpose" />')).toBeLessThan(plantilla.indexOf('## Ejemplo en vivo'))
  })
})
