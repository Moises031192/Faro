// Check raw-values: ningún valor visual escrito a mano (AGENTS.md, regla crítica 1).
//
//   - En src/components/ (también en las historias) y en src/App.tsx: ni colores
//     hexadecimales, ni medidas entre corchetes, ni colores de la paleta de Tailwind.
//   - En el código de cada componente: toda clase sale de un token de componente. Se
//     libran las que solo colocan las piezas (flex, w-full…), porque no pintan nada.
//   - En src/screens/: ningún componente de Faro DS con el aspecto cambiado desde fuera,
//     como <Button className="bg-red-500">.
//
// Uso: node scripts/checks/raw-values.mjs
import { readdirSync } from 'node:fs'
import ts from 'typescript'
import { aplanar, entradasDeTema, nombreDeClase } from '../tokens-lib.mjs'
import {
  componentes, contratoDe, enRaiz, esJsx, fuenteDe, importadosDelDs, leerJson, pantallas, recorrer,
  siEsElPrincipal, sitio, typescript,
} from './lib.mjs'

/* ---------- Valores a mano, en cualquier texto del código ---------- */

const PALETA =
  /(?:^|[\s:!])-?(?:bg|text|border(?:-[trblxyse])?|outline|ring(?:-offset)?|shadow|inset-shadow|fill|stroke|accent|caret|decoration|divide|placeholder|from|via|to)-(?:(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|taupe|mauve|mist|olive)-\d{2,3}|white|black)(?:\/\S+)?(?=\s|$)/g
const HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g
const MEDIDA = /\S*\[[^\]\s]*\d(?:px|rem|em|vh|vw|%|ch)[^\]\s]*\]\S*/g

export function valoresAMano(texto) {
  return [
    ...(texto.match(PALETA) ?? []).map((v) => ({ valor: v.trim().replace(/^[:!]/, ''), que: 'es un color de la paleta de Tailwind' })),
    ...(texto.match(HEX) ?? []).map((valor) => ({ valor, que: 'es un color escrito a mano' })),
    ...(texto.match(MEDIDA) ?? []).map((valor) => ({ valor, que: 'es una medida escrita a mano' })),
  ]
}

/** Los trozos de texto del código (sin comentarios ni tipos). */
function textos(fuente) {
  const lista = []
  recorrer(fuente, (n) => {
    if (ts.isStringLiteralLike(n) || n.kind === ts.SyntaxKind.TemplateHead || n.kind === ts.SyntaxKind.TemplateMiddle || n.kind === ts.SyntaxKind.TemplateTail) {
      lista.push(n)
    }
  })
  return lista
}

/* ---------- De dónde sale cada clase ---------- */

/**
 * Todos los textos que puede llegar a valer una expresión de className. Sigue las
 * constantes (VARIANTES[variant]), las funciones (colores(checked)) y las condiciones,
 * y se para en lo que llega de fuera (las props).
 */
export function textosDeClase(expresion, vistos = new Set()) {
  const { checker } = typescript()
  if (!expresion || vistos.has(expresion)) return []
  vistos.add(expresion)
  const seguir = (e) => textosDeClase(e, vistos)
  const e = expresion

  if (ts.isStringLiteralLike(e)) return [e]
  if (ts.isTemplateExpression(e)) return [e.head, ...e.templateSpans.flatMap((s) => [...seguir(s.expression), s.literal])]
  if (ts.isJsxExpression(e) || ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isSatisfiesExpression(e)) return seguir(e.expression)
  if (ts.isConditionalExpression(e)) return [...seguir(e.whenTrue), ...seguir(e.whenFalse)]
  if (ts.isBinaryExpression(e)) {
    // De «a && b» solo cuenta b: a es la condición.
    return e.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken ? seguir(e.right) : [...seguir(e.left), ...seguir(e.right)]
  }
  if (ts.isObjectLiteralExpression(e)) return e.properties.flatMap((p) => (ts.isPropertyAssignment(p) ? seguir(p.initializer) : []))
  if (ts.isArrayLiteralExpression(e)) return e.elements.flatMap(seguir)
  if (ts.isElementAccessExpression(e) || ts.isPropertyAccessExpression(e)) return seguir(e.expression)
  if (ts.isCallExpression(e)) {
    // De cn(…) o de [..].join(' ') cuentan los argumentos; de una función del archivo, lo que devuelve.
    if (ts.isPropertyAccessExpression(e.expression)) return seguir(e.expression.expression)
    const devuelto = e.expression.getText() === 'cn' ? [] : seguir(e.expression)
    return [...devuelto, ...e.arguments.flatMap(seguir)]
  }
  if (ts.isArrowFunction(e) || ts.isFunctionExpression(e) || ts.isFunctionDeclaration(e)) {
    if (e.body && !ts.isBlock(e.body)) return seguir(e.body)
    const devueltos = []
    if (e.body) recorrer(e.body, (n) => ts.isReturnStatement(n) && n.expression && devueltos.push(n.expression))
    return devueltos.flatMap(seguir)
  }
  if (ts.isIdentifier(e)) {
    let simbolo = checker.getSymbolAtLocation(e)
    if (simbolo && simbolo.flags & ts.SymbolFlags.Alias) simbolo = checker.getAliasedSymbol(simbolo)
    return (simbolo?.declarations ?? []).flatMap((d) => {
      if (d.getSourceFile().fileName.includes('node_modules')) return []
      if (ts.isVariableDeclaration(d)) return seguir(d.initializer)
      if (ts.isFunctionDeclaration(d)) return seguir(d)
      // const { pista } = colores(…): vale lo que haya en la función.
      if (ts.isBindingElement(d) && ts.isVariableDeclaration(d.parent.parent)) return seguir(d.parent.parent.initializer)
      return []
    })
  }
  return []
}

export const atributo = (elemento, nombre) =>
  elemento.attributes.properties.find((a) => ts.isJsxAttribute(a) && a.name.getText() === nombre)

/** Cada clase que usa un elemento, con el sitio donde está escrita. */
export const clasesDe = (elemento) =>
  textosDeClase(atributo(elemento, 'className')?.initializer).flatMap((nodo) =>
    nodo.text.split(/\s+/).filter(Boolean).map((clase) => ({ clase, nodo })),
  )

/** «hover:bg-x» → «bg-x». Los dos puntos dentro de corchetes no separan. */
export const sinPrefijos = (clase) => clase.split(/:(?![^[]*\])/).at(-1).replace(/^!|!$/g, '')

/* ---------- Qué clases valen en un componente ---------- */

// Solo colocan las piezas o dicen cómo se comportan. Ninguna lleva una medida, salvo el
// cero y «todo el espacio».
export const COLOCAN = [
  /^(inline-)?(flex|grid|block)$|^inline$|^hidden$|^contents$|^group$|^peer$/,
  /^flex-(1|auto|none|row|col|wrap|nowrap)(-reverse)?$|^(shrink|grow)(-0)?$/,
  /^(items|justify|content|self|place)-[a-z]+(-[a-z]+)?$/,
  /^(static|relative|absolute|fixed|sticky|isolate)$|^(inset|top|right|bottom|left)(-[xy])?-(0|full|auto)$/,
  /^(w|h|size|min-w|min-h|max-w|max-h)-(0|full|none|auto|fit|min|max|screen)$/,
  /^m[trblxy]?-(0|auto)$|^p[trblxy]?-0$/,
  /^overflow(-[xy])?-[a-z]+$|^resize(-[xy]|-none)?$|^object-[a-z]+$/,
  /^(sr-only|not-sr-only|truncate|select-none|pointer-events-(none|auto)|cursor-[a-z-]+)$/,
  /^text-(left|center|right|start|end|wrap|nowrap|balance|pretty)$|^whitespace-[a-z-]+$|^break-[a-z]+$/,
  /^(transition(-[a-z]+)?|animate-spin|outline-none|opacity-(0|100)|appearance-none)$/,
  /^(bg|border|text)-(transparent|current|inherit)$/,
]

export const UTILIDADES = {
  '--color-': ['bg', 'text', 'border', 'border-t', 'border-r', 'border-b', 'border-l', 'border-x', 'border-y', 'outline', 'ring', 'fill', 'stroke', 'divide', 'placeholder', 'caret', 'accent'],
  '--shadow-': ['shadow'],
  '--font-weight-': ['font'],
  '--text-': ['text'],
  '--leading-': ['leading'],
  '--stroke-width-': ['stroke'],
  '--container-': ['max-w', 'min-w', 'w'],
  '--radius-': ['rounded', 'rounded-t', 'rounded-b', 'rounded-l', 'rounded-r', 'rounded-tl', 'rounded-tr', 'rounded-bl', 'rounded-br'],
  '--border-width-': ['border', 'border-t', 'border-r', 'border-b', 'border-l', 'border-x', 'border-y'],
  '--outline-width-': ['outline'],
  '--outline-offset-': ['outline-offset'],
  '--spacing-': ['p', 'px', 'py', 'pt', 'pr', 'pb', 'pl', 'm', 'mx', 'my', 'mt', 'mr', 'mb', 'ml', 'gap', 'gap-x', 'gap-y', 'space-x', 'space-y', 'h', 'w', 'size', 'min-h', 'min-w', 'max-h', 'max-w', 'inset', 'top', 'right', 'bottom', 'left'],
}

/** Todas las clases posibles de los tokens: clase → ruta del token. */
export function clasesDeTokens() {
  const mapa = new Map()
  for (const token of aplanar(leerJson('tokens/tokens.json'))) {
    const nombre = nombreDeClase(token.ruta)
    for (const { variable } of entradasDeTema(token)) {
      const espacio = Object.keys(UTILIDADES).find((e) => variable === `${e}${nombre}`)
      for (const utilidad of UTILIDADES[espacio] ?? []) mapa.set(`${utilidad}-${nombre}`, token.ruta)
    }
  }
  return mapa
}

/** Los tokens que usa de verdad el código de un componente. */
export function tokensDelCodigo(componente, clases = clasesDeTokens()) {
  const usados = new Set()
  const rutas = new Set(clases.values())
  recorrer(fuenteDe(componente.archivo), (n) => {
    if (!esJsx(n)) return
    for (const { clase } of clasesDe(n)) {
      const ruta = clases.get(sinPrefijos(clase).replace(/^-/, ''))
      if (!ruta) continue
      usados.add(ruta)
      // Una clase de letra pone también su altura de renglón y su grosor, si los tiene.
      for (const otro of ['line-height', 'font-weight']) {
        const vecino = ruta.replace('.font-size.', `.${otro}.`)
        if (vecino !== ruta && rutas.has(vecino)) usados.add(vecino)
      }
    }
  })
  return [...usados].sort()
}

/* ---------- Qué clases valen en un componente del DS usado en una pantalla ---------- */

// Desde una pantalla solo se coloca: márgenes, ancho y posición (ADR-001, principio 2,
// regla 5, y «mayExtendLocally» de los contratos). El alto y los rellenos son del componente.
const SOLO_COLOCAN_FUERA = [
  /^-?m[trblxy]?-/, /^(w|min-w|max-w)-/, /^(self|justify-self|order|col|row|shrink|grow|basis)(-|$)/, /^flex-(1|auto|none)$/,
  /^(relative|absolute|sticky|fixed|static)$/, /^-?(inset|top|right|bottom|left|z)-/, /^(hidden|block|sr-only)$/,
]

/* ---------- Las reglas, archivo a archivo ---------- */

// Cada una devuelve [{ mensaje, nodo, valor }]: las usan el check y el servidor MCP.

/** 1. Valores a mano en cualquier texto del código. */
export const valoresEscritosEn = (fuente) =>
  textos(fuente).flatMap((nodo) => valoresAMano(nodo.text).map(({ valor, que }) => ({ valor, nodo, mensaje: `«${valor}» ${que} (${sitio(nodo)}).` })))

/** 2. En el código de un componente, clases que no salen de un token de componente. */
export function clasesSinTokenDeComponente(fuente, { clases = clasesDeTokens(), excepciones = [] } = {}) {
  const lista = []
  recorrer(fuente, (n) => {
    if (!esJsx(n)) return
    for (const { clase, nodo } of clasesDe(n)) {
      const limpia = sinPrefijos(clase)
      if (COLOCAN.some((r) => r.test(limpia)) || valoresAMano(clase).length > 0) continue
      const ruta = clases.get(limpia.replace(/^-/, ''))
      if (ruta?.startsWith('component.')) continue
      if (excepciones.some((motivo) => motivo.split(/[\s,.;«»()]+/).includes(clase))) continue
      lista.push({
        valor: clase,
        nodo,
        mensaje: ruta
          ? `«${clase}» sale de ${ruta}, que no es un token de componente (${sitio(nodo)}).`
          : `«${clase}» no sale de ningún token (${sitio(nodo)}).`,
      })
    }
    lista.push(...atributosAMano(n))
  })
  return lista
}

/** style siempre es un valor a mano; size y stroke, solo si son un número suelto (iconos). */
export function atributosAMano(elemento) {
  return ['style', 'size', 'stroke'].flatMap((nombre) => {
    const a = atributo(elemento, nombre)
    const numero = a?.initializer && ts.isJsxExpression(a.initializer) && a.initializer.expression && ts.isNumericLiteral(a.initializer.expression)
    if (!a || (nombre !== 'style' && !numero)) return []
    return [{ valor: a.getText(), nodo: a, mensaje: `«${a.getText()}» es un valor escrito a mano (${sitio(a)}).` }]
  })
}

/** 3. En una pantalla, componentes de Faro DS con el aspecto cambiado desde fuera. */
export function aspectosCambiados(fuente, delDs = importadosDelDs(fuente)) {
  const lista = []
  recorrer(fuente, (n) => {
    if (!esJsx(n) || !delDs.has(n.tagName.getText())) return
    const etiqueta = n.tagName.getText()
    for (const { clase, nodo } of clasesDe(n)) {
      const mano = valoresAMano(clase).length > 0
      if (!mano && SOLO_COLOCAN_FUERA.some((r) => r.test(sinPrefijos(clase)))) continue
      lista.push({ valor: clase, nodo, mensaje: `<${etiqueta}> lleva «${clase}», que le cambia el aspecto (${sitio(nodo)}).` })
    }
    const estilo = atributo(n, 'style')
    if (estilo) lista.push({ valor: 'style', nodo: estilo, mensaje: `<${etiqueta}> lleva style, que le cambia el aspecto (${sitio(estilo)}).` })
  })
  return lista
}

/* ---------- El check ---------- */

export async function comprobar() {
  const fallos = []
  const vistos = new Set()
  const fallo = (dueno, mensaje) => {
    const clave = `${dueno.componente ?? dueno.pantalla ?? ''}|${mensaje}`
    if (!vistos.has(clave)) fallos.push({ ...dueno, mensaje })
    vistos.add(clave)
  }

  // 1. Valores a mano.
  const deComponentes = readdirSync(enRaiz('src/components')).filter((f) => /\.tsx?$/.test(f) && !f.includes('.test.'))
  for (const archivo of [...deComponentes.map((f) => `src/components/${f}`), 'src/App.tsx']) {
    const componente = componentes.find((c) => c.archivo === archivo || c.historias === archivo)?.nombre
    for (const { mensaje } of valoresEscritosEn(fuenteDe(archivo))) fallo({ componente }, mensaje)
  }

  // 2. Las clases de cada componente.
  const clases = clasesDeTokens()
  for (const c of componentes) {
    // Una excepción aprobada en el contrato nombra la clase exacta en su motivo.
    const excepciones = (contratoDe(c)?.exceptions ?? []).map((e) => e.reason)
    for (const { mensaje } of clasesSinTokenDeComponente(fuenteDe(c.archivo), { clases, excepciones })) fallo({ componente: c.nombre }, mensaje)
  }

  // 3. Las pantallas.
  for (const p of pantallas) {
    for (const { mensaje } of aspectosCambiados(fuenteDe(p.archivo))) fallo({ pantalla: p.nombre }, mensaje)
  }

  return {
    id: 'raw-values',
    titulo: 'Sin valores escritos a mano',
    resumen: `${componentes.length} componentes, ${pantallas.length} pantallas y src/App.tsx revisados: ${fallos.length} fallos.`,
    fallos,
    avisos: [],
  }
}

await siEsElPrincipal(import.meta.url, comprobar)
