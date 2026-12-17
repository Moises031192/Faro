import { useState } from 'react'
import {
  IconCalendarEvent,
  IconCalendarX,
  IconCircleCheck,
  IconMapPin,
  IconStethoscope,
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
    profesional: 'Dra. Laura Ortega',
    fecha: 'Martes, 12 de enero',
    hora: '09:30',
    lugar: 'Centro de salud Las Arenas · Consulta 4',
    cancelada: false,
  },
  {
    id: 2,
    especialidad: 'Análisis de sangre',
    profesional: 'Enfermería',
    fecha: 'Jueves, 21 de enero',
    hora: '08:15',
    lugar: 'Centro de salud Las Arenas · Sala de extracciones',
    cancelada: false,
  },
  {
    id: 3,
    especialidad: 'Oftalmología',
    profesional: 'Dr. Andrés Gil',
    fecha: 'Lunes, 8 de febrero',
    hora: '17:00',
    lugar: 'Hospital del Norte · Planta 2',
    cancelada: false,
  },
]

/**
 * Aspecto del botón de cancelar pedido para esta pantalla: rojo #e11d48.
 * Se apoya en la variante `danger` y sustituye su color. El `!` final obliga
 * a que gane este color frente al rojo de la variante.
 * Las esquinas ya son totalmente redondas (forma de píldora) en todos los
 * botones de Faro DS, así que no se pueden redondear más.
 */
const ROJO_CANCELAR =
  'bg-[#e11d48]! hover:bg-[#be123c]! active:bg-[#9f1239]! outline-[#e11d48]!'

function TarjetaCita({
  cita,
  onCancelar,
}: {
  cita: Cita
  onCancelar: () => void
}) {
  const [confirmando, setConfirmando] = useState(false)

  return (
    <Card
      icon={IconStethoscope}
      title={cita.especialidad}
      description={`${cita.fecha} · ${cita.hora}`}
      action={
        cita.cancelada ? (
          <Badge variant="danger" icon={IconCalendarX}>
            Cancelada
          </Badge>
        ) : (
          <Badge variant="info" icon={IconCircleCheck}>
            Confirmada
          </Badge>
        )
      }
      className={cita.cancelada ? 'opacity-75' : undefined}
      footer={
        cita.cancelada ? (
          <p className="text-sm text-gray-600">
            Has cancelado esta cita. El hueco queda libre para otra persona.
          </p>
        ) : confirmando ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-gray-700">
              ¿Seguro que quieres cancelar esta cita?
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setConfirmando(false)}
              >
                No, mantenerla
              </Button>
              <Button
                size="sm"
                variant="danger"
                className={ROJO_CANCELAR}
                onClick={onCancelar}
              >
                Sí, cancelar
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex justify-end">
            <Button
              size="sm"
              variant="danger"
              iconLeft={IconCalendarX}
              className={ROJO_CANCELAR}
              onClick={() => setConfirmando(true)}
            >
              Cancelar cita
            </Button>
          </div>
        )
      }
    >
      <dl className="space-y-1 text-sm text-gray-600">
        <div>
          <dt className="sr-only">Profesional</dt>
          <dd className="flex items-center gap-2">
            <IconStethoscope size={16} stroke={1.8} aria-hidden="true" />
            {cita.profesional}
          </dd>
        </div>
        <div>
          <dt className="sr-only">Lugar</dt>
          <dd className="flex items-center gap-2">
            <IconMapPin size={16} stroke={1.8} aria-hidden="true" />
            {cita.lugar}
          </dd>
        </div>
      </dl>
    </Card>
  )
}

export default function Citas() {
  const [citas, setCitas] = useState<Cita[]>(CITAS)
  const [aviso, setAviso] = useState('')

  const pendientes = citas.filter((cita) => !cita.cancelada).length

  function cancelar(cita: Cita) {
    setCitas((previas) =>
      previas.map((c) => (c.id === cita.id ? { ...c, cancelada: true } : c)),
    )
    setAviso(`Cita de ${cita.especialidad} cancelada.`)
  }

  return (
    <div>
      <header className="flex flex-wrap items-center gap-3 pb-6">
        <h1 className="text-2xl font-bold text-gray-900">Citas</h1>
        <Badge variant="neutral" icon={IconCalendarEvent}>
          {pendientes === 1 ? '1 pendiente' : `${pendientes} pendientes`}
        </Badge>
      </header>

      {/* Lo lee en voz alta un lector de pantalla cuando se cancela una cita. */}
      <p className="sr-only" role="status">
        {aviso}
      </p>

      <div className="space-y-4">
        {citas.map((cita) => (
          <TarjetaCita
            key={cita.id}
            cita={cita}
            onCancelar={() => cancelar(cita)}
          />
        ))}
      </div>
    </div>
  )
}
