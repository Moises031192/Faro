import { useState } from 'react'
import {
  IconCalendarEvent,
  IconCalendarX,
  IconMapPin,
  IconStethoscope,
} from '@tabler/icons-react'
import { Badge, Button, Card, Dialog, Toast } from '@/components'

export const titulo = 'Citas'

type Appointment = {
  id: number
  specialty: string
  doctor: string
  date: string
  place: string
  status: 'confirmed' | 'cancelled'
}

/** Citas de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const APPOINTMENTS: Appointment[] = [
  {
    id: 1,
    specialty: 'Medicina general',
    doctor: 'Dra. Lucía Ortega',
    date: 'Martes 12 de enero, 09:30',
    place: 'Centro de salud Norte, consulta 4',
    status: 'confirmed',
  },
  {
    id: 2,
    specialty: 'Análisis de sangre',
    doctor: 'Laboratorio',
    date: 'Jueves 21 de enero, 08:15',
    place: 'Centro de salud Norte, planta baja',
    status: 'confirmed',
  },
  {
    id: 3,
    specialty: 'Oftalmología',
    doctor: 'Dr. Andrés Gil',
    date: 'Lunes 8 de febrero, 17:00',
    place: 'Hospital Central, consultas externas',
    status: 'confirmed',
  },
]

const STATUS_TEXT: Record<Appointment['status'], string> = {
  confirmed: 'Confirmada',
  cancelled: 'Cancelada',
}

function AppointmentCard({
  appointment,
  onCancel,
}: {
  appointment: Appointment
  onCancel: (appointment: Appointment) => void
}) {
  const cancelled = appointment.status === 'cancelled'

  return (
    <Card
      headingLevel={2}
      iconStart={IconStethoscope}
      title={appointment.specialty}
      description={appointment.doctor}
      // Ni «Confirmada» ni «Cancelada» son un estado de alarma: van en neutral.
      action={<Badge variant="neutral">{STATUS_TEXT[appointment.status]}</Badge>}
      footer={
        cancelled ? undefined : (
          <Button
            variant="error"
            size="sm"
            iconStart={IconCalendarX}
            onClick={() => onCancel(appointment)}
          >
            Cancelar cita
          </Button>
        )
      }
    >
      <ul className="flex flex-col gap-space-xs text-body text-text-neutral">
        <li className="flex items-center gap-space-xs">
          <IconCalendarEvent
            aria-hidden="true"
            className="size-icon-size-sm shrink-0 stroke-icon-stroke-strong text-text-neutral-subtle"
          />
          <span>{appointment.date}</span>
        </li>
        <li className="flex items-center gap-space-xs">
          <IconMapPin
            aria-hidden="true"
            className="size-icon-size-sm shrink-0 stroke-icon-stroke-strong text-text-neutral-subtle"
          />
          <span>{appointment.place}</span>
        </li>
      </ul>
    </Card>
  )
}

export default function Appointments() {
  const [appointments, setAppointments] = useState(APPOINTMENTS)
  const [pending, setPending] = useState<Appointment | null>(null)
  const [lastCancelled, setLastCancelled] = useState<Appointment | null>(null)

  function confirmCancel() {
    if (pending === null) return
    setAppointments((previous) =>
      previous.map((appointment) =>
        appointment.id === pending.id
          ? { ...appointment, status: 'cancelled' }
          : appointment,
      ),
    )
    setLastCancelled(pending)
    setPending(null)
  }

  return (
    <div className="flex max-w-content-width-md flex-col gap-space-xl">
      <header className="flex flex-col gap-space-xs">
        <h1 className="text-heading text-text-neutral">Mis citas</h1>
        <p className="text-body text-text-neutral-subtle">
          Tus próximas citas. Si no puedes ir a una, cancélala para que otra
          persona pueda usar ese hueco.
        </p>
      </header>

      <div className="flex flex-col gap-space-md">
        {appointments.map((appointment) => (
          <AppointmentCard
            key={appointment.id}
            appointment={appointment}
            onCancel={setPending}
          />
        ))}
      </div>

      <Dialog
        open={pending !== null}
        onClose={() => setPending(null)}
        title="¿Cancelar esta cita?"
        description={
          pending
            ? `${pending.specialty}, ${pending.date}. No se puede deshacer: para volver a ir tendrás que pedir otra cita.`
            : undefined
        }
        footer={
          <>
            <Button
              variant="secondary"
              autoFocus
              onClick={() => setPending(null)}
            >
              Mantener cita
            </Button>
            <Button
              variant="error"
              iconStart={IconCalendarX}
              onClick={confirmCancel}
            >
              Cancelar cita
            </Button>
          </>
        }
      />

      <div className="fixed right-space-lg bottom-space-lg">
        <Toast
          open={lastCancelled !== null}
          onClose={() => setLastCancelled(null)}
          title="Cita cancelada"
          description={
            lastCancelled
              ? `${lastCancelled.specialty}, ${lastCancelled.date}.`
              : undefined
          }
        />
      </div>
    </div>
  )
}
