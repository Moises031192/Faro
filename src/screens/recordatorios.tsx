import { useState } from 'react'
import {
  IconBellOff,
  IconBellRinging,
  IconMoon,
  IconSun,
  IconSunrise,
  type TablerIcon,
} from '@tabler/icons-react'
import { Badge, Card, Switch } from '../components'

export const titulo = 'Recordatorios'

type Franja = 'manana' | 'mediodia' | 'noche'

type Recordatorio = {
  id: number
  medicamento: string
  dosis: string
  hora: string
  frecuencia: string
  franja: Franja
  activo: boolean
}

/** Datos de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const RECORDATORIOS: Recordatorio[] = [
  {
    id: 1,
    medicamento: 'Omeprazol 20 mg',
    dosis: '1 comprimido en ayunas',
    hora: '08:00',
    frecuencia: 'Todos los días',
    franja: 'manana',
    activo: true,
  },
  {
    id: 2,
    medicamento: 'Vitamina D 25.000 UI',
    dosis: '1 ampolla bebida',
    hora: '09:00',
    frecuencia: 'Los lunes',
    franja: 'manana',
    activo: true,
  },
  {
    id: 3,
    medicamento: 'Enalapril 10 mg',
    dosis: '1 comprimido con la comida',
    hora: '14:00',
    frecuencia: 'Todos los días',
    franja: 'mediodia',
    activo: true,
  },
  {
    id: 4,
    medicamento: 'Ibuprofeno 600 mg',
    dosis: '1 comprimido si hay dolor',
    hora: '15:00',
    frecuencia: 'Hasta el 20 de diciembre',
    franja: 'mediodia',
    activo: false,
  },
  {
    id: 5,
    medicamento: 'Atorvastatina 20 mg',
    dosis: '1 comprimido',
    hora: '22:00',
    frecuencia: 'Todos los días',
    franja: 'noche',
    activo: true,
  },
]

const FRANJAS: { franja: Franja; titulo: string; icono: TablerIcon }[] = [
  { franja: 'manana', titulo: 'Mañana', icono: IconSunrise },
  { franja: 'mediodia', titulo: 'Mediodía', icono: IconSun },
  { franja: 'noche', titulo: 'Noche', icono: IconMoon },
]

export default function Recordatorios() {
  const [recordatorios, setRecordatorios] =
    useState<Recordatorio[]>(RECORDATORIOS)

  const activos = recordatorios.filter((r) => r.activo).length
  const total = recordatorios.length

  function cambiar(id: number, activo: boolean) {
    setRecordatorios((previos) =>
      previos.map((r) => (r.id === id ? { ...r, activo } : r)),
    )
  }

  return (
    <div className="max-w-2xl">
      <header className="pb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">Recordatorios</h1>
          <Badge
            variant={activos > 0 ? 'success' : 'neutral'}
            icon={activos > 0 ? IconBellRinging : IconBellOff}
            aria-live="polite"
          >
            {activos} de {total} activos
          </Badge>
        </div>
        <p className="mt-2 text-base text-gray-600">
          Elige de qué tomas quieres que te avisemos. Apagar un recordatorio no
          cambia tu tratamiento: si quieres dejar un medicamento, háblalo antes
          con tu médico.
        </p>
      </header>

      {activos === 0 && (
        <Card
          icon={IconBellOff}
          title="No recibirás ningún aviso"
          description="Todos los recordatorios están apagados. Puedes volver a encenderlos cuando quieras."
          className="mb-6"
        />
      )}

      <div className="space-y-6">
        {FRANJAS.map(({ franja, titulo: tituloFranja, icono }) => {
          const deLaFranja = recordatorios.filter((r) => r.franja === franja)
          if (deLaFranja.length === 0) return null

          return (
            <Card key={franja} icon={icono} title={tituloFranja}>
              <ul className="divide-y divide-gray-100">
                {deLaFranja.map((r) => (
                  <li key={r.id} className="py-4 first:pt-0 last:pb-0">
                    <Switch
                      checked={r.activo}
                      onCheckedChange={(activo) => cambiar(r.id, activo)}
                      label={r.medicamento}
                      description={`${r.hora} · ${r.dosis} · ${r.frecuencia}`}
                    />
                  </li>
                ))}
              </ul>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
