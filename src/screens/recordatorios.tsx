import { useState } from 'react'
import { IconMoon, IconSun, IconSunset2, type TablerIcon } from '@tabler/icons-react'
import { Card, Switch } from '@/components'

export const titulo = 'Recordatorios'

/** El titular visible de la pantalla. Lo pinta App.tsx como h1, porque Faro DS todavía no tiene Heading. */
export const titular = 'Recordatorios de medicación'

type Reminder = {
  id: string
  /** Medicación y dosis, tal como aparecen en la receta. */
  medication: string
  /** Hora de la toma, en formato de 24 horas. */
  time: string
  enabled: boolean
}

type DayPart = {
  id: string
  title: string
  iconStart: TablerIcon
  reminders: Reminder[]
}

/** Datos de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const INITIAL_DAY_PARTS: DayPart[] = [
  {
    id: 'morning',
    title: 'Mañana',
    iconStart: IconSun,
    reminders: [
      { id: 'metformin-morning', medication: 'Metformina 850 mg', time: '08:00', enabled: true },
      { id: 'enalapril', medication: 'Enalapril 10 mg', time: '08:00', enabled: true },
      { id: 'omeprazole', medication: 'Omeprazol 20 mg', time: '08:30', enabled: false },
    ],
  },
  {
    id: 'afternoon',
    title: 'Tarde',
    iconStart: IconSunset2,
    reminders: [
      { id: 'ibuprofen', medication: 'Ibuprofeno 600 mg', time: '14:00', enabled: true },
    ],
  },
  {
    id: 'night',
    title: 'Noche',
    iconStart: IconMoon,
    reminders: [
      { id: 'metformin-night', medication: 'Metformina 850 mg', time: '21:00', enabled: true },
      { id: 'atorvastatin', medication: 'Atorvastatina 20 mg', time: '22:00', enabled: false },
    ],
  },
]

/** «2 de 3 activados»: el resumen bajo el título de cada tarjeta. */
function summary(reminders: Reminder[]) {
  const enabled = reminders.filter((reminder) => reminder.enabled).length
  return `${enabled} de ${reminders.length} ${reminders.length === 1 ? 'activado' : 'activados'}`
}

export default function MedicationReminders() {
  const [dayParts, setDayParts] = useState(INITIAL_DAY_PARTS)

  /** El cambio se aplica en cuanto se pulsa el interruptor, sin botón de guardar. */
  function toggleReminder(reminderId: string, enabled: boolean) {
    setDayParts((current) =>
      current.map((dayPart) => ({
        ...dayPart,
        reminders: dayPart.reminders.map((reminder) =>
          reminder.id === reminderId ? { ...reminder, enabled } : reminder,
        ),
      })),
    )
  }

  return (
    <div className="flex max-w-content-width-lg flex-col gap-space-xl">
      {dayParts.map((dayPart) => (
        <Card
          key={dayPart.id}
          headingLevel={2}
          iconStart={dayPart.iconStart}
          title={dayPart.title}
          description={summary(dayPart.reminders)}
        >
          <ul className="flex flex-col gap-space-md">
            {dayPart.reminders.map((reminder) => (
              <li key={reminder.id}>
                <Switch
                  label={`${reminder.medication} a las ${reminder.time}`}
                  checked={reminder.enabled}
                  onChange={(event) => toggleReminder(reminder.id, event.target.checked)}
                />
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  )
}
