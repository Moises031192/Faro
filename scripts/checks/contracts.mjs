// Check contracts: cada componente tiene su contrato y el código lo cumple
// (AGENTS.md, regla crítica 3).
//
//   - Tiene contrato en contracts/ y está exportado en src/components/index.ts.
//   - El contrato cumple contracts/contract.schema.json: ni le falta un campo obligatorio,
//     ni tiene uno que el esquema no conoce, ni un valor que no acepta.
//   - Cada prop no heredada del contrato está en el código, con los mismos valores fijos, y
//     al revés: el código no declara props que el contrato no cuenta.
//   - Cada token del contrato existe en tokens/tokens.json, y el código no usa ninguno que
//     el contrato no nombre.
//   - Tiene su test de lógica.
//
// Uso: node scripts/checks/contracts.mjs
import { readdirSync } from 'node:fs'
import Ajv2020 from 'ajv/dist/2020.js'
import ts from 'typescript'
import { aplanar } from '../tokens-lib.mjs'
import {
  componentes, enRaiz, existe, fuenteDe, leerJson, propsDelCodigo, siEsElPrincipal, typescript,
  valoresDelTexto, valoresDelTipo,
} from './lib.mjs'
import { clasesDeTokens, tokensDelCodigo } from './raw-values.mjs'

const ESQUEMA = 'contract.schema.json'

/** Un error del validador, en palabras. */
function explicar(e) {
  const donde = e.instancePath ? `en ${e.instancePath.slice(1).replaceAll('/', '.')}` : 'en la raíz'
  switch (e.keyword) {
    case 'required': return `falta el campo obligatorio «${e.params.missingProperty}» ${donde}`
    case 'additionalProperties': return `el campo «${e.params.additionalProperty}» ${donde} no está en el esquema`
    case 'enum': return `el valor ${donde} no se acepta; tiene que ser ${e.params.allowedValues.join(' o ')}`
    case 'type': return `el valor ${donde} tiene que ser de tipo ${[e.params.type].flat().join(' o ')}`
    case 'pattern': return `el texto ${donde} no tiene la forma que pide el esquema (${e.params.pattern})`
    case 'minLength': return `el texto ${donde} está vacío`
    case 'minItems': return `la lista ${donde} necesita al menos ${e.params.limit}`
    case 'uniqueItems': return `la lista ${donde} tiene un elemento repetido`
    case 'not': return `sobra un campo ${donde} (where solo va con scope specific)`
    default: return `${donde}: ${e.message}`
  }
}

/** Los nombres que exporta de verdad (no solo como tipo) el índice de Faro DS. */
function exportadosEnElIndice() {
  const { checker } = typescript()
  const modulo = checker.getSymbolAtLocation(fuenteDe('src/components/index.ts'))
  return new Set(
    checker.getExportsOfModule(modulo)
      .filter((s) => {
        const real = s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s
        return real.flags & ts.SymbolFlags.Value
      })
      .map((s) => s.name),
  )
}

/**
 * Las reglas que se le pueden pasar a un contrato sin mirar el código: devuelve una función que
 * da [{ mensaje, error?, token? }]. `error` es el del validador. Lo usan el check y el servidor MCP.
 */
export function revisorDeContratos() {
  const validar = new Ajv2020({ allErrors: true, strict: false, verbose: true }).compile(leerJson(`contracts/${ESQUEMA}`))
  const tokens = new Set(aplanar(leerJson('tokens/tokens.json')).map((t) => t.ruta))
  return {
    esquema: (contrato) =>
      // «if» solo repite lo que ya dicen los demás errores.
      validar(contrato) ? [] : validar.errors.filter((e) => e.keyword !== 'if').map((error) => ({ error, mensaje: `${explicar(error)}.` })),
    tokens: (contrato) =>
      (Array.isArray(contrato.tokens) ? contrato.tokens : [])
        .filter((token) => !tokens.has(token))
        .map((token) => ({ token, mensaje: `el token «${token}» del contrato no existe en tokens/tokens.json.` })),
  }
}

export async function comprobar() {
  const fallos = []
  const revisor = revisorDeContratos()
  const exportados = exportadosEnElIndice()
  const clases = clasesDeTokens()

  for (const c of componentes) {
    const fallo = (mensaje) => fallos.push({ componente: c.nombre, mensaje })

    if (!exportados.has(c.nombre)) fallo('no está exportado en src/components/index.ts.')
    if (!existe(c.test)) fallo(`no tiene su test de lógica (${c.test}).`)
    if (!existe(c.contrato)) {
      fallo(`no tiene contrato (${c.contrato}).`)
      continue
    }

    let contrato
    try {
      contrato = leerJson(c.contrato)
    } catch (e) {
      fallo(`${c.contrato} no es un JSON válido: ${e.message}`)
      continue
    }
    for (const { mensaje } of revisor.esquema(contrato)) fallo(`${c.contrato}: ${mensaje}`)
    if (contrato.name !== c.nombre) fallo(`${c.contrato}: name es «${contrato.name}» y el componente se llama «${c.nombre}».`)
    if (contrato.file !== c.archivo) fallo(`${c.contrato}: file es «${contrato.file}» y el archivo es «${c.archivo}».`)

    const props = Array.isArray(contrato.props) ? contrato.props : []
    const delCodigo = propsDelCodigo(c)
    if (!delCodigo) {
      fallo(`${c.archivo} no exporta el tipo ${c.nombre}Props.`)
    } else {
      for (const prop of props.filter((p) => !p.inherited)) {
        const suya = delCodigo.get(prop.name)
        if (!suya) {
          fallo(`la prop «${prop.name}» está en el contrato y no en el código.`)
          continue
        }
        const enContrato = valoresDelTexto(prop.type ?? '')
        const enCodigo = valoresDelTipo(suya.tipo)
        if (enContrato && enCodigo && enContrato.toSorted().join() !== enCodigo.toSorted().join()) {
          fallo(`«${prop.name}» acepta ${enContrato.join(', ')} en el contrato y ${enCodigo.join(', ')} en el código.`)
        }
      }
      for (const [nombre, { propia }] of delCodigo) {
        if (propia && !props.some((p) => p.name === nombre)) fallo(`la prop «${nombre}» está en el código y no en el contrato.`)
      }
    }

    const declarados = Array.isArray(contrato.tokens) ? contrato.tokens : []
    for (const { mensaje } of revisor.tokens(contrato)) fallo(mensaje)
    for (const token of tokensDelCodigo(c, clases)) {
      if (token.startsWith('component.') && !declarados.includes(token)) fallo(`el código usa el token «${token}» y el contrato no lo nombra.`)
    }
  }

  for (const f of readdirSync(enRaiz('contracts')).filter((x) => x.endsWith('.json') && x !== ESQUEMA)) {
    if (!componentes.some((c) => c.contrato === `contracts/${f}`)) fallos.push({ mensaje: `contracts/${f} no es de ningún componente de src/components/.` })
  }

  return {
    id: 'contracts',
    titulo: 'Contratos',
    resumen: `${componentes.length} componentes comparados con su contrato: ${fallos.length} fallos.`,
    fallos,
    avisos: [],
  }
}

await siEsElPrincipal(import.meta.url, comprobar)
