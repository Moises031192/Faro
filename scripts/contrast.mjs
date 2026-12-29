// Comprueba el contraste de los colores de Faro DS.
//
// Lee las reglas de tokens/contrast-pairs.json, genera todas las parejas (color de
// delante + fondo) con su contraste (scripts/contrast-lib.mjs) y lo guarda en
// docs/contraste.md.
//
// Uso:
//   npm run contrast             escribe docs/contraste.md
//   npm run contrast -- --check  solo comprueba que docs/contraste.md está al día
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { calcularParejas } from './contrast-lib.mjs'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const enRaiz = (...p) => path.join(raiz, ...p)
const soloComprobar = process.argv.includes('--check')
const SALIDA = 'docs/contraste.md'

const tokensJson = JSON.parse(await readFile(enRaiz('tokens/tokens.json'), 'utf8'))
const reglasJson = JSON.parse(await readFile(enRaiz('tokens/contrast-pairs.json'), 'utf8'))

const { colores, parejas, errores } = calcularParejas(tokensJson, reglasJson)
const grupos = reglasJson.groups

if (errores.length > 0) {
  console.error(`✗ Hay problemas en tokens/contrast-pairs.json:\n  ${errores.join('\n  ')}`)
  process.exit(1)
}

/* ---------- docs/contraste.md ---------- */

// Se trunca, no se redondea: 2,996:1 no llega a 3:1 y no debe verse como «3,00».
const num = (n) => (Math.floor(n * 100) / 100).toFixed(2).replace('.', ',')
const minimo = (n) => `${String(n).replace('.', ',')}:1`
const TIPO = { text: 'texto', ui: 'interfaz' }
const fila = (p) =>
  `| \`${p.fg}\` | \`${p.bg}\` | ${colores.get(p.fg).hex} sobre ${colores.get(p.bg).hex} | ${num(p.ratio)}:1 | ${minimo(p.regla.min)} | ${p.pasa ? '✓' : '✗'} |`
const CABECERA = '| Delante | Fondo | Colores | Contraste | Mínimo | Pasa |\n| --- | --- | --- | --- | --- | --- |'

const fallan = parejas.filter((p) => !p.pasa)

const resumen = reglasJson.rules
  .map((r) => {
    const suyas = parejas.filter((p) => p.regla === r)
    const mal = suyas.filter((p) => !p.pasa).length
    return `| ${r.name} | ${TIPO[r.kind]} | ${minimo(r.min)} | ${suyas.length} | ${mal} |`
  })
  .join('\n')

const grupoMd = Object.entries(grupos)
  .map(([nombre, g]) => `- **\`${nombre}\`**: ${g.$description}\n  ${g.tokens.map((t) => `\`${t}\``).join(', ')}.`)
  .join('\n')

const detalle = reglasJson.rules
  .map((r) => {
    const suyas = parejas.filter((p) => p.regla === r)
    const exclusiones = r.foreground.exclude?.length ? ` salvo \`${r.foreground.exclude.join('`, `')}\`` : ''
    return `### ${r.name}\n\nColores de delante: \`${r.foreground.match}\`${exclusiones}. Fondos: grupo \`${r.background}\`. Mínimo ${minimo(r.min)}.\n\n${CABECERA}\n${suyas.map(fila).join('\n')}`
  })
  .join('\n\n')

const md = `# Contraste de los colores

<!--
Archivo generado por scripts/contrast.mjs a partir de tokens/contrast-pairs.json y
tokens/tokens.json. No lo edites a mano: cambia las reglas o los tokens y ejecuta
«npm run contrast».
-->

Esta página comprueba que los colores semantic de [\`tokens/tokens.json\`](../tokens/tokens.json)
tienen contraste suficiente con los fondos en los que se usan. Las reglas están en
[\`tokens/contrast-pairs.json\`](../tokens/contrast-pairs.json) y los mínimos son los de
la regla 1 de [la guía de accesibilidad](accesibilidad.md): **4,5:1 para texto** y
**3:1 para iconos, bordes y anillo de foco**.

Las reglas no enumeran parejas: cruzan un patrón de nombres (por ejemplo, «todo
\`color.text\` que no sea inverted») con un grupo de fondos. Un color nuevo entra solo
en su regla por su nombre, y un fondo nuevo solo hay que añadirlo a su grupo. Si un
fondo no está en ningún grupo, el script falla.

## Resumen

**${parejas.length} parejas, ${fallan.length} no llegan al mínimo.**

| Regla | Tipo | Mínimo | Parejas | No pasan |
| --- | --- | --- | --- | --- |
${resumen}

## Grupos de fondos

${grupoMd}

## Parejas que no pasan

${fallan.length === 0 ? 'Ninguna.' : `${CABECERA}\n${fallan.map(fila).join('\n')}`}

## Todas las parejas

${detalle}
`

if (soloComprobar) {
  const actual = await readFile(enRaiz(SALIDA), 'utf8').catch(() => null)
  if (actual !== md) {
    console.error(`✗ ${SALIDA} no está al día. Ejecuta «npm run contrast».`)
    process.exit(1)
  }
  console.log(`✓ ${SALIDA} está al día: ${parejas.length} parejas, ${fallan.length} no pasan.`)
} else {
  await writeFile(enRaiz(SALIDA), md)
  console.log(`✓ Generado ${SALIDA}: ${parejas.length} parejas, ${fallan.length} no pasan.`)
  for (const p of fallan) {
    console.log(`  ✗ ${p.fg} sobre ${p.bg}: ${num(p.ratio)}:1 (mínimo ${minimo(p.regla.min)})`)
  }
}
