// Genera paquete/: los componentes de Faro DS ya traducidos a JavaScript, que es lo que importa
// otro proyecto con «import { Button } from 'faro-ds'». Se sube al repositorio porque npm lo
// instala desde GitHub tal cual, sin construir nada.
//
// Uso:
//   npm run paquete             escribe paquete/
//   npm run paquete -- --check  en vez de escribirlo, falla si no está al día
import { mkdtemp, readdir, readFile, rm, cp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { build } from 'vite'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DESTINO = path.join(raiz, 'paquete')
const ENTRADA = path.join(raiz, 'src/components/index.ts')

/** Los tipos (.d.ts) de los componentes. */
function escribirTipos(salida) {
  const { config } = ts.readConfigFile(path.join(raiz, 'tsconfig.app.json'), ts.sys.readFile)
  const { options } = ts.convertCompilerOptionsFromJson(config.compilerOptions, raiz)
  const programa = ts.createProgram([ENTRADA], { ...options, noEmit: false, declaration: true, emitDeclarationOnly: true, allowImportingTsExtensions: false, tsBuildInfoFile: undefined, rootDir: path.join(raiz, 'src'), outDir: path.join(salida, 'types') })
  const { diagnostics } = programa.emit()
  const errores = [...ts.getPreEmitDiagnostics(programa), ...diagnostics]
  if (errores.length > 0) throw new Error(ts.formatDiagnostics(errores, { getCanonicalFileName: (f) => f, getCurrentDirectory: () => raiz, getNewLine: () => '\n' }))
}

async function generar(salida) {
  await build({
    configFile: false,
    root: raiz,
    logLevel: 'warn',
    publicDir: false,
    resolve: { alias: { '@': path.join(raiz, 'src') } },
    build: {
      outDir: salida,
      emptyOutDir: true,
      minify: false,
      target: 'es2022',
      lib: { entry: ENTRADA, formats: ['es'], fileName: () => 'index.js' },
      rolldownOptions: {
        external: [/^react(?:-dom)?(?:\/|$)/, '@tabler/icons-react'],
        // Para Next.js: los componentes guardan estado y se dibujan en el navegador.
        output: { banner: "'use client'\n// Generado por «npm run paquete» desde src/components/. No se edita a mano." },
      },
    },
  })
  escribirTipos(salida)
}

/** Todos los archivos de una carpeta con lo que llevan dentro: ruta → texto. */
async function leerCarpeta(carpeta) {
  const archivos = await readdir(carpeta, { recursive: true, withFileTypes: true }).catch(() => [])
  const rutas = archivos.filter((a) => a.isFile()).map((a) => path.join(a.parentPath, a.name)).sort()
  return JSON.stringify(await Promise.all(rutas.map(async (r) => [path.relative(carpeta, r), await readFile(r, 'utf8')])))
}

const temporal = await mkdtemp(path.join(tmpdir(), 'faro-paquete-'))
try {
  await generar(temporal)
  if (process.argv.includes('--check')) {
    if ((await leerCarpeta(temporal)) !== (await leerCarpeta(DESTINO))) {
      console.error('✗ paquete/ no está al día. Ejecuta «npm run paquete».')
      process.exitCode = 1
    } else console.log('✓ paquete/ está al día.')
  } else {
    await rm(DESTINO, { recursive: true, force: true })
    await cp(temporal, DESTINO, { recursive: true })
    console.log('✓ Escrito paquete/: los componentes y sus tipos.')
  }
} finally {
  await rm(temporal, { recursive: true, force: true })
}
