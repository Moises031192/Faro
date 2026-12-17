import { useState } from 'react'
import { IconCalendarEvent, IconCalendarX } from '@tabler/icons-react'
import { Badge, Button, Card, Dialog, Toast } from '@/components'

export const titulo = 'Citas'

type AppointmentStatus = 'scheduled' | 'cancelled'

type Appointment = {
  id: number
  specialty: string
  professional: string
  date: string
  place: string
  status: AppointmentStatus
}

/** Citas de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const CITAS: Appointment[] = [
  {
    id: 1,
    specialty: 'Medicina general',
    professional: 'Dra. Lucía Ortega',
    date: 'Martes 12 de enero, 09:30',
    place: 'Centro de salud Las Delicias, consulta 4',
    status: 'scheduled',
  },
  {
    id: 2,
    specialty: 'Análisis de sangre',
    professional: 'Enfermería',
    date: 'Jueves 21 de enero, 08:15',
    place: 'Centro de salud Las Delicias, sala de extracciones',
    status: 'scheduled',
  },
  {
    id: 3,
    specialty: 'Oftalmología',
    professional: 'Dr. Andrés Vidal',
    date: 'Lunes 8 de febrero, 17:00',
    place: 'Hospital Universitario, planta 2',
    status: 'scheduled',
  },
]

function AppointmentCard({
  appointment,
  onCancel,
}: {
  appointment: Appointment
  onCancel: (appointment: Appointment) => void
}) {
  const cancelada = appointment.status === 'cancelled'

  return (
    <Card
      headingLevel={2}
      iconStart={cancelada ? IconCalendarX : IconCalendarEvent}
      title={appointment.specialty}
      description={appointment.date}
      action={
        <Badge variant="neutral">
          {cancelada ? 'Cancelada' : 'Programada'}
        </Badge>
      }
      footer={
        cancelada ? undefined : (
          <div className="flex justify-end">
            <Button variant="error" size="sm" onClick={() => onCancel(appointment)}>
              Cancelar cita
            </Button>
          </div>
        )
      }
    >
      <p className="text-body text-text-neutral">{appointment.professional}</p>
      <p className="text-body text-text-neutral-subtle">{appointment.place}</p>
    </Card>
  )
}

export default function Citas() {
  const [citas, setCitas] = useState(CITAS)
  const [porCancelar, setPorCancelar] = useState<Appointment | null>(null)
  const [cancelada, setCancelada] = useState<Appointment | null>(null)

  const confirmar = () => {
    if (!porCancelar) return
    setCitas((actuales) =>
      actuales.map((cita) => (cita.id === porCancelar.id ? { ...cita, status: 'cancelled' } : cita)),
    )
    setCancelada(porCancelar)
    setPorCancelar(null)
  }

  return (
    <div className="max-w-content-width-md">
      <header>
        <h1 className="text-heading text-text-neutral">Tus citas</h1>
        <p className="mt-space-xs text-body text-text-neutral-subtle">
          Las próximas citas que tienes programadas. Si no puedes ir, cancélala para que otra
          persona pueda aprovechar el hueco.
        </p>
      </header>

      <ul className="mt-space-xl flex flex-col gap-space-md">
        {citas.map((cita) => (
          <li key={cita.id}>
            <AppointmentCard appointment={cita} onCancel={setPorCancelar} />
          </li>
        ))}
      </ul>

      <Dialog
        open={porCancelar !== null}
        onClose={() => setPorCancelar(null)}
        size="sm"
        title="¿Cancelar esta cita?"
        description={porCancelar ? `${porCancelar.specialty}, ${porCancelar.date}.` : undefined}
        footer={
          <>
            <Button variant="secondary" autoFocus onClick={() => setPorCancelar(null)}>
              Mantener cita
            </Button>
            <Button variant="error" onClick={confirmar}>
              Cancelar cita
            </Button>
          </>
        }
      >
        <p>No se puede deshacer: si cambias de idea, tendrás que pedir una cita nueva.</p>
      </Dialog>

      {/* La capa no recoge los clics; solo el aviso, para no tapar la página. */}
      <div className="pointer-events-none fixed right-space-lg bottom-space-lg left-space-lg flex justify-end">
        <div className="pointer-events-auto w-full max-w-content-width-sm">
          <Toast
            open={cancelada !== null}
            onClose={() => setCancelada(null)}
            variant="success"
            title="Cita cancelada"
            description={cancelada ? `${cancelada.specialty}, ${cancelada.date}.` : undefined}
          />
        </div>
      </div>
    </div>
  )
}
