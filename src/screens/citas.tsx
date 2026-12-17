import { useState } from 'react'
import { IconCalendarEvent, IconCalendarX, IconStethoscope } from '@tabler/icons-react'
import { Badge, Button, Card, Dialog, Toast } from '@/components'

export const titulo = 'Mis citas'

type Appointment = {
  id: number
  specialty: string
  doctor: string
  date: string
  place: string
}

/** Citas de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const APPOINTMENTS: Appointment[] = [
  {
    id: 1,
    specialty: 'Medicina general',
    doctor: 'Dra. Lucía Ortega',
    date: 'Martes 12 de enero, 10:30',
    place: 'Centro de salud Las Delicias, consulta 4',
  },
  {
    id: 2,
    specialty: 'Análisis de sangre',
    doctor: 'Enfermería',
    date: 'Viernes 22 de enero, 08:15',
    place: 'Centro de salud Las Delicias, sala de extracciones',
  },
  {
    id: 3,
    specialty: 'Oftalmología',
    doctor: 'Dr. Andrés Molina',
    date: 'Lunes 8 de febrero, 17:00',
    place: 'Hospital Clínico, planta 2',
  },
]

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>(APPOINTMENTS)
  const [toCancel, setToCancel] = useState<Appointment | null>(null)
  const [cancelled, setCancelled] = useState<Appointment | null>(null)

  function confirmCancel() {
    if (!toCancel) return
    setAppointments((previous) => previous.filter((item) => item.id !== toCancel.id))
    setCancelled(toCancel)
    setToCancel(null)
  }

  return (
    <div className="max-w-content-width-lg">
      <header className="pb-space-xl">
        <h1 className="text-heading text-text-neutral">Mis citas</h1>
        <p className="mt-space-xs text-body text-text-neutral-subtle">
          Tus próximas citas, ordenadas por fecha.
        </p>
      </header>

      {appointments.length === 0 ? (
        <Card
          headingLevel={2}
          iconStart={IconCalendarEvent}
          title="No tienes citas pendientes"
          description="Cuando pidas una cita, aparecerá aquí."
        />
      ) : (
        <ul className="flex flex-col gap-space-md">
          {appointments.map((appointment) => (
            <li key={appointment.id}>
              <Card
                headingLevel={2}
                iconStart={IconStethoscope}
                title={appointment.specialty}
                description={appointment.date}
                action={<Badge>Confirmada</Badge>}
                footer={
                  <div className="flex justify-end">
                    <Button
                      variant="error"
                      size="sm"
                      iconStart={IconCalendarX}
                      onClick={() => setToCancel(appointment)}
                    >
                      Cancelar cita
                    </Button>
                  </div>
                }
              >
                <p className="text-body text-text-neutral">{appointment.doctor}</p>
                <p className="text-body text-text-neutral-subtle">{appointment.place}</p>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={toCancel !== null}
        onClose={() => setToCancel(null)}
        size="sm"
        title="¿Cancelar esta cita?"
        description={
          toCancel
            ? `${toCancel.specialty}, ${toCancel.date}. Si la cancelas, perderás la hora y tendrás que pedir una nueva.`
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
        title="Cita cancelada"
        description={cancelled ? `${cancelled.specialty}, ${cancelled.date}.` : undefined}
        className="fixed bottom-space-lg right-space-lg"
      />
    </div>
  )
}
