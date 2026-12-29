// Arranca el servidor MCP como lo haría un agente, llama a cada herramienta y mira que conteste
// bien, también cuando se le pide algo que no existe. Al final comprueba que no ha cambiado nada
// en el repositorio.
//
// Uso: npm run mcp:test
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { enRaiz, existe, leerJson, raiz } from './leer.mjs'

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
    // De cuatro en cuatro: cada una abre un proceso.
    for (let i = 0; i < MAL.length; i += 4) {
      await Promise.all(
        MAL.slice(i, i + 4).map(async ([que, code, esperado]) => {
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
    for (const c of ['Button', 'Card', 'Input']) {
      const r = await pedir('validate_snippet', { code: readFileSync(enRaiz(`src/components/${c}.tsx`), 'utf8'), kind: 'component' })
      assert.ok(r.valid, `${c}: ${reglasDe(r)}`)
    }
  },
  async get_done() {
    assert.match(await pedir('get_done'), /^- \[ \] /m)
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

await cliente.connect(new StdioClientTransport({ command: process.execPath, args: [enRaiz('mcp/server.mjs')], cwd: raiz }))
try {
  await probar('El servidor y sus instrucciones', async () => {
    const { tools } = await cliente.listTools()
    assert.deepEqual(tools.map((t) => t.name).sort(), Object.keys(PRUEBAS).map((n) => `faro_${n}`).sort())
    for (const t of tools) {
      assert.equal(t.annotations?.readOnlyHint, true, `${t.name} no está marcada como de solo lectura`)
      assert.ok(t.description, `${t.name} no tiene descripción`)
    }
    assert.match(cliente.getInstructions() ?? '', /faro_get_done[\s\S]*faro_validate_snippet/)
  })
  for (const [nombre, prueba] of Object.entries(PRUEBAS)) await probar(`faro_${nombre}`, prueba)
} finally {
  await cliente.close()
}
await probar('No ha cambiado ningún archivo del repositorio', () => assert.equal(huella(), antes))

if (fallos > 0) {
  console.error(`\n${fallos} ${fallos === 1 ? 'prueba falla' : 'pruebas fallan'}.`)
  process.exitCode = 1
}
