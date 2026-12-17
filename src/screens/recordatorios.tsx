import { useState } from 'react'
import { IconBell, IconBellOff, IconPill } from '@tabler/icons-react'
import { Badge, Card, Switch } from '../components'

export const titulo = 'Recordatorios'

type Recordatorio = {
  id: number
  medicamento: string
  dosis: string
  hora: string
  indicacion: string
  activo: boolean
}

/** Recordatorios de ejemplo, ordenados por hora. No se guardan en ningún sitio. */
const RECORDATORIOS: Recordatorio[] = [
  {
    id: 1,
    medicamento: 'Omeprazol 20 mg',
    dosis: '1 comprimido',
    hora: '08:00',
    indicacion: 'En ayunas, media hora antes del desayuno',
    activo: true,
  },
  {
    id: 2,
    medicamento: 'Metformina 850 mg',
    dosis: '1 comprimido',
    hora: '09:00',
    indicacion: 'Con el desayuno',
    activo: true,
  },
  {
    id: 3,
    medicamento: 'Vitamina D 25.000 UI',
    dosis: '1 ampolla',
    hora: '10:00',
    indicacion: 'Una vez al mes, el día 1',
    activo: false,
  },
  {
    id: 4,
    medicamento: 'Metformina 850 mg',
    dosis: '1 comprimido',
    hora: '21:00',
    indicacion: 'Con la cena',
    activo: true,
  },
  {
    id: 5,
    medicamento: 'Atorvastatina 20 mg',
    dosis: '1 comprimido',
    hora: '22:30',
    indicacion: 'Antes de dormir',
    activo: true,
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
      <header className="pb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Recordatorios de medicación
        </h1>
        <p className="mt-2 max-w-2xl text-base text-gray-600">
          Te avisamos a la hora de cada toma. Desactiva un recordatorio si no lo
          necesitas por ahora: la medicación sigue en tu lista.
        </p>
        <p className="mt-4" aria-live="polite">
          <Badge
            size="md"
            variant={activos > 0 ? 'info' : 'neutral'}
            icon={activos > 0 ? IconBell : IconBellOff}
          >
            {activos === 1
              ? '1 recordatorio activo'
              : `${activos} recordatorios activos`}{' '}
            de {recordatorios.length}
          </Badge>
        </p>
      </header>

      <ul className="space-y-3">
        {recordatorios.map((recordatorio) => (
          <li key={recordatorio.id}>
            <Card
              icon={IconPill}
              title={`${recordatorio.hora} · ${recordatorio.medicamento}`}
              description={`${recordatorio.dosis}. ${recordatorio.indicacion}.`}
              action={
                <Switch
                  checked={recordatorio.activo}
                  onCheckedChange={(activo) => cambiar(recordatorio.id, activo)}
                  aria-label={`Recordatorio de ${recordatorio.medicamento} a las ${recordatorio.hora}`}
                />
              }
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
