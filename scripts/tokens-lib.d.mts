// Tipos de scripts/tokens-lib.mjs, para poder usarlo desde TypeScript (Storybook).

export type TokenPlano = { ruta: string; tipo: string; valor: unknown; descripcion?: string }
export type EntradaDeTema = { variable: string; valor: string; clase: string; principal?: boolean }

export function aplanar(json: object): TokenPlano[]
export function variableCss(ruta: string): string
export function valorCss(token: { tipo?: string; valor: unknown }): string
export function nombreDeClase(ruta: string): string
export function entradasDeTema(token: TokenPlano): EntradaDeTema[]
export function extrasDeTexto(token: TokenPlano, porRuta: Map<string, TokenPlano>): { variable: string; valor: string }[]
export function clasesPorToken(json: object): Map<string, string>
