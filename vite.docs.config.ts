// La web de documentación (docs-site/). «npm run docs» la genera en docs-web/ y «npm run docs:dev»
// la abre en http://localhost:4000. La app tiene su propia configuración, vite.config.ts.
import { globSync, readFileSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { rutaDe, tituloDe, tituloDePestana } from './docs-site/layout/texto.ts'
import { paginasMdx } from './docs-site/mdx.ts'

const enRaiz = (ruta: string) => fileURLToPath(new URL(ruta, import.meta.url))
const SALIDA = enRaiz('./docs-web')

/** Un index.html por página, con su título, para que cada dirección se pueda abrir directamente. */
function unHtmlPorPagina(): Plugin {
  return {
    name: 'faro-un-html-por-pagina',
    apply: 'build',
    async closeBundle() {
      const base = await readFile(path.join(SALIDA, 'index.html'), 'utf8')
      const escribir = async (archivo: string, titulo: string) => {
        await mkdir(path.dirname(archivo), { recursive: true })
        await writeFile(archivo, base.replace(/<title>.*<\/title>/, () => `<title>${titulo}</title>`))
      }
      const paginas = globSync('docs-site/paginas/**/*.mdx', { cwd: enRaiz('.') })
      await Promise.all(
        paginas.map((p) => {
          const ruta = rutaDe(p)
          return escribir(path.join(SALIDA, ruta, 'index.html'), tituloDePestana(ruta, tituloDe(readFileSync(enRaiz(p), 'utf8'))))
        }),
      )
      await escribir(path.join(SALIDA, '404.html'), 'No existe esta página · Faro DS')
      console.log(`✓ ${paginas.length} páginas en docs-web/`)
    },
  }
}

export default defineConfig({
  root: enRaiz('./docs-site'),
  publicDir: enRaiz('./public'),
  plugins: [paginasMdx(), react(), tailwindcss(), unHtmlPorPagina()],
  resolve: {
    alias: { '@': enRaiz('./src') },
  },
  build: {
    outDir: SALIDA,
    emptyOutDir: true,
    // Las historias traen consigo las herramientas de Storybook: es normal que ese trozo pese.
    chunkSizeWarningLimit: 2000,
  },
  server: {
    port: 4000,
    strictPort: true,
    // Los bloques leen archivos de todo el repositorio, no solo de docs-site/.
    fs: { allow: [enRaiz('.')] },
  },
  preview: { port: 4000, strictPort: true },
})
