import { useState } from 'react'
import { IconBell, IconBellOff, IconPill } from '@tabler/icons-react'
import { Badge, Card, Switch } from '../components'

export const titulo = 'Recordatorios'

type Recordatorio = {
  id: number
  medicamento: string
  dosis: string
  /** Hora del aviso, en formato 24 h: '08:00'. */
  hora: string
  /** Cuándo se repite: 'Todos los días', 'Lunes y jueves'... */
  frecuencia: string
  activo: boolean
}

/** Recordatorios de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const RECORDATORIOS: Recordatorio[] = [
  {
    id: 1,
    medicamento: 'Omeprazol 20 mg',
    dosis: '1 comprimido en ayunas',
    hora: '08:00',
    frecuencia: 'Todos los días',
    activo: true,
  },
  {
    id: 2,
    medicamento: 'Enalapril 10 mg',
    dosis: '1 comprimido',
    hora: '09:00',
    frecuencia: 'Todos los días',
    activo: true,
  },
  {
    id: 3,
    medicamento: 'Vitamina D 25.000 UI',
    dosis: '1 ampolla bebible',
    hora: '13:30',
    frecuencia: 'Cada 15 días, en domingo',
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
    medicamento: 'Lorazepam 1 mg',
    dosis: 'Medio comprimido si lo necesitas',
    hora: '23:00',
    frecuencia: 'Solo cuando lo necesites',
    activo: false,
  },
]

function FilaRecordatorio({
  recordatorio,
  onCambiar,
}: {
  recordatorio: Recordatorio
  onCambiar: (activo: boolean) => void
}) {
  const { medicamento, dosis, hora, frecuencia, activo } = recordatorio

  return (
    <li>
      <Card
        icon={IconPill}
        title={medicamento}
        description={`${dosis} · ${frecuencia}`}
        action={
          <Switch
            checked={activo}
            onCheckedChange={onCambiar}
            aria-label={`Recordatorio de ${medicamento} a las ${hora}`}
          />
        }
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-gray-800">
              {hora}
            </span>
            {activo ? (
              <Badge variant="info" icon={IconBell}>
                Te avisaremos
              </Badge>
            ) : (
              <Badge icon={IconBellOff}>Sin aviso</Badge>
            )}
          </div>
        }
      />
    </li>
  )
}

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
          Enciende o apaga el aviso de cada toma. Apagar un recordatorio no
          cambia tu tratamiento: solo deja de avisarte.
        </p>
        <p className="mt-4" aria-live="polite">
          <Badge size="md" variant={activos > 0 ? 'info' : 'neutral'}>
            {activos} de {recordatorios.length} activos
          </Badge>
        </p>
      </header>

      <ul className="space-y-4">
        {recordatorios.map((recordatorio) => (
          <FilaRecordatorio
            key={recordatorio.id}
            recordatorio={recordatorio}
            onCambiar={(activo) => cambiar(recordatorio.id, activo)}
          />
        ))}
      </ul>
    </div>
  )
}
