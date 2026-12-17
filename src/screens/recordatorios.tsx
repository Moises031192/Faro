import { useState } from 'react'
import { IconPill } from '@tabler/icons-react'
import { Card, Switch, Toast } from '@/components'

export const titulo = 'Recordatorios'

type Reminder = {
  id: string
  /** Texto del interruptor: nombra la toma, sin verbo ni estado. */
  label: string
  active: boolean
}

type Medication = {
  id: string
  name: string
  dosage: string
  reminders: Reminder[]
}

/** Medicación de ejemplo, para ver la pantalla con datos nada más entrar. */
const MEDICATIONS: Medication[] = [
  {
    id: 'ibuprofen',
    name: 'Ibuprofeno 600 mg',
    dosage: 'Un comprimido después de cada comida.',
    reminders: [
      { id: 'ibuprofen-0800', label: 'Ibuprofeno a las 08:00', active: true },
      { id: 'ibuprofen-1400', label: 'Ibuprofeno a las 14:00', active: true },
      { id: 'ibuprofen-2100', label: 'Ibuprofeno a las 21:00', active: false },
    ],
  },
  {
    id: 'omeprazole',
    name: 'Omeprazol 20 mg',
    dosage: 'Una cápsula en ayunas.',
    reminders: [{ id: 'omeprazole-0730', label: 'Omeprazol a las 07:30', active: true }],
  },
  {
    id: 'enalapril',
    name: 'Enalapril 10 mg',
    dosage: 'Un comprimido por la mañana y otro por la noche.',
    reminders: [
      { id: 'enalapril-0900', label: 'Enalapril a las 09:00', active: true },
      { id: 'enalapril-2100', label: 'Enalapril a las 21:00', active: true },
    ],
  },
]

/** Guarda si un recordatorio está activado. Si no se puede guardar, la promesa falla. */
export type SaveReminder = (reminderId: string, active: boolean) => Promise<void>

/** Guardado de relleno: no hay servidor detrás de esta pantalla. */
const fakeSaveReminder: SaveReminder = () =>
  new Promise((resolve) => window.setTimeout(resolve, 300))

type SaveError = { label: string; active: boolean }

function MedicationCard({
  medication,
  onToggle,
}: {
  medication: Medication
  onToggle: (reminder: Reminder, active: boolean) => void
}) {
  return (
    <Card headingLevel={2} iconStart={IconPill} title={medication.name} description={medication.dosage}>
      <ul className="flex flex-col gap-space-md">
        {medication.reminders.map((reminder) => (
          <li key={reminder.id}>
            <Switch
              label={reminder.label}
              checked={reminder.active}
              onChange={(event) => onToggle(reminder, event.target.checked)}
            />
          </li>
        ))}
      </ul>
    </Card>
  )
}

export function MedicationReminders({
  saveReminder = fakeSaveReminder,
}: {
  saveReminder?: SaveReminder
}) {
  const [medications, setMedications] = useState<Medication[]>(MEDICATIONS)
  const [saveError, setSaveError] = useState<SaveError | null>(null)

  function setReminder(reminderId: string, active: boolean) {
    setMedications((previous) =>
      previous.map((medication) => ({
        ...medication,
        reminders: medication.reminders.map((reminder) =>
          reminder.id === reminderId ? { ...reminder, active } : reminder,
        ),
      })),
    )
  }

  async function toggleReminder(reminder: Reminder, active: boolean) {
    // El cambio se ve al momento, sin botón de guardar (contrato de Switch).
    setReminder(reminder.id, active)
    try {
      await saveReminder(reminder.id, active)
    } catch {
      // Si no se ha podido guardar, el interruptor vuelve a como estaba y se avisa.
      setReminder(reminder.id, !active)
      setSaveError({ label: reminder.label, active: !active })
    }
  }

  return (
    <div className="flex max-w-content-width-lg flex-col gap-space-lg">
      {medications.map((medication) => (
        <MedicationCard key={medication.id} medication={medication} onToggle={toggleReminder} />
      ))}

      <Toast
        className="fixed right-space-lg bottom-space-lg left-space-lg z-10 ml-auto"
        open={saveError !== null}
        onClose={() => setSaveError(null)}
        variant="error"
        title="No se ha podido guardar el cambio"
        description={
          saveError
            ? `El recordatorio «${saveError.label}» sigue ${saveError.active ? 'activado' : 'desactivado'}. Revisa tu conexión y vuelve a intentarlo.`
            : undefined
        }
      />
    </div>
  )
}

export default function RemindersScreen() {
  return <MedicationReminders />
}
