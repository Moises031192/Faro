// El índice de Faro DS (docs/indice.json): dónde está cada cosa y para qué sirve. Es lo primero
// que lee un agente. Lo escribe «npm run checks», igual que la lista de sus partes en AGENTS.md.
//
// Solo se escriben a mano dos cosas, y las dos aquí:
//   - LUGARES: cada carpeta y cada archivo, con su descripción. Uno nuevo se añade ahí;
//   - PARTES: cada parte del índice, con la frase que la explica en AGENTS.md.
// Todo lo demás se lee del archivo al que pertenece. Si allí no hay descripción, queda en null.
//
// El índice no se nombra a sí mismo, ni a este archivo, ni a AGENTS.md: sinNombrarse() lo quita
// de las frases copiadas. Tampoco lleva los ADR, que están en «Decisiones» de AGENTS.md.
import { readdirSync } from 'node:fs'
import { aplanar } from '../tokens-lib.mjs'
import { componentes, contratoDe, enRaiz, existe, leer, leerJson } from './lib.mjs'

export const INDICE = 'docs/indice.json'

/* ---------- Dónde está cada cosa ---------- */

const LUGARES = {
  // El código
  'src/components/': 'los componentes, con sus historias y sus tests.',
  'src/components/index.ts': 'exporta todos los componentes y sus tipos; se importan desde `@/components`.',
  'src/screens/': 'las pantallas de Faro. Si no hay ninguna, la carpeta no existe.',
  'src/ejemplos/': 'fuera del sistema. Guarda la pantalla de antes de las reglas, que no se copia ni se comprueba.',
  'src/stories/': 'las páginas de Storybook que no son de un componente, como Datos/Evals, que pinta los resultados de `evals/`, y Datos/Estado de componentes, Datos/Salud del DS, Datos/Accesibilidad, Datos/Figma, Datos/Preparación para IA y Datos/Uso, que pintan `metrics/metrics.json`.',
  'src/stories/teclado.ts': 'las ayudas para escribir la historia «Teclado» de cada componente.',
  'src/styles/': 'el CSS de los tokens.',
  'src/styles/tokens.css': 'una variable CSS por token. Generado por `npm run tokens`; no se edita a mano.',
  'src/styles/theme.css': 'las clases de Tailwind de los tokens. Generado por `npm run tokens`; no se edita a mano.',
  'src/styles/faro-ds.css': 'el CSS que carga otro proyecto para usar Faro DS.',
  'src/index.css': 'carga Tailwind y el CSS de los tokens.',
  'src/lib/cn.ts': 'junta clases de CSS y descarta las vacías; no resuelve conflictos entre ellas.',
  'src/test/setup.ts': 'prepara el navegador simulado de los tests.',
  'src/main.tsx': 'arranca la app de prueba.',
  'src/App.tsx': 'la app de prueba, con su lista de páginas.',
  'src/ComponentsPreview.tsx': 'la página de la app de prueba que enseña los componentes.',
  'src/TailwindTokens.tsx': 'la página de la app de prueba que enseña los valores de Tailwind.',
  'index.html': 'el HTML de la app de prueba.',
  'public/': 'los archivos que se sirven tal cual, como el icono de la pestaña.',

  // Los contratos y los tokens
  'contracts/': 'un contrato por componente.',
  'contracts/contract.schema.json': 'qué campos lleva un contrato.',
  'tokens/tokens.json': 'todos los tokens.',
  'tokens/README.md': 'cómo se construyen, se nombran y se usan los tokens.',
  'tokens/contrast-pairs.json': 'qué parejas de colores se comprueban.',

  // Los documentos
  'README.md': 'la presentación de Faro DS: qué es, cómo se instala y cómo se contribuye.',
  'docs/tokens.md': 'la clase de Tailwind de cada token. Generado por `npm run tokens`; no se edita a mano.',
  'docs/contraste.md': 'el contraste de cada pareja de colores. Generado por `npm run contrast`; no se edita a mano.',
  'docs/componentes.md': 'el estado de cada componente. Generado por `npm run checks`; no se edita a mano.',
  'docs/relaciones.json': 'qué componentes usa cada uno, quién lo usa y qué tokens usa. Generado por `npm run checks`; no se edita a mano.',
  'docs/prop-map.md': 'los nombres de props y variantes.',
  'docs/accesibilidad.md': 'las reglas de accesibilidad y sus checklists.',
  'docs/audit.md': 'la auditoría inicial del design system, de donde salen los errores típicos.',
  'docs/auditoria.md': 'la última auditoría de uso de Faro DS. La escribe la skill `ds-audit`; no se edita a mano.',
  'docs/figma-map.md': 'qué propiedad de Figma le toca a cada prop. Generado por `npm run figma-map`; no se edita a mano.',
  'docs/adr/': 'las decisiones.',

  // Las métricas y los evals
  'metrics/metrics.json': 'el estado y las notas en datos, con un histórico por fecha. Generado por `npm run checks`, salvo `usageAudit`, el resumen de la auditoría de uso, que lo escribe `ds-audit`; no se edita a mano.',
  'evals/': 'los encargos que miden cuántas veces acierta Claude con Faro DS. **Solo se lee para corregir un intento, nunca al construir**: dentro están las respuestas.',

  // Figma
  'figma/variables.json': 'el registro de la última vez que se pasaron los tokens a Figma; lo escribe `tokens-to-figma`.',
  'figma/components.json': 'los componentes que ya están en Figma, con su clave y sus propiedades; lo escribe `components-to-figma`.',
  'figma/reglas.json': 'las reglas para convertir cada prop del código en una propiedad de Figma.',

  // La web de documentación
  'docs-site/': 'la web de documentación, en http://localhost:4000 con `npm run docs:dev`. Cómo se escribe una página y qué se cambia en cada carpeta está en `docs-site/README.md`.',
  'docs-site/bloques/': 'los bloques con los que se montan las páginas de documentación. Qué hace cada uno y de dónde lee está en su `README.md`.',
  'docs-site/tema/': 'los fondos, los anchos y los espacios de la web, que apuntan a los tokens.',
  'docs-site/layout/': 'lo común a todas las páginas: la barra, el buscador, el menú, el banner y las secciones.',
  'docs-site/paginas/': 'un archivo `.mdx` por página. Se editan a mano.',
  'docs-site/plantillas/': 'las plantillas de las páginas de componente, de tokens y de métricas. La de componente la usa la skill `create-documentation`, que deja las páginas en `docs-site/paginas/componentes/`.',
  'docs-site/ui/': 'los componentes de shadcn/ui que faltan en Faro DS. Solo se usan en `docs-site/` (ADR-010).',
  'docs-site/index.html': 'el HTML de la web de documentación.',
  'docs-site/main.tsx': 'arranca la web de documentación: mira la dirección, carga su página y la dibuja.',
  'docs-site/mdx.ts': 'cómo se convierte un `.mdx` en una página, con su banner y sus secciones.',
  'docs-web/': 'la web ya generada por `npm run docs`. No se sube al repositorio ni se edita a mano.',

  // Lo que instalan otros proyectos
  'paquete/': 'los componentes ya traducidos a JavaScript, que es lo que importan otros proyectos con `faro-ds`. Generado por `npm run paquete`; no se edita a mano.',

  // Los scripts
  'scripts/': 'los programas que hay detrás de los comandos.',
  'scripts/checks.mjs': 'ejecuta los checks, calcula el estado de los componentes y escribe los archivos generados.',
  'scripts/checks/': 'un check por regla crítica, el cálculo del estado de los componentes y el de las notas (`notas.mjs`).',
  'scripts/checks/lib.mjs': 'lo que comparten los checks: dónde está cada archivo y qué componentes y pantallas hay.',
  'scripts/checks/estado.mjs': 'calcula el estado de cada componente.',
  'scripts/checks/notas.mjs': 'calcula las notas de las páginas de Datos de Storybook.',
  'scripts/checks/preparacion-ia.mjs': 'comprueba si un agente de IA puede leer Faro DS, para la nota de Preparación para IA.',
  'scripts/checks/auditoria.mjs': 'comprueba qué hallazgos de `docs/audit.md` siguen abiertos.',
  'scripts/checks/reglas-accesibilidad.mjs': 'reparte los fallos de accesibilidad entre las cuatro reglas comprobadas.',
  'scripts/checks/relaciones.mjs': 'calcula `docs/relaciones.json`.',
  'scripts/historico.mjs': 'rellena los días que faltan en el histórico de `metrics/metrics.json`.',
  'scripts/build-tokens.mjs': 'genera el CSS de los tokens y `docs/tokens.md`.',
  'scripts/tokens-lib.mjs': 'las reglas para convertir los tokens en CSS y en clases de Tailwind.',
  'scripts/tokens-lib.d.mts': 'los tipos de `scripts/tokens-lib.mjs`, para usarlo desde TypeScript.',
  'scripts/contrast.mjs': 'calcula el contraste de los colores y genera `docs/contraste.md`.',
  'scripts/contrast-lib.mjs': 'las cuentas del contraste, que comparten `scripts/contrast.mjs` y el servidor MCP.',
  'scripts/figma-map.mjs': 'genera `docs/figma-map.md`.',
  'scripts/check-screens.mjs': 'avisa si el componente de una pantalla se llama igual que su archivo.',
  'scripts/paquete.mjs': 'genera `paquete/`.',
  'scripts/docs-dev.mjs': 'abre a la vez Storybook y la web de documentación.',

  // El servidor MCP
  'mcp/': 'el servidor MCP: las herramientas con las que un agente consulta Faro DS sin adivinar y abre tickets, y los comandos para usar Faro DS desde otro proyecto. Cómo se conecta y qué hace cada una está en `mcp/README.md`.',
  'mcp/arrancar.mjs': 'lo que ejecuta Claude Code en este repositorio: instala las dependencias si faltan, como en la nube, y arranca el servidor.',
  'mcp/server.mjs': 'el servidor, con la lista de sus herramientas y sus instrucciones.',
  'mcp/cli.mjs': 'lo que se ejecuta desde otro proyecto con `npx`: el servidor, `init` o `check`.',
  'mcp/init.mjs': 'prepara otro proyecto para usar Faro DS.',
  'mcp/check.mjs': 'revisa las pantallas de otro proyecto con las reglas de Faro DS.',
  'mcp/revisar.mjs': 'revisa un trozo de código o un contrato con las reglas de `scripts/checks/` y de `docs/accesibilidad.md`.',
  'mcp/documentacion.mjs': 'dibuja las páginas de `docs-site/paginas/` y las pasa a texto.',
  'mcp/buscar.mjs': 'el buscador de tokens y de páginas, con palabras normales.',
  'mcp/tickets.mjs': 'abre los tickets de `ds_create_ticket` en GitHub, después de mirar que no estén repetidos.',
  'mcp/leer.mjs': 'lo que comparten las herramientas para leer los archivos en el momento.',
  'mcp/test.mjs': 'arranca el servidor y llama a cada herramienta. Es lo que ejecuta `npm run mcp:test`.',
  '.mcp.json': 'le dice a Claude Code cómo arrancar el servidor MCP.',

  // Las skills y la configuración
  '.claude/settings.json': 'los ajustes de Claude Code para este repositorio: cuánto espera a que arranque el servidor MCP.',
  '.claude/skills/': 'las skills del proyecto, como `tokens-to-figma`.',
  'CLAUDE.md': 'lo que carga Claude Code al empezar: el manual para agentes de IA.',
  '.github/workflows/checks.yml': 'lo que se comprueba solo en cada PR.',
  '.github/workflows/tickets.yml': 'pone sus etiquetas a los tickets que abre `ds_create_ticket`.',
  '.storybook/': 'la configuración de Storybook.',
  'package.json': 'los comandos y las dependencias.',
  'package-lock.json': 'la versión exacta de cada dependencia. Lo escribe `npm install`; no se edita a mano.',
  'vite.config.ts': 'la configuración de la app de prueba y del alias `@/`.',
  'vite.docs.config.ts': 'la configuración de la web de documentación.',
  'vitest.config.ts': 'la configuración de los tests.',
  'eslint.config.js': 'las reglas con las que se revisa el código.',
  'tsconfig.json': 'la configuración de TypeScript, que reúne las otras dos.',
  'tsconfig.app.json': 'la configuración de TypeScript para `src/` y la web de documentación.',
  'tsconfig.node.json': 'la configuración de TypeScript para los archivos de configuración.',
  '.gitignore': 'lo que no se sube al repositorio.',
}

/* ---------- Lo que se lee de cada archivo ---------- */

const lugares = () => Object.entries(LUGARES).map(([path, description]) => ({ path, description }))

function losComponentes({ estados }) {
  const enFigma = existe('figma/components.json') ? leerJson('figma/components.json').components : {}
  const siExiste = (ruta) => (existe(ruta) ? ruta : null)
  return Object.fromEntries(
    componentes.map((c) => [
      c.nombre,
      {
        file: c.archivo,
        contract: siExiste(c.contrato),
        stories: siExiste(c.historias),
        test: siExiste(c.test),
        import: contratoDe(c)?.import ?? null,
        status: estados[c.nombre].status,
        figmaKey: enFigma[c.nombre]?.key ?? null,
      },
    ]),
  )
}

/** Por nivel y grupo. Cada token va sin el nombre de su grupo delante. */
function losTokens() {
  const { $description, ...niveles } = leerJson('tokens/tokens.json')
  return {
    file: 'tokens/tokens.json',
    description: $description ?? null,
    levels: Object.entries(niveles).map(([nivel, { $description: deNivel, ...grupos }]) => ({
      name: nivel,
      description: deNivel ?? null,
      groups: Object.entries(grupos).map(([grupo, contenido]) => ({
        name: `${nivel}.${grupo}`,
        description: contenido.$description ?? null,
        tokens: aplanar(contenido).map((t) => t.ruta).join(' '),
      })),
    })),
  }
}

function lasSkills() {
  const carpeta = '.claude/skills'
  return readdirSync(enRaiz(carpeta))
    .map((name) => ({ name, file: `${carpeta}/${name}/SKILL.md` }))
    .filter(({ file }) => existe(file))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((s) => ({ ...s, description: /^description:\s*(.+)$/m.exec(leer(s.file))?.[1].trim() ?? null }))
}

/** Un check es un archivo de scripts/checks/ cuya cabecera empieza por «Check <su nombre>:». */
function losChecks() {
  return readdirSync(enRaiz('scripts/checks'))
    .filter((f) => f.endsWith('.mjs'))
    .flatMap((f) => {
      const id = f.slice(0, -'.mjs'.length)
      const file = `scripts/checks/${f}`
      const cabecera = /^(?:\/\/.*\n)+/.exec(leer(file))?.[0] ?? ''
      // El primer párrafo, en una sola línea.
      const parrafo = cabecera.replace(/^\/\/ ?/gm, '').split(/\n\s*\n/)[0].replace(/\s+/g, ' ').trim()
      const inicio = `Check ${id}: `
      if (!parrafo.startsWith(inicio)) return []
      return [{ name: id, rule: Number(/regla crítica (\d+)/.exec(parrafo)?.[1] ?? 0) || null, file, description: parrafo.slice(inicio.length) }]
    })
    .sort((a, b) => (a.rule ?? Infinity) - (b.rule ?? Infinity))
}

function losDocumentos() {
  return readdirSync(enRaiz('docs'))
    .filter((f) => /\.(md|json)$/.test(f) && `docs/${f}` !== INDICE)
    .sort()
    .map((f) => {
      const file = `docs/${f}`
      const description = f.endsWith('.json') ? leerJson(file).$description : /^# (.+)$/m.exec(leer(file))?.[1].trim()
      return { file, description: description ?? null }
    })
}

/** Los de package.json. La descripción sale de «Comandos» de AGENTS.md; si no está allí, null. */
function losComandos() {
  const seccion = (existe('AGENTS.md') ? leer('AGENTS.md') : '').split(/^## /m).find((s) => s.startsWith('Comandos\n')) ?? ''
  const descripciones = new Map([...seccion.matchAll(/^- `(npm [^`]+)`: (.+)$/gm)].map((m) => [m[1], m[2]]))
  return Object.keys(leerJson('package.json').scripts).map((s) => {
    const command = s === 'test' ? 'npm test' : `npm run ${s}`
    return { command, description: descripciones.get(command) ?? null }
  })
}

/**
 * Las herramientas del servidor MCP, con la descripción que lee un agente. Se importa aquí dentro
 * porque scripts/historico.mjs usa estos scripts con el código de días en los que no había MCP.
 */
async function lasHerramientas() {
  const { HERRAMIENTAS } = await import('../../mcp/server.mjs')
  return HERRAMIENTAS.map(({ name, description }) => ({ name, description }))
}

/* ---------- Las partes ---------- */

/** Las partes del índice, en orden: cómo se llama, qué frase la explica en AGENTS.md y de dónde sale. */
const PARTES = [
  { name: 'places', frase: 'cada carpeta y cada archivo, y para qué sirve.', calcular: lugares },
  { name: 'components', frase: 'cada componente, con su archivo, su contrato, sus historias, su test, cómo se importa, su estado y su clave de Figma.', calcular: losComponentes },
  { name: 'tokens', frase: 'los tokens, por nivel y por grupo, con la descripción de cada grupo.', calcular: losTokens },
  { name: 'skills', frase: 'las skills y cuándo se usa cada una.', calcular: lasSkills },
  { name: 'checks', frase: 'los checks, qué mira cada uno y el número de la regla crítica que comprueba.', calcular: losChecks },
  { name: 'documents', frase: 'los documentos de `docs/`, con su título.', calcular: losDocumentos },
  { name: 'commands', frase: 'los comandos y qué hace cada uno.', calcular: losComandos },
  { name: 'mcp', frase: 'las herramientas del servidor MCP y cuándo se usa cada una.', calcular: lasHerramientas },
]

const PROHIBIDO = /AGENTS\.md|indice\.(?:json|mjs)/
/** Quita de una frase copiada lo que nombre a AGENTS.md o al índice: el inciso o, si no, la frase. */
function sinNombrarse(texto) {
  if (!PROHIBIDO.test(texto)) return texto
  const sinIncisos = texto.replace(/ ?\(([^()]*)\)/g, (todo, dentro) => {
    if (!PROHIBIDO.test(dentro)) return todo
    const quedan = dentro.split('; ').filter((t) => !PROHIBIDO.test(t))
    return quedan.length > 0 ? ` (${quedan.join('; ')})` : ''
  })
  return sinIncisos.split(/(?<=[.!?]) (?=\p{Lu}|[«¿¡`*])/u).filter((f) => !PROHIBIDO.test(f)).join(' ') || null
}

/** El índice, sin la fecha. Necesita el estado de cada componente (estado.mjs). */
export async function calcularIndice({ estados }) {
  const partes = {}
  for (const p of PARTES) partes[p.name] = await p.calcular({ estados })
  return JSON.parse(JSON.stringify(partes), (clave, valor) => (clave === 'description' && valor ? sinNombrarse(valor) : valor))
}

/* ---------- La lista de AGENTS.md ---------- */

const MARCAS = /(<!-- partes:inicio[^>]*-->\n)([\s\S]*?)(<!-- partes:fin -->)/

/** Una línea por cada parte que tiene un índice. Una parte sin frase sale sin ella y se nota. */
const listaDePartes = (indice) =>
  Object.keys(indice)
    .filter((n) => n !== '$description' && n !== 'generatedAt')
    .map((n) => `- \`${n}\`: ${PARTES.find((p) => p.name === n)?.frase ?? ''}\n`)
    .join('')

/** El texto de AGENTS.md con la lista al día, o null si no tiene las dos marcas. */
export const conListaAlDia = (texto, indice) =>
  MARCAS.test(texto) ? texto.replace(MARCAS, (_, inicio, _lista, fin) => inicio + listaDePartes(indice) + fin) : null
