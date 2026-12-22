// Las cuentas de Datos/Evals, con datos inventados: así los tests no dependen de los
// resultados de verdad ni enseñan las respuestas de los encargos.
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EvalsPage } from './EvalsPage'
import {
  compararModelos,
  dolares,
  leerEncargo,
  puntosQueMasFallan,
  resultados,
  resumir,
  textos,
  type Intento,
  type Resultados,
} from './datos'

const intento = (prompt: string, passed: boolean, extra: Partial<Intento> = {}): Intento => ({
  prompt,
  run: 1,
  model: 'modelo-grande',
  passed,
  checklistPassed: passed ? [1, 2, 3] : [3],
  durationSeconds: 100,
  costUsd: 1,
  humanReviewed: true,
  ...extra,
})

const MARKDOWN = [
  '# 01 · Encargo uno',
  '| Nº | Punto | Se comprueba contra |',
  '| --- | --- | --- |',
  '| 1 | Usa `Pieza` y `a \\| b`. | un archivo |',
  '| 2 | Punto dos. | un archivo |',
  '| 3 | Punto tres. | un archivo |',
].join('\n')

const datos = (extra: Partial<Resultados> = {}): Resultados => ({
  runsPerPrompt: 5,
  prompts: ['uno', 'dos'],
  before: [],
  after: [],
  ...extra,
})

const tarjeta = (titulo: string) => {
  // La primera es la de las barras; la segunda, la del punto que más falla.
  const encabezado = screen.getAllByRole('heading', { level: 3, name: titulo })[0]
  return within(encabezado.parentElement!.parentElement!.parentElement!)
}

describe('leerEncargo', () => {
  it('saca el título y los puntos, también con una barra escapada', () => {
    const encargo = leerEncargo('uno', MARKDOWN)
    expect(encargo.titulo).toBe('01 · Encargo uno')
    expect(encargo.puntos).toHaveLength(3)
    expect(encargo.puntos[0]).toEqual({ numero: 1, texto: 'Usa `Pieza` y `a | b`.' })
  })

  it('sin archivo, usa el nombre del encargo', () => {
    expect(leerEncargo('uno')).toEqual({ id: 'uno', titulo: 'uno', puntos: [] })
  })
})

describe('resumir', () => {
  it('solo cuenta los intentos revisados', () => {
    const r = resumir([intento('uno', true), intento('uno', true, { humanReviewed: false, costUsd: 99 })])
    expect(r).toMatchObject({ revisados: 1, aciertos: 1, costeMedio: 1 })
    expect(resumir([intento('uno', true, { humanReviewed: false })])).toBeUndefined()
  })

  it('el coste por acierto suma también los fallos, y es infinito si no acierta ninguno', () => {
    const r = resumir([1, 2, 3, 4].map(() => intento('uno', true)).concat(intento('uno', false)))
    expect(r).toMatchObject({ costePorAcierto: 1.25, consistencia: 0.8 })
    const nada = resumir([intento('uno', false)])!
    expect(dolares(nada.costePorAcierto)).toBe('∞')
  })

  it('la consistencia se mira en cada encargo por separado', () => {
    expect(resumir([intento('uno', true), intento('dos', false)])!.consistencia).toBe(1)
  })
})

describe('puntosQueMasFallan', () => {
  const encargo = leerEncargo('uno', MARKDOWN)
  const numeros = (antes: Intento[], despues: Intento[]) =>
    puntosQueMasFallan(encargo, antes, despues).map((f) => f.numero)

  it('desempata con los fallos de después', () => {
    const antes = [intento('uno', false, { checklistPassed: [2, 3] })]
    const despues = [intento('uno', false, { checklistPassed: [1, 3] })]
    expect(numeros(antes, despues)).toEqual([2])
  })

  it('si siguen empatados, salen todos; si no falla ninguno, nada', () => {
    expect(numeros([intento('uno', false)], [])).toEqual([1, 2])
    expect(numeros([intento('uno', true)], [])).toEqual([])
  })
})

describe('compararModelos', () => {
  it('compara solo los encargos revisados con los dos modelos', () => {
    const barato = intento('uno', false, { model: 'modelo-barato', costUsd: 0.1 })
    expect(compararModelos(datos({ after: [intento('uno', true)] }))).toBeUndefined()
    const [a, b] = compararModelos(
      datos({ after: [intento('uno', true), intento('dos', true)], afterCheaperModel: [barato] }),
    )!
    expect(a).toMatchObject({ modelo: 'modelo-grande', resumen: { revisados: 1 } })
    expect(b).toMatchObject({ modelo: 'modelo-barato', resumen: { revisados: 1, costeMedio: 0.1 } })
  })
})

describe('EvalsPage', () => {
  it('enseña el acierto sobre los intentos previstos y dice qué no se ha pasado', () => {
    const after = [true, true, true, false].map((bien) => intento('uno', bien))
    after.push(intento('uno', true, { humanReviewed: false }))
    render(<EvalsPage data={datos({ after })} promptTexts={{ uno: MARKDOWN }} />)

    const uno = tarjeta('01 · Encargo uno')
    expect(uno.getByText('3 de 5')).toBeInTheDocument()
    expect(uno.getByText('Pasados: 5 de 5. Revisados: 4 de 5.')).toBeInTheDocument()
    expect(uno.getByText('Falta revisar')).toBeInTheDocument()

    const dos = tarjeta('dos')
    expect(dos.getByText('Sin pasar')).toBeInTheDocument()
    expect(dos.getAllByText('No se ha pasado ninguno de los 5 intentos.')).toHaveLength(2)
  })

  it('pone ∞ si no acierta ninguno y la comparación con el modelo barato solo si hay datos', () => {
    const { rerender } = render(<EvalsPage data={datos({ before: [intento('uno', false)] })} promptTexts={{}} />)
    expect(screen.getByText('∞')).toBeInTheDocument()
    expect(screen.getByText('Todavía no hay intentos revisados con un modelo más barato.')).toBeInTheDocument()

    const conBarato = datos({
      after: [intento('uno', true)],
      afterCheaperModel: [intento('uno', true, { model: 'modelo-barato' })],
    })
    rerender(<EvalsPage data={conBarato} promptTexts={{}} />)
    expect(screen.getByRole('heading', { level: 3, name: 'modelo-barato' })).toBeInTheDocument()
  })

  // Sin la carpeta evals/ no hay nada que comprobar: así trabajan los intentos.
  it.skipIf(!resultados)('lee evals/ y encuentra el checklist de cada encargo', () => {
    for (const id of resultados!.prompts) {
      expect(leerEncargo(id, textos[id]).puntos.length, id).toBeGreaterThan(0)
    }
  })
})
