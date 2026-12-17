import { useState } from 'react'
import { IconCalendarEvent, IconCalendarX } from '@tabler/icons-react'
import { Badge, Button, Card, Dialog, Toast } from '@/components'

export const titulo = 'Citas'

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
    professional: 'Dra. Lucía Ortega',
    date: 'Martes, 12 de enero · 09:30',
    place: 'Centro de salud Las Delicias, consulta 4',
    cancelled: false,
  },
  {
    id: 2,
    specialty: 'Análisis de sangre',
    professional: 'Enfermería',
    date: 'Jueves, 21 de enero · 08:15',
    place: 'Centro de salud Las Delicias, sala de extracciones',
    cancelled: false,
  },
  {
    id: 3,
    specialty: 'Oftalmología',
    professional: 'Dr. Andrés Vidal',
    date: 'Lunes, 8 de febrero · 12:00',
    place: 'Hospital Clínico, planta 2',
    cancelled: false,
  },
]

export default function AppointmentsScreen() {
  const [appointments, setAppointments] = useState(APPOINTMENTS)
  // La cita que se está a punto de cancelar: abre el diálogo de confirmación.
  const [selected, setSelected] = useState<Appointment | null>(null)
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelledName, setCancelledName] = useState<string | null>(null)

  const closeDialog = () => {
    if (!isCancelling) setSelected(null)
  }

  const confirmCancel = () => {
    if (!selected) return
    setIsCancelling(true)
    // Simula la espera de la respuesta del centro de salud.
    window.setTimeout(() => {
      setAppointments((current) =>
        current.map((appointment) =>
          appointment.id === selected.id ? { ...appointment, cancelled: true } : appointment,
        ),
      )
      setCancelledName(selected.specialty)
      setIsCancelling(false)
      setSelected(null)
    }, 800)
  }

  return (
    <main className="mx-auto flex w-full max-w-content-width-md flex-col gap-space-lg p-space-lg">
      <header className="flex flex-col gap-space-xs">
        <h1 className="text-heading text-text-neutral">Tus citas</h1>
        <p className="text-body text-text-neutral-subtle">
          Consulta tus próximas citas y cancela las que no puedas atender.
        </p>
      </header>

      <ul className="flex flex-col gap-space-md">
        {appointments.map((appointment) => (
          <li key={appointment.id}>
            <Card
              headingLevel={2}
              iconStart={IconCalendarEvent}
              title={appointment.specialty}
              description={appointment.date}
              action={
                <Badge variant="neutral">
                  {appointment.cancelled ? 'Cancelada' : 'Programada'}
                </Badge>
              }
              footer={
                appointment.cancelled ? undefined : (
                  <Button
                    variant="error"
                    size="sm"
                    iconStart={IconCalendarX}
                    aria-label={`Cancelar cita de ${appointment.specialty}`}
                    onClick={() => setSelected(appointment)}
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
        open={selected !== null}
        onClose={closeDialog}
        size="sm"
        title="¿Cancelar esta cita?"
        description={
          selected
            ? `${selected.specialty}, ${selected.date}. Si la cancelas, el hueco quedará libre para otra persona y tendrás que pedir una cita nueva.`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={closeDialog} disabled={isCancelling}>
              Mantener cita
            </Button>
            <Button
              variant="error"
              iconStart={IconCalendarX}
              isLoading={isCancelling}
              onClick={confirmCancel}
            >
              Cancelar cita
            </Button>
          </>
        }
      />

      <Toast
        open={cancelledName !== null}
        onClose={() => setCancelledName(null)}
        variant="success"
        title="Cita cancelada"
        description={cancelledName ? `Tu cita de ${cancelledName} se ha cancelado.` : undefined}
        className="fixed bottom-space-lg right-space-lg"
      />
    </main>
  )
}
