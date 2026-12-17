// Datos y lógica de la pantalla de recordatorios de medicación (src/screens/recordatorios.tsx).
// No hay ningún servidor detrás: los datos son de ejemplo y el guardado se simula.

export type Recordatorio = {
  id: string
  /** Hora de la toma, como se muestra: «08:00». */
  hora: string
  /** true si la persona recibe el aviso de esta toma. */
  activo: boolean
}

export type Medicacion = {
  id: string
  /** Nombre corto, para el texto de cada interruptor: «Metformina». */
  nombre: string
  /** Nombre con la dosis, para el título de la tarjeta: «Metformina 850 mg». */
  titulo: string
  /** La pauta en una frase: cuándo y cómo se toma. */
  pauta: string
  recordatorios: Recordatorio[]
}

/** Medicación de ejemplo, para ver la pantalla con datos nada más entrar. */
export const MEDICACION: Medicacion[] = [
  {
    id: 'omeprazol',
    nombre: 'Omeprazol',
    titulo: 'Omeprazol 20 mg',
    pauta: 'Una cápsula en ayunas, media hora antes del desayuno',
    recordatorios: [{ id: 'omeprazol-0730', hora: '07:30', activo: true }],
  },
  {
    id: 'metformina',
    nombre: 'Metformina',
    titulo: 'Metformina 850 mg',
    pauta: 'Un comprimido con el desayuno y otro con la cena',
    recordatorios: [
      { id: 'metformina-0800', hora: '08:00', activo: true },
      { id: 'metformina-2100', hora: '21:00', activo: true },
    ],
  },
  {
    id: 'enalapril',
    nombre: 'Enalapril',
    titulo: 'Enalapril 10 mg',
    pauta: 'Un comprimido por la mañana',
    recordatorios: [{ id: 'enalapril-0900', hora: '09:00', activo: true }],
  },
  {
    id: 'atorvastatina',
    nombre: 'Atorvastatina',
    titulo: 'Atorvastatina 20 mg',
    pauta: 'Un comprimido antes de dormir',
    recordatorios: [{ id: 'atorvastatina-2230', hora: '22:30', activo: false }],
  },
]

/** Cuánto tarda el guardado simulado, en milisegundos. */
const ESPERA = 300

/**
 * Guarda si un recordatorio está activado. Simula una llamada al servidor: tarda un poco
 * y falla si el dispositivo no tiene conexión, para que la pantalla pueda mostrar qué
 * pasa cuando un cambio no se guarda.
 */
export function guardarRecordatorio(id: string, activo: boolean): Promise<void> {
  return new Promise((resolver, rechazar) => {
    window.setTimeout(() => {
      if (!navigator.onLine) {
        rechazar(new Error(`Sin conexión: no se ha guardado ${id} = ${activo}`))
        return
      }
      resolver()
    }, ESPERA)
  })
}
