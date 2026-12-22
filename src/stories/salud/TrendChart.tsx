// Una línea por fecha. Un solo dato por gráfico: así no hace falta distinguir series por color,
// y todos los gráficos de una fila comparten escala y se comparan de un vistazo.
import { useState, type PointerEvent } from 'react'
import { fecha, fechaCorta, type Punto } from './datos'

// El lienzo del dibujo, en sus propias unidades: no son medidas de la pantalla.
const ANCHO = 320
const ALTO = 140
const IZQUIERDA = 32
const DERECHA = 10
/** Aire entre el eje y el primer punto, para que no pise el número. */
const MARGEN = 8
const ARRIBA = 10
const ABAJO = 24
const PUNTO = 4

const dias = (texto: string) => Date.parse(texto) / 86_400_000

/** Un máximo redondo para el eje: 208 → 250, 20 → 20. */
function techo(maximo: number) {
  if (maximo <= 5) return 5
  const escala = 10 ** Math.floor(Math.log10(maximo))
  return [1, 1.5, 2, 2.5, 5, 10].map((n) => n * escala).find((n) => n >= maximo)!
}

export interface TrendChartProps {
  /** Qué se dibuja: «Contraste», «Fallos de los checks». Es el nombre del gráfico. */
  label: string
  points: Punto[]
  /** El valor más alto del eje. Por defecto, uno redondo que deje ver todos los puntos. */
  max?: number
}

export function TrendChart({ label, points, max }: TrendChartProps) {
  const [elegido, setElegido] = useState<number | null>(null)
  if (points.length === 0) {
    return <p className="text-body text-text-neutral-subtle">Todavía no hay ningún día con este dato.</p>
  }

  const tope = max ?? techo(Math.max(...points.map((p) => p.value)))
  const primero = dias(points[0].date)
  const intervalo = dias(points[points.length - 1].date) - primero
  const x = (p: Punto) =>
    IZQUIERDA + MARGEN + (intervalo === 0 ? 0.5 : (dias(p.date) - primero) / intervalo) * (ANCHO - IZQUIERDA - MARGEN - DERECHA)
  const y = (valor: number) => ARRIBA + (1 - valor / tope) * (ALTO - ARRIBA - ABAJO)
  const ultimo = points[points.length - 1]
  const visto = points[elegido ?? points.length - 1] ?? ultimo

  const buscar = (evento: PointerEvent<SVGSVGElement>) => {
    const caja = evento.currentTarget.getBoundingClientRect()
    const donde = ((evento.clientX - caja.left) / caja.width) * ANCHO
    const distancias = points.map((p) => Math.abs(x(p) - donde))
    setElegido(distancias.indexOf(Math.min(...distancias)))
  }

  return (
    <figure className="max-w-content-width-sm">
      <figcaption className="flex items-baseline justify-between gap-space-sm">
        <span className="text-label text-text-neutral">{label}</span>
        <span className="text-label text-text-neutral">
          {visto.value} <span className="text-caption text-text-neutral-subtle">el {fecha(visto.date)}</span>
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${ANCHO} ${ALTO}`}
        className="mt-space-xs block h-auto w-full"
        role="img"
        aria-label={`${label}, por fecha: ${points.length === 1 ? '' : `de ${points[0].value} el ${fecha(points[0].date)} a `}${ultimo.value} el ${fecha(ultimo.date)}.`}
        onPointerMove={buscar}
        onPointerLeave={() => setElegido(null)}
      >
        {[0, tope / 2, tope].map((valor) => (
          <g key={valor}>
            <line x1={IZQUIERDA} x2={ANCHO - DERECHA} y1={y(valor)} y2={y(valor)} className="stroke-border-neutral" />
            <text x={IZQUIERDA - 6} y={y(valor)} textAnchor="end" dominantBaseline="middle" className="fill-text-neutral-subtle text-caption">
              {valor.toLocaleString('es-ES')}
            </text>
          </g>
        ))}
        <polyline
          points={points.map((p) => `${x(p)},${y(p.value)}`).join(' ')}
          className="fill-none stroke-icon-neutral stroke-icon-stroke"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {points.map((p) => (
          <circle
            key={p.date}
            cx={x(p)}
            cy={y(p.value)}
            r={p === visto && elegido !== null ? PUNTO + 2 : PUNTO}
            className={
              p.reconstructed
                ? 'fill-background-neutral stroke-icon-neutral stroke-icon-stroke'
                : 'fill-icon-neutral stroke-icon-neutral stroke-icon-stroke'
            }
          />
        ))}
        {intervalo > 0 && (
          <text x={IZQUIERDA + MARGEN} y={ALTO - 4} className="fill-text-neutral-subtle text-caption">
            {fechaCorta(points[0].date)}
          </text>
        )}
        <text
          x={intervalo > 0 ? ANCHO - DERECHA : x(ultimo)}
          y={ALTO - 4}
          textAnchor={intervalo > 0 ? 'end' : 'middle'}
          className="fill-text-neutral-subtle text-caption"
        >
          {fechaCorta(ultimo.date)}
        </text>
      </svg>
    </figure>
  )
}
