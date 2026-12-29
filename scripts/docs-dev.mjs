// Arranca a la vez Storybook (http://localhost:6006) y la web de documentación
// (http://localhost:4000), que lo necesita para los ejemplos en vivo. Con Ctrl+C se paran los
// dos. Si Storybook ya estaba abierto en ese puerto, se usa ese y no se toca.
//
// Uso: npm run docs:dev
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const STORYBOOK = 'http://localhost:6006'

/** Storybook siempre sirve la lista de sus historias. */
const yaEstaAbierto = () =>
  fetch(`${STORYBOOK}/index.json`, { signal: AbortSignal.timeout(3000) }).then(
    async (r) => r.ok && 'entries' in (await r.json()),
    () => false,
  ).catch(() => false)

// Los puertos son siempre los mismos: si hubiera una variable PORT, Storybook la usaría en vez del suyo.
const { PORT: _, ...entorno } = process.env

const procesos = []
let cerrando = false
function cerrar(codigo) {
  if (cerrando) return
  cerrando = true
  for (const p of procesos) p.kill()
  process.exitCode = codigo
}

function arrancar(nombre, archivo, argumentos) {
  if (!existsSync(path.join(raiz, archivo))) {
    console.error(`✗ Falta ${archivo}. Ejecuta «npm install».`)
    process.exit(1)
  }
  const proceso = spawn(process.execPath, [path.join(raiz, archivo), ...argumentos], {
    cwd: raiz,
    stdio: ['ignore', 'inherit', 'inherit'],
    env: { ...entorno, VITE_STORYBOOK_URL: STORYBOOK },
  })
  procesos.push(proceso)
  // Si uno de los dos se para, el otro no sirve de nada solo.
  proceso.on('exit', (codigo) => {
    if (!cerrando) console.error(`\n✗ ${nombre} se ha parado. Se cierra todo.`)
    cerrar(codigo ?? 1)
  })
}

for (const señal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(señal, () => cerrar(0))

if (await yaEstaAbierto()) console.log(`Storybook ya estaba abierto en ${STORYBOOK}: se usa ese.`)
else arrancar('Storybook', 'node_modules/storybook/dist/bin/dispatcher.js', ['dev', '-p', '6006', '--exact-port', '--no-open'])
arrancar('La web', 'node_modules/vite/bin/vite.js', ['--config', 'vite.docs.config.ts'])
