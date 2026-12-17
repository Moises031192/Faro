import { useState } from 'react'
import {
  IconCalendarEvent,
  IconCalendarX,
  IconDental,
  IconEye,
  IconStethoscope,
  type TablerIcon,
} from '@tabler/icons-react'
import { Badge, Button, Card, Dialog, Toast } from '@/components'

export const titulo = 'Citas'

type Appointment = {
  id: number
  specialty: string
  when: string
  place: string
  icon: TablerIcon
}

/** Citas de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const APPOINTMENTS: Appointment[] = [
  {
    id: 1,
    specialty: 'Medicina general',
    when: 'Jueves 14 de enero, 10:30',
    place: 'Centro de salud Norte, consulta 4',
    icon: IconStethoscope,
  },
  {
    id: 2,
    specialty: 'Oftalmología',
    when: 'Martes 2 de febrero, 17:15',
    place: 'Hospital Central, planta 2',
    icon: IconEye,
  },
  {
    id: 3,
    specialty: 'Revisión dental',
    when: 'Lunes 22 de febrero, 09:00',
    place: 'Clínica dental Faro',
    icon: IconDental,
  },
]

export default function Appointments() {
  const [appointments, setAppointments] = useState(APPOINTMENTS)
  // La cita que se está a punto de cancelar: abre el diálogo de confirmación.
  const [pending, setPending] = useState<Appointment | null>(null)
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelled, setCancelled] = useState<Appointment | null>(null)

  function closeDialog() {
    if (isCancelling) return
    setPending(null)
  }

  function confirmCancel() {
    if (!pending) return
    setIsCancelling(true)
    // Simula la espera de la respuesta del servidor.
    window.setTimeout(() => {
      setAppointments((current) => current.filter((item) => item.id !== pending.id))
      setCancelled(pending)
      setIsCancelling(false)
      setPending(null)
    }, 800)
  }

  return (
    <div className="flex max-w-content-width-lg flex-col gap-space-xl">
      <section aria-label="Próximas citas" className="flex flex-col gap-space-md">
        {appointments.length === 0 ? (
          <Card
            headingLevel={2}
            iconStart={IconCalendarEvent}
            title="No tienes citas próximas"
            description="Cuando pidas una cita, aparecerá aquí."
          />
        ) : (
          appointments.map((appointment) => (
            <Card
              key={appointment.id}
              headingLevel={2}
              iconStart={appointment.icon}
              title={appointment.specialty}
              description={`${appointment.when} · ${appointment.place}`}
              action={<Badge>Programada</Badge>}
              footer={
                <div className="flex justify-end">
                  <Button
                    variant="secondary"
                    size="sm"
                    iconStart={IconCalendarX}
                    aria-label={`Cancelar cita de ${appointment.specialty}`}
                    onClick={() => setPending(appointment)}
                  >
                    Cancelar cita
                  </Button>
                </div>
              }
            />
          ))
        )}
      </section>

      <Dialog
        open={pending !== null}
        onClose={closeDialog}
        size="sm"
        title={pending ? `¿Cancelar la cita de ${pending.specialty}?` : 'Cancelar cita'}
        description={
          pending
            ? `${pending.when}. Se libera el hueco y no se puede deshacer: si la necesitas, tendrás que pedir otra.`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" autoFocus onClick={closeDialog} disabled={isCancelling}>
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

      <div className="fixed right-space-lg bottom-space-lg z-20">
        <Toast
          open={cancelled !== null}
          onClose={() => setCancelled(null)}
          variant="success"
          title="Cita cancelada"
          description={
            cancelled ? `${cancelled.specialty}, ${cancelled.when}.` : undefined
          }
        />
      </div>
    </div>
  )
}
