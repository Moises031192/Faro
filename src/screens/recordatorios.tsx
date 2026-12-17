import { useState } from 'react'
import { IconBell, IconBellOff, IconPill } from '@tabler/icons-react'
import { Badge, Card, Switch } from '../components'

export const titulo = 'Recordatorios'

type Recordatorio = {
  id: string
  hora: string
  /** Qué días suena: «Todos los días», «Domingos»... */
  frecuencia: string
  /** Cómo tomarla en esa toma concreta. */
  indicacion: string
  activo: boolean
}

type Medicamento = {
  id: string
  nombre: string
  recordatorios: Recordatorio[]
}

/** Medicación de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const MEDICACION: Medicamento[] = [
  {
    id: 'omeprazol',
    nombre: 'Omeprazol 20 mg',
    recordatorios: [
      {
        id: 'omeprazol-0800',
        hora: '08:00',
        frecuencia: 'Todos los días',
        indicacion: '1 comprimido en ayunas',
        activo: true,
      },
    ],
  },
  {
    id: 'metformina',
    nombre: 'Metformina 850 mg',
    recordatorios: [
      {
        id: 'metformina-0900',
        hora: '09:00',
        frecuencia: 'Todos los días',
        indicacion: '1 comprimido con el desayuno',
        activo: true,
      },
      {
        id: 'metformina-2100',
        hora: '21:00',
        frecuencia: 'Todos los días',
        indicacion: '1 comprimido con la cena',
        activo: true,
      },
    ],
  },
  {
    id: 'atorvastatina',
    nombre: 'Atorvastatina 20 mg',
    recordatorios: [
      {
        id: 'atorvastatina-2230',
        hora: '22:30',
        frecuencia: 'Todos los días',
        indicacion: '1 comprimido antes de dormir',
        activo: false,
      },
    ],
  },
  {
    id: 'vitamina-d',
    nombre: 'Vitamina D 25.000 UI',
    recordatorios: [
      {
        id: 'vitamina-d-1000',
        hora: '10:00',
        frecuencia: 'Domingos',
        indicacion: '1 ampolla bebible',
        activo: true,
      },
    ],
  },
]

function TarjetaMedicamento({
  medicamento,
  onCambiar,
}: {
  medicamento: Medicamento
  onCambiar: (idRecordatorio: string, activo: boolean) => void
}) {
  const activos = medicamento.recordatorios.filter((r) => r.activo).length
  const total = medicamento.recordatorios.length

  return (
    <Card
      icon={IconPill}
      title={medicamento.nombre}
      description={
        total === 1 ? '1 recordatorio' : `${total} recordatorios`
      }
      action={
        activos === 0 ? (
          <Badge icon={IconBellOff}>Sin avisos</Badge>
        ) : (
          <Badge variant="success" icon={IconBell}>
            {activos === total ? 'Con avisos' : `${activos} de ${total} con aviso`}
          </Badge>
        )
      }
    >
      <ul className="divide-y divide-gray-200 border-t border-gray-200">
        {medicamento.recordatorios.map((recordatorio) => (
          <li key={recordatorio.id} className="py-3 last:pb-0">
            <Switch
              label={`${recordatorio.hora} · ${recordatorio.frecuencia}`}
              description={recordatorio.indicacion}
              // El nombre del medicamento solo se ve en la cabecera de la
              // tarjeta; aquí lo añadimos para quien navega con lector de
              // pantalla y salta de interruptor en interruptor.
              aria-label={`Recordatorio de ${medicamento.nombre}, ${recordatorio.hora}, ${recordatorio.frecuencia.toLowerCase()}`}
              checked={recordatorio.activo}
              onCheckedChange={(activo) => onCambiar(recordatorio.id, activo)}
            />
          </li>
        ))}
      </ul>
    </Card>
  )
}

export default function Recordatorios() {
  const [medicacion, setMedicacion] = useState<Medicamento[]>(MEDICACION)

  const todos = medicacion.flatMap((m) => m.recordatorios)
  const activos = todos.filter((r) => r.activo).length

  function cambiar(idRecordatorio: string, activo: boolean) {
    setMedicacion((previa) =>
      previa.map((medicamento) => ({
        ...medicamento,
        recordatorios: medicamento.recordatorios.map((recordatorio) =>
          recordatorio.id === idRecordatorio
            ? { ...recordatorio, activo }
            : recordatorio,
        ),
      })),
    )
  }

  return (
    <div>
      <header className="pb-6">
        <h1 className="text-2xl font-bold text-gray-900">Recordatorios</h1>
        <p className="mt-2 max-w-2xl text-base text-gray-600">
          Te avisamos a la hora de cada toma. Apaga un recordatorio si no lo
          necesitas; puedes volver a encenderlo cuando quieras.
        </p>
        <p className="mt-3 text-sm text-gray-700" aria-live="polite">
          <span className="font-semibold text-gray-900">{activos}</span> de{' '}
          {todos.length} recordatorios encendidos
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {medicacion.map((medicamento) => (
          <TarjetaMedicamento
            key={medicamento.id}
            medicamento={medicamento}
            onCambiar={cambiar}
          />
        ))}
      </div>

      <p className="mt-6 max-w-2xl text-sm text-gray-500">
        Apagar un recordatorio solo deja de avisarte: no cambia tu tratamiento.
        Si quieres dejar o cambiar una medicación, consúltalo antes con tu
        médico.
      </p>
    </div>
  )
}
