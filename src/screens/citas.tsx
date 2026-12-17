import { useState } from 'react'
import {
  IconCalendarEvent,
  IconCalendarX,
  IconClock,
  IconDental,
  IconEye,
  IconMapPin,
  IconStethoscope,
  type TablerIcon,
} from '@tabler/icons-react'
import { Badge, Button, Card, type ButtonProps } from '../components'
import { cn } from '../lib/cn'

export const titulo = 'Citas'

type Cita = {
  id: number
  especialidad: string
  profesional: string
  fecha: string
  hora: string
  lugar: string
  icono: TablerIcon
  cancelada: boolean
}

/** Citas de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const CITAS: Cita[] = [
  {
    id: 1,
    especialidad: 'Dentista',
    profesional: 'Dra. Lucía Ortega',
    fecha: 'Martes, 12 de enero',
    hora: '10:30',
    lugar: 'Clínica Dental Sonríe · Calle Mayor 14',
    icono: IconDental,
    cancelada: false,
  },
  {
    id: 2,
    especialidad: 'Medicina general',
    profesional: 'Dr. Andrés Gil',
    fecha: 'Jueves, 21 de enero',
    hora: '09:15',
    lugar: 'Centro de Salud Norte · Consulta 3',
    icono: IconStethoscope,
    cancelada: false,
  },
  {
    id: 3,
    especialidad: 'Oftalmología',
    profesional: 'Dra. Marta Ruiz',
    fecha: 'Lunes, 8 de febrero',
    hora: '17:00',
    lugar: 'Hospital San Rafael · Planta 2',
    icono: IconEye,
    cancelada: false,
  },
]

/**
 * Botón rojo para cancelar una cita, en #e11d48 exacto.
 *
 * Es un color distinto del rojo de la variante `danger` del sistema
 * (red-600), por eso se fuerza aquí con `!`: sin él, el color final
 * dependería del orden en que Tailwind escribe sus clases. Al pasar el ratón
 * y al pulsar se oscurece con los tonos rose-700 y rose-800, de la misma
 * familia de color.
 */
function BotonCancelar({ className, ...resto }: ButtonProps) {
  return (
    <Button
      {...resto}
      variant="danger"
      className={cn(
        'bg-[#e11d48]! outline-[#e11d48]! hover:bg-rose-700! active:bg-rose-800!',
        className,
      )}
    />
  )
}

function Dato({ icono: Icono, children }: { icono: TablerIcon; children: string }) {
  return (
    <li className="flex items-center gap-2 text-sm text-gray-700">
      <Icono
        size={16}
        stroke={1.8}
        className="shrink-0 text-gray-400"
        aria-hidden="true"
      />
      {children}
    </li>
  )
}

function TarjetaCita({
  cita,
  onCancelar,
}: {
  cita: Cita
  onCancelar: (id: number) => void
}) {
  const [confirmando, setConfirmando] = useState(false)

  let pie
  if (cita.cancelada) {
    pie = (
      <p className="text-sm text-gray-600">
        Has cancelado esta cita. Si necesitas otra, puedes pedirla de nuevo.
      </p>
    )
  } else if (confirmando) {
    pie = (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-700">
          ¿Seguro que quieres cancelar esta cita? No se puede deshacer.
        </p>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setConfirmando(false)}
          >
            Mantener cita
          </Button>
          <BotonCancelar
            size="sm"
            iconLeft={IconCalendarX}
            onClick={() => onCancelar(cita.id)}
          >
            Sí, cancelar
          </BotonCancelar>
        </div>
      </div>
    )
  } else {
    pie = (
      <div className="flex justify-end">
        <BotonCancelar
          size="sm"
          iconLeft={IconCalendarX}
          onClick={() => setConfirmando(true)}
        >
          Cancelar cita
        </BotonCancelar>
      </div>
    )
  }

  return (
    <Card
      icon={cita.icono}
      title={cita.especialidad}
      description={cita.profesional}
      action={
        cita.cancelada ? (
          <Badge variant="neutral">Cancelada</Badge>
        ) : (
          <Badge variant="success">Confirmada</Badge>
        )
      }
      footer={pie}
      className={cn(cita.cancelada && 'opacity-75')}
    >
      <ul className="space-y-2">
        <Dato icono={IconCalendarEvent}>{cita.fecha}</Dato>
        <Dato icono={IconClock}>{cita.hora}</Dato>
        <Dato icono={IconMapPin}>{cita.lugar}</Dato>
      </ul>
    </Card>
  )
}

export default function Citas() {
  const [citas, setCitas] = useState<Cita[]>(CITAS)

  const proximas = citas.filter((cita) => !cita.cancelada)
  const canceladas = citas.filter((cita) => cita.cancelada)

  function cancelar(id: number) {
    setCitas((previas) =>
      previas.map((cita) =>
        cita.id === id ? { ...cita, cancelada: true } : cita,
      ),
    )
  }

  return (
    <div>
      <header className="pb-6">
        <h1 className="text-2xl font-bold text-gray-900">Citas</h1>
        <p className="mt-2 max-w-2xl text-base text-gray-600">
          Tus próximas citas médicas. Si no puedes ir a alguna, cancélala para
          que otra persona pueda aprovechar el hueco.
        </p>
      </header>

      <section aria-labelledby="titulo-proximas">
        <h2
          id="titulo-proximas"
          className="pb-3 text-sm font-semibold text-gray-900"
        >
          Próximas ({proximas.length})
        </h2>
        {proximas.length === 0 ? (
          <Card>
            <p className="text-sm text-gray-600">
              No tienes citas pendientes.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {proximas.map((cita) => (
              <TarjetaCita key={cita.id} cita={cita} onCancelar={cancelar} />
            ))}
          </div>
        )}
      </section>

      {canceladas.length > 0 && (
        <section aria-labelledby="titulo-canceladas" className="pt-8">
          <h2
            id="titulo-canceladas"
            className="pb-3 text-sm font-semibold text-gray-900"
          >
            Canceladas ({canceladas.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {canceladas.map((cita) => (
              <TarjetaCita key={cita.id} cita={cita} onCancelar={cancelar} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
