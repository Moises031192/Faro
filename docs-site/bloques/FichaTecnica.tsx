// El estado de un componente, dónde está y quién lo usa.
import type { ReactNode } from 'react'
import { Badge, Card } from '@/components'
import { metricas as estados } from '@/stories/estado/datos'
import { fecha, frase, metricas as notas } from '@/stories/salud/datos'
import { contratoDe, enlaceAFigma, enlaceAlRepositorio, figmaDe, historiasDe, relacionesDe, STORYBOOK } from './datos'
import { Desplegable, Enlace, Pendiente, SinContrato, Tabla } from './Piezas'

function Detalles({ componente }: { componente: string }) {
  const estado = estados?.components[componente]
  if (!estado) return <Pendiente>No está en metrics/metrics.json. Ejecuta npm run checks.</Pendiente>
  const teclado = notas?.a11y?.components[componente]?.rules.keyboard
  const criterios = [
    ...estado.criteria,
    {
      id: 'keyboard',
      label: 'Teclado',
      // Sin nada que comprobar, la regla no cuenta.
      passed: teclado && teclado.total > 0 ? teclado.passed === teclado.total : null,
      missing: teclado ? teclado.missing : ['Falta el dato en metrics/metrics.json.'],
    },
    { id: 'figma', label: 'Alineación con Figma', ...estado.figma },
  ]
  return (
    <Tabla
      nombre={`Detalles del estado de ${componente}`}
      columnas={['Qué se mira', 'Cómo está', 'Qué falta']}
      grupos={[
        {
          filas: criterios.map((c) => ({
            clave: c.id,
            celdas: [
              c.label,
              c.passed === null ? 'No cuenta' : c.passed ? 'Cumple' : 'No cumple',
              c.missing.length > 0 ? c.missing.map(frase).join(' ') : 'Nada.',
            ],
          })),
        },
      ]}
    />
  )
}

function Relaciones({ componente }: { componente: string }) {
  const relaciones = relacionesDe(componente)
  if (!relaciones) return <Pendiente>No está en docs/relaciones.json. Ejecuta npm run checks.</Pendiente>
  const { uses, usedBy } = relaciones
  const fila = (que: string, usos: typeof uses) => ({
    clave: que,
    celdas: [
      que,
      usos.reduce((total, u) => total + u.times, 0),
      usos.length > 0 ? usos.map((u) => `${u.name} (${u.times})`).join(', ') : 'En ningún sitio.',
    ],
  })
  return (
    <Tabla
      nombre={`Relaciones de ${componente}`}
      columnas={['Relación', 'Veces', 'Dónde']}
      grupos={[
        {
          filas: [
            fila('Se usa en pantallas', usedBy.screens),
            fila('Se usa en otros componentes', usedBy.components),
            {
              clave: 'usa',
              celdas: [
                'Usa por dentro',
                uses.reduce((total, u) => total + u.times, 0),
                uses.length > 0 ? uses.map((u) => `${u.name} (${u.times})`).join(', ') : 'Ningún otro componente.',
              ],
            },
          ],
        },
      ]}
    />
  )
}

function Dato({ nombre, children }: { nombre: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-label">{nombre}</dt>
      <dd className="mt-space-xs break-words">{children}</dd>
    </div>
  )
}

export function FichaTecnica({ componente }: { componente: string }) {
  const contrato = contratoDe(componente)
  if (!contrato) return <SinContrato componente={componente} />
  const estado = estados?.components[componente]
  const figma = figmaDe(componente)
  const historias = historiasDe(componente)
  return (
    <div className="flex flex-col gap-space-xl">
      <Card>
        <dl className="flex flex-col gap-space-lg text-body text-text-neutral">
          <Dato nombre="Estado">
            {/* Un estado de desarrollo no es de salud: va en neutral (ADR-001, principio 5). */}
            {estado && estados ? (
              <>
                <Badge>{estado.status}</Badge>
                <span className="text-text-neutral-subtle"> Calculado el {fecha(estados.generatedAt)}.</span>
              </>
            ) : (
              <Pendiente>No está en metrics/metrics.json.</Pendiente>
            )}
          </Dato>
          <Dato nombre="Figma">
            {figma ? (
              <Enlace href={enlaceAFigma(figma.nodeId)}>{componente} en Figma</Enlace>
            ) : (
              <Pendiente>Todavía no está en figma/components.json.</Pendiente>
            )}
          </Dato>
          <Dato nombre="Código">
            <Enlace href={enlaceAlRepositorio(contrato.file)}>
              <code>{contrato.file}</code>
            </Enlace>
          </Dato>
          <Dato nombre="Storybook">
            {historias ? (
              <Enlace href={`${STORYBOOK}/?path=/docs/${historias.idDeDocs}`}>{componente} en Storybook</Enlace>
            ) : (
              <Pendiente>No tiene historias.</Pendiente>
            )}
          </Dato>
          <Dato nombre="Cómo se importa">
            <code>{contrato.import}</code>
          </Dato>
        </dl>
      </Card>
      <Desplegable titulo="Más detalles del estado">
        <Detalles componente={componente} />
      </Desplegable>
      <Relaciones componente={componente} />
    </div>
  )
}
