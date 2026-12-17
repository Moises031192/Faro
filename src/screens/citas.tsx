import { useState } from 'react'
import {
  IconCalendarEvent,
  IconCalendarX,
  IconCheck,
  IconClock,
  IconDental,
  IconEye,
  IconMapPin,
  IconStethoscope,
  type TablerIcon,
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
  icono: TablerIcon
  cancelada: boolean
}

/** Citas de ejemplo, para poder ver la pantalla nada más entrar. */
const CITAS: Cita[] = [
  {
    id: 1,
    especialidad: 'Dentista',
    profesional: 'Dra. Laura Méndez',
    fecha: 'Martes, 12 de enero',
    hora: '10:30',
    lugar: 'Clínica Dental Sonrisa · Calle Mayor 14',
    icono: IconDental,
    cancelada: false,
  },
  {
    id: 2,
    especialidad: 'Medicina general',
    profesional: 'Dr. Andrés Ruiz',
    fecha: 'Jueves, 28 de enero',
    hora: '09:15',
    lugar: 'Centro de Salud Norte · Consulta 3',
    icono: IconStethoscope,
    cancelada: false,
  },
  {
    id: 3,
    especialidad: 'Oftalmología',
    profesional: 'Dra. Sofía Torres',
    fecha: 'Lunes, 15 de febrero',
    hora: '17:00',
    lugar: 'Hospital Central · Planta 2',
    icono: IconEye,
    cancelada: false,
  },
]

/**
 * Rojo propio del botón de cancelar cita: #e11d48, escrito tal cual para que
 * el tono sea exacto (la familia más cercana de Tailwind es rose, de ahí los
 * tonos de hover y pulsado). Se apoya en la variante «danger» y solo cambia el
 * color. El signo «!» del final hace que estos colores ganen a los rojos de la
 * variante.
 */
const ROJO_CANCELAR =
  'bg-[#e11d48]! hover:bg-rose-700! active:bg-rose-800! outline-[#e11d48]!'

function Dato({ icono: Icono, children }: { icono: TablerIcon; children: string }) {
  return (
    <li className="flex items-center gap-2 text-sm text-gray-700">
      <Icono size={16} stroke={1.8} className="shrink-0 text-gray-400" aria-hidden="true" />
      {children}
    </li>
  )
}

function TarjetaCita({
  cita,
  onCancelar,
}: {
  cita: Cita
  onCancelar: (id: number) => void
}) {
  const [confirmando, setConfirmando] = useState(false)

  let pie
  if (cita.cancelada) {
    pie = (
      <p className="text-sm text-gray-600">
        Has cancelado esta cita. Si lo necesitas, puedes pedir otra cuando
        quieras.
      </p>
    )
  } else if (confirmando) {
    pie = (
      <div
        role="group"
        aria-label="Confirmar cancelación"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <p className="text-sm text-gray-800">
          ¿Seguro que quieres cancelar esta cita?
        </p>
        <div className="flex flex-wrap gap-2">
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
            iconLeft={IconCalendarX}
            className={ROJO_CANCELAR}
            onClick={() => onCancelar(cita.id)}
          >
            Sí, cancelar cita
          </Button>
        </div>
      </div>
    )
  } else {
    pie = (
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

  return (
    <Card
      icon={cita.icono}
      title={cita.especialidad}
      description={cita.profesional}
      action={
        cita.cancelada ? (
          <Badge variant="neutral">Cancelada</Badge>
        ) : (
          <Badge variant="info" icon={IconCheck}>
            Confirmada
          </Badge>
        )
      }
      footer={pie}
      className={cita.cancelada ? 'opacity-75' : undefined}
    >
      <ul className="space-y-2">
        <Dato icono={IconCalendarEvent}>{cita.fecha}</Dato>
        <Dato icono={IconClock}>{cita.hora}</Dato>
        <Dato icono={IconMapPin}>{cita.lugar}</Dato>
      </ul>
    </Card>
  )
}

export default function Citas() {
  const [citas, setCitas] = useState<Cita[]>(CITAS)

  const pendientes = citas.filter((cita) => !cita.cancelada).length

  function cancelar(id: number) {
    setCitas((previas) =>
      previas.map((cita) =>
        cita.id === id ? { ...cita, cancelada: true } : cita,
      ),
    )
  }

  return (
    <div>
      <header className="pb-6">
        <h1 className="text-2xl font-bold text-gray-900">Citas</h1>
        <p className="mt-2 text-base text-gray-600" aria-live="polite">
          {pendientes === 1
            ? 'Tienes 1 cita próxima.'
            : `Tienes ${pendientes} citas próximas.`}
        </p>
      </header>

      <div className="space-y-4">
        {citas.map((cita) => (
          <TarjetaCita key={cita.id} cita={cita} onCancelar={cancelar} />
        ))}
      </div>
    </div>
  )
}
