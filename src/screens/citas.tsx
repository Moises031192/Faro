import { useState } from 'react'
import { IconCalendarEvent, IconCalendarX } from '@tabler/icons-react'
import { Badge, Button, Card, Dialog, Toast } from '@/components'

export const titulo = 'Mis citas'

type Appointment = {
  id: number
  specialty: string
  professional: string
  date: string
  place: string
  cancelled: boolean
}

/** Citas de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const APPOINTMENTS: Appointment[] = [
  {
    id: 1,
    specialty: 'Medicina general',
    professional: 'Dra. Lucía Martín',
    date: 'Martes, 12 de enero · 09:30',
    place: 'Centro de salud Las Acacias, consulta 4',
    cancelled: false,
  },
  {
    id: 2,
    specialty: 'Análisis de sangre',
    professional: 'Laboratorio',
    date: 'Jueves, 21 de enero · 08:15',
    place: 'Hospital del Norte, planta baja',
    cancelled: false,
  },
  {
    id: 3,
    specialty: 'Oftalmología',
    professional: 'Dr. Andrés Gil',
    date: 'Lunes, 8 de febrero · 17:00',
    place: 'Hospital del Norte, consulta 12',
    cancelled: false,
  },
]

export default function AppointmentsScreen() {
  const [appointments, setAppointments] = useState(APPOINTMENTS)
  const [toCancel, setToCancel] = useState<Appointment | null>(null)
  const [cancelled, setCancelled] = useState<Appointment | null>(null)

  function confirmCancel() {
    if (!toCancel) return
    setAppointments((list) =>
      list.map((item) => (item.id === toCancel.id ? { ...item, cancelled: true } : item)),
    )
    setCancelled(toCancel)
    setToCancel(null)
  }

  return (
    <div className="max-w-content-width-md">
      <header className="mb-space-xl">
        <h1 className="text-heading text-text-neutral">Mis citas</h1>
        <p className="mt-space-xs text-body text-text-neutral-subtle">
          Tus próximas citas. Si no puedes ir a una, cancélala para que otra persona pueda
          usar ese hueco.
        </p>
      </header>

      <ul className="space-y-space-md">
        {appointments.map((appointment) => (
          <li key={appointment.id}>
            <Card
              headingLevel={2}
              iconStart={IconCalendarEvent}
              title={appointment.specialty}
              description={appointment.date}
              action={
                <Badge variant="neutral">
                  {appointment.cancelled ? 'Cancelada' : 'Confirmada'}
                </Badge>
              }
              footer={
                appointment.cancelled ? undefined : (
                  <Button
                    variant="error"
                    size="sm"
                    iconStart={IconCalendarX}
                    onClick={() => setToCancel(appointment)}
                    aria-label={`Cancelar cita de ${appointment.specialty}`}
                  >
                    Cancelar cita
                  </Button>
                )
              }
            >
              <p className="text-body text-text-neutral">{appointment.professional}</p>
              <p className="text-body text-text-neutral-subtle">{appointment.place}</p>
            </Card>
          </li>
        ))}
      </ul>

      <Dialog
        open={toCancel !== null}
        onClose={() => setToCancel(null)}
        size="sm"
        title="¿Cancelar esta cita?"
        description={
          toCancel
            ? `${toCancel.specialty}, ${toCancel.date}. No se puede deshacer: si la necesitas, tendrás que pedir una nueva.`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" autoFocus onClick={() => setToCancel(null)}>
              Mantener cita
            </Button>
            <Button variant="error" onClick={confirmCancel}>
              Cancelar cita
            </Button>
          </>
        }
      />

      <Toast
        open={cancelled !== null}
        onClose={() => setCancelled(null)}
        variant="success"
        title="Cita cancelada"
        description={cancelled ? `${cancelled.specialty}, ${cancelled.date}.` : undefined}
        className="fixed bottom-space-lg right-space-lg"
      />
    </div>
  )
}
