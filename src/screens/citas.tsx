import { useState } from 'react'
import { IconCalendarEvent, IconCalendarX } from '@tabler/icons-react'
import { Badge, Button, Card, Dialog, Toast } from '@/components'

export const titulo = 'Citas'

type Appointment = {
  id: number
  specialty: string
  when: string
  place: string
}

/** Citas de ejemplo, para ver la pantalla con datos nada más entrar. */
const APPOINTMENTS: Appointment[] = [
  {
    id: 1,
    specialty: 'Medicina general',
    when: 'Martes 12 de enero, 09:30',
    place: 'Centro de salud Norte, consulta 4',
  },
  {
    id: 2,
    specialty: 'Análisis de sangre',
    when: 'Jueves 21 de enero, 08:15',
    place: 'Laboratorio del Hospital Central, planta 1',
  },
  {
    id: 3,
    specialty: 'Oftalmología',
    when: 'Lunes 8 de febrero, 17:00',
    place: 'Hospital Central, consultas externas',
  },
]

export default function Citas() {
  const [appointments, setAppointments] = useState(APPOINTMENTS)
  // La cita que se está a punto de cancelar: abre el diálogo de confirmación.
  const [pending, setPending] = useState<Appointment | null>(null)
  // La última cita cancelada: abre el aviso.
  const [cancelled, setCancelled] = useState<Appointment | null>(null)

  function confirmCancel() {
    if (!pending) return
    setAppointments((previous) =>
      previous.filter((appointment) => appointment.id !== pending.id),
    )
    setCancelled(pending)
    setPending(null)
  }

  return (
    <div className="flex flex-col gap-6">
      {appointments.length === 0 ? (
        <Card
          headingLevel={2}
          iconStart={IconCalendarEvent}
          title="No tienes citas próximas"
          description="Cuando pidas una cita, aparecerá aquí."
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {appointments.map((appointment) => (
            <li key={appointment.id}>
              <Card
                headingLevel={2}
                iconStart={IconCalendarEvent}
                title={appointment.specialty}
                description={`${appointment.when} · ${appointment.place}`}
                action={<Badge variant="neutral">Confirmada</Badge>}
                footer={
                  <Button
                    variant="secondary"
                    size="sm"
                    iconStart={IconCalendarX}
                    onClick={() => setPending(appointment)}
                  >
                    Cancelar cita
                  </Button>
                }
              />
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={pending !== null}
        onClose={() => setPending(null)}
        size="sm"
        title="¿Cancelar esta cita?"
        description={
          pending
            ? `${pending.specialty}, ${pending.when}. Si la cancelas, perderás este hueco y tendrás que pedir una cita nueva.`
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

      <Toast
        open={cancelled !== null}
        onClose={() => setCancelled(null)}
        title="Cita cancelada"
        description={
          cancelled ? `${cancelled.specialty}, ${cancelled.when}.` : undefined
        }
      />
    </div>
  )
}
