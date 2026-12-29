// Arranca el servidor MCP como lo haría un agente, llama a cada herramienta y mira que conteste
// bien, también cuando se le pide algo que no existe. Al final comprueba que no ha cambiado nada
// en el repositorio.
//
// ds_create_ticket se prueba sin abrir ninguna Issue: el servidor encuentra, en vez de gh, uno de
// mentira que contesta lo que le dice cada prueba y apunta lo que se le pide. Nada sale a internet.
//
// init y check se prueban en una carpeta temporal, como si fuera otro proyecto, y con un npm también
// de mentira.
//
// Uso: npm run mcp:test
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { chmodSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { enRaiz, existe, leer, leerJson, raiz } from './leer.mjs'
import { REPO, TIPOS } from './tickets.mjs'

/** Una huella de todos los archivos del repositorio, con los que aún no están en git. */
function huella() {
  const archivos = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: raiz, encoding: 'utf8' }).split('\0').filter((f) => f && existe(f))
  const h = createHash('sha256')
  for (const f of new Set(archivos)) h.update(f).update(readFileSync(enRaiz(f)))
  return h.digest('hex')
}

const cliente = new Client({ name: 'faro-mcp-test', version: '1.0.0' })
const pedir = async (nombre, argumentos = {}) => {
  const { content, isError } = await cliente.callTool({ name: `faro_${nombre}`, arguments: argumentos })
  assert.ok(!isError, `faro_${nombre} ha dado un error: ${content[0].text}`)
  try {
    return JSON.parse(content[0].text)
  } catch {
    return content[0].text
  }
}
const reglasDe = (r) => r.problems.map((p) => `${p.rule} · ${p.message}`).join('\n')

const contrato = leerJson('contracts/button.json')

// Cada fallo que tiene que ver faro_validate_snippet, con algo de lo que tiene que decir.
const MAL = [
  ['un color a mano', '<p className="text-[#ff0000]">Hola</p>', /raw-values/],
  ['un color de Tailwind', '<p className="bg-teal-600">Hola</p>', /raw-values/],
  ['un style', '<p style={{ color: "#ff0000" }}>Hola</p>', /raw-values/],
  ['un tamaño de letra de Tailwind', '<p className="text-2xl">Hola</p>', /raw-values/],
  ['el aspecto de un componente cambiado', '<Button className="bg-background-error">Borrar</Button>', /raw-values/],
  ['una prop prohibida', '<Button loading>Guardar</Button>', /prop-map.*isLoading/],
  ['una prop que no está en el contrato', '<Button purpurina>Guardar</Button>', /contracts.*purpurina/],
  ['un valor prohibido', '<Button variant="danger">Borrar</Button>', /«danger» no es un valor/],
  ['un componente que no existe', "import { Select } from '@/components'\nexport const A = () => <Select />", /no tiene «Select»/],
  ['otra librería de componentes', "import { Button } from '@mui/material'\nexport const A = () => <Button>Guardar</Button>", /librerias/],
  ['un botón solo con icono y sin nombre', '<Button iconStart={IconTrash} />', /accesibilidad · 3/],
  ['un botón de HTML solo con icono', '<button type="button"><IconTrash aria-hidden="true" /></button>', /accesibilidad · 3/],
  ['un campo sin label', '<Input placeholder="Correo" />', /accesibilidad · 3/],
  ['un campo de HTML sin label', '<input type="text" />', /accesibilidad · 3/],
  ['una imagen sin alt', '<img src="/glucosa.png" />', /accesibilidad · 4/],
  ['un icono con significado sin texto', '<div><IconAlertTriangle /></div>', /accesibilidad · 4/],
  ['encabezados que saltan', '<section><h1>Citas</h1><h3>Hoy</h3></section>', /accesibilidad · 4.*h1 a h3/],
  ['el foco quitado', '<a href="/citas" className="outline-none">Citas</a>', /accesibilidad · 2/],
  ['focus: en vez de focus-visible:', '<a href="/citas" className="focus:outline-border-focus">Citas</a>', /accesibilidad · 2/],
  ['un div que se pulsa', '<div onClick={abrir}>Abrir</div>', /accesibilidad · 2/],
  ['un contraste que no pasa', '<p className="bg-background-neutral text-text-brand-inverted">Hola</p>', /accesibilidad · 1/],
  ['código que no se puede leer', '<div><p></div>', /código/],
]
const BIEN = `import { IconPlus } from '@tabler/icons-react'
import { Button, Card, Input } from '@/components'

export default function Citas() {
  return (
    <main className="flex flex-col gap-4 p-4">
      <h1 className="text-heading text-text-neutral">Tus citas</h1>
      <Card title="Próxima cita" headingLevel={2}>
        <Input label="Motivo" />
        <img src="/mapa.png" alt="" />
      </Card>
      <Button iconStart={IconPlus} aria-label="Añadir cita" />
    </main>
  )
}`

const PRUEBAS = {
  async get_index() {
    const indice = await pedir('get_index')
    assert.ok(indice.places.length > 0 && indice.components.Button)
    assert.deepEqual(Object.keys(await pedir('get_index', { part: 'commands' })), ['commands'])
    assert.equal((await pedir('get_index', { part: 'nada' })).found, false)
  },
  async list_components() {
    const { components } = await pedir('list_components')
    const boton = components.find((c) => c.name === 'Button')
    assert.equal(boton.import, contrato.import)
    assert.equal(boton.purpose, contrato.purpose)
    assert.equal(boton.status, leerJson('metrics/metrics.json').components.Button.status)
  },
  async get_contracts() {
    const { contracts, notFound } = await pedir('get_contracts', { components: ['Button', 'card', 'Select'] })
    assert.deepEqual(contracts.map((c) => c.name), ['Button', 'Card'])
    assert.deepEqual(contracts[0], contrato)
    assert.deepEqual(notFound, ['Select'])
  },
  async get_relations() {
    const boton = await pedir('get_relations', { name: 'Button' })
    assert.ok(boton.usedBy.components.length > 0 && boton.tokens.length > 0)
    const [token] = boton.tokens
    assert.ok((await pedir('get_relations', { name: token })).usedBy.some((c) => c.name === 'Button'))
    // Un semántico: lo usa a través del token de componente que apunta a él.
    const semantico = await pedir('get_relations', { name: 'semantic.color.background.error.default' })
    assert.ok(semantico.usedBy.some((c) => c.name === 'Button'))
    assert.equal((await pedir('get_relations', { name: 'Select' })).found, false)
  },
  async search_tokens() {
    const fondo = await pedir('search_tokens', { query: 'fondo de error' })
    assert.equal(fondo.tokens[0].token, 'semantic.color.background.error.default')
    assert.equal(fondo.tokens[0].class, 'bg-background-error')
    assert.match(fondo.tokens[0].value, /^#/)
    assert.equal((await pedir('search_tokens', { query: 'texto suave' })).tokens[0].token, 'semantic.color.text.neutral.subtle')
    assert.equal((await pedir('search_tokens', { query: 'el fondo para un error' })).tokens[0].token, 'semantic.color.background.error.default')
    assert.match((await pedir('search_tokens', { query: 'borde del campo de texto', level: 'component' })).tokens[0].token, /^component\.(?:input|textarea)\.border/)
    const morado = await pedir('search_tokens', { query: 'fondo morado' })
    assert.equal(morado.found, false)
    assert.match(morado.message, /morado/)
  },
  async get_prop_map() {
    assert.match(await pedir('get_prop_map'), /## 1\. Vocabulario/)
    assert.equal((await pedir('get_prop_map', { name: 'loading' })).matches[0].correct, 'isLoading')
    assert.equal((await pedir('get_prop_map', { name: 'purpurina' })).found, false)
  },
  async get_docs() {
    const [boton, crear, nada, sinPagina] = await Promise.all([
      pedir('get_docs', { component: 'Button' }),
      pedir('get_docs', { query: 'cómo crear tokens' }),
      pedir('get_docs', { query: 'nómina' }),
      pedir('get_docs', { component: 'Select' }),
    ])
    assert.equal(boton.path, 'docs-site/paginas/componentes/button.mdx')
    // Lo que enseñan sus bloques sale de sus archivos: las props, del contrato.
    for (const p of contrato.props) assert.ok(boton.content.includes(p.name), `en la página de Button falta ${p.name}`)
    assert.ok(crear.path.startsWith('docs-site/paginas/tokens/'))
    assert.equal(nada.found, false)
    assert.equal(sinPagina.found, false)
  },
  async get_metrics() {
    const todo = await pedir('get_metrics')
    const { history } = leerJson('metrics/metrics.json')
    assert.equal(todo.since, history[0].date)
    assert.equal(todo.history.length, history.length)
    assert.ok(todo.today.components.Button && Object.keys(todo.changes).length > 0)
    assert.equal((await pedir('get_metrics', { component: 'Button' })).component, 'Button')
    assert.equal((await pedir('get_metrics', { component: 'Select' })).found, false)
  },
  async validate_contract() {
    const { purpose: _, ...sinProposito } = contrato
    const malo = { ...sinProposito, name: 'Select', file: 'src/components/Select.tsx', inventado: true, props: [...contrato.props, { name: 'loading', type: 'boolean', default: null, required: false, description: 'Carga.' }], tokens: ['component.button.nada'] }
    const [bien, mal, roto] = await Promise.all([pedir('validate_contract', { contract: contrato }), pedir('validate_contract', { contract: JSON.stringify(malo) }), pedir('validate_contract', { contract: '{' })])
    assert.ok(bien.valid, reglasDe(bien))
    assert.equal(mal.valid, false)
    for (const esperado of [/purpose/, /inventado/, /loading/, /component\.button\.nada/]) assert.match(reglasDe(mal), esperado)
    assert.equal(roto.valid, false)
  },
  async validate_snippet() {
    const bien = await pedir('validate_snippet', { code: BIEN })
    assert.deepEqual(bien.problems, [], reglasDe(bien))
    // De seis en seis: cada una abre un proceso.
    for (let i = 0; i < MAL.length; i += 6) {
      await Promise.all(
        MAL.slice(i, i + 6).map(async ([que, code, esperado]) => {
          const r = await pedir('validate_snippet', { code })
          assert.equal(r.valid, false, `no ha visto ${que}`)
          assert.match(reglasDe(r), esperado, `no ha visto ${que}`)
          for (const p of r.problems) assert.ok(p.fix && p.line > 0, `${que}: falta cómo arreglarlo o la línea`)
        }),
      )
    }
    // Un atributo de HTML que no nombra el contrato solo es un aviso: puede hacer falta.
    const aviso = await pedir('validate_snippet', { code: '<Button form="cita">Guardar</Button>' })
    assert.deepEqual([aviso.valid, aviso.problems[0]?.severity], [true, 'warning'])
    // Los componentes de Faro DS cumplen sus propias reglas.
    await Promise.all(['Button', 'Card', 'Input'].map(async (c) => {
      const r = await pedir('validate_snippet', { code: readFileSync(enRaiz(`src/components/${c}.tsx`), 'utf8'), kind: 'component' })
      assert.ok(r.valid, `${c}: ${reglasDe(r)}`)
    }))
  },
  async get_done() {
    assert.match(await pedir('get_done'), /^- \[ \] /m)
  },
}

/* ---------- Los tickets, con un gh de mentira ---------- */

const temporal = mkdtempSync(path.join(tmpdir(), 'faro-mcp-test-'))
const ESCENA = path.join(temporal, 'escena.json')
const LLAMADAS = path.join(temporal, 'llamadas.jsonl')
writeFileSync(
  path.join(temporal, 'gh'),
  `#!${process.execPath}
const fs = require('node:fs')
const args = process.argv.slice(2)
const escena = JSON.parse(fs.readFileSync(${JSON.stringify(ESCENA)}, 'utf8'))
const crea = args.includes('POST')
const datos = crea ? JSON.parse(fs.readFileSync(0, 'utf8')) : null
const ruta = args.find((a) => a.startsWith('repos/')) ?? ''
fs.appendFileSync(${JSON.stringify(LLAMADAS)}, JSON.stringify({ args, ruta, crea, datos }) + '\\n')
const que = ruta.includes('/labels') ? (crea ? 'crearEtiqueta' : 'etiquetas') : crea ? 'crearTicket' : 'tickets'
const { salida = '', error = '', codigo = 0 } = escena[que] ?? {}
fs.writeSync(1, salida)
fs.writeSync(2, error)
process.exit(codigo)
`,
)
chmodSync(path.join(temporal, 'gh'), 0o755)

const lineas = (cosas) => ({ salida: cosas.map((c) => JSON.stringify(c)).join('\n') })
const TODAS = ['bug', 'ticket', ...Object.keys(TIPOS)]
const NUEVA = { number: 77, html_url: `https://github.com/${REPO}/issues/77` }
/** Llama a ds_create_ticket con lo que contesta GitHub en esa prueba. Devuelve también lo que se le ha pedido a gh. */
async function abrir(pedido, { tickets = [], leerTickets = lineas(tickets), etiquetas = TODAS, ...resto } = {}) {
  const escena = { tickets: leerTickets, etiquetas: lineas(etiquetas), crearTicket: { salida: JSON.stringify({ ...NUEVA, labels: [{ name: 'ticket' }, { name: pedido.type }] }) }, ...resto }
  writeFileSync(ESCENA, JSON.stringify(escena))
  writeFileSync(LLAMADAS, '')
  const { content, isError } = await cliente.callTool({ name: 'ds_create_ticket', arguments: { title: 'Button necesita un aspecto de aviso', summary: 'La persona quiere avisar de algo que no es un error.', model: 'Claude Opus 5.6', ...pedido } })
  const llamadas = readFileSync(LLAMADAS, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
  // Solo la API REST y solo el repositorio de Faro DS.
  for (const l of llamadas) assert.ok(l.args[0] === 'api' && !l.args.includes('graphql') && l.ruta.startsWith(`repos/${REPO}/`), `llamada que no toca: gh ${l.args.join(' ')}`)
  const creadas = llamadas.filter((l) => l.crea && l.ruta.endsWith('/issues'))
  return { isError: Boolean(isError), texto: content[0].text, r: isError ? null : JSON.parse(content[0].text), llamadas, creadas }
}
const VARIANTE = { type: 'variante', component: 'Button', name: 'warning' }

const TICKETS = {
  async 'crea la Issue con su título, su tabla y sus etiquetas'() {
    const { r, creadas } = await abrir({ ...VARIANTE, summary: 'Lo pide por <!-- @alguien --> un aviso | importante.' })
    assert.deepEqual([r.created, r.number, r.url], [true, 77, NUEVA.html_url])
    assert.equal(creadas.length, 1)
    const { title, body, labels } = creadas[0].datos
    assert.equal(title, 'Button necesita un aspecto de aviso')
    assert.deepEqual(labels, ['ticket', 'variante'])
    for (const fila of ['| Tipo | variante |', '| Componente afectado | Button |', '| Agente | faro-mcp-test |', '| Modelo | Claude Opus 5.6 |']) assert.ok(body.includes(fila), `falta ${fila}`)
    assert.ok(!body.includes('@alguien'), 'avisaría a una persona')
    // Un segundo intento, con ese ticket ya en GitHub, no crea otro.
    const otra = await abrir({ ...VARIANTE, title: 'Otro título distinto' }, { tickets: [{ number: 77, title, body, state: 'open', url: NUEVA.html_url }] })
    assert.deepEqual([otra.r.created, otra.r.reason, otra.r.tickets[0].url, otra.creadas.length], [false, 'duplicate', NUEVA.html_url, 0])
    // Cerrado, lo decide la persona.
    const cerrado = { tickets: [{ number: 77, title, body, state: 'closed', url: NUEVA.html_url }] }
    assert.equal((await abrir(VARIANTE, cerrado)).r.reason, 'similar')
    assert.equal((await abrir({ ...VARIANTE, differentFrom: [77] }, cerrado)).r.created, true)
  },
  async 'no crea lo que ya está en los contratos'() {
    for (const pedido of [{ ...VARIANTE, name: 'error' }, { ...VARIANTE, name: 'danger' }, { ...VARIANTE, name: 'iconEnd' }, { type: 'componente nuevo', component: 'button' }]) {
      const { r, creadas } = await abrir(pedido)
      assert.deepEqual([r.created, r.reason, creadas.length], [false, 'already-exists', 0], JSON.stringify(pedido))
      assert.ok(r.existing.url.endsWith('contracts/button.json'))
    }
  },
  async 'enseña los parecidos y deja pasar los distintos'() {
    const ticket = { number: 5, title: 'El anillo de foco de Button no se ve en Safari', state: 'open', url: 'https://github.com/x/5', body: '<!-- ds-ticket {"type":"no funciona","component":"Button","name":null} -->' }
    const fallo = { type: 'no funciona', component: 'Button', title: 'En Safari no aparece el anillo de foco' }
    const { r, creadas } = await abrir(fallo, { tickets: [ticket] })
    assert.deepEqual([r.reason, r.tickets[0].number, creadas.length], ['similar', 5, 0])
    assert.equal((await abrir({ ...fallo, differentFrom: [5] }, { tickets: [ticket] })).r.created, true)
    assert.equal((await abrir({ ...fallo, component: 'Input' }, { tickets: [ticket] })).r.created, true)
    assert.equal((await abrir({ ...fallo, title: 'La rueda de carga gira demasiado deprisa' }, { tickets: [ticket] })).r.created, true)
  },
  async 'pide lo que falta'() {
    assert.equal((await abrir({ type: 'variante', component: 'Button' })).r.reason, 'missing-data')
    assert.equal((await abrir({ type: 'componente nuevo' })).r.reason, 'missing-data')
    assert.equal((await abrir({ type: 'mejora', component: 'Select' })).r.reason, 'unknown-component')
    assert.equal((await abrir({ type: 'otra cosa' })).isError, true)
  },
  async 'crea las etiquetas que faltan, y sigue si no tiene permiso'() {
    const faltan = await abrir(VARIANTE, { etiquetas: ['bug', 'ticket', 'mejora'] })
    assert.deepEqual(faltan.llamadas.filter((l) => l.crea && l.ruta.endsWith('/labels')).map((l) => l.datos.name), ['no funciona', 'variante', 'componente nuevo'])
    const lector = await abrir(VARIANTE, { etiquetas: [], crearEtiqueta: { codigo: 1, error: 'gh: Not Found (HTTP 404)' }, crearTicket: { salida: JSON.stringify({ ...NUEVA, labels: [] }) } })
    assert.equal(lector.r.created, true)
    assert.ok(lector.r.labels, 'no dice que las etiquetas no se han puesto')
    // Entonces las pone GitHub, si conoce todos los tipos.
    const accion = leer('.github/workflows/tickets.yml')
    for (const t of Object.keys(TIPOS)) assert.ok(accion.includes(`"${t}"`), `.github/workflows/tickets.yml no conoce «${t}»`)
  },
  async 'si gh falla, da el motivo y no dice que lo ha creado'() {
    const sinSesion = { codigo: 4, error: 'To get started with GitHub CLI, please run:  gh auth login' }
    const casos = [
      [{ leerTickets: sinSesion }, /gh auth login/],
      [{ crearTicket: { codigo: 1, error: 'gh: Issues has been disabled in this repository. (HTTP 410)' } }, /HTTP 410/],
      [{ crearTicket: { salida: '{}' } }, /no ha devuelto el número/],
      [{ crearTicket: { salida: '' } }, /no sé si el ticket se ha creado/],
    ]
    for (const [escena, motivo] of casos) {
      const { isError, texto } = await abrir(VARIANTE, escena)
      assert.ok(isError && motivo.test(texto), texto)
    }
  },
}

/* ---------- Desde otro proyecto ---------- */

writeFileSync(path.join(temporal, 'npm'), `#!${process.execPath}\nrequire('node:fs').writeFileSync('npm.json', JSON.stringify(process.argv.slice(2)))\n`)
chmodSync(path.join(temporal, 'npm'), 0o755)

/** Un proyecto nuevo con esos archivos: { ruta: texto }. */
function proyecto(nombre, archivos) {
  const carpeta = path.join(temporal, nombre)
  mkdirSync(carpeta, { recursive: true })
  for (const [ruta, texto] of Object.entries(archivos)) {
    mkdirSync(path.dirname(path.join(carpeta, ruta)), { recursive: true })
    writeFileSync(path.join(carpeta, ruta), texto)
  }
  const { GITHUB_ACTIONS: _, ...entorno } = process.env
  return {
    carpeta,
    lee: (ruta) => readFileSync(path.join(carpeta, ruta), 'utf8'),
    faro(...argumentos) {
      const { status, stdout, stderr } = spawnSync(process.execPath, [enRaiz('mcp/cli.mjs'), ...argumentos], { cwd: carpeta, encoding: 'utf8', env: { ...entorno, PATH: temporal + path.delimiter + process.env.PATH } })
      return { codigo: status, texto: stdout + stderr }
    },
  }
}

const FUERA = {
  async 'init prepara un proyecto, y repetirlo no cambia nada más'() {
    const p = proyecto('nuevo', {
      'package.json': '{"dependencies":{"react":"^19.0.0","react-dom":"^19.0.0"},"devDependencies":{"vite":"^8.0.0"}}',
      '.mcp.json': '{"mcpServers":{"otro":{"command":"otro"}}}',
      'AGENTS.md': '# Mi proyecto\n\nMis reglas.\n',
      'src/index.css': '@import "tailwindcss";\nbody { margin: 0 }\n',
      'vite.config.ts': "import react from '@vitejs/plugin-react'\nexport default { plugins: [react()] }\n",
    })
    const { codigo, texto } = p.faro('init')
    assert.equal(codigo, 0, texto)
    assert.deepEqual(JSON.parse(p.lee('npm.json')), ['install', `github:${REPO}`, '@tabler/icons-react', 'tailwindcss', '@tailwindcss/vite'])
    assert.deepEqual(Object.keys(JSON.parse(p.lee('.mcp.json')).mcpServers), ['otro', 'faro-ds'])
    assert.match(p.lee('AGENTS.md'), /^# Mi proyecto\n\nMis reglas\.\n[\s\S]*faro_get_done[\s\S]*faro_validate_snippet[\s\S]*ds_create_ticket/)
    assert.equal(p.lee('CLAUDE.md'), '@AGENTS.md\n')
    assert.match(p.lee('.github/workflows/ds-check.yml'), /pull_request:[\s\S]*npx --no faro-ds check/)
    assert.equal(p.lee('src/index.css'), "@import 'faro-ds/styles.css';\nbody { margin: 0 }\n")
    assert.match(p.lee('vite.config.ts'), /plugins: \[tailwindcss\(\), react\(\)\]/)
    const todos = () => JSON.stringify(globSync('**/*', { cwd: p.carpeta, exclude: ['npm.json'], withFileTypes: true }).concat(globSync('.*', { cwd: p.carpeta, withFileTypes: true })).filter((a) => a.isFile()).map((a) => [a.name, readFileSync(path.join(a.parentPath, a.name), 'utf8')]))
    const primero = todos()
    assert.equal(p.faro('init').codigo, 0)
    assert.equal(todos(), primero)
  },
  async 'init no toca nada si no puede hacerlo bien'() {
    for (const archivos of [{ 'pnpm-lock.yaml': '' }, { '.mcp.json': '{' }]) {
      const p = proyecto(`no-${Object.keys(archivos)[0]}`, archivos)
      const { codigo, texto } = p.faro('init')
      assert.equal(codigo, 1)
      assert.match(texto, /No he cambiado nada/)
      assert.throws(() => p.lee('AGENTS.md'))
    }
  },
  async 'check falla con errores y pasa sin ellos'() {
    const bien = BIEN.replace('@/components', 'faro-ds')
    const p = proyecto('revisado', { 'package.json': '{"dependencies":{"faro-ds":"*","@tabler/icons-react":"*"}}', 'src/Bien.tsx': bien, 'src/Bien.test.tsx': '<img />', 'node_modules/x/Mal.tsx': '<img />' })
    const primero = p.faro('check')
    assert.equal(primero.codigo, 0, primero.texto)
    assert.match(primero.texto, /1 archivo revisado: 0 errores y 0 avisos/)
    // Cada fallo de faro_validate_snippet lo ve también el check, con todos los archivos a la vez.
    // Los dos que faltan hablan de «@/components», que en otro proyecto son sus propios componentes.
    const suyos = MAL.filter(([, code]) => !code.includes('@/components'))
    for (const [i, [, code]] of suyos.entries()) {
      mkdirSync(path.join(p.carpeta, 'src/mal'), { recursive: true })
      writeFileSync(path.join(p.carpeta, `src/mal/${String(i).padStart(2, '0')}.tsx`), code)
    }
    const segundo = p.faro('check')
    assert.equal(segundo.codigo, 1)
    for (const [i, [que, , esperado]] of suyos.entries()) {
      const trozo = segundo.texto.split(/\n(?=src\/)/).find((t) => t.startsWith(`src/mal/${String(i).padStart(2, '0')}.tsx`)) ?? ''
      assert.match(trozo.replace(/\n\s+/g, ' '), esperado, `el check no ha visto ${que}`)
    }
    // Un componente suyo que se llama como uno de Faro DS no es el de Faro DS.
    writeFileSync(path.join(p.carpeta, 'src/Suyo.tsx'), "import { Button } from '@/components/Button'\nexport const A = () => <Button loading>Hola</Button>")
    assert.equal(p.faro('check', 'src/Suyo.tsx').codigo, 0)
    assert.equal(p.faro('check', 'src/NoEsta.tsx').codigo, 1)
  },
  async 'el servidor sabe que está en otro proyecto'() {
    const { carpeta } = proyecto('servidor', { 'package.json': '{}' })
    const otro = new Client({ name: 'faro-mcp-test', version: '1.0.0' })
    await otro.connect(new StdioClientTransport({ command: process.execPath, args: [enRaiz('mcp/cli.mjs')], cwd: carpeta }))
    try {
      const texto = async (name, argumentos = {}) => (await otro.callTool({ name, arguments: argumentos })).content[0].text
      assert.match(otro.getInstructions(), /otro proyecto/)
      const contratoDeFuera = await texto('faro_get_contracts', { components: ['Button'] })
      assert.ok(contratoDeFuera.includes("from 'faro-ds'") && !contratoDeFuera.includes('@/components'))
      assert.match(await texto('faro_get_done'), /npx --no faro-ds check/)
      const { path: pagina } = JSON.parse(await texto('faro_get_docs', { component: 'Button' }))
      assert.ok(pagina)
    } finally {
      await otro.close()
    }
  },
  async 'lo que usa fuera del repositorio se instala con el paquete'() {
    const { dependencies, peerDependencies, files, exports } = leerJson('package.json')
    const usados = ['mcp/!(test).mjs', 'scripts/checks/{lib,contracts,prop-map,raw-values,librerias}.mjs', 'scripts/{contrast,tokens}-lib.mjs', 'docs-site/mdx.ts', 'vite.docs.config.ts', 'paquete/index.js'].flatMap((g) => globSync(g, { cwd: raiz }))
    for (const f of usados) {
      for (const [, origen] of leer(f).matchAll(/^import [^'"]*['"]([^'"]+)['"]/gm)) {
        if (/^(?:\.|node:)/.test(origen)) continue
        const [nombre] = /^(?:@[^/]+\/)?[^/]+/.exec(origen)
        assert.ok(nombre in { ...dependencies, ...peerDependencies }, `${f} usa ${nombre}, que no está en dependencies: fuera de este repositorio no se instala`)
      }
    }
    assert.ok(files.includes('src/screens'))
    for (const e of Object.values(exports)) for (const ruta of typeof e === 'string' ? [e] : Object.values(e)) assert.ok(existe(ruta), `exports nombra ${ruta}, que no existe`)
  },
}

const antes = huella()
let fallos = 0
const probar = async (nombre, prueba) => {
  const inicio = performance.now()
  try {
    await prueba()
    console.log(`✓ ${nombre} (${Math.round(performance.now() - inicio)} ms)`)
  } catch (e) {
    fallos++
    console.error(`✗ ${nombre}: ${e.message}`)
  }
}

await cliente.connect(new StdioClientTransport({ command: process.execPath, args: [enRaiz('mcp/server.mjs')], cwd: raiz, env: { ...process.env, PATH: temporal + path.delimiter + process.env.PATH } }))
try {
  await probar('El servidor y sus instrucciones', async () => {
    const { tools } = await cliente.listTools()
    assert.deepEqual(tools.map((t) => t.name).sort(), [...Object.keys(PRUEBAS).map((n) => `faro_${n}`), 'ds_create_ticket'].sort())
    for (const t of tools) {
      const lee = t.name !== 'ds_create_ticket'
      assert.equal(t.annotations?.readOnlyHint, lee, `${t.name} tendría que estar marcada como de ${lee ? 'solo lectura' : 'escritura'}`)
      assert.ok(t.description, `${t.name} no tiene descripción`)
    }
    assert.match(cliente.getInstructions() ?? '', /faro_get_done[\s\S]*faro_validate_snippet[\s\S]*ds_create_ticket[\s\S]*Nunca la llames sin que la persona/)
  })
  for (const [nombre, prueba] of Object.entries(PRUEBAS)) await probar(`faro_${nombre}`, prueba)
  for (const [nombre, prueba] of Object.entries(TICKETS)) await probar(`ds_create_ticket ${nombre}`, prueba)
  for (const [nombre, prueba] of Object.entries(FUERA)) await probar(nombre, prueba)
} finally {
  await cliente.close()
  rmSync(temporal, { recursive: true, force: true })
}
await probar('No ha cambiado ningún archivo del repositorio', () => assert.equal(huella(), antes))

if (fallos > 0) {
  console.error(`\n${fallos} ${fallos === 1 ? 'prueba falla' : 'pruebas fallan'}.`)
  process.exitCode = 1
}
