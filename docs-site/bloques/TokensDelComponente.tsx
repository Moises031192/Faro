// Los tokens de un componente, del suyo al primitivo. Debajo va el texto que explica por qué usa
// cada uno: es lo único que se escribe a mano, porque no está en un solo archivo.
import type { ReactNode } from 'react'
import { apuntaA, claseDe, contratoDe, primitivosDe, tokenDe, valorLegible } from './datos'
import { Muestra } from './Muestra'
import { Pendiente, SinContrato, Tabla } from './Piezas'

export interface TokensDelComponenteProps {
  componente: string
  /** Por qué usa cada token, según las reglas de uso de tokens/README.md. */
  children?: ReactNode
}

/** La ruta sin el nivel, que ya lo dice la columna: «color.brand.700». */
const sinNivel = (ruta: string) => ruta.replace(/^\w+\./, '')

export function TokensDelComponente({ componente, children }: TokensDelComponenteProps) {
  const contrato = contratoDe(componente)
  if (!contrato) return <SinContrato componente={componente} />
  const Rutas = ({ rutas }: { rutas: string[] }) =>
    rutas.length === 0 ? (
      <Pendiente>No está en tokens/tokens.json.</Pendiente>
    ) : (
      rutas.map((ruta) => {
        const token = tokenDe(ruta)
        return (
          <span key={ruta} className="mb-space-xs flex items-center gap-space-sm">
            {token && ruta.startsWith('primitive.') && token.tipo === 'color' && <Muestra token={token} />}
            <span>
              <code>{sinNivel(ruta)}</code>
              {token && ruta.startsWith('primitive.') && (
                <span className="block text-caption text-text-neutral-subtle">{valorLegible(token)}</span>
              )}
            </span>
          </span>
        )
      })
    )
  return (
    <div className="flex flex-col gap-space-lg">
      <Tabla
        nombre={`Tokens de ${componente}`}
        columnas={['Token de componente', 'Token semántico', 'Token primitivo']}
        grupos={[
          {
            filas: contrato.tokens.map((ruta) => {
              const token = tokenDe(ruta)
              return {
                clave: ruta,
                celdas: [
                  <>
                    <code>{sinNivel(ruta)}</code>
                    <code className="block text-caption text-text-neutral-subtle">{claseDe(ruta)}</code>
                  </>,
                  <Rutas key="semantico" rutas={token ? apuntaA(token) : []} />,
                  <Rutas key="primitivo" rutas={primitivosDe(ruta)} />,
                ],
              }
            }),
          },
        ]}
      />
      {children ? (
        <div className="max-w-content-width-lg text-body text-text-neutral">{children}</div>
      ) : (
        <Pendiente>Falta explicar por qué usa cada token.</Pendiente>
      )}
    </div>
  )
}
