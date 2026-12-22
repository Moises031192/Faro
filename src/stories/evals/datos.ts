// Los datos y las cuentas de la página Datos/Evals. Todo sale de evals/: aquí no se copia
// ningún resultado ni ningún texto. Las fórmulas son las de «Cómo se calcula cada columna»
// de evals/resultados.md.

export interface Intento {
  prompt: string
  run: number
  model: string
  passed: boolean
  checklistPassed: number[]
  durationSeconds: number
  costUsd: number
  humanReviewed: boolean
}

export interface Resultados {
  runsPerPrompt: number
  prompts: string[]
  before: Intento[]
  after: Intento[]
  /** Encargos repetidos para comprobar un arreglo. */
  afterFix?: Intento[]
  /** Los encargos de `after`, pasados con un modelo más barato. */
  afterCheaperModel?: Intento[]
}

export interface Punto {
  numero: number
  texto: string
}

export interface Encargo {
  id: string
  titulo: string
  puntos: Punto[]
}

/* ---------- Lectura de evals/ ---------- */

// Con import.meta.glob, si falta la carpeta evals/ (los intentos de un eval trabajan sin
// ella) la lista queda vacía y la página lo dice, en vez de romper «npm run build».
const json = import.meta.glob<Resultados>('../../../evals/resultados.json', {
  eager: true,
  import: 'default',
})
const markdown = import.meta.glob<string>('../../../evals/prompts/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})

/** Lo que hay en evals/resultados.json, o undefined si no está. */
export const resultados: Resultados | undefined = Object.values(json)[0]

/** El texto de cada encargo, por su nombre: «02-perfil». */
export const textos: Record<string, string> = Object.fromEntries(
  Object.entries(markdown).map(([ruta, texto]) => [ruta.split('/').pop()!.replace(/\.md$/, ''), texto]),
)

/** Saca el título y los puntos del checklist del archivo de un encargo. */
export function leerEncargo(id: string, texto = ''): Encargo {
  const titulo = /^#\s+(.+)$/m.exec(texto)?.[1].trim() ?? id
  const puntos = texto.split('\n').flatMap((linea) => {
    // Una fila del checklist: «| 1 | Texto del punto | Contra qué se comprueba |».
    const celdas = linea.split(/(?<!\\)\|/).map((celda) => celda.trim())
    if (celdas.length < 4 || !/^\d+$/.test(celdas[1])) return []
    return [{ numero: Number(celdas[1]), texto: celdas[2].replaceAll('\\|', '|') }]
  })
  return { id, titulo, puntos }
}

/* ---------- Cuentas ---------- */

export const revisados = (intentos: Intento[] = []) => intentos.filter((i) => i.humanReviewed)
export const deEncargo = (intentos: Intento[] = [], id: string) => intentos.filter((i) => i.prompt === id)

const suma = (numeros: number[]) => numeros.reduce((total, n) => total + n, 0)

export interface Resumen {
  revisados: number
  aciertos: number
  /** De cuántos encargos distintos hay algún intento revisado. */
  encargos: number
  tiempoMedio: number
  costeMedio: number
  /** Infinity si no acierta ninguno. */
  costePorAcierto: number
  /** De 0 a 1. */
  consistencia: number
}

/** El resumen de los intentos revisados, o undefined si no hay ninguno. */
export function resumir(intentos: Intento[] = []): Resumen | undefined {
  const lista = revisados(intentos)
  if (lista.length === 0) return undefined
  const aciertos = lista.filter((i) => i.passed).length
  const coste = suma(lista.map((i) => i.costUsd))
  const encargos = [...new Set(lista.map((i) => i.prompt))]
  // El resultado que más se repite se cuenta en cada encargo por separado: si un encargo
  // acierta siempre y otro falla siempre, Claude es consistente en los dos.
  const repetidos = encargos.map((id) => {
    const suyos = deEncargo(lista, id)
    const bien = suyos.filter((i) => i.passed).length
    return Math.max(bien, suyos.length - bien)
  })
  return {
    revisados: lista.length,
    aciertos,
    encargos: encargos.length,
    tiempoMedio: suma(lista.map((i) => i.durationSeconds)) / lista.length,
    costeMedio: coste / lista.length,
    costePorAcierto: aciertos === 0 ? Infinity : coste / aciertos,
    consistencia: suma(repetidos) / lista.length,
  }
}

export interface Fallo extends Punto {
  antes: number
  despues: number
}

/**
 * Los puntos que más fallan en un encargo, sumando antes y después. Si empatan, gana el que
 * más falla después, porque es lo que las reglas de hoy no evitan. Si siguen empatados,
 * salen todos. Lista vacía: no ha fallado ninguno.
 */
export function puntosQueMasFallan(encargo: Encargo, antes: Intento[], despues: Intento[]): Fallo[] {
  const fallos = (intentos: Intento[], numero: number) =>
    revisados(deEncargo(intentos, encargo.id)).filter((i) => !i.checklistPassed.includes(numero)).length
  const lista = encargo.puntos
    .map((punto) => ({ ...punto, antes: fallos(antes, punto.numero), despues: fallos(despues, punto.numero) }))
    .filter((f) => f.antes + f.despues > 0)
    .sort((a, b) => b.antes + b.despues - (a.antes + a.despues) || b.despues - a.despues)
  return lista.filter((f) => f.antes === lista[0].antes && f.despues === lista[0].despues)
}

export interface Comparacion {
  modelo: string
  resumen: Resumen
}

/**
 * El modelo de `after` frente al más barato, solo con los encargos revisados en los dos,
 * para comparar lo mismo con lo mismo. undefined si todavía no hay con qué comparar.
 */
export function compararModelos(datos: Resultados): [Comparacion, Comparacion] | undefined {
  const normal = revisados(datos.after)
  const barato = revisados(datos.afterCheaperModel)
  const comun = (intentos: Intento[], otros: Intento[]) =>
    intentos.filter((i) => otros.some((otro) => otro.prompt === i.prompt))
  const a = comun(normal, barato)
  const b = comun(barato, normal)
  const resumenA = resumir(a)
  const resumenB = resumir(b)
  if (!resumenA || !resumenB) return undefined
  return [
    { modelo: a[0].model, resumen: resumenA },
    { modelo: b[0].model, resumen: resumenB },
  ]
}

/* ---------- Formato ---------- */

const numero = (valor: number, decimales = 0) =>
  valor.toLocaleString('es-ES', { minimumFractionDigits: decimales, maximumFractionDigits: decimales })

export const segundos = (valor: number) => `${numero(valor)} s`
export const dolares = (valor: number) => (valor === Infinity ? '∞' : `${numero(valor, 2)} $`)
export const porcentaje = (valor: number) => `${numero(valor * 100)} %`
