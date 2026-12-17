import { useState } from 'react'
import {
  IconCalendarX,
  IconStethoscope,
} from '@tabler/icons-react'
import { Badge, Button, Card, Dialog, Toast } from '@/components'

export const titulo = 'Mis citas'

type Appointment = {
  id: number
  specialty: string
  when: string
  place: string
  cancelled: boolean
}

/** Citas de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const APPOINTMENTS: Appointment[] = [
  {
    id: 1,
    specialty: 'Medicina general',
    when: 'Martes 12 de enero, 10:30',
    place: 'Centro de Salud Norte, consulta 4',
    cancelled: false,
  },
  {
    id: 2,
    specialty: 'Dermatología',
    when: 'Jueves 21 de enero, 17:15',
    place: 'Hospital Universitario, planta 2',
    cancelled: false,
  },
  {
    id: 3,
    specialty: 'Análisis de sangre',
    when: 'Lunes 1 de febrero, 08:00',
    place: 'Centro de Salud Norte, extracciones',
    cancelled: false,
  },
]

function AppointmentCard({
  appointment,
  onCancel,
}: {
  appointment: Appointment
  onCancel: (appointment: Appointment) => void
}) {
  return (
    <Card
      headingLevel={2}
      iconStart={appointment.cancelled ? IconCalendarX : IconStethoscope}
      title={appointment.specialty}
      description={`${appointment.when} · ${appointment.place}`}
      action={
        // «Confirmada» y «Cancelada» no son un problema ni un éxito: van en neutral.
        <Badge variant="neutral">
          {appointment.cancelled ? 'Cancelada' : 'Confirmada'}
        </Badge>
      }
      footer={
        appointment.cancelled ? undefined : (
          <div className="flex justify-end">
            <Button
              variant="error"
              size="sm"
              iconStart={IconCalendarX}
              aria-label={`Cancelar cita de ${appointment.specialty}`}
              onClick={() => onCancel(appointment)}
            >
              Cancelar cita
            </Button>
          </div>
        )
      }
    />
  )
}

export default function Appointments() {
  const [appointments, setAppointments] = useState(APPOINTMENTS)
  // La cita que se está a punto de cancelar: con ella abierta se ve el diálogo.
  const [pending, setPending] = useState<Appointment | null>(null)
  const [cancelledName, setCancelledName] = useState<string | null>(null)

  function confirmCancel() {
    if (!pending) return
    setAppointments((previous) =>
      previous.map((item) =>
        item.id === pending.id ? { ...item, cancelled: true } : item,
      ),
    )
    setCancelledName(pending.specialty)
    setPending(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-4">
        {appointments.map((appointment) => (
          <li key={appointment.id}>
            <AppointmentCard appointment={appointment} onCancel={setPending} />
          </li>
        ))}
      </ul>

      <Dialog
        open={pending !== null}
        onClose={() => setPending(null)}
        size="sm"
        title="¿Cancelar esta cita?"
        description={
          pending
            ? `${pending.specialty}, ${pending.when}. Perderás la hora reservada y tendrás que pedir una nueva.`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" autoFocus onClick={() => setPending(null)}>
              Mantener cita
            </Button>
            <Button variant="error" iconStart={IconCalendarX} onClick={confirmCancel}>
              Cancelar cita
            </Button>
          </>
        }
      />

      <div className="fixed inset-x-0 bottom-0 flex justify-center p-4">
        <Toast
          open={cancelledName !== null}
          onClose={() => setCancelledName(null)}
          title="Cita cancelada"
          description={
            cancelledName
              ? `Tu cita de ${cancelledName} ya no está reservada.`
              : undefined
          }
        />
      </div>
    </div>
  )
}
