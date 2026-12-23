// La anatomía de un componente: el componente en vivo con un número encima de cada parte y la
// tabla de partes de su contrato.
import { useEffect, useRef, useState } from 'react'
import { historiasDe, partesMarcadas, rutaDeHistorias, type Contrato } from './datos'
import { Historia, Pendiente, Tabla, Texto } from './Piezas'

/** Un círculo negro con el borde blanco y el número en blanco. */
function Numero({ children }: { children: number }) {
  return (
    <span className="flex size-size-sm items-center justify-center rounded-radius-full border-border-width-strong border-background-neutral bg-background-neutral-inverted text-caption text-text-neutral-inverted">
      {children}
    </span>
  )
}

interface Marca {
  numero: number
  x: number
  y: number
}

/** Dónde está cada parte dentro del dibujo. Las que no se ven en esta historia no salen. */
function situar(caja: HTMLElement, contrato: Contrato): Marca[] {
  const origen = caja.getBoundingClientRect()
  const marcas: Marca[] = []
  contrato.anatomy.forEach(({ part }, i) => {
    const parte = caja.querySelector(`[data-part="${part}"]`)?.getBoundingClientRect()
    if (!parte || parte.width === 0) return
    const y = parte.top - origen.top
    let x = parte.left - origen.left + parte.width / 2
    // Dos partes pueden empezar en el mismo sitio: el segundo número se aparta del primero.
    const pisa = () => marcas.some((m) => Math.abs(m.x - x) < SEPARACION && Math.abs(m.y - y) < SEPARACION)
    while (pisa()) x += SEPARACION
    marcas.push({ numero: i + 1, x, y })
  })
  return marcas
}
/** Lo que ocupa un número, en píxeles, para saber si dos se pisan. */
const SEPARACION = 24

function Dibujo({ contrato, historia }: { contrato: Contrato; historia: string }) {
  const caja = useRef<HTMLDivElement>(null)
  const [marcas, setMarcas] = useState<Marca[]>([])

  useEffect(() => {
    const elemento = caja.current
    if (!elemento) return
    const medir = () => setMarcas(situar(elemento, contrato))
    // La historia se dibuja después y puede cambiar al tocarla o al estrechar la ventana.
    const cambios = new MutationObserver(medir)
    cambios.observe(elemento, { childList: true, subtree: true, attributes: true })
    const tamano = new ResizeObserver(medir)
    tamano.observe(elemento)
    return () => {
      cambios.disconnect()
      tamano.disconnect()
    }
  }, [contrato])

  return (
    <div className="rounded-radius-lg border-border-width border-border-neutral bg-background-neutral p-space-2xl">
      <div className="relative">
        <div ref={caja}>
          <Historia componente={contrato.name} historia={historia} />
        </div>
        {marcas.map((m) => (
          <span
            key={m.numero}
            aria-hidden="true"
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full"
            style={{ left: m.x, top: m.y }}
          >
            <Numero>{m.numero}</Numero>
          </span>
        ))}
      </div>
    </div>
  )
}

export function Anatomia({ contrato, historia }: { contrato: Contrato; historia: string }) {
  const marcadas = partesMarcadas(contrato)
  const sinMarcar = contrato.anatomy.filter((p) => !marcadas.includes(p)).map((p) => p.part)
  const hayHistoria = historiasDe(contrato.name)?.nombres.includes(historia)

  return (
    <div className="flex flex-col gap-space-lg">
      {marcadas.length > 0 && hayHistoria && <Dibujo contrato={contrato} historia={historia} />}
      {sinMarcar.length > 0 && (
        <Pendiente>
          El dibujo con números: {contrato.file} no marca con data-part dónde está{' '}
          {sinMarcar.length === contrato.anatomy.length ? 'ninguna de sus partes' : sinMarcar.join(', ')}.
        </Pendiente>
      )}
      {!hayHistoria && (
        <Pendiente>
          El componente en vivo: no existe la historia {historia} en {rutaDeHistorias(contrato.name)}.
        </Pendiente>
      )}
      <Tabla
        nombre={`Partes de ${contrato.name}`}
        columnas={['Número', 'Parte', 'Descripción']}
        grupos={[
          {
            filas: contrato.anatomy.map((p, i) => ({
              clave: p.part,
              celdas: [
                <Numero key="numero">{i + 1}</Numero>,
                <code key="parte">{p.part}</code>,
                <>
                  <Texto>{p.description}</Texto>
                  {p.optional && <span className="text-text-neutral-subtle"> Opcional.</span>}
                </>,
              ],
            })),
          },
        ]}
      />
    </div>
  )
}
