import { useState } from 'react'
import { IconPill } from '@tabler/icons-react'
import { Card, Switch } from '@/components'

export const titulo = 'Recordatorios'

type Reminder = {
  id: string
  /** La hora de la toma, como se lee: «08:00». */
  time: string
  enabled: boolean
}

type Medication = {
  id: string
  name: string
  /** Una frase corta con la pauta: cuánto y cómo se toma. */
  dosage: string
  reminders: Reminder[]
}

/** Medicación de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const MEDICATIONS: Medication[] = [
  {
    id: 'ibuprofeno',
    name: 'Ibuprofeno 600 mg',
    dosage: '1 comprimido después de comer',
    reminders: [
      { id: 'ibuprofeno-0800', time: '08:00', enabled: true },
      { id: 'ibuprofeno-1400', time: '14:00', enabled: true },
      { id: 'ibuprofeno-2200', time: '22:00', enabled: false },
    ],
  },
  {
    id: 'omeprazol',
    name: 'Omeprazol 20 mg',
    dosage: '1 cápsula en ayunas',
    reminders: [{ id: 'omeprazol-0730', time: '07:30', enabled: true }],
  },
  {
    id: 'vitamina-d',
    name: 'Vitamina D 25.000 UI',
    dosage: '1 ampolla cada 15 días',
    reminders: [{ id: 'vitamina-d-1000', time: '10:00', enabled: false }],
  },
]

/**
 * Recordatorios de la medicación: una tarjeta por medicamento y, dentro, un interruptor
 * por cada toma. El cambio se aplica al pulsar, sin botón de guardar (contracts/switch.json).
 */
export default function MedicationReminders() {
  const [medications, setMedications] = useState(MEDICATIONS)

  function toggleReminder(medicationId: string, reminderId: string, enabled: boolean) {
    setMedications((current) =>
      current.map((medication) =>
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
    <div className="flex max-w-content-width-lg flex-col gap-space-lg">
      <header className="flex flex-col gap-space-xs">
        <h1 className="text-heading text-text-neutral">Recordatorios de medicación</h1>
        <p className="text-body text-text-neutral-subtle">
          Elige a qué tomas quieres que te avisemos. Los cambios se guardan al momento.
        </p>
      </header>

      {medications.map((medication) => (
        <Card
          key={medication.id}
          headingLevel={2}
          iconStart={IconPill}
          title={medication.name}
          description={medication.dosage}
        >
          {/* El grupo lleva el nombre del medicamento: al llegar con el lector de pantalla
              se oye de qué medicamento es cada toma, aunque el texto solo diga la hora. */}
          <div
            role="group"
            aria-label={`Recordatorios de ${medication.name}`}
            className="flex flex-col gap-space-sm"
          >
            {medication.reminders.map((reminder) => (
              <Switch
                key={reminder.id}
                label={`Toma de las ${reminder.time}`}
                checked={reminder.enabled}
                onChange={(event) =>
                  toggleReminder(medication.id, reminder.id, event.target.checked)
                }
              />
            ))}
          </div>
        </Card>
      ))}
    </div>
  )
}
