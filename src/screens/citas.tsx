import { useState } from 'react'
import {
  IconCalendarEvent,
  IconCalendarX,
  IconClock,
  IconMapPin,
  IconRotate,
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
    especialidad: 'Dentista',
    profesional: 'Dra. Lucía Ortega',
    fecha: 'Martes, 12 de enero',
    hora: '10:30',
    lugar: 'Clínica Dental Mar, consulta 3',
    cancelada: false,
  },
  {
    id: 2,
    especialidad: 'Medicina general',
    profesional: 'Dr. Andrés Gil',
    fecha: 'Jueves, 21 de enero',
    hora: '09:00',
    lugar: 'Centro de Salud Norte, planta 1',
    cancelada: false,
  },
  {
    id: 3,
    especialidad: 'Oftalmología',
    profesional: 'Dra. Marta Ríos',
    fecha: 'Lunes, 8 de febrero',
    hora: '17:15',
    lugar: 'Hospital Ribera, consultas externas',
    cancelada: false,
  },
]

/**
 * Color pedido para cancelar: exactamente #e11d48. No se usa `rose-600`
 * porque en Tailwind 4 ese nombre ya no equivale a #e11d48. Al pasar el
 * ratón y al pulsar se oscurece (#be123c y #9f1239). El texto blanco sobre
 * #e11d48 tiene un contraste de 4,7:1, suficiente para WCAG AA.
 *
 * Las clases llevan `!` al final para que ganen siempre a los rojos de la
 * variante `danger` del botón: `cn` no resuelve choques entre clases
 * (ver docs/audit.md, apartado 3.6).
 */
const ROJO_CANCELAR =
  'bg-[#e11d48]! hover:bg-[#be123c]! active:bg-[#9f1239]! outline-[#e11d48]!'

function Dato({
  icon: Icon,
  children,
}: {
  icon: typeof IconClock
  children: string
}) {
  return (
    <li className="flex items-center gap-2 text-sm text-gray-700">
      <Icon size={16} stroke={1.8} className="text-gray-400" aria-hidden="true" />
      {children}
    </li>
  )
}

function TarjetaCita({
  cita,
  onCancelar,
}: {
  cita: Cita
  onCancelar: () => void
}) {
  const [confirmando, setConfirmando] = useState(false)

  const pie = cita.cancelada ? (
    <p className="text-sm text-gray-600">
      Has cancelado esta cita. Si lo necesitas, puedes pedir una nueva.
    </p>
  ) : confirmando ? (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-gray-700" role="status">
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
          className={ROJO_CANCELAR}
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
        className={ROJO_CANCELAR}
        onClick={() => setConfirmando(true)}
      >
        Cancelar cita
      </Button>
    </div>
  )

  return (
    <Card
      icon={IconStethoscope}
      title={cita.especialidad}
      description={cita.profesional}
      action={
        cita.cancelada ? (
          <Badge variant="neutral">Cancelada</Badge>
        ) : (
          <Badge variant="info">Próxima</Badge>
        )
      }
      footer={pie}
      className={cita.cancelada ? 'opacity-75' : undefined}
    >
      <ul className="space-y-1.5">
        <Dato icon={IconCalendarEvent}>{cita.fecha}</Dato>
        <Dato icon={IconClock}>{cita.hora}</Dato>
        <Dato icon={IconMapPin}>{cita.lugar}</Dato>
      </ul>
    </Card>
  )
}

export default function Citas() {
  const [citas, setCitas] = useState<Cita[]>(CITAS)

  function cancelar(id: number) {
    setCitas((previas) =>
      previas.map((cita) =>
        cita.id === id ? { ...cita, cancelada: true } : cita,
      ),
    )
  }

  const hayCanceladas = citas.some((cita) => cita.cancelada)

  return (
    <div>
      <header className="flex flex-wrap items-center justify-between gap-3 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Citas</h1>
          <p className="mt-2 max-w-2xl text-base text-gray-600">
            Tus próximas citas. Si no puedes ir a alguna, cancélala para que
            otra persona pueda aprovechar el hueco.
          </p>
        </div>
        {hayCanceladas && (
          <Button
            variant="ghost"
            size="sm"
            iconLeft={IconRotate}
            onClick={() => setCitas(CITAS)}
          >
            Restaurar ejemplo
          </Button>
        )}
      </header>

      <div className="grid gap-4">
        {citas.map((cita) => (
          <TarjetaCita
            key={cita.id}
            cita={cita}
            onCancelar={() => cancelar(cita.id)}
          />
        ))}
      </div>
    </div>
  )
}
