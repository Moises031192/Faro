import { useState } from 'react'
import {
  IconCalendarEvent,
  IconCalendarX,
  IconClock,
  IconMapPin,
  IconStethoscope,
} from '@tabler/icons-react'
import { Badge, Button, Card, Dialog, Toast } from '@/components'

export const titulo = 'Mis citas'

type Appointment = {
  id: number
  specialty: string
  doctor: string
  date: string
  time: string
  place: string
}

/** Citas de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const APPOINTMENTS: Appointment[] = [
  {
    id: 1,
    specialty: 'Medicina general',
    doctor: 'Dra. Lucía Herrera',
    date: 'Martes, 12 de enero',
    time: '09:30',
    place: 'Centro de salud Las Acacias, consulta 4',
  },
  {
    id: 2,
    specialty: 'Análisis de sangre',
    doctor: 'Enfermería',
    date: 'Jueves, 21 de enero',
    time: '08:15',
    place: 'Centro de salud Las Acacias, sala de extracciones',
  },
  {
    id: 3,
    specialty: 'Oftalmología',
    doctor: 'Dr. Andrés Molina',
    date: 'Lunes, 8 de febrero',
    time: '17:00',
    place: 'Hospital del Norte, planta 2',
  },
]

/** Un dato de la cita con su icono. El icono es decorativo: el texto ya lo dice todo. */
function AppointmentDetail({
  icon: Icon,
  children,
}: {
  icon: typeof IconClock
  children: string
}) {
  return (
    <li className="flex items-center gap-space-xs">
      <Icon className="size-icon-size-sm stroke-icon-stroke-strong text-icon-neutral-subtle" aria-hidden="true" />
      <span>{children}</span>
    </li>
  )
}

export default function AppointmentsScreen() {
  const [appointments, setAppointments] = useState(APPOINTMENTS)
  // La cita que se está a punto de cancelar: abre el diálogo de confirmación.
  const [pending, setPending] = useState<Appointment | null>(null)
  // La última cita cancelada, para el aviso de confirmación.
  const [cancelled, setCancelled] = useState<Appointment | null>(null)

  const confirmCancel = () => {
    if (!pending) return
    setAppointments((list) => list.filter((item) => item.id !== pending.id))
    setCancelled(pending)
    setPending(null)
  }

  return (
    <main className="mx-auto flex max-w-content-width-lg flex-col gap-space-xl p-space-xl">
      <header>
        <h1 className="text-heading text-text-neutral">Mis citas</h1>
        <p className="mt-space-2xs text-body text-text-neutral-subtle">
          Tus próximas citas en los centros de salud.
        </p>
      </header>

      <Toast
        open={cancelled !== null}
        variant="success"
        title="Cita cancelada"
        description={cancelled ? `${cancelled.specialty}, ${cancelled.date.toLowerCase()} a las ${cancelled.time}.` : undefined}
        onClose={() => setCancelled(null)}
      />

      <section aria-labelledby="proximas-citas" className="flex flex-col gap-space-md">
        <h2 id="proximas-citas" className="text-title text-text-neutral">
          Próximas citas
        </h2>

        {appointments.length === 0 ? (
          <Card>
            <p className="text-body text-text-neutral-subtle">No tienes citas pendientes.</p>
          </Card>
        ) : (
          <ul className="flex flex-col gap-space-md">
            {appointments.map((appointment) => (
              <li key={appointment.id}>
                <Card
                  title={appointment.specialty}
                  description={appointment.doctor}
                  headingLevel={3}
                  iconStart={IconStethoscope}
                  action={<Badge variant="neutral">Confirmada</Badge>}
                  footer={
                    <div className="flex justify-end">
                      <Button
                        variant="error"
                        size="sm"
                        iconStart={IconCalendarX}
                        onClick={() => setPending(appointment)}
                        aria-label={`Cancelar cita de ${appointment.specialty}, ${appointment.date.toLowerCase()}`}
                      >
                        Cancelar cita
                      </Button>
                    </div>
                  }
                >
                  <ul className="flex flex-col gap-space-xs text-label text-text-neutral-subtle">
                    <AppointmentDetail icon={IconCalendarEvent}>{appointment.date}</AppointmentDetail>
                    <AppointmentDetail icon={IconClock}>{appointment.time}</AppointmentDetail>
                    <AppointmentDetail icon={IconMapPin}>{appointment.place}</AppointmentDetail>
                  </ul>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog
        open={pending !== null}
        onClose={() => setPending(null)}
        size="sm"
        title="¿Cancelar esta cita?"
        description={
          pending
            ? `${pending.specialty} con ${pending.doctor}, ${pending.date.toLowerCase()} a las ${pending.time}. Si la cancelas, el hueco queda libre para otra persona y tendrás que pedir una cita nueva.`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setPending(null)} autoFocus>
              Mantener cita
            </Button>
            <Button variant="error" iconStart={IconCalendarX} onClick={confirmCancel}>
              Cancelar cita
            </Button>
          </>
        }
      />
    </main>
  )
}
