// Lo que ejecuta Claude Code, por .mcp.json, para arrancar el servidor MCP de este repositorio.
//
// Una sesión en la nube empieza con una copia recién descargada de GitHub, sin node_modules, y el
// servidor no puede arrancar sin sus dependencias. Si faltan, las instala antes. Se hace aquí y no
// en un hook SessionStart porque Claude Code arranca los servidores sin esperar a que acabe el hook.
//
// Solo puede importar módulos de Node: se ejecuta cuando todavía no hay nada instalado.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const raiz = fileURLToPath(new URL('..', import.meta.url))

// npm escribe este archivo al terminar: si no está, la instalación falta o se quedó a medias.
if (!existsSync(`${raiz}/node_modules/.package-lock.json`)) {
  // Por la salida normal solo puede ir el protocolo MCP, así que lo que cuenta npm va a la de errores.
  const { status, error } = spawnSync('npm', ['ci', '--no-audit', '--no-fund'], { cwd: raiz, stdio: ['ignore', 2, 2], shell: process.platform === 'win32' })
  if (error || status !== 0) {
    console.error(`No se han podido instalar las dependencias de Faro DS${error ? `: ${error.message}` : ''}. Ejecuta npm install y vuelve a conectar el servidor.`)
    process.exit(1)
  }
}

await (await import('./server.mjs')).arrancar()
