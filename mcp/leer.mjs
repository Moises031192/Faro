// Lo que comparten las herramientas del MCP: leer los archivos del repositorio en el momento en
// que se llaman, sin guardar nada de una vez para otra.
import { spawn } from 'node:child_process'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/** La carpeta del repositorio, se arranque el servidor desde donde se arranque. */
export const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const enRaiz = (ruta) => path.join(raiz, ruta)
export const existe = (ruta) => existsSync(enRaiz(ruta))
export const leer = (ruta) => readFileSync(enRaiz(ruta), 'utf8')
export const leerJson = (ruta) => JSON.parse(leer(ruta))

/** Cómo se importa Faro DS desde otro proyecto: import { Button } from 'faro-ds'. */
export const PAQUETE = leerJson('package.json').name
/**
 * El proyecto desde el que se usa, si es otro. null: se está trabajando en el propio Faro DS.
 * Claude Code arranca el servidor en la carpeta del proyecto.
 */
export const otroProyecto = (carpeta = process.cwd()) => {
  const relativa = path.relative(realpathSync(raiz), realpathSync(carpeta))
  return relativa.startsWith('..') || path.isAbsolute(relativa) ? realpathSync(carpeta) : null
}

/** Lo que hay bajo un encabezado «## …», hasta el siguiente del mismo nivel. */
export const seccion = (texto, titulo) =>
  texto.split(/^## /m).find((s) => s.slice(0, s.indexOf('\n')).trim() === titulo)?.slice(titulo.length).trim()

/** Las filas de las tablas de un texto de Markdown, sin sus cabeceras. */
export const filasDeTabla = (texto) =>
  texto
    .split(/\n(?!\|)/)
    .map((trozo) => trozo.split('\n').filter((l) => l.startsWith('|')))
    .flatMap((filas) => filas.slice(2))
    .map((l) => l.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim()))

export const sinComillas = (texto) => texto.replaceAll('`', '')

/**
 * Ejecuta un archivo de mcp/ en un proceso nuevo y devuelve lo que contesta. Los checks y los
 * bloques de la documentación leen sus archivos al cargarse: en un proceso nuevo siempre leen los
 * de ahora, aunque el servidor lleve horas abierto.
 */
export function ejecutar(archivo, entrada) {
  return new Promise((ok, mal) => {
    const proceso = spawn(process.execPath, [enRaiz(archivo)], { stdio: ['pipe', 'pipe', 'pipe'] })
    let salida = ''
    let errores = ''
    proceso.stdout.setEncoding('utf8').on('data', (d) => (salida += d))
    proceso.stderr.setEncoding('utf8').on('data', (d) => (errores += d))
    proceso.on('error', mal)
    proceso.on('close', (codigo) => {
      if (codigo !== 0) return mal(new Error(`${archivo} no ha podido terminar: ${errores.trim().slice(-1500)}`))
      ok(JSON.parse(salida))
    })
    proceso.stdin.on('error', () => {})
    proceso.stdin.end(JSON.stringify(entrada))
  })
}

/** El otro lado de ejecutar(): lee lo que se le pide, contesta y acaba. */
export async function contestar(responder) {
  // Por la salida solo puede ir la respuesta: los mensajes de otras librerías van aparte.
  console.log = console.info = console.debug = console.error
  let entrada = ''
  for await (const trozo of process.stdin.setEncoding('utf8')) entrada += trozo
  const respuesta = JSON.stringify(await responder(JSON.parse(entrada)))
  process.stdout.write(respuesta, () => process.exit(0))
}
