// Check accesibilidad: las reglas comprobadas de docs/accesibilidad.md (AGENTS.md, regla
// crítica 4).
//
//   - Contraste: ejecuta «npm run contrast», que reescribe docs/contraste.md con las reglas
//     de tokens/contrast-pairs.json. Toda pareja llega al mínimo, salvo el texto
//     desactivado, al que la norma no se lo pide.
//   - En un navegador de verdad, abre en Storybook todas las historias de cada componente y
//     de cada pantalla: el complemento de accesibilidad (axe) no encuentra fallos, y la
//     historia «Teclado» existe y su recorrido pasa.
//   - Una pantalla o un componente sin historias falla: no se ha podido comprobar.
//
// Necesita Google Chrome instalado (en GitHub Actions ya lo está).
//
// Uso: node scripts/checks/accesibilidad.mjs
import { execFile, execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import { chromium } from 'playwright-core'
import { sinMinimo } from '../contrast-lib.mjs'
import { aplanar } from '../tokens-lib.mjs'
import { crearReglas, reglaDeAxe } from './reglas-accesibilidad.mjs'
import { componentes, contratoDe, enRaiz, existe, leer, leerJson, pantallas, prestados, raiz, siEsElPrincipal } from './lib.mjs'

/* ---------- Contraste ---------- */

function contraste(fallos, reglas) {
  // Un día pasado sin parejas definidas: solo cuenta el contraste que ve axe en las historias.
  if (prestados.includes('tokens/contrast-pairs.json')) return 0
  execFileSync(process.execPath, [enRaiz('scripts/contrast.mjs')], { cwd: raiz, stdio: 'pipe' })
  const filas = leer('docs/contraste.md').split('\n').filter((l) => /^\| `color\./.test(l))
  const parejas = new Map(filas.map((l) => {
    const [, delante, fondo, , ratio, minimo, pasa] = l.split('|').map((c) => c.trim().replaceAll('`', ''))
    return [`${delante}|${fondo}`, { delante, fondo, ratio, minimo, pasa: pasa === '✓' }]
  }))

  // A qué colores semantic apunta cada componente, para decir de quién es el fallo.
  const valor = new Map(aplanar(leerJson('tokens/tokens.json')).map((t) => [t.ruta, t.valor]))
  const usa = componentes.map((c) => [c.nombre, new Set((contratoDe(c)?.tokens ?? []).map((t) => String(valor.get(t)).replace(/^\{semantic\.|\}$/g, '')))])

  for (const p of parejas.values()) {
    if (sinMinimo(p.delante)) continue
    const mensaje = `${p.delante} sobre ${p.fondo} tiene un contraste de ${p.ratio} y necesita ${p.minimo}.`
    const duenos = usa.filter(([, colores]) => colores.has(p.delante) && colores.has(p.fondo))
    for (const [componente] of duenos) reglas.apuntar(componente, 'contrast', p.pasa, mensaje)
    if (p.pasa) continue
    if (duenos.length === 0) fallos.push({ mensaje })
    for (const [componente] of duenos) fallos.push({ componente, mensaje })
  }
  return parejas.size
}

/* ---------- Storybook ---------- */

const TIPOS = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png', '.ico': 'image/x-icon',
}

/**
 * Construye Storybook en una carpeta temporal y la sirve. No se usa el modo de desarrollo
 * porque recarga la página cuando quiere, y una recarga a mitad de un recorrido lo rompe.
 */
async function abrirStorybook() {
  const carpeta = await mkdtemp(path.join(tmpdir(), 'faro-storybook-'))
  try {
    await promisify(execFile)(
      process.execPath,
      [enRaiz('node_modules/storybook/dist/bin/dispatcher.js'), 'build', '-o', carpeta, '--quiet', '--disable-telemetry'],
      { cwd: raiz, env: { ...process.env, FARO_CHECKS: '1' }, maxBuffer: 64 * 1024 * 1024 },
    )
    const servidor = createServer(async (peticion, respuesta) => {
      const archivo = path.join(carpeta, decodeURIComponent(new URL(peticion.url, 'http://localhost').pathname))
      const datos = archivo.startsWith(carpeta) ? await readFile(archivo).catch(() => null) : null
      respuesta.writeHead(datos ? 200 : 404, { 'content-type': TIPOS[path.extname(archivo)] ?? 'application/octet-stream' })
      respuesta.end(datos)
    })
    await new Promise((ok, mal) => servidor.once('error', mal).listen(0, '127.0.0.1', ok))
    const indice = JSON.parse(await readFile(path.join(carpeta, 'index.json'), 'utf8'))
    return {
      url: `http://127.0.0.1:${servidor.address().port}`,
      historias: Object.values(indice.entries).filter((e) => e.type === 'story'),
      cerrar: async () => {
        servidor.close()
        await rm(carpeta, { recursive: true, force: true })
      },
    }
  } catch (e) {
    await rm(carpeta, { recursive: true, force: true })
    throw new Error(`Storybook no se ha construido. ${(e.stderr || e.message).slice(-1500)}`, { cause: e })
  }
}

/**
 * Se ejecuta dentro de la página antes que Storybook: apunta si la historia falla y cuándo
 * terminan su recorrido y la revisión de axe.
 */
function vigilarHistoria() {
  const nota = (window.__faro = { error: null })
  nota.fin = new Promise((ok) => (nota.terminar = ok))
  let canal
  Object.defineProperty(window, '__STORYBOOK_ADDONS_CHANNEL__', {
    configurable: true,
    get: () => canal,
    set: (c) => {
      canal = c
      for (const evento of ['playFunctionThrewException', 'storyThrewException', 'storyErrored', 'storyMissing']) {
        c.on(evento, (e) => {
          nota.error ??= e?.message ?? e?.description ?? String(e)
          // Si la historia no se llega a pintar, no hay final que esperar.
          if (evento !== 'playFunctionThrewException') setTimeout(() => nota.terminar(null), 500)
        })
      }
      c.on('storyFinished', (final) => nota.terminar(final))
    },
  })
}

/**
 * Se ejecuta dentro de la página: espera a que acabe la historia y devuelve los fallos de
 * axe y qué props ha recibido cada componente.
 */
async function revisarHistoria({ nombres }) {
  const final = await Promise.race([window.__faro.fin, new Promise((ok) => setTimeout(() => ok(null), 15000))])
  const axe = final?.reporters?.find((r) => r.type === 'a11y')?.result
  const { error } = window.__faro

  // Las props que recibe cada componente, leídas del árbol de React.
  const props = []
  const contenedor = document.querySelector('#storybook-root')
  const clave = contenedor && Object.keys(contenedor).find((k) => k.startsWith('__reactContainer$'))
  const simple = (v) => (['string', 'number', 'boolean'].includes(typeof v) || v === null ? v : v === undefined ? undefined : '(otro)')
  // Al construir, dos funciones con el mismo nombre pasan a ser Button y Button$1.
  const nombre = (f) => f.name.replace(/\$\d+$/, '')
  const pendientes = clave ? [contenedor[clave].stateNode.current] : []
  while (pendientes.length > 0) {
    const fibra = pendientes.pop()
    if (!fibra) continue
    if (typeof fibra.type === 'function' && nombres.includes(nombre(fibra.type))) {
      props.push({ componente: nombre(fibra.type), props: Object.fromEntries(Object.entries(fibra.memoizedProps).map(([k, v]) => [k, simple(v)])) })
    }
    pendientes.push(fibra.child, fibra.sibling)
  }

  return {
    terminada: final !== null,
    error,
    revisada: Boolean(axe?.violations),
    // Qué reglas de axe han pasado: hacen falta para saber sobre cuántas se calcula la nota.
    pasan: (axe?.passes ?? []).map((v) => ({ regla: v.id, etiquetas: v.tags })),
    fallos: (axe?.violations ?? []).map((v) => ({ regla: v.id, etiquetas: v.tags, que: v.help, elementos: v.nodes.map((n) => n.target.join(' ')) })),
    props,
  }
}

async function pasarHistorias(historias, url) {
  const navegador = await chromium.launch({ channel: 'chrome' })
  try {
    const resultados = new Map()
    const cola = [...historias]
    const nombres = componentes.map((c) => c.nombre)
    // Cada trabajador tiene su contexto, para que el foco de una historia no moleste a otra.
    const trabajar = async () => {
      const contexto = await navegador.newContext({ viewport: { width: 1280, height: 800 }, locale: 'es-ES' })
      await contexto.addInitScript(vigilarHistoria)
      const pagina = await contexto.newPage()
      for (let h = cola.shift(); h; h = cola.shift()) {
        const r = await pagina
          .goto(`${url}/iframe.html?id=${h.id}&viewMode=story`)
          .then(() => pagina.evaluate(revisarHistoria, { nombres }))
          .catch((e) => ({ terminada: false, error: e.message.split('\n')[0], revisada: false, pasan: [], fallos: [], props: [] }))
        resultados.set(h.id, r)
      }
      await contexto.close()
    }
    await Promise.all(Array.from({ length: 6 }, trabajar))
    return resultados
  } finally {
    await navegador.close()
  }
}

/* ---------- El check ---------- */

export async function comprobar() {
  const fallos = []
  // Qué props se han visto en las historias de cada componente. Lo usa el estado (ADR-008).
  const vistas = Object.fromEntries(componentes.map((c) => [c.nombre, []]))
  // Cuántas comprobaciones pasa cada componente en cada regla. Lo usan las notas.
  const reglas = crearReglas(componentes.map((c) => c.nombre))
  const parejas = contraste(fallos, reglas)
  let revisadas = 0

  let storybook
  try {
    storybook = await abrirStorybook()
    const piezas = [
      ...componentes.map((c) => ({ ...c, dueno: { componente: c.nombre } })),
      ...pantallas.map((p) => ({ ...p, dueno: { pantalla: p.nombre } })),
    ]
    const suyas = (pieza) => storybook.historias.filter((h) => h.importPath === `./${pieza.historias}`)
    const resultados = await pasarHistorias(piezas.flatMap(suyas), storybook.url)
    revisadas = resultados.size

    for (const pieza of piezas) {
      const fallo = (mensaje) => fallos.push({ ...pieza.dueno, mensaje })
      const apuntar = (regla, pasa, mensaje) => pieza.dueno.componente && reglas.apuntar(pieza.nombre, regla, pasa, mensaje)
      const historias = suyas(pieza)
      if (historias.length === 0) {
        reglas.sinRevisar(pieza.dueno.componente, 'no tiene historias que revisar.')
        fallo(existe(pieza.historias) ? `Storybook no encuentra las historias de ${pieza.historias}.` : `no tiene historia en Storybook (${pieza.historias}).`)
        continue
      }
      const teclado = historias.find((h) => h.exportName === 'Teclado')
      if (!teclado) fallo('no tiene la historia «Teclado».')
      else if (!teclado.tags.includes('play-fn')) fallo('su historia «Teclado» no recorre nada: le falta play.')
      const recorrida = Boolean(teclado?.tags.includes('play-fn')) && resultados.get(teclado.id).terminada && !resultados.get(teclado.id).error
      apuntar('keyboard', recorrida, teclado ? 'su historia «Teclado» no pasa.' : 'no tiene la historia «Teclado».')

      for (const h of historias) {
        const r = resultados.get(h.id)
        if (r.error) fallo(`la historia «${h.name}» falla: ${r.error.replaceAll(/\u001b\[\d+m/g, '').split('\n')[0]}`)
        else if (!r.terminada || !r.revisada) fallo(`la historia «${h.name}» no se ha podido revisar.`)
        for (const v of r.fallos) fallo(`en la historia «${h.name}», ${v.regla} (${v.que}): ${v.elementos.join(' · ')}`)
        if (!r.revisada) reglas.sinRevisar(pieza.dueno.componente, `la historia «${h.name}» no se ha podido revisar.`)
        for (const p of r.pasan) apuntar(reglaDeAxe(p), true)
        for (const v of r.fallos) apuntar(reglaDeAxe(v), false, `en la historia «${h.name}», ${v.regla}: ${v.que}.`)
        if (pieza.dueno.componente) vistas[pieza.nombre].push(...r.props.filter((p) => p.componente === pieza.nombre).map((p) => p.props))
      }
    }
  } catch (e) {
    const mensaje = `no se han podido abrir las historias: ${e.message}`
    // Lo que no se ha comprobado no está aprobado, para nadie.
    fallos.push({ mensaje }, ...componentes.map((c) => ({ componente: c.nombre, mensaje: 'no se ha podido comprobar.' })))
    for (const c of componentes) reglas.sinRevisar(c.nombre, 'no se han podido abrir las historias.')
  } finally {
    await storybook?.cerrar()
  }

  return {
    id: 'accesibilidad',
    titulo: 'Accesibilidad',
    resumen: `${parejas} parejas de colores y ${revisadas} historias revisadas: ${fallos.length} fallos.`,
    fallos,
    avisos: [],
    vistas,
    reglas: reglas.porComponente,
  }
}

await siEsElPrincipal(import.meta.url, comprobar)
