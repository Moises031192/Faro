import { useEffect, useRef, useState } from 'react'
import { IconCalendarX, IconStethoscope } from '@tabler/icons-react'
import { Badge, Button, Card, Dialog, Toast } from '@/components'

export const titulo = 'Citas'

type AppointmentStatus = 'scheduled' | 'cancelled'

type Appointment = {
  id: string
  specialty: string
  date: string
  place: string
  doctor: string
  status: AppointmentStatus
}

/** Citas de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const APPOINTMENTS: Appointment[] = [
  {
    id: 'medicina-general',
    specialty: 'Medicina general',
    date: 'Jueves 8 de enero, 10:30',
    place: 'Centro de salud Las Delicias, consulta 4',
    doctor: 'Dra. Lucía Serrano',
    status: 'scheduled',
  },
  {
    id: 'analisis',
    specialty: 'Análisis de sangre',
    date: 'Lunes 12 de enero, 08:15',
    place: 'Centro de salud Las Delicias, sala de extracciones',
    doctor: 'Enfermería',
    status: 'scheduled',
  },
  {
    id: 'dermatologia',
    specialty: 'Dermatología',
    date: 'Martes 3 de febrero, 17:00',
    place: 'Hospital Clínico, planta 2',
    doctor: 'Dr. Andrés Molina',
    status: 'scheduled',
  },
]

/** Lo que dice la etiqueta de cada estado. Ninguno es un problema: van en neutral. */
const STATUS_LABEL: Record<AppointmentStatus, string> = {
  scheduled: 'Programada',
  cancelled: 'Cancelada',
}

type AppointmentCardProps = {
  appointment: Appointment
  onCancel: (appointment: Appointment) => void
}

function AppointmentCard({ appointment, onCancel }: AppointmentCardProps) {
  const isScheduled = appointment.status === 'scheduled'

  return (
    <Card
      headingLevel={2}
      iconStart={IconStethoscope}
      title={appointment.specialty}
      description={appointment.date}
      action={<Badge variant="neutral">{STATUS_LABEL[appointment.status]}</Badge>}
      footer={
        isScheduled ? (
          <Button
            variant="error"
            size="sm"
            iconStart={IconCalendarX}
            onClick={() => onCancel(appointment)}
            aria-label={`Cancelar cita de ${appointment.specialty}`}
          >
            Cancelar cita
          </Button>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-space-2xs">
        <p className="text-body text-text-neutral">{appointment.place}</p>
        <p className="text-label text-text-neutral-subtle">{appointment.doctor}</p>
      </div>
    </Card>
  )
}

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>(APPOINTMENTS)
  // La cita que se está a punto de cancelar: abre el diálogo de confirmación.
  const [selected, setSelected] = useState<Appointment | null>(null)
  // La última cita cancelada: muestra el aviso.
  const [cancelled, setCancelled] = useState<Appointment | null>(null)
  // Al cancelar desaparece el botón que tenía el foco; el foco pasa a su tarjeta.
  // Se hace tras dibujar la tarjeta ya cancelada y tras cerrar el diálogo.
  const focusId = useRef<string | null>(null)
  const items = useRef<Record<string, HTMLLIElement | null>>({})

  useEffect(() => {
    if (focusId.current === null) return
    items.current[focusId.current]?.focus()
    focusId.current = null
  }, [appointments])

  function confirmCancel() {
    if (!selected) return
    setAppointments((previous) =>
      previous.map((appointment) =>
        appointment.id === selected.id
          ? { ...appointment, status: 'cancelled' }
          : appointment,
      ),
    )
    setCancelled(selected)
    focusId.current = selected.id
    setSelected(null)
  }

  return (
    <div className="flex flex-col gap-space-xl">
      <header className="flex flex-col gap-space-xs">
        <h1 className="text-heading text-text-neutral">Mis citas</h1>
        <p className="max-w-content-width-lg text-body text-text-neutral-subtle">
          Tus próximas citas médicas. Si no puedes ir, cancélala para que otra
          persona pueda usar ese hueco.
        </p>
      </header>

      <ul className="flex max-w-content-width-lg flex-col gap-space-md">
        {appointments.map((appointment) => (
          <li
            key={appointment.id}
            // Recibe el foco solo desde el código, al cancelar su cita; Tab no se para aquí.
            tabIndex={-1}
            ref={(element) => {
              items.current[appointment.id] = element
            }}
            className="outline-none"
          >
            <AppointmentCard appointment={appointment} onCancel={setSelected} />
          </li>
        ))}
      </ul>

      <Dialog
        open={selected !== null}
        onClose={() => setSelected(null)}
        size="sm"
        title="¿Cancelar esta cita?"
        description={
          selected
            ? `${selected.specialty}, ${selected.date}. No se puede deshacer: si cambias de idea, tendrás que pedir una cita nueva.`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" autoFocus onClick={() => setSelected(null)}>
              Mantener cita
            </Button>
            <Button variant="error" iconStart={IconCalendarX} onClick={confirmCancel}>
              Cancelar cita
            </Button>
          </>
        }
      />

      <Toast
        open={cancelled !== null}
        onClose={() => setCancelled(null)}
        title="Cita cancelada"
        description={cancelled ? `${cancelled.specialty}, ${cancelled.date}` : undefined}
        className="fixed right-space-xl bottom-space-xl"
      />
    </div>
  )
}
