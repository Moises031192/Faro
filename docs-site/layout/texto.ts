// Lo que se saca del texto de una página: su título, sus apartados y sus enlaces. Lo usan la web
// y el generador (docs-site/mdx.ts), para que un mismo título dé siempre la misma dirección.

/** «Cuándo usarlo y cuándo no» → «cuándo-usarlo-y-cuándo-no», como hace GitHub. */
export const idDe = (titulo: string) =>
  titulo
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s/g, '-')

/** Sin los trozos de código, donde un «#» no es un título. */
const sinCodigo = (texto: string) => texto.replace(/^```[\s\S]*?^```/gm, '')

/** El título de una página: su «# …» o, en la de un componente, el nombre del componente. */
export const tituloDe = (texto: string): string =>
  /^# (.+)$/m.exec(sinCodigo(texto))?.[1].trim() ?? /<DelContrato componente="(\w+)" campo="purpose" \/>/.exec(texto)?.[1] ?? 'Sin título'

/** El primer párrafo debajo del título, sin las marcas de Markdown. */
export const entradaDe = (texto: string): string | undefined =>
  /^# .+\n+([^\n#<{-][^\n]*(?:\n[^\n]+)*)/m
    .exec(sinCodigo(texto))?.[1]
    .replace(/\s+/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*]/g, '')

/** Sus «## …». */
export const apartadosDe = (texto: string) => [...sinCodigo(texto).matchAll(/^## (.+)$/gm)].map((m) => m[1].trim())

/** «docs-site/paginas/tokens/primitivos.mdx» → «/tokens/primitivos/». */
export const rutaDe = (archivo: string) => `/${archivo.replace(/^.*?paginas\//, '').replace(/(?:^|\/)index\.mdx$|\.mdx$/, '')}/`.replace(/\/+/g, '/')

export const tituloDePestana = (ruta: string, titulo: string) => (ruta === '/' ? 'Faro DS' : `${titulo} · Faro DS`)
