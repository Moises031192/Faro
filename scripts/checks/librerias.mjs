// Check librerias: shadcn/ui y Radix solo se usan en docs-site/ (AGENTS.md, regla crítica 6;
// docs/adr/010-shadcn-en-la-documentacion.md).
//
// Mira todos los archivos de código del repositorio que están fuera de docs-site/. Falla si:
//   - importan shadcn/ui, Radix, una librería que shadcn/ui trae consigo o algo de docs-site/ui/;
//   - están en src/ e importan cualquier cosa de docs-site/, que los puede llevar dentro.
//
// Es de todo el repositorio, no de cada componente: no cuenta para su estado (ADR-008).
//
// Uso: node scripts/checks/librerias.mjs
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import ts from 'typescript'
import { existe, leer, raiz, siEsElPrincipal } from './lib.mjs'

const DOCUMENTACION = 'docs-site/'
const CODIGO = /\.(?:[cm]?[jt]sx?)$/
const TEXTO = /\.(?:mdx|css)$/

/** Las librerías prohibidas. cmdk la trae el Command de shadcn/ui: si entra otra, se añade aquí. */
const PROHIBIDAS = [
  { es: /^(?:@radix-ui\/|radix-ui(?:\/|$))/, nombre: 'Radix' },
  { es: /^(?:shadcn(?:-ui)?(?:\/|$)|@shadcn\/)/, nombre: 'shadcn/ui' },
  { es: /^cmdk(?:\/|$)/, nombre: 'cmdk, que es parte de shadcn/ui' },
]

/** Lo que importa un archivo: [{ origen, linea }]. */
export function importaciones(archivo, texto) {
  const linea = (posicion) => texto.slice(0, posicion).split('\n').length
  if (CODIGO.test(archivo)) {
    // Encuentra import, export … from, import() y require(), y no se confunde con los comentarios.
    return ts.preProcessFile(texto, true, true).importedFiles.map((i) => ({ origen: i.fileName, linea: linea(i.pos) }))
  }
  return [...texto.matchAll(/^[ \t]*(?:@import|import|export)\b[^'"]*?['"]([^'"\n]+)['"]/gm)].map((m) => ({
    origen: m[1],
    linea: linea(m.index + m[0].lastIndexOf(m[1])),
  }))
}

/** La ruta dentro del repositorio, si lo que se importa es un archivo suyo. */
function rutaPropia(archivo, origen) {
  if (origen.startsWith('@/')) return path.posix.join('src', origen.slice(2))
  return origen.startsWith('.') ? path.posix.join(path.posix.dirname(archivo), origen) : null
}

/** Por qué no se puede importar algo, o null si se puede. */
export function motivo(archivo, origen) {
  const libreria = PROHIBIDAS.find((p) => p.es.test(origen))
  if (libreria) return `importa «${origen}» (${libreria.nombre})`
  const ruta = rutaPropia(archivo, origen)
  if (ruta && /^docs-site\/ui(?:\/|$)/.test(ruta)) return `importa «${origen}», que es un componente de shadcn/ui`
  if (ruta?.startsWith(DOCUMENTACION) && archivo.startsWith('src/')) return `importa «${origen}», que es de la documentación`
  return null
}

export async function comprobar() {
  // Los que están en git y los nuevos que aún no se han subido, sin los que git ignora.
  const archivos = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: raiz, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
    .split('\0')
    .filter((a) => (CODIGO.test(a) || TEXTO.test(a)) && !a.startsWith(DOCUMENTACION) && existe(a))
  const fallos = archivos.flatMap((archivo) =>
    importaciones(archivo, leer(archivo)).flatMap(({ origen, linea }) => {
      const porQue = motivo(archivo, origen)
      return porQue ? [{ mensaje: `${archivo}:${linea} ${porQue}. Solo se puede en docs-site/ (ADR-010).` }] : []
    }),
  )
  return {
    id: 'librerias',
    titulo: 'shadcn/ui y Radix, solo en la documentación',
    resumen: `${archivos.length} archivos fuera de docs-site/, ${fallos.length} importaciones de shadcn/ui o Radix.`,
    fallos,
    avisos: [],
  }
}

await siEsElPrincipal(import.meta.url, comprobar)
