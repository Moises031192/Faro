// Rellena los días que faltan en el histórico de metrics/metrics.json.
//
// Por cada día con cambios en main que no tenga entrada, saca una copia del repositorio tal
// como quedó ese día, le pasa los checks de HOY y apunta el resultado con «reconstructed: true».
// Así todos los días se miden con la misma vara. Lo que ese día no se podía medir (por
// ejemplo, Figma antes de que hubiera nada en Figma) queda en null, no en cero.
//
// No toca la rama ni los archivos: trabaja en carpetas temporales y las borra al acabar.
//
// Uso:
//   npm run historico             solo los días que faltan
//   npm run historico -- --todo   también vuelve a calcular los reconstruidos, si cambian las reglas
import { execFile, execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const METRICAS = path.join(raiz, 'metrics/metrics.json')
const git = (...args) => execFileSync('git', args, { cwd: raiz, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()

const metricas = JSON.parse(readFileSync(METRICAS, 'utf8'))
const guardados = metricas.history.filter((h) => !(h.reconstructed && process.argv.includes('--todo')))
const hechos = new Set(guardados.map((h) => h.date))

// El último commit de cada día en la línea principal de main (del más nuevo al más viejo).
const porDia = new Map()
for (const linea of git('log', '--first-parent', '--format=%H %cd', '--date=format-local:%Y-%m-%d', 'main').split('\n')) {
  const [commit, dia] = linea.split(' ')
  if (!porDia.has(dia)) porDia.set(dia, commit)
}

/** Las reglas de hoy. Si ese día no existían, se prestan para poder medir. */
const REGLAS = ['docs/prop-map.md', 'contracts/contract.schema.json', 'figma/reglas.json']

async function medir(dia, commit) {
  const temporal = mkdtempSync(path.join(tmpdir(), 'faro-historico-'))
  const copia = path.join(temporal, 'faro')
  const salida = path.join(temporal, 'entrada.json')
  try {
    git('worktree', 'add', '--detach', copia, commit)
    const prestados = [...REGLAS, 'tokens/tokens.json', 'tokens/contrast-pairs.json'].filter((r) => !existsSync(path.join(copia, r)))
    for (const carpeta of ['contracts', 'docs', 'tokens', 'figma']) mkdirSync(path.join(copia, carpeta), { recursive: true })
    for (const r of REGLAS) cpSync(path.join(raiz, r), path.join(copia, r))
    // Un día sin tokens: ninguna clase sale de un token, y eso es lo que tiene que contar.
    if (prestados.includes('tokens/tokens.json')) writeFileSync(path.join(copia, 'tokens/tokens.json'), '{}')
    for (const carpeta of ['scripts', '.storybook']) {
      rmSync(path.join(copia, carpeta), { recursive: true, force: true })
      cpSync(path.join(raiz, carpeta), path.join(copia, carpeta), { recursive: true })
    }
    symlinkSync(path.join(raiz, 'node_modules'), path.join(copia, 'node_modules'))
    await promisify(execFile)(process.execPath, ['scripts/checks.mjs', `--entrada=${salida}`, `--fecha=${dia}`], {
      cwd: copia,
      env: { ...process.env, FARO_PRESTADOS: prestados.join(',') },
      maxBuffer: 64 * 1024 * 1024,
    })
    const { date, ...resto } = JSON.parse(readFileSync(salida, 'utf8'))
    return { date, reconstructed: true, commit: commit.slice(0, 7), ...resto }
  } finally {
    git('worktree', 'remove', '--force', copia)
    rmSync(temporal, { recursive: true, force: true })
  }
}

const pendientes = [...porDia].reverse().filter(
  // Antes de que hubiera componentes no hay nada que medir.
  ([dia, commit]) => !hechos.has(dia) && git('ls-tree', '--name-only', commit, 'src/components/'),
)
const nuevos = []
// Tres días a la vez: cada uno construye Storybook y abre un navegador, y con más se ahoga el ordenador.
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let p = pendientes.shift(); p; p = pendientes.shift()) {
      nuevos.push(await medir(...p))
      console.log(`${p[0]} · ${p[1].slice(0, 7)}`)
    }
  }),
)

metricas.history = [...guardados, ...nuevos].toSorted((a, b) => a.date.localeCompare(b.date))
writeFileSync(METRICAS, `${JSON.stringify(metricas, null, 2)}\n`)
console.log(`\n✓ ${nuevos.length} días añadidos al histórico de metrics/metrics.json.`)
