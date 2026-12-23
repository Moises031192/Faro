// La muestra visual de un token, pintada con su propia variable de CSS.
import type { CSSProperties } from 'react'
import { IconHeartbeat } from '@tabler/icons-react'
import { variableCss, type TokenPlano } from '../../scripts/tokens-lib.mjs'
import { primitivosDe, tokenDe } from './datos'

/** Lo que mide de verdad un token de medida, en píxeles. */
function pixeles(token: TokenPlano): number {
  const { value, unit } = tokenDe(primitivosDe(token.ruta)[0])?.valor as { value: number; unit: string }
  return unit === 'rem' ? value * 16 : value
}

/** La medida más grande que se dibuja: la del espacio más grande. */
const MAXIMO = pixeles(tokenDe('semantic.space.4xl')!)

export function Muestra({ token }: { token: TokenPlano }) {
  const { ruta, tipo } = token
  const valor = `var(${variableCss(ruta)})`
  const partes = ruta.split('.')
  const es = (nombre: string) => partes.includes(nombre)

  const caja = (style: CSSProperties, clases = 'border-border-width border-border-neutral') => (
    <span aria-hidden="true" className={`block size-size-lg rounded-radius-md ${clases}`} style={style} />
  )
  const letra = (style: CSSProperties) => (
    <span aria-hidden="true" className="block whitespace-nowrap" style={style}>
      Aa
    </span>
  )

  if (tipo === 'color') return caja({ background: valor })
  if (tipo === 'shadow') return caja({ boxShadow: valor }, 'bg-background-neutral')
  if (tipo === 'fontWeight') return letra({ fontWeight: valor })
  if (tipo === 'fontFamily') return letra({ fontFamily: valor })
  if (tipo === 'number') return <IconHeartbeat aria-hidden="true" className="size-icon-size-xl" style={{ strokeWidth: valor }} />
  if (es('font-size')) return letra({ fontSize: valor, lineHeight: 1 })
  if (es('radius')) return caja({ borderRadius: valor }, 'border-border-width-strong border-border-neutral-strong')
  if (es('border-width')) return caja({ borderWidth: valor }, 'border-border-neutral-strong')
  if (pixeles(token) > MAXIMO) return <span className="text-text-neutral-subtle">No cabe a tamaño real</span>
  return <span aria-hidden="true" className="block h-space-lg rounded-radius-none bg-background-neutral-inverted" style={{ width: valor }} />
}
