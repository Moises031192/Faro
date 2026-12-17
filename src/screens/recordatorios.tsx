import { useState } from 'react'
import { IconBell, IconBellOff, IconPill } from '@tabler/icons-react'
import { Badge, Card, Switch } from '../components'

export const titulo = 'Recordatorios'

type Recordatorio = {
  id: number
  medicamento: string
  dosis: string
  hora: string
  frecuencia: string
  activo: boolean
}

/** Recordatorios de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const RECORDATORIOS: Recordatorio[] = [
  {
    id: 1,
    medicamento: 'Omeprazol 20 mg',
    dosis: '1 comprimido en ayunas',
    hora: '8:00',
    frecuencia: 'Todos los días',
    activo: true,
  },
  {
    id: 2,
    medicamento: 'Enalapril 10 mg',
    dosis: '1 comprimido',
    hora: '9:00',
    frecuencia: 'Todos los días',
    activo: true,
  },
  {
    id: 3,
    medicamento: 'Vitamina D 25.000 UI',
    dosis: '1 ampolla bebible',
    hora: '10:00',
    frecuencia: 'Cada domingo',
    activo: false,
  },
  {
    id: 4,
    medicamento: 'Metformina 850 mg',
    dosis: '1 comprimido con la cena',
    hora: '21:00',
    frecuencia: 'Todos los días',
    activo: true,
  },
  {
    id: 5,
    medicamento: 'Ibuprofeno 600 mg',
    dosis: '1 comprimido si hay dolor',
    hora: '14:00',
    frecuencia: 'Hasta el 20 de diciembre',
    activo: false,
  },
]

export default function Recordatorios() {
  const [recordatorios, setRecordatorios] =
    useState<Recordatorio[]>(RECORDATORIOS)

  const activos = recordatorios.filter((r) => r.activo).length

  function cambiar(id: number, activo: boolean) {
    setRecordatorios((previos) =>
      previos.map((r) => (r.id === id ? { ...r, activo } : r)),
    )
  }

  return (
    <div>
      <header className="flex flex-wrap items-center justify-between gap-3 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recordatorios</h1>
          <p className="mt-2 max-w-2xl text-base text-gray-600">
            Te avisamos a la hora de cada toma. Apaga un recordatorio si no lo
            necesitas por ahora: tu medicación no cambia.
          </p>
        </div>
        {/* Se anuncia en voz alta cuando cambia el número de activos. */}
        <div aria-live="polite">
          <Badge
            size="md"
            variant={activos > 0 ? 'info' : 'neutral'}
            icon={activos > 0 ? IconBell : IconBellOff}
          >
            {activos} de {recordatorios.length} activos
          </Badge>
        </div>
      </header>

      <ul className="space-y-4">
        {recordatorios.map((recordatorio) => (
          <li key={recordatorio.id}>
            <Card
              icon={IconPill}
              title={recordatorio.medicamento}
              description={`${recordatorio.dosis} · ${recordatorio.frecuencia}, a las ${recordatorio.hora}`}
              action={
                <Switch
                  hideLabel
                  label={`Recordatorio de ${recordatorio.medicamento} a las ${recordatorio.hora}`}
                  checked={recordatorio.activo}
                  onChange={(activo) => cambiar(recordatorio.id, activo)}
                />
              }
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
