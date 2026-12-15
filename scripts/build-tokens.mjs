// Genera, a partir de tokens/tokens.json:
//   src/styles/tokens.css  → una variable CSS por token
//   src/styles/theme.css   → el bloque @theme de Tailwind con las clases de semantic y component
//   docs/tokens.md         → la tabla token → clase de Tailwind
//
// Uso:
//   npm run tokens            escribe los tres archivos
//   npm run tokens -- --check solo comprueba que están al día; falla si no lo están
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { compile } from 'tailwindcss'
import { aplanar, entradasDeTema, extrasDeTexto, nombreDeClase, valorCss, variableCss } from './tokens-lib.mjs'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const enRaiz = (...p) => path.join(raiz, ...p)
const soloComprobar = process.argv.includes('--check')

const AVISO =
  'Archivo generado por scripts/build-tokens.mjs a partir de tokens/tokens.json.\n' +
  'No lo edites a mano: cambia el JSON y ejecuta «npm run tokens».'

const json = JSON.parse(await readFile(enRaiz('tokens/tokens.json'), 'utf8'))
const tokens = aplanar(json)
const porRuta = new Map(tokens.map((t) => [t.ruta, t]))

/* ---------- tokens.css: una variable por token ---------- */

const NIVELES = ['primitive', 'semantic', 'component']
const bloques = NIVELES.map((nivel) => {
  const lineas = tokens
    .filter((t) => t.ruta.startsWith(`${nivel}.`))
    .map((t) => `  ${variableCss(t.ruta)}: ${valorCss(t)};`)
  return `  /* ${nivel} */\n${lineas.join('\n')}`
})
const tokensCss = `/*\n  ${AVISO.replace('\n', '\n  ')}\n*/\n\n:root {\n${bloques.join('\n\n')}\n}\n`

/* ---------- theme.css: el bloque @theme de Tailwind ---------- */

const filas = [] // Para docs/tokens.md: una fila por token.
const lineasTema = []
for (const nivel of ['semantic', 'component']) {
  lineasTema.push(`\n  /* ${nivel} */`)
  for (const token of tokens.filter((t) => t.ruta.startsWith(`${nivel}.`))) {
    const entradas = entradasDeTema(token)
    for (const e of [...entradas, ...extrasDeTexto(token, porRuta)]) lineasTema.push(`  ${e.variable}: ${e.valor};`)
    const principal = entradas.find((e) => e.principal) ?? entradas[0]
    filas.push({ token, clase: principal.clase, todas: entradas.map((e) => e.clase) })
  }
}
// La letra de la página: la que Tailwind pone en <html> y heredan todos los componentes.
// No es una clase ni cambia una escala, así que sale directamente del primitivo.
const FUENTE = 'primitive.font-family.sans'
if (!porRuta.has(FUENTE)) throw new Error(`Falta el token ${FUENTE}, la letra de toda la librería.`)
const letraBase = `\n  /* La letra de toda la página */\n  --default-font-family: var(${variableCss(FUENTE)});\n`
// «inline»: las clases usan directamente var(--semantic-…), sin crear otra variable.
const themeCss = `/*\n  ${AVISO.replace('\n', '\n  ')}\n*/\n\n@theme inline {${letraBase}${lineasTema.join('\n')}\n}\n`

/* ---------- Comprobaciones: nada choca con Tailwind ---------- */

const errores = []
const variablesTema = lineasTema.filter((l) => l.trim().startsWith('--')).map((l) => l.trim().split(':')[0])
const todasLasClases = filas.flatMap((f) => f.todas)

// 1. Ninguna variable del tema existe ya en Tailwind: así no se cambian sus escalas.
const temaTailwind = await readFile(enRaiz('node_modules/tailwindcss/theme.css'), 'utf8')
const deTailwind = new Set(temaTailwind.match(/--[\w-]+(?=\s*:)/g))
for (const v of variablesTema) if (deTailwind.has(v)) errores.push(`La variable ${v} ya existe en Tailwind.`)

// 2. No hay dos tokens con la misma clase.
const vistas = new Map()
for (const f of filas) {
  for (const c of f.todas) {
    if (vistas.has(c)) errores.push(`La clase ${c} sale de dos tokens: ${vistas.get(c)} y ${f.token.ruta}.`)
    vistas.set(c, f.token.ruta)
  }
}

// 3. Ninguna clase existe ya en Tailwind: se compilan con Tailwind solo, sin nuestros tokens.
const tailwind = await compile('@import "tailwindcss";', {
  base: raiz,
  async loadStylesheet(id, base) {
    const archivo = id === 'tailwindcss' ? enRaiz('node_modules/tailwindcss/index.css') : path.resolve(base, id)
    return { path: archivo, base: path.dirname(archivo), content: await readFile(archivo, 'utf8') }
  },
})
const salida = tailwind.build(todasLasClases)
for (const c of todasLasClases) {
  if (salida.includes(`.${c.replaceAll('/', '\\/')} {`)) errores.push(`La clase ${c} ya existe en Tailwind.`)
}

if (errores.length > 0) {
  console.error(`✗ Hay ${errores.length} problemas con los nombres de las clases:\n  ${errores.join('\n  ')}`)
  process.exit(1)
}

/* ---------- docs/tokens.md: la tabla token → clase ---------- */

const celda = (texto) => String(texto).replaceAll('|', '\\|')
const tabla = (nivel) => {
  const lineas = filas
    .filter((f) => f.token.ruta.startsWith(`${nivel}.`))
    .map(({ token, clase }) => {
      const apunta = typeof token.valor === 'string' ? `\`${token.valor.slice(1, -1)}\`` : 'varias piezas'
      return `| \`${token.ruta.slice(nivel.length + 1)}\` | \`${clase}\` | ${apunta} | ${celda(token.descripcion ?? '')} |`
    })
  return ['| Token | Clase de Tailwind | Apunta a | Para qué sirve |', '| --- | --- | --- | --- |', ...lineas].join('\n')
}
const ejemplo = (ruta) => `\`${nombreDeClase(ruta)}\``
const tokensMd = `# Tokens y clases de Tailwind

<!--
${AVISO}
-->

Esta tabla dice qué clase de Tailwind corresponde a cada token de
[\`tokens/tokens.json\`](../tokens/tokens.json). Cómo se construyen los tokens está en
[\`tokens/README.md\`](../tokens/README.md).

## Cómo se forma cada clase

La clase es **la utilidad de Tailwind + el nombre del token**. El nombre del token es su
ruta sin el nivel, sin la categoría (\`color\`, \`typography\`) y sin el \`default\` del
final: \`semantic.color.background.brand.default\` se llama ${ejemplo('semantic.color.background.brand.default')}.

| Tipo de token | Utilidad | Ejemplo |
| --- | --- | --- |
| Color de fondo | \`bg-\` | \`bg-background-brand\`, \`bg-button-background-brand\` |
| Color de texto | \`text-\` | \`text-text-neutral\` |
| Color de icono | \`text-\` (los iconos de Tabler usan el color del texto) | \`text-icon-neutral\` |
| Color de borde | \`border-\` (\`outline-\` para el anillo de foco) | \`border-border-neutral\`, \`outline-border-focus\` |
| Estilo de texto | \`text-\` (pone tamaño, altura de renglón y grosor a la vez) | \`text-heading\` |
| Altura de renglón | \`leading-\` | \`leading-heading\` |
| Grosor de letra | \`font-\` | \`font-heading\` |
| Espacio | \`p-\`, \`px-\`, \`py-\`, \`gap-\`… | \`p-space-md\`, \`gap-space-sm\`, \`px-button-padding-x-md\` |
| Radio | \`rounded-\` | \`rounded-radius-md\`, \`rounded-button-radius\` |
| Grosor de borde | \`border-\` (\`outline-\` y \`outline-offset-\` para el foco) | \`border-border-width\`, \`outline-border-width-focus\` |
| Sombra | \`shadow-\` | \`shadow-elevation-md\` |
| Alto de una pieza | \`h-\` (y \`w-\` o \`size-\` para ancho y alto) | \`h-size-lg\`, \`h-button-height-md\` |
| Ancho máximo de contenido | \`max-w-\` (y \`w-\` para un ancho fijo) | \`max-w-content-width-sm\` |
| Tamaño de icono | \`size-\` (ancho y alto a la vez) | \`size-icon-size-md\`, \`size-button-icon-size-md\` |
| Grosor de línea de icono | \`stroke-\` | \`stroke-icon-stroke\`, \`stroke-button-icon-stroke\` |

La tabla de abajo enseña la utilidad más habitual, pero el mismo nombre sirve con otras
utilidades del mismo tipo: un color también funciona con \`text-\`, \`border-\` o \`fill-\`,
y un espacio con \`m-\`, \`gap-\`, \`w-\` o \`top-\`. Por ejemplo, \`mt-input-gap-message\`.

Ninguna de estas clases existe en Tailwind, y las escalas de Tailwind (\`p-4\`,
\`text-sm\`, \`bg-red-500\`…) no cambian: el script lo comprueba cada vez.

Los primitivos no tienen clase, porque no se usan directamente; solo tienen su variable
CSS en \`src/styles/tokens.css\`. La excepción es \`font-family.sans\` (Inter), que es la
letra de toda la página: la heredan todos los componentes, sin ninguna clase.

## Semánticos

${tabla('semantic')}

## Componentes

${tabla('component')}
`

/* ---------- Escribir o comprobar ---------- */

const archivos = [
  ['src/styles/tokens.css', tokensCss],
  ['src/styles/theme.css', themeCss],
  ['docs/tokens.md', tokensMd],
]

if (soloComprobar) {
  const desfasados = []
  for (const [ruta, contenido] of archivos) {
    const actual = await readFile(enRaiz(ruta), 'utf8').catch(() => null)
    if (actual !== contenido) desfasados.push(ruta)
  }
  if (desfasados.length > 0) {
    console.error(`✗ No están al día con tokens/tokens.json:\n  ${desfasados.join('\n  ')}\nEjecuta «npm run tokens».`)
    process.exit(1)
  }
  console.log(`✓ Los ${archivos.length} archivos generados están al día (${tokens.length} tokens).`)
} else {
  for (const [ruta, contenido] of archivos) {
    await mkdir(path.dirname(enRaiz(ruta)), { recursive: true })
    await writeFile(enRaiz(ruta), contenido)
  }
  console.log(`✓ Generados ${archivos.map(([r]) => r).join(', ')} (${tokens.length} tokens).`)
}
