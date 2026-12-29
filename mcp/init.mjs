// «faro-ds init»: deja un proyecto listo para usar Faro DS. Instala el paquete, conecta el servidor
// MCP, le explica al agente cómo se trabaja y añade el check de cada PR.
//
// Se puede repetir: lo que ya está bien no se toca, y nunca se borra nada de la persona.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { otroProyecto, PAQUETE } from './leer.mjs'
import { REPO } from './tickets.mjs'

const INICIO = `<!-- ${PAQUETE}:inicio. Lo escribe «${PAQUETE} init»: lo que se cambie aquí se pierde si se repite. -->`
const FIN = `<!-- ${PAQUETE}:fin -->`
const PARA_AGENTES = `${INICIO}
## Faro DS

Las interfaces de este proyecto se hacen con Faro DS, el design system de Faro.

- **Usa siempre el MCP \`${PAQUETE}\`** para cualquier cosa que se vea en pantalla. Empieza por \`faro_get_index\`. No escribas de memoria ningún componente, prop, token ni clase: búscalo.
- Los componentes se importan de \`${PAQUETE}\` y los iconos, de \`@tabler/icons-react\`. Los estilos se cargan una vez, en el CSS principal, con \`@import '${PAQUETE}/styles.css';\` en lugar de \`@import 'tailwindcss';\`.
- **Antes de dar algo por terminado**, cumple la lista de \`faro_get_done\` y pasa el código por \`faro_validate_snippet\` hasta que no quede ningún error. \`npx --no ${PAQUETE} check\` revisa todas las pantallas de una vez, y también se pasa en cada PR.
- **Si la persona quiere pedir algo a Faro DS o avisar de un fallo**, usa \`ds_create_ticket\`. Nunca lo hagas sin que lo haya pedido.
${FIN}`

const WORKFLOW = `# Revisa las pantallas con las reglas de Faro DS en cada PR, accesibilidad incluida. Lo creó
# «${PAQUETE} init». Lo mismo, en tu ordenador: npx --no ${PAQUETE} check
name: Faro DS

on:
  pull_request:

permissions:
  contents: read

jobs:
  ds-check:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      # --no: usa el que instala el proyecto y nunca descarga otro que se llame igual.
      - run: npx --no ${PAQUETE} check
`

export async function init(argumentos) {
  const proyecto = otroProyecto()
  const en = (ruta) => path.join(proyecto, ruta)
  const hay = (ruta) => existsSync(en(ruta))
  const leer = (ruta) => (hay(ruta) ? readFileSync(en(ruta), 'utf8') : null)
  const parar = (mensaje) => {
    console.error(`✗ ${mensaje}`)
    process.exitCode = 1
  }
  if (!proyecto) return parar('Estás en el propio Faro DS. Ejecuta init en la carpeta del proyecto que lo va a usar.')

  /* ---------- Mirar antes de tocar nada ---------- */

  const otroGestor = ['pnpm-lock.yaml', 'yarn.lock', 'bun.lock', 'bun.lockb'].find(hay)
  if (otroGestor) return parar(`Este proyecto no usa npm (tiene ${otroGestor}), y init solo sabe trabajar con npm. No he cambiado nada. Los pasos a mano están en https://github.com/${REPO}/blob/main/mcp/README.md`)
  let mcp
  let paquete
  try {
    mcp = JSON.parse(leer('.mcp.json') ?? '{}')
    paquete = JSON.parse(leer('package.json') ?? '{}')
  } catch (e) {
    return parar(`Un archivo del proyecto no es un JSON válido: ${e.message}. Corrígelo y repite. No he cambiado nada.`)
  }

  const hecho = []
  const escribir = (ruta, texto, que) => {
    if (leer(ruta) === texto) return
    hecho.push(`${hay(ruta) ? 'Cambiado' : 'Creado'} ${ruta}: ${que}`)
    mkdirSync(path.dirname(en(ruta)), { recursive: true })
    writeFileSync(en(ruta), texto)
  }
  const conLinea = (texto, linea) => `${texto ?? ''}${texto && !texto.endsWith('\n') ? '\n' : ''}${linea}\n`

  /* ---------- Instalar ---------- */

  // Sin package.json, npm instalaría en la carpeta de encima.
  if (!hay('package.json')) escribir('package.json', `${JSON.stringify({ private: true, type: 'module' }, null, 2)}\n`, 'las dependencias del proyecto.')
  if (!hay('.gitignore')) escribir('.gitignore', 'node_modules/\ndist/\n', 'lo que no se sube.')
  // Desde npm 12, instalar algo de GitHub hay que permitirlo. «root»: solo lo que pide este proyecto.
  const npmrc = leer('.npmrc')
  if (!/^\s*allow-git\s*=/m.test(npmrc ?? '')) escribir('.npmrc', conLinea(npmrc, 'allow-git=root'), 'deja que npm instale Faro DS desde GitHub.')

  const tiene = { ...paquete.dependencies, ...paquete.devDependencies }
  const conVite = 'vite' in tiene
  const origen = argumentos.find((a) => a.startsWith('--desde='))?.slice('--desde='.length) ?? `github:${REPO}`
  const instalar = [origen, ...['react', 'react-dom', '@tabler/icons-react', 'tailwindcss', ...(conVite ? ['@tailwindcss/vite'] : [])].filter((d) => !(d in tiene))]
  console.log(`Instalando ${instalar.join(', ')}…`)
  const { status, error } = spawnSync('npm', ['install', ...instalar], { cwd: proyecto, stdio: 'inherit', shell: process.platform === 'win32' })
  if (error || status !== 0) return parar(`npm no ha podido instalar Faro DS${error ? `: ${error.message}` : ''}. Si el repositorio es privado, mira que tu cuenta de GitHub tenga acceso. Cuando lo arregles, repite init.`)
  hecho.push(`Instalado ${PAQUETE}.`)

  /* ---------- El agente ---------- */

  const servidor = { command: 'node', args: [`node_modules/${PAQUETE}/mcp/cli.mjs`] }
  if (JSON.stringify(mcp.mcpServers?.[PAQUETE]) !== JSON.stringify(servidor)) {
    escribir('.mcp.json', `${JSON.stringify({ ...mcp, mcpServers: { ...mcp.mcpServers, [PAQUETE]: servidor } }, null, 2)}\n`, 'conecta el MCP.')
  }
  const agents = leer('AGENTS.md')
  const [desde, hasta] = [agents?.indexOf(`<!-- ${PAQUETE}:inicio`) ?? -1, agents?.indexOf(FIN) ?? -1]
  const agentsNuevo =
    desde >= 0 && hasta > desde ? agents.slice(0, desde) + PARA_AGENTES + agents.slice(hasta + FIN.length)
    : agents?.trim() ? `${agents.trimEnd()}\n\n${PARA_AGENTES}\n`
    : `# AGENTS.md\n\n${PARA_AGENTES}\n`
  escribir('AGENTS.md', agentsNuevo, 'le dice al agente cómo se usa Faro DS.')
  const claude = leer('CLAUDE.md')
  if (!claude?.includes('AGENTS.md')) escribir('CLAUDE.md', claude?.trim() ? `@AGENTS.md\n\n${claude}` : '@AGENTS.md\n', 'hace que Claude Code lea AGENTS.md.')

  /* ---------- El check de cada PR ---------- */

  const flujo = '.github/workflows/ds-check.yml'
  if (!hay(flujo)) escribir(flujo, WORKFLOW, 'revisa las pantallas en cada PR.')

  /* ---------- Los estilos ---------- */

  const falta = []
  const css = ['src/index.css', 'src/main.css', 'src/styles.css', 'src/app/globals.css', 'app/globals.css', 'src/styles/globals.css', 'styles/globals.css'].find(hay)
  const importa = `@import '${PAQUETE}/styles.css';`
  if (!css) falta.push(`En el CSS principal del proyecto, pon en la primera línea: ${importa}`)
  else if (!leer(css).includes(`${PAQUETE}/styles.css`)) {
    // Trae ya Tailwind: dos veces daría clases repetidas.
    const sinTailwind = leer(css).replace(/^@import\s+['"]tailwindcss['"][^;]*;[ \t]*\n?/m, '')
    escribir(css, `${importa}\n${sinTailwind}`, 'carga los tokens y los estilos de Faro DS.')
  }
  const vite = conVite ? ['vite.config.ts', 'vite.config.js', 'vite.config.mts', 'vite.config.mjs'].find(hay) : null
  if (vite && !leer(vite).includes('@tailwindcss/vite')) {
    const texto = leer(vite)
    if (/plugins:\s*\[/.test(texto)) escribir(vite, `import tailwindcss from '@tailwindcss/vite'\n${texto.replace(/plugins:\s*\[/, '$&tailwindcss(), ')}`, 'añade Tailwind, que necesita Faro DS.')
    else falta.push(`En ${vite}, añade Tailwind a plugins: https://tailwindcss.com/docs/installation/using-vite`)
  } else if (!vite && !('@tailwindcss/postcss' in tiene)) {
    falta.push('Conecta Tailwind 4 con tu herramienta (Vite, Next.js…): https://tailwindcss.com/docs/installation')
  }

  console.log(`\n✓ Proyecto preparado para usar Faro DS.\n${hecho.map((h) => `  · ${h}`).join('\n')}`)
  if (falta.length > 0) console.log(`\nQueda por hacer a mano:\n${falta.map((f) => `  · ${f}`).join('\n')}`)
  console.log('\nAhora sube estos cambios, abre Claude Code en esta carpeta y acepta el servidor «faro-ds» cuando te lo pregunte.')
}
