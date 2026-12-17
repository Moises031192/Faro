import { useState } from 'react'
import {
  IconArrowBackUp,
  IconCalendarEvent,
  IconCalendarX,
  IconCircleCheck,
  IconClock,
  IconMapPin,
  IconStethoscope,
  IconUser,
} from '@tabler/icons-react'
import { Badge, Button, Card } from '../components'

export const titulo = 'Citas'

type Cita = {
  id: number
  especialidad: string
  profesional: string
  fecha: string
  hora: string
  lugar: string
  cancelada: boolean
}

/** Citas de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const CITAS: Cita[] = [
  {
    id: 1,
    especialidad: 'Medicina general',
    profesional: 'Dra. Lucía Ortega',
    fecha: 'Martes, 12 de enero',
    hora: '09:30',
    lugar: 'Centro de salud Las Acacias · Consulta 4',
    cancelada: false,
  },
  {
    id: 2,
    especialidad: 'Análisis de sangre',
    profesional: 'Enfermería',
    fecha: 'Jueves, 21 de enero',
    hora: '08:15',
    lugar: 'Centro de salud Las Acacias · Extracciones',
    cancelada: false,
  },
  {
    id: 3,
    especialidad: 'Oftalmología',
    profesional: 'Dr. Andrés Vidal',
    fecha: 'Lunes, 8 de febrero',
    hora: '17:00',
    lugar: 'Hospital del Norte · Planta 2',
    cancelada: false,
  },
]

/**
 * Estilo propio del botón «Cancelar cita», distinto del resto de botones:
 *
 * - Color: el rojo #e11d48 que se pidió para esta acción, con un tono algo más
 *   oscuro al pasar el ratón y al pulsar. El signo «!» del final hace que
 *   estas clases ganen siempre a las de la variante `danger` del Button.
 * - Esquinas: el Button ya usa `rounded-full`, que es el máximo posible
 *   (extremos en semicírculo). No se puede redondear más, así que se mantiene.
 */
const ESTILO_CANCELAR =
  'bg-[#e11d48]! hover:bg-[#be123c]! active:bg-[#9f1239]! outline-[#e11d48]!'

function Dato({
  icono: Icono,
  children,
}: {
  icono: typeof IconClock
  children: string
}) {
  return (
    <li className="flex items-center gap-2 text-sm text-gray-600">
      <Icono
        size={16}
        stroke={1.8}
        className="shrink-0 text-gray-400"
        aria-hidden="true"
      />
      {children}
    </li>
  )
}

function TarjetaCita({
  cita,
  onCancelar,
  onRecuperar,
}: {
  cita: Cita
  onCancelar: () => void
  onRecuperar: () => void
}) {
  const [confirmando, setConfirmando] = useState(false)

  return (
    <Card
      icon={IconStethoscope}
      title={cita.especialidad}
      description={cita.fecha}
      className={cita.cancelada ? 'opacity-75' : undefined}
      action={
        cita.cancelada ? (
          <Badge variant="neutral" icon={IconCalendarX}>
            Cancelada
          </Badge>
        ) : (
          <Badge variant="success" icon={IconCircleCheck}>
            Confirmada
          </Badge>
        )
      }
      footer={
        cita.cancelada ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-gray-600">
              Has cancelado esta cita. El hueco queda libre para otra persona.
            </p>
            <Button
              variant="ghost"
              size="sm"
              iconLeft={IconArrowBackUp}
              onClick={onRecuperar}
            >
              Deshacer
            </Button>
          </div>
        ) : confirmando ? (
          <div
            role="alertdialog"
            aria-label={`Confirmar cancelación de ${cita.especialidad}`}
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-sm font-medium text-gray-800">
              ¿Seguro que quieres cancelar esta cita?
            </p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirmando(false)}
              >
                No, mantenerla
              </Button>
              <Button
                variant="danger"
                size="sm"
                iconLeft={IconCalendarX}
                className={ESTILO_CANCELAR}
                onClick={() => {
                  setConfirmando(false)
                  onCancelar()
                }}
              >
                Sí, cancelar
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex justify-end">
            <Button
              variant="danger"
              size="sm"
              iconLeft={IconCalendarX}
              className={ESTILO_CANCELAR}
              onClick={() => setConfirmando(true)}
            >
              Cancelar cita
            </Button>
          </div>
        )
      }
    >
      <ul className="space-y-2">
        <Dato icono={IconClock}>{cita.hora}</Dato>
        <Dato icono={IconUser}>{cita.profesional}</Dato>
        <Dato icono={IconMapPin}>{cita.lugar}</Dato>
      </ul>
    </Card>
  )
}

export default function Citas() {
  const [citas, setCitas] = useState<Cita[]>(CITAS)

  const pendientes = citas.filter((cita) => !cita.cancelada).length

  function marcar(id: number, cancelada: boolean) {
    setCitas((previas) =>
      previas.map((cita) => (cita.id === id ? { ...cita, cancelada } : cita)),
    )
  }

  return (
    <div>
      <header className="pb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">Citas</h1>
          <Badge variant="info" icon={IconCalendarEvent}>
            {pendientes === 1 ? '1 próxima' : `${pendientes} próximas`}
          </Badge>
        </div>
        <p className="mt-2 max-w-2xl text-base text-gray-600">
          Tus próximas citas. Si no puedes ir a alguna, cancélala para que el
          hueco quede libre para otra persona.
        </p>
      </header>

      <div className="space-y-4">
        {citas.map((cita) => (
          <TarjetaCita
            key={cita.id}
            cita={cita}
            onCancelar={() => marcar(cita.id, true)}
            onRecuperar={() => marcar(cita.id, false)}
          />
        ))}
      </div>
    </div>
  )
}
