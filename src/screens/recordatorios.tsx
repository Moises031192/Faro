import { useState } from 'react'
import { IconPill } from '@tabler/icons-react'
import { Card, Switch } from '@/components'

export const titulo = 'Recordatorios'

type Reminder = {
  id: string
  /** Hora de la toma, en formato 24 h. */
  time: string
  enabled: boolean
}

type Medication = {
  id: string
  name: string
  /** Cómo se toma, en una frase corta. */
  dose: string
  reminders: Reminder[]
}

/** Medicación de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const MEDICATIONS: Medication[] = [
  {
    id: 'enalapril',
    name: 'Enalapril 10 mg',
    dose: 'Una pastilla al día, en el desayuno',
    reminders: [{ id: 'enalapril-0800', time: '08:00', enabled: true }],
  },
  {
    id: 'metformina',
    name: 'Metformina 850 mg',
    dose: 'Una pastilla con el desayuno y otra con la cena',
    reminders: [
      { id: 'metformina-0830', time: '08:30', enabled: true },
      { id: 'metformina-2100', time: '21:00', enabled: false },
    ],
  },
  {
    id: 'vitamina-d',
    name: 'Vitamina D 25.000 UI',
    dose: 'Una ampolla al mes, el día 1',
    reminders: [{ id: 'vitamina-d-1000', time: '10:00', enabled: false }],
  },
]

export default function Recordatorios() {
  const [medications, setMedications] = useState(MEDICATIONS)

  // El cambio se aplica al momento, sin botón de guardar (contrato de Switch).
  function toggle(medicationId: string, reminderId: string, enabled: boolean) {
    setMedications((previous) =>
      previous.map((medication) =>
        medication.id !== medicationId
          ? medication
          : {
              ...medication,
              reminders: medication.reminders.map((reminder) =>
                reminder.id === reminderId ? { ...reminder, enabled } : reminder,
              ),
            },
      ),
    )
  }

  return (
    <div className="max-w-content-width-md">
      <header className="pb-space-xl">
        <h1 className="text-heading text-text-neutral">Recordatorios</h1>
        <p className="mt-space-xs text-body text-text-neutral-subtle">
          Elige a qué horas quieres que te avisemos para tomar tu medicación.
        </p>
      </header>

      <ul className="flex flex-col gap-space-md">
        {medications.map((medication) => (
          <li key={medication.id}>
            <Card
              headingLevel={2}
              iconStart={IconPill}
              title={medication.name}
              description={medication.dose}
            >
              <ul className="flex flex-col gap-space-sm">
                {medication.reminders.map((reminder) => (
                  <li key={reminder.id}>
                    <Switch
                      // Con el medicamento en el texto, dos recordatorios a la misma
                      // hora no suenan igual en el lector de pantalla.
                      label={`${medication.name} a las ${reminder.time}`}
                      checked={reminder.enabled}
                      onChange={(event) =>
                        toggle(medication.id, reminder.id, event.target.checked)
                      }
                    />
                  </li>
                ))}
              </ul>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  )
}
