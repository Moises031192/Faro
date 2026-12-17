import { useState } from 'react'
import { IconPill } from '@tabler/icons-react'
import { Card, Switch, Toast } from '@/components'
import { guardarRecordatorio, MEDICACION, type Medicacion } from '../lib/recordatorios'

export const titulo = 'Recordatorios'

/** Cambia el valor de un recordatorio y deja el resto como estaba. */
function conRecordatorio(lista: Medicacion[], id: string, activo: boolean): Medicacion[] {
  return lista.map((medicacion) => ({
    ...medicacion,
    recordatorios: medicacion.recordatorios.map((recordatorio) =>
      recordatorio.id === id ? { ...recordatorio, activo } : recordatorio,
    ),
  }))
}

export default function Recordatorios() {
  const [medicacion, setMedicacion] = useState<Medicacion[]>(MEDICACION)
  const [errorAbierto, setErrorAbierto] = useState(false)

  /**
   * El cambio se ve en cuanto se pulsa (contrato de Switch: sin botón de guardar). Si no
   * se puede guardar, el interruptor vuelve a como estaba y un aviso lo explica.
   */
  async function cambiar(id: string, activo: boolean) {
    setMedicacion((actual) => conRecordatorio(actual, id, activo))
    try {
      await guardarRecordatorio(id, activo)
    } catch {
      setMedicacion((actual) => conRecordatorio(actual, id, !activo))
      setErrorAbierto(true)
    }
  }

  return (
    <div className="flex max-w-content-width-lg flex-col gap-space-xl">
      <header className="flex flex-col gap-space-xs">
        <h1 className="text-heading text-text-neutral">Recordatorios de medicación</h1>
        <p className="text-body text-text-neutral">
          Elige de qué tomas quieres recibir un aviso. Cada cambio se guarda al momento.
        </p>
      </header>

      <ul className="flex flex-col gap-space-md">
        {medicacion.map((medicamento) => (
          <li key={medicamento.id}>
            <Card
              headingLevel={2}
              iconStart={IconPill}
              title={medicamento.titulo}
              description={medicamento.pauta}
            >
              <ul className="flex flex-col gap-space-sm">
                {medicamento.recordatorios.map((recordatorio) => (
                  <li key={recordatorio.id}>
                    <Switch
                      label={`${medicamento.nombre} a las ${recordatorio.hora}`}
                      checked={recordatorio.activo}
                      onChange={(evento) => cambiar(recordatorio.id, evento.target.checked)}
                    />
                  </li>
                ))}
              </ul>
            </Card>
          </li>
        ))}
      </ul>

      {/* El aviso queda fijo abajo, centrado, sin tapar los lados en el móvil. */}
      <div className="fixed inset-x-space-md bottom-space-md z-20 flex justify-center">
        <Toast
          open={errorAbierto}
          variant="error"
          title="No se ha guardado el cambio"
          description="Revisa la conexión e inténtalo de nuevo. El recordatorio sigue como estaba."
          onClose={() => setErrorAbierto(false)}
        />
      </div>
    </div>
  )
}
