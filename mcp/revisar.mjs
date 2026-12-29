// Lo que hay detrás de faro_validate_snippet y faro_validate_contract. Las reglas son las de
// scripts/checks/, que aquí solo se llaman, y las de docs/accesibilidad.md que se ven en el código.
// Se ejecuta en un proceso nuevo por llamada (mcp/leer.mjs), así que siempre usa las de ahora.
//
// Cada problema: { rule, severity, line, message, fix }. Un «error» hay que arreglarlo antes de
// entregar el código; un «warning» hay que mirarlo.
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import { calcularParejas, contraste, sinMinimo } from '../scripts/contrast-lib.mjs'
import { aplanar } from '../scripts/tokens-lib.mjs'
import { revisorDeContratos } from '../scripts/checks/contracts.mjs'
import { anadirCodigo, componentes, contratoDe, esJsx, fuenteDe, lineaDe, propsDelCodigo, recorrer, typescript, valoresDelTexto } from '../scripts/checks/lib.mjs'
import { importaciones, motivo } from '../scripts/checks/librerias.mjs'
import { opcionesDelContrato, problemasDeProp } from '../scripts/checks/prop-map.mjs'
import {
  aspectosCambiados, atributo, atributosAMano, clasesDe, clasesDeTokens, clasesSinTokenDeComponente, COLOCAN, sinPrefijos, UTILIDADES,
  valoresAMano, valoresEscritosEn,
} from '../scripts/checks/raw-values.mjs'
import { contestar, leer, leerJson, PAQUETE } from './leer.mjs'

const tokensJson = leerJson('tokens/tokens.json')
const tokens = new Map(aplanar(tokensJson).map((t) => [t.ruta, t]))
const clases = clasesDeTokens()

/** Los nombres de las reglas de docs/accesibilidad.md: 1 → «accesibilidad 1. Contraste». */
const reglasA11y = new Map([...leer('docs/accesibilidad.md').matchAll(/^## (\d+)\. (.+)$/gm)].map((m) => [Number(m[1]), `accesibilidad · ${m[1]}. ${m[2]}`]))

/** «{a.b}» → el token del final de la cadena de alias. */
function origenDe(ruta) {
  const valor = tokens.get(ruta)?.valor
  return typeof valor === 'string' && valor.startsWith('{') ? origenDe(valor.slice(1, -1)) : ruta
}
/** El token semantic que hay detrás de otro, sin «semantic.»: color.background.error.subtle. */
function semanticoDe(ruta) {
  for (let r = ruta; r; ) {
    if (r.startsWith('semantic.')) return r.slice('semantic.'.length)
    const valor = tokens.get(r)?.valor
    r = typeof valor === 'string' && valor.startsWith('{') ? valor.slice(1, -1) : null
  }
  return null
}

/* ---------- Leer JSX ---------- */

const esPropio = (nombre) => /^[a-z]/.test(nombre)
const nombreDeEtiqueta = (n) => n.tagName.getText()
const hijosDe = (n) => (ts.isJsxOpeningElement(n) ? n.parent.children : [])
const tieneSpread = (n) => n.attributes.properties.some(ts.isJsxSpreadAttribute)

/** El valor de un atributo si está escrito: texto, número o true. undefined si se calcula. */
function valorEscrito(a) {
  if (!a) return undefined
  if (!a.initializer) return true
  const e = ts.isJsxExpression(a.initializer) ? a.initializer.expression : a.initializer
  if (!e) return undefined
  if (ts.isStringLiteralLike(e)) return e.text
  if (ts.isNumericLiteral(e)) return Number(e.text)
  if (ts.isPrefixUnaryExpression(e) && e.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(e.operand)) return -Number(e.operand.text)
  if (e.kind === ts.SyntaxKind.TrueKeyword) return true
  if (e.kind === ts.SyntaxKind.FalseKeyword) return false
  return undefined
}
/** Los valores escritos que puede tomar un atributo, con las dos ramas de una condición. */
function valoresPosibles(a) {
  const de = (e) => {
    if (!e) return []
    if (ts.isParenthesizedExpression(e) || ts.isAsExpression(e)) return de(e.expression)
    if (ts.isConditionalExpression(e)) return [...de(e.whenTrue), ...de(e.whenFalse)]
    return ts.isStringLiteralLike(e) || ts.isNumericLiteral(e) ? [e.text] : []
  }
  return de(a.initializer && ts.isJsxExpression(a.initializer) ? a.initializer.expression : a.initializer)
}
/** Si un atributo de texto está puesto y no está vacío. */
const lleva = (n, nombre) => {
  const a = atributo(n, nombre)
  const valor = valorEscrito(a)
  return Boolean(a) && (typeof valor === 'string' ? valor.trim() !== '' : valor !== true)
}
const oculto = (n) => [true, 'true'].includes(valorEscrito(atributo(n, 'aria-hidden')))
const conNombreAria = (n) => lleva(n, 'aria-label') || lleva(n, 'aria-labelledby')

/* ---------- El código que se revisa ---------- */

const SIN_NADA = 0
const NO_SE_SABE = 1
const CON_TEXTO = 2

/** Monta el trozo en el programa de TypeScript. Un trozo de JSX suelto se envuelve sin mover sus líneas. */
function montar(code, archivo) {
  const errores = (texto) => {
    anadirCodigo(archivo, texto)
    return typescript().programa.getSyntacticDiagnostics(fuenteDe(archivo))
  }
  const primero = errores(code)
  if (primero.length === 0) return null
  if (errores(`export const Fragmento = () => <>${code}\n</>`).length === 0) return null
  errores(code)
  const [e] = primero
  return { line: fuenteDe(archivo).getLineAndCharacterOfPosition(e.start ?? 0).line + 1, message: ts.flattenDiagnosticMessageText(e.messageText, ' ') }
}

function revisarCodigo({ code, kind, project = null }) {
  const archivo = kind === 'component' ? 'src/components/FragmentoSinGuardar.tsx' : 'src/screens/FragmentoSinGuardar.tsx'
  const problemas = []
  const apuntar = (rule, donde, message, fix, severity = 'error') => {
    const line = typeof donde === 'number' ? donde : lineaDe(donde)
    if (!problemas.some((p) => p.line === line && p.message === message)) problemas.push({ rule, severity, line, message, fix })
  }

  const roto = montar(code, archivo)
  if (roto) {
    apuntar('código', roto.line, `No se puede leer el código: ${roto.message}`, 'Pasa un archivo entero o un trozo de JSX completo, con todas sus etiquetas cerradas.')
    return { valid: false, problems: problemas }
  }

  const fuente = fuenteDe(archivo)
  const elementos = []
  recorrer(fuente, (n) => esJsx(n) && elementos.push(n))

  // Qué es cada nombre: de dónde se importa y qué se declara en el propio trozo.
  const importado = new Map()
  const declarado = new Set()
  recorrer(fuente, (n) => {
    if (ts.isImportDeclaration(n)) {
      const { name, namedBindings } = n.importClause ?? {}
      const origen = n.moduleSpecifier.text
      if (name) importado.set(name.text, { origen, original: name.text })
      if (namedBindings && ts.isNamedImports(namedBindings)) {
        for (const e of namedBindings.elements) importado.set(e.name.text, { origen, original: (e.propertyName ?? e.name).text })
      }
    } else if ((ts.isFunctionDeclaration(n) || ts.isVariableDeclaration(n) || ts.isClassDeclaration(n) || ts.isBindingElement(n) || ts.isParameter(n)) && n.name && ts.isIdentifier(n.name)) {
      declarado.add(n.name.text)
    }
  })
  const delPaquete = (origen) => origen === PAQUETE
  // En otro proyecto, «@/components» son los suyos: los de Faro DS solo vienen del paquete.
  const deFaro = (origen) => (project ? delPaquete(origen) : /^@\/components(?:\/|$)|(?:^|\/)components(?:\/|$)|^\.\/[A-Z]/.test(origen))
  const delDs = new Map()
  // Un trozo puede venir sin sus import: un nombre de Faro DS que nadie más declara es el de Faro DS.
  for (const c of componentes) if (!importado.has(c.nombre) && !declarado.has(c.nombre)) delDs.set(c.nombre, c)
  for (const [local, { origen, original }] of importado) {
    const c = deFaro(origen) && componentes.find((x) => x.nombre === original)
    if (c) delDs.set(local, c)
  }
  const esIcono = (n) => {
    const nombre = nombreDeEtiqueta(n)
    if (nombre === 'svg' || importado.get(nombre)?.origen === '@tabler/icons-react') return true
    return /^Icon[A-Z]/.test(nombre) && !importado.has(nombre) && !declarado.has(nombre)
  }

  valores()
  imports()
  props()
  nombresAccesibles()
  imagenes()
  encabezados()
  teclado()
  colores()

  problemas.sort((a, b) => a.line - b.line)
  return { valid: !problemas.some((p) => p.severity === 'error'), problems: problemas }

  /* ---------- Valores a mano (check raw-values) ---------- */

  function valores() {
    const REGLA = 'raw-values'
    // Los checks acaban sus mensajes con el archivo y la línea, que aquí ya van aparte.
    const limpio = (mensaje) => mensaje.replace(/ \([^()]*FragmentoSinGuardar\.tsx:\d+\)/, '')
    const cambiados = kind === 'component' ? [] : aspectosCambiados(fuente, delDs)
    for (const { mensaje, nodo } of cambiados) {
      apuntar(REGLA, nodo, limpio(mensaje), 'Quítalo. Desde una pantalla solo se coloca un componente (márgenes, ancho y posición); su aspecto se elige con sus props (faro_get_contracts).')
    }
    const yaDicho = (valor, nodo) => cambiados.some((c) => c.nodo === nodo && c.valor.includes(valor))
    for (const { mensaje, nodo, valor } of valoresEscritosEn(fuente)) {
      if (!yaDicho(valor, nodo)) apuntar(REGLA, nodo, limpio(mensaje), sustituto(valor))
    }

    if (kind === 'component') {
      // Las excepciones aprobadas del contrato, si el trozo es de un componente que ya existe.
      const excepciones = componentes.filter((c) => declarado.has(c.nombre)).flatMap((c) => (contratoDe(c)?.exceptions ?? []).map((e) => e.reason))
      for (const { mensaje, nodo } of clasesSinTokenDeComponente(fuente, { clases, excepciones })) {
        apuntar(REGLA, nodo, limpio(mensaje), ts.isJsxAttribute(nodo) ? sinAtributo(nodo) : 'Usa la clase de un token de este componente (component.…). Búscala con faro_search_tokens; si no existe, el token nuevo lo aprueba una persona.')
      }
      return
    }
    for (const n of elementos) {
      if (delDs.has(nombreDeEtiqueta(n))) continue
      for (const { mensaje, nodo } of atributosAMano(n)) apuntar(REGLA, nodo, limpio(mensaje), sinAtributo(nodo))
      for (const { clase, nodo } of clasesDe(n)) {
        if (pintaSinToken(clase)) apuntar(REGLA, nodo, `«${clase}» no sale de ningún token.`, sustituto(clase))
      }
    }
  }

  /* ---------- De dónde se importa (check librerias y src/components/index.ts) ---------- */

  function imports() {
    const instaladas = dependenciasDe(project)
    for (const { origen, linea } of importaciones(archivo, code)) {
      const porQue = motivo(archivo, origen)
      const paquete = /^(@[^/]+\/)?[^/]+/.exec(origen)[0]
      if (porQue) apuntar('librerias', linea, `Se ${porQue}.`, 'Usa un componente de Faro DS (faro_list_components). Si falta uno, propónlo: los aprueba una persona.')
      else if (instaladas && !/^(?:@\/|[.~#/]|node:|virtual:)/.test(origen) && !(paquete in instaladas)) {
        apuntar('librerias', linea, `Se importa «${origen}», que no está en package.json.`, 'Faro DS no usa librerías de componentes ni dependencias nuevas sin aprobar. Hazlo con lo que ya hay.', project ? 'warning' : 'error')
      }
    }
    recorrer(fuente, (n) => {
      if (!ts.isImportDeclaration(n) || !(project ? delPaquete(n.moduleSpecifier.text) : /^@\/components$|(?:^|\/)components$/.test(n.moduleSpecifier.text))) return
      const { namedBindings } = n.importClause ?? {}
      if (!namedBindings || !ts.isNamedImports(namedBindings)) return
      const exportados = new Set([...leer('src/components/index.ts').matchAll(/export (?:type )?\{([^}]+)\}/g)].flatMap((m) => m[1].split(',').map((x) => x.trim())))
      for (const e of namedBindings.elements) {
        const nombre = (e.propertyName ?? e.name).text
        if (!exportados.has(nombre)) apuntar('contracts', e, `Faro DS no tiene «${nombre}».`, `Los componentes que hay son ${componentes.map((c) => c.nombre).join(', ')}. No te inventes uno: si falta, propónlo.`)
      }
    })
    for (const n of elementos) {
      const nombre = nombreDeEtiqueta(n)
      if (esPropio(nombre) || nombre.includes('.') || nombre === 'Fragment' || delDs.has(nombre) || importado.has(nombre) || declarado.has(nombre) || esIcono(n)) continue
      apuntar('contracts', n, `No se sabe de dónde sale <${nombre}>: ni se importa ni es de Faro DS.`, `Impórtalo o usa uno de Faro DS: ${componentes.map((c) => c.nombre).join(', ')}.`, 'warning')
    }
  }

  /* ---------- Props (checks prop-map y contracts) ---------- */

  function props() {
    // Las de los componentes de Faro DS que usa.
    for (const n of elementos) {
      const c = delDs.get(nombreDeEtiqueta(n))
      const contrato = c && contratoDe(c)
      if (!contrato) continue
      const delContrato = new Map(contrato.props.map((p) => [p.name, p]))
      const enElCodigo = propsDelCodigo(c) ?? new Map()
      const suyas = contrato.props.map((p) => p.name).join(', ')
      for (const a of n.attributes.properties.filter(ts.isJsxAttribute)) {
        const nombre = a.name.getText()
        const prop = delContrato.get(nombre)
        if (prop) {
          revisarValor(c, prop, a)
          continue
        }
        if (nombre === 'key' || nombre === 'ref' || nombre.startsWith('data-')) continue
        if (enElCodigo.has(nombre)) {
          // Los aria-* que no nombra el contrato son atributos de HTML corrientes.
          if (!nombre.startsWith('aria-')) apuntar('contracts', a, `«${nombre}» no está en el contrato de ${c.nombre}: la acepta solo por ser un atributo de HTML.`, `Comprueba que hace falta. Las props de su contrato son ${suyas}.`, 'warning')
          continue
        }
        const [prohibida] = problemasDeProp(nombre)
        const buena = prohibida?.correcto
        apuntar(
          prohibida ? 'prop-map' : 'contracts',
          a,
          `<${c.nombre}> no tiene la prop «${nombre}»${prohibida ? `: ${prohibida.mensaje}` : ', que no está en su contrato.'}`,
          delContrato.has(buena) ? `Cámbiala por «${buena}».` : `Quítala. Las props de ${c.nombre} son ${suyas}.`,
        )
      }
      if (tieneSpread(n)) continue
      for (const p of contrato.props.filter((x) => x.required)) {
        const esta = p.name === 'children' ? Boolean(atributo(n, 'children')) || contenido(hijosDe(n)) > SIN_NADA : Boolean(atributo(n, p.name))
        if (!esta) apuntar('contracts', n, `A <${c.nombre}> le falta «${p.name}», que es obligatoria.`, `Añádela: ${p.description}`)
      }
    }

    // Las que declara el propio trozo. Los checks solo las miran en los componentes.
    const gravedad = kind === 'component' ? 'error' : 'warning'
    const { checker } = typescript()
    const vistas = new Set()
    const declarada = (nombre, nodo, tipo) => {
      if (vistas.has(nodo)) return
      vistas.add(nodo)
      for (const { mensaje, correcto } of problemasDeProp(nombre, opcionesDelContrato({ name: nombre, type: tipo }))) {
        apuntar('prop-map', nodo, `En las props que declaras, ${mensaje}`, correcto ? `Usa «${correcto}» (faro_get_prop_map).` : 'Usa un nombre de docs/prop-map.md (faro_get_prop_map). Uno nuevo lo aprueba una persona.', gravedad)
      }
    }
    recorrer(fuente, (n) => {
      if ((ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) && /Props$/.test(n.name.text)) {
        recorrer(n, (m) => ts.isPropertySignature(m) && declarada(m.name.getText().replace(/^['"]|['"]$/g, ''), m, m.type?.getText() ?? ''))
      }
      const nombre = ts.isFunctionDeclaration(n) ? n.name?.text : (ts.isArrowFunction(n) || ts.isFunctionExpression(n)) && ts.isVariableDeclaration(n.parent) ? n.parent.name.getText() : null
      if (!nombre || !/^[A-Z]/.test(nombre) || !n.parameters[0]) return
      for (const p of checker.getPropertiesOfType(checker.getTypeAtLocation(n.parameters[0]))) {
        const aqui = p.declarations?.find((d) => d.getSourceFile() === fuente && ts.isPropertySignature(d))
        if (aqui) declarada(p.name, aqui, aqui.type?.getText() ?? '')
      }
    })
  }

  function revisarValor(c, prop, a) {
    const inicial = a.initializer && ts.isJsxExpression(a.initializer) ? a.initializer.expression : a.initializer
    if (prop.type === 'TablerIcon') {
      if (!inicial || ts.isStringLiteralLike(inicial) || ts.isJsxElement(inicial) || ts.isJsxSelfClosingElement(inicial)) {
        apuntar('prop-map', a, `«${prop.name}» de <${c.nombre}> recibe el icono como componente, no como texto ni ya dibujado.`, `Pásalo así: ${prop.name}={IconPlus}, con el icono importado de @tabler/icons-react.`)
      }
      return
    }
    const acepta = valoresDelTexto(prop.type)
    if (!acepta) return
    for (const valor of valoresPosibles(a)) {
      if (acepta.includes(valor)) continue
      const correcto = prop.name === 'variant' && problemasDeProp('variant', { valores: [valor] })[0]?.correcto
      apuntar(correcto ? 'prop-map' : 'contracts', a, `«${valor}» no es un valor de «${prop.name}» en <${c.nombre}>.`, `${acepta.includes(correcto) ? `Usa «${correcto}». ` : ''}Los que acepta son ${acepta.join(', ')}.`)
    }
  }

  /* ---------- Nombre accesible (docs/accesibilidad.md, regla 3) ---------- */

  /** Si lo que hay dentro de algo le da nombre: nada, texto o no se puede saber. */
  function contenido(hijos) {
    return Math.max(SIN_NADA, ...hijos.map(deNodo))
  }
  function deNodo(n) {
    if (!n) return SIN_NADA
    if (ts.isJsxText(n)) return n.text.trim() ? CON_TEXTO : SIN_NADA
    if (ts.isJsxExpression(n) || ts.isParenthesizedExpression(n)) return deNodo(n.expression)
    if (ts.isStringLiteralLike(n)) return n.text.trim() ? CON_TEXTO : SIN_NADA
    if (ts.isNumericLiteral(n) || ts.isTemplateExpression(n)) return CON_TEXTO
    if (n.kind === ts.SyntaxKind.NullKeyword || n.kind === ts.SyntaxKind.TrueKeyword || n.kind === ts.SyntaxKind.FalseKeyword || n.getText() === 'undefined') return SIN_NADA
    if (ts.isConditionalExpression(n)) return Math.max(deNodo(n.whenTrue), deNodo(n.whenFalse))
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) return deNodo(n.right)
    if (ts.isJsxFragment(n)) return contenido([...n.children])
    if (ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n)) {
      const e = ts.isJsxElement(n) ? n.openingElement : n
      if (oculto(e)) return SIN_NADA
      if (conNombreAria(e) || (nombreDeEtiqueta(e) === 'img' && lleva(e, 'alt'))) return CON_TEXTO
      const dentro = contenido([...hijosDe(e)])
      if (dentro > SIN_NADA) return dentro
      if (tieneSpread(e)) return NO_SE_SABE
      return esPropio(nombreDeEtiqueta(e)) || esIcono(e) ? SIN_NADA : NO_SE_SABE
    }
    return NO_SE_SABE
  }

  function nombresAccesibles() {
    const REGLA = reglasA11y.get(3)
    const etiquetas = elementos.filter((n) => nombreDeEtiqueta(n) === 'label').flatMap((n) => atributo(n, 'htmlFor')?.initializer?.getText() ?? [])
    for (const n of elementos) {
      const etiqueta = nombreDeEtiqueta(n)
      const c = delDs.get(etiqueta)
      if (tieneSpread(n)) continue
      const role = valorEscrito(atributo(n, 'role'))
      const esBoton = etiqueta === 'button' || (etiqueta === 'a' && atributo(n, 'href')) || role === 'button' || role === 'link' || c?.nombre === 'Button'
      if (esBoton && !conNombreAria(n) && !atributo(n, 'children') && contenido([...hijosDe(n)]) === SIN_NADA) {
        const que = etiqueta === 'a' || role === 'link' ? 'El enlace' : 'El botón'
        apuntar(REGLA, n, `${que} no tiene texto ni aria-label: el lector de pantalla no puede decir qué hace.`, 'Ponle un texto o, si es solo un icono, un aria-label que diga qué hace: aria-label="Borrar nota".')
      }

      const conEtiqueta = c && contratoDe(c)?.props.find((p) => p.name === 'label')
      if (conEtiqueta && !conEtiqueta.required) {
        if (!lleva(n, 'label') && !conNombreAria(n)) {
          apuntar(REGLA, n, `<${etiqueta}> no tiene label${atributo(n, 'placeholder') ? ': el placeholder no cuenta, porque desaparece al escribir' : ''}.`, 'Añade label="…" con lo que pide el campo. Solo si no hay sitio para verla, usa aria-label.')
        } else if (lleva(n, 'label') && conNombreAria(n)) {
          apuntar(REGLA, n, `<${etiqueta}> lleva label y aria-label a la vez.`, 'Deja solo label: es la que se ve y la que se lee.')
        }
      }
      const tipo = valorEscrito(atributo(n, 'type'))
      const esCampo = etiqueta === 'select' || etiqueta === 'textarea' || (etiqueta === 'input' && !['hidden', 'submit', 'reset', 'button', 'image'].includes(tipo))
      if (esCampo && !conNombreAria(n)) {
        const id = atributo(n, 'id')?.initializer?.getText()
        const envuelto = antepasados(n).some((p) => nombreDeEtiqueta(p) === 'label')
        if (!envuelto && !(id && etiquetas.includes(id))) {
          const mejor = componentes.find((x) => x.nombre.toLowerCase() === etiqueta)?.nombre
          apuntar(REGLA, n, `<${etiqueta}> no tiene label${atributo(n, 'placeholder') ? ': el placeholder no cuenta, porque desaparece al escribir' : ''}.`, mejor ? `Usa <${mejor} label="…" />, de Faro DS, que une la etiqueta al campo.` : 'Únele una <label htmlFor="…"> con el mismo id que el campo.')
        }
      }
    }
  }

  /** Los elementos que contienen a otro, del más cercano al más lejano. */
  function antepasados(n) {
    const lista = []
    for (let p = ts.isJsxOpeningElement(n) ? n.parent.parent : n.parent; p; p = p.parent) if (ts.isJsxElement(p) && p.openingElement !== n) lista.push(p.openingElement)
    return lista
  }

  /* ---------- Imágenes e iconos (regla 4) ---------- */

  function imagenes() {
    const REGLA = reglasA11y.get(4)
    for (const n of elementos) {
      if (tieneSpread(n) || oculto(n) || antepasados(n).some(oculto)) continue
      if (nombreDeEtiqueta(n) === 'img') {
        const alt = valorEscrito(atributo(n, 'alt'))
        if (!atributo(n, 'alt') && !conNombreAria(n)) apuntar(REGLA, n, 'La imagen no tiene alt.', 'Si cuenta algo, dilo con palabras en alt="…". Si es decorativa, pon alt="".')
        else if (typeof alt === 'string' && /\.(?:png|jpe?g|svg|webp|gif|avif)$/i.test(alt.trim())) apuntar(REGLA, n, `El alt «${alt}» es el nombre de un archivo.`, 'Di con palabras lo que cuenta la imagen, como «Glucosa en ayunas de los últimos seis meses: estable».')
        continue
      }
      if (valorEscrito(atributo(n, 'role')) === 'img' && !conNombreAria(n)) {
        apuntar(REGLA, n, 'Lleva role="img" y no tiene nombre.', 'Añade aria-label="…" con lo que cuenta el dibujo.')
        continue
      }
      if (!esIcono(n) || conNombreAria(n)) continue
      if (nombreDeEtiqueta(n) === 'svg' && hijosDe(n).some((h) => ts.isJsxElement(h) && nombreDeEtiqueta(h.openingElement) === 'title')) continue
      const [padre] = antepasados(n)
      const junto = padre ? contenido([...hijosDe(padre)]) : SIN_NADA
      const enBoton = [n, ...antepasados(n)].some((p) => /^(?:button|a)$/.test(nombreDeEtiqueta(p)) || delDs.get(nombreDeEtiqueta(p))?.nombre === 'Button')
      if (junto > SIN_NADA) apuntar(REGLA, n, `<${nombreDeEtiqueta(n)}> acompaña a otro contenido y no está oculto al lector de pantalla.`, 'Si el texto de al lado ya dice lo mismo, añade aria-hidden="true". Si no, un aria-label.')
      // En un botón sin nombre ya se ha dicho que falta el aria-label.
      else if (!enBoton) apuntar(REGLA, n, `<${nombreDeEtiqueta(n)}> va solo y no tiene texto alternativo.`, 'Añade aria-label="…" con lo que significa o, si solo decora, aria-hidden="true".')
    }
  }

  /* ---------- Encabezados (regla 4) ---------- */

  function encabezados() {
    const REGLA = reglasA11y.get(4)
    /** El nivel de un encabezado, o null si no lo es. undefined: se calcula. */
    const nivelDe = (n) => {
      const etiqueta = nombreDeEtiqueta(n)
      const nativo = /^h([1-6])$/.exec(etiqueta)
      if (nativo) return Number(nativo[1])
      const nivel = delDs.has(etiqueta) && contratoDe(delDs.get(etiqueta))?.props.find((p) => p.name === 'headingLevel')
      if (!nivel || !atributo(n, 'title')) return null
      const a = atributo(n, 'headingLevel')
      return a ? valorEscrito(a) : nivel.default
    }
    const mirar = (n, estado, raizDeFuncion) => {
      if (!n) return estado
      // Otro componente tiene su propio orden: no se sabe dónde se va a poner.
      if (n !== raizDeFuncion && esComponente(n)) return estado
      if (ts.isConditionalExpression(n)) {
        const si = mirar(n.whenTrue, estado, raizDeFuncion)
        const no = mirar(n.whenFalse, estado, raizDeFuncion)
        return { ultimo: no.ultimo === estado.ultimo ? si.ultimo : no.ultimo, unos: Math.max(si.unos, no.unos), hay: si.hay || no.hay }
      }
      // Cada return es una pantalla distinta.
      if (ts.isReturnStatement(n)) {
        const suyo = seguir(n, { ...estado, ultimo: null, unos: 0 }, raizDeFuncion)
        return { ...suyo, unos: Math.max(suyo.unos, estado.unos) }
      }
      let actual = estado
      if (esJsx(n)) {
        const nivel = nivelDe(n)
        if (nivel === undefined) actual = { ...actual, ultimo: null, hay: true }
        else if (nivel !== null) {
          if (actual.ultimo !== null && nivel > actual.ultimo + 1) {
            const enCard = !esPropio(nombreDeEtiqueta(n))
            apuntar(REGLA, n, `Los encabezados saltan de h${actual.ultimo} a h${nivel}.`, enCard ? `Pon headingLevel={${actual.ultimo + 1}} en <${nombreDeEtiqueta(n)}>: el tamaño de la letra no cambia.` : `Usa <h${actual.ultimo + 1}>. El nivel depende de la estructura; el tamaño lo da el token de letra.`)
          }
          if (nivel === 1 && actual.unos > 0) apuntar(REGLA, n, 'Hay más de un h1.', 'Deja un solo h1 por pantalla, el de su título, y baja los demás a h2.')
          actual = { ultimo: nivel, unos: actual.unos + (nivel === 1 ? 1 : 0), hay: true }
        }
      }
      return seguir(n, actual, raizDeFuncion)
    }
    const seguir = (n, estado, raizDeFuncion) => {
      let actual = estado
      ts.forEachChild(n, (hijo) => void (actual = mirar(hijo, actual, raizDeFuncion)))
      return actual
    }
    const inicio = { ultimo: null, unos: 0, hay: false }
    mirar(fuente, inicio, fuente)
    recorrer(fuente, (n) => {
      if (!esComponente(n)) return
      const { unos, hay } = mirar(n, inicio, n)
      const esLaPantalla = kind === 'screen' && n.modifiers?.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword)
      if (esLaPantalla && hay && unos === 0) apuntar(REGLA, n, 'La pantalla tiene encabezados y ningún h1.', 'Pon un h1 con el título de la pantalla, si no lo pone ya quien la contiene.', 'warning')
    })
  }
  function esComponente(n) {
    if (ts.isFunctionDeclaration(n)) return /^[A-Z]/.test(n.name?.text ?? 'X')
    return (ts.isArrowFunction(n) || ts.isFunctionExpression(n)) && ts.isVariableDeclaration(n.parent) && /^[A-Z]/.test(n.parent.name.getText())
  }

  /* ---------- Teclado y foco visible (regla 2) ---------- */

  function teclado() {
    const REGLA = reglasA11y.get(2)
    const partes = (clase) => clase.split(/:(?![^[]*\])/)
    const quita = (clase) => /^outline-(?:none|hidden|0)$/.test(sinPrefijos(clase))
    const pintaFoco = (clase) => /focus/.test(partes(clase).slice(0, -1).join(':')) && !quita(clase) && /^(?:outline|ring|shadow|border)-/.test(sinPrefijos(clase)) && !/-(?:none|0)$/.test(clase)
    for (const n of elementos) {
      const etiqueta = nombreDeEtiqueta(n)
      const suyas = clasesDe(n)
      const quitada = suyas.find(({ clase }) => quita(clase))
      const enfocable = !esPropio(etiqueta) || /^(?:a|button|input|select|textarea|summary)$/.test(etiqueta) || (atributo(n, 'tabIndex') && valorEscrito(atributo(n, 'tabIndex')) !== -1)
      if (quitada && enfocable) {
        // El anillo lo puede dibujar el propio elemento o la caja que lo contiene, como en Input.
        const loPinta = suyas.some(({ clase }) => pintaFoco(clase)) || antepasados(n).some((p) => clasesDe(p).some(({ clase }) => pintaFoco(clase)))
        if (!loPinta) apuntar(REGLA, quitada.nodo, `«${quitada.clase}» quita el anillo de foco y nada lo sustituye: con el teclado no se ve dónde se está.`, 'Quita esa clase. Los componentes de Faro DS ya llevan su anillo doble.')
      }
      const estilo = atributo(n, 'style')
      if (estilo && /outline(?:Style|Width)?:\s*(?:['"`](?:none|0)|0)/.test(estilo.getText())) apuntar(REGLA, estilo, 'El style quita el anillo de foco.', 'Quita outline del style: el foco tiene que verse siempre.')
      for (const { clase, nodo } of suyas) {
        if (partes(clase).slice(0, -1).includes('focus') && pintaFoco(clase)) apuntar(REGLA, nodo, `«${clase}» enseña el anillo también al hacer clic.`, `Usa focus-visible: en vez de focus: («${clase.replace(/(^|:)focus:/, '$1focus-visible:')}»).`)
      }
      const orden = valorEscrito(atributo(n, 'tabIndex'))
      if (Number(orden) > 0) apuntar(REGLA, n, `tabIndex={${orden}} cambia el orden del tabulador.`, 'Quítalo y coloca el elemento en el código en el orden en que se lee.')
      if (atributo(n, 'onClick') && esPropio(etiqueta) && !/^(?:a|button|input|select|textarea|summary|label|option|dialog)$/.test(etiqueta) && !tieneSpread(n)) {
        if (!(atributo(n, 'role') && atributo(n, 'tabIndex') && atributo(n, 'onKeyDown'))) apuntar(REGLA, n, `<${etiqueta}> lleva onClick: con el teclado no se puede pulsar.`, 'Usa <Button> de Faro DS o, si es una tarjeta entera, <Card interactive>.')
      }
    }
  }

  /* ---------- Contraste (regla 1 y tokens/contrast-pairs.json) ---------- */

  function colores() {
    const REGLA = reglasA11y.get(1)
    const { colores: todos, parejas } = calcularParejas(tokensJson, leerJson('tokens/contrast-pairs.json'))
    const conRegla = new Set(parejas.map((p) => p.fg))

    /** Los colores de un elemento: [{ clase, nodo, estado, papel, color }]. */
    const deElemento = (n) =>
      clasesDe(n).flatMap(({ clase, nodo }) => {
        const limpia = sinPrefijos(clase)
        const papel = /^(bg|text|border)-/.exec(limpia)?.[1]
        const color = papel && clases.has(limpia) && semanticoDe(clases.get(limpia))
        return color && todos.has(color) ? [{ clase, nodo, papel, color, estado: clase.slice(0, clase.length - limpia.length) }] : []
      })
    /** El fondo sobre el que está un elemento: el suyo o el del que lo contiene. null: no se sabe. */
    const fondosHeredados = (n) => {
      for (const p of antepasados(n)) {
        const suyos = deElemento(p).filter((x) => x.papel === 'bg' && x.estado === '')
        if (suyos.length > 0) return suyos
        // Dentro de otro componente el fondo lo pone él.
        if (!esPropio(nombreDeEtiqueta(p))) return null
      }
      return []
    }

    for (const n of elementos) {
      const suyos = deElemento(n)
      const delante = suyos.filter((x) => x.papel !== 'bg')
      const propios = suyos.filter((x) => x.papel === 'bg')
      const heredados = fondosHeredados(n)
      for (const d of delante) {
        if (!conRegla.has(d.color) || sinMinimo(d.color)) continue
        // El borde separa su elemento de lo que hay fuera; el texto va sobre lo que hay dentro.
        let fondos = d.papel === 'text' ? propios : []
        // Lo que se escribe en la misma cadena va junto: así no se mezclan dos variantes.
        const juntos = fondos.filter((f) => f.nodo === d.nodo)
        if (juntos.length > 0) fondos = juntos
        else if (new Set(fondos.filter((f) => f.estado === '').map((f) => f.color)).size > 1) continue
        const enReposo = fondos.filter((f) => f.estado === '')
        if (enReposo.length === 0) fondos = [...fondos, ...(heredados ?? [])]
        // Un color de «hover:» se compara con el fondo de «hover:», si lo hay.
        const deEsteEstado = fondos.filter((f) => f.estado === d.estado)
        const otroTexto = (f) => f.estado !== '' && d.estado === '' && delante.some((x) => x.papel === d.papel && x.estado === f.estado)
        const conEstos = d.estado === '' ? fondos.filter((f) => !otroTexto(f)) : deEsteEstado.length > 0 ? deEsteEstado : fondos.filter((f) => f.estado === '')
        if (new Set(heredados?.map((f) => f.color)).size > 1 && enReposo.length === 0) continue
        for (const f of conEstos) {
          const pareja = parejas.find((p) => p.fg === d.color && p.bg === f.color)
          if (pareja?.pasa || sinMinimo(f.color)) continue
          const cuanto = contraste(todos.get(d.color).hex, todos.get(f.color).hex)
          const numero = `${(Math.floor(cuanto * 100) / 100).toFixed(2).replace('.', ',')}:1`
          const valen = [...new Set(parejas.filter((p) => p.bg === f.color && p.pasa && p.fg.split('.')[1] === d.color.split('.')[1]).map((p) => p.fg))]
          apuntar(
            REGLA,
            d.nodo,
            pareja
              ? `«${d.clase}» sobre «${f.clase}» tiene un contraste de ${numero} y necesita ${String(pareja.regla.min).replace('.', ',')}:1.`
              : `«${d.clase}» no se puede usar sobre «${f.clase}»: esa pareja no está en las reglas de contraste (da ${numero}).`,
            valen.length > 0 ? `Sobre ${f.color} valen ${valen.slice(0, 6).join(', ')}.` : 'Cambia el fondo o el color por una pareja de docs/contraste.md.',
          )
        }
        // En un componente el fondo suele llegar de otra variante o de quien lo contiene.
        if (kind === 'screen' && conEstos.length === 0 && heredados && d.color.endsWith('.inverted')) {
          apuntar(REGLA, d.nodo, `«${d.clase}» es para ir sobre un fondo intenso y aquí no se ve ninguno.`, 'Ponle su fondo intenso (background.<role>.default) o usa el color sin inverted.', 'warning')
        }
      }
    }
  }
}

/** Las dependencias del proyecto en el que se escribe el código. null: no se sabe cuáles son. */
function dependenciasDe(proyecto) {
  if (!proyecto) {
    const { dependencies, devDependencies } = leerJson('package.json')
    return { ...dependencies, ...devDependencies }
  }
  const archivo = path.join(proyecto, 'package.json')
  if (!existsSync(archivo)) return null
  const { dependencies, devDependencies, peerDependencies } = JSON.parse(readFileSync(archivo, 'utf8'))
  return { ...dependencies, ...devDependencies, ...peerDependencies }
}

/* ---------- Clases y valores sin token ---------- */

// Lo que pinta: colores, letra, redondeos, bordes y sombras. Los espacios y los anchos solo
// colocan, y en una pantalla están permitidos (ADR-001, principio 2, regla 5).
const PINTAN = [...new Set(Object.entries(UTILIDADES).filter(([espacio]) => !/^--(?:spacing|container)-$/.test(espacio)).flatMap(([, u]) => u))]
/** Palabras de CSS que no llevan ningún valor: «border-dashed», «bg-cover». */
const SIN_VALOR = /^(?:(?:border|outline)-(?:solid|dashed|dotted|double|none|hidden|collapse|separate)|bg-(?:cover|contain|center|fixed|local|scroll|repeat|no-repeat|none)|(?:rounded|shadow|ring|fill|stroke)-none|outline-(?:none|hidden|0)|text-(?:ellipsis|clip))$/

function pintaSinToken(clase) {
  const limpia = sinPrefijos(clase).replace(/^-/, '')
  if (clases.has(limpia) || COLOCAN.some((r) => r.test(limpia)) || SIN_VALOR.test(limpia) || valoresAMano(clase).length > 0) return false
  // El ancho de lectura sale de content-width, no de un max-w-* de Tailwind elegido a ojo.
  if (/^max-w-(?:\d?x[sl]|sm|md|lg|prose)$/.test(limpia)) return true
  return PINTAN.some((u) => limpia === u || limpia.startsWith(`${u}-`))
}

/** Con qué se cambia un valor escrito a mano: los tokens semantic que ya valen lo mismo. */
function sustituto(valor) {
  const limpia = sinPrefijos(valor)
  const utilidad = /^-?([a-z]+(?:-[trblxy])?)-/.exec(limpia)?.[1]
  const hex = /#[0-9a-f]{3,8}/i.exec(valor)?.[0].toUpperCase()
  const primitivo = `primitive.color.${limpia.replace(/^-?[a-z]+(?:-[a-z]+)*?-(?=[a-z]+(?:-\d+)?(?:\/|$))/, '').replace(/\/.*/, '').replace('-', '.')}`
  const elemento = { bg: 'background', text: 'text', border: 'border', fill: 'icon', stroke: 'icon' }[utilidad?.split('-')[0]]
  const iguales = [...tokens.keys()].filter((ruta) => {
    if (!ruta.startsWith('semantic.color.') || (elemento && ruta.split('.')[2] !== elemento)) return false
    const origen = origenDe(ruta)
    return origen === primitivo || (hex && tokens.get(origen)?.valor.hex?.toUpperCase() === hex)
  })
  const busca = 'Usa la clase de un token según lo que significa: búscala con faro_search_tokens.'
  return iguales.length === 0 ? busca : `${busca} Con ese mismo color están ${iguales.slice(0, 4).join(', ')}.`
}
const sinAtributo = (a) =>
  a.name.getText() === 'style' ? 'Quita style y usa clases de tokens (faro_search_tokens).' : `Quita ${a.name.getText()}: el tamaño y el grosor de un icono salen de sus tokens (icon-size e icon-stroke).`

/* ---------- Contratos ---------- */

function revisarContrato({ contract }) {
  const problems = []
  const apuntar = (rule, field, message, fix, severity = 'error') => problems.push({ rule, severity, field, message, fix })
  const acabar = () => ({ valid: !problems.some((p) => p.severity === 'error'), problems })

  let contrato = contract
  if (typeof contract === 'string') {
    try {
      contrato = JSON.parse(contract)
    } catch (e) {
      apuntar('contracts', null, `No es un JSON válido: ${e.message}`, 'Corrige el JSON y vuelve a pasarlo.')
      return acabar()
    }
  }
  if (contrato === null || typeof contrato !== 'object' || Array.isArray(contrato)) {
    apuntar('contracts', null, 'Un contrato es un objeto.', 'Mira uno que ya exista con faro_get_contracts.')
    return acabar()
  }

  const revisor = revisorDeContratos()
  for (const { error, mensaje } of revisor.esquema(contrato)) {
    const { params, parentSchema, instancePath } = error
    const campos = Object.keys(parentSchema?.properties ?? {})
    const falta = params.missingProperty
    const descripcion = falta ? parentSchema.properties?.[falta]?.description : parentSchema?.description
    const arreglo =
      error.keyword === 'required' ? `Añade «${falta}».`
      : error.keyword === 'additionalProperties' ? `Quita «${params.additionalProperty}».${campos.length > 0 ? ` Los campos que hay son ${campos.join(', ')}.` : ''}`
      : error.keyword === 'enum' ? `Pon uno de estos: ${params.allowedValues.join(', ')}.`
      : error.keyword === 'type' ? `Cámbialo por un valor de tipo ${[params.type].flat().join(' o ')}.`
      : 'Corrige ese campo.'
    apuntar('contracts', [instancePath.slice(1).replaceAll('/', '.'), falta].filter(Boolean).join('.') || null, mensaje[0].toUpperCase() + mensaje.slice(1), [arreglo, descripcion].filter(Boolean).join(' '))
  }

  for (const [i, prop] of (Array.isArray(contrato.props) ? contrato.props : []).entries()) {
    if (typeof prop?.name !== 'string') continue
    for (const { mensaje, correcto } of problemasDeProp(prop.name, opcionesDelContrato(prop))) {
      apuntar('prop-map', `props.${i}`, mensaje[0].toUpperCase() + mensaje.slice(1), correcto ? `Usa «${correcto}».` : 'Usa un nombre de docs/prop-map.md (faro_get_prop_map). Uno nuevo lo aprueba una persona.')
    }
  }

  for (const { token, mensaje } of revisor.tokens(contrato)) {
    // Los que más se parecen: los que empiezan igual.
    const partes = String(token).split('.')
    let parecidos = []
    for (let n = partes.length - 1; n >= 2 && parecidos.length === 0; n--) parecidos = [...tokens.keys()].filter((r) => r.startsWith(`${partes.slice(0, n).join('.')}.`))
    apuntar('contracts', 'tokens', mensaje[0].toUpperCase() + mensaje.slice(1), parecidos.length > 0 ? `Los más parecidos son ${parecidos.slice(0, 6).join(', ')}.` : 'Búscalo con faro_search_tokens. Un token nuevo lo aprueba una persona y se añade antes a tokens/tokens.json.')
  }

  if (typeof contrato.name === 'string') {
    const archivo = `src/components/${contrato.name}.tsx`
    if (contrato.file !== undefined && contrato.file !== archivo) apuntar('contracts', 'file', `file es «${contrato.file}» y el componente se llama «${contrato.name}».`, `Pon «${archivo}».`)
    if (componentes.some((c) => c.nombre === contrato.name)) apuntar('contracts', 'name', `${contrato.name} ya existe.`, 'Si lo estás cambiando, compáralo con el suyo (faro_get_contracts) y pasa npm run checks, que lo compara también con el código. Cambiar un contrato lo aprueba una persona.', 'warning')
  }
  return acabar()
}

await contestar((entrada) => {
  if (entrada.contract !== undefined) return revisarContrato(entrada)
  // Muchos archivos de una vez, para «faro-ds check» (mcp/check.mjs): { files: [{ path, code }] }.
  if (entrada.files) return entrada.files.map(({ path: archivo, code }) => ({ path: archivo, ...revisarCodigo({ code, kind: 'screen', project: entrada.project }) }))
  return revisarCodigo(entrada)
})
