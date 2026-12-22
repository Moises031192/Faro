import { useState, type FormEvent } from 'react'
import {
  IconCircleCheck,
  IconDeviceFloppy,
  IconMail,
  IconUser,
} from '@tabler/icons-react'
import { Button, Card, Input } from '../components'

export const titulo = 'Editar perfil'

type Datos = { nombre: string; email: string }
type Campo = keyof Datos

/** Datos de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const PERFIL_INICIAL: Datos = {
  nombre: 'Lucía Martín',
  email: 'lucia.martin@correo.es',
}

/**
 * Comprobación sencilla de la forma de un email: algo antes de la arroba,
 * algo después, un punto y una terminación de al menos dos letras, sin
 * espacios. No garantiza que el buzón exista, solo que está bien escrito.
 */
const FORMA_EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/

function validar(campo: Campo, valor: string): string | undefined {
  const limpio = valor.trim()

  if (campo === 'nombre') {
    if (limpio === '') return 'Escribe tu nombre.'
    return undefined
  }

  if (limpio === '') return 'Escribe tu email.'
  if (!FORMA_EMAIL.test(limpio)) {
    return 'Este email no parece bien escrito. Revisa que tenga una @ y un dominio, por ejemplo: nombre@correo.es'
  }
  return undefined
}

export default function Perfil() {
  const [guardado, setGuardado] = useState<Datos>(PERFIL_INICIAL)
  const [datos, setDatos] = useState<Datos>(PERFIL_INICIAL)
  /**
   * Campos que la persona ya ha tocado y dejado. Hasta entonces no se
   * muestra el error, para no regañar mientras alguien aún está escribiendo.
   */
  const [tocados, setTocados] = useState<Record<Campo, boolean>>({
    nombre: false,
    email: false,
  })
  const [aviso, setAviso] = useState(false)

  const errores: Record<Campo, string | undefined> = {
    nombre: validar('nombre', datos.nombre),
    email: validar('email', datos.email),
  }
  const hayCambios =
    datos.nombre.trim() !== guardado.nombre ||
    datos.email.trim() !== guardado.email

  function cambiar(campo: Campo, valor: string) {
    setDatos((previos) => ({ ...previos, [campo]: valor }))
    setAviso(false)
  }

  function salir(campo: Campo) {
    setTocados((previos) => ({ ...previos, [campo]: true }))
  }

  function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setTocados({ nombre: true, email: true })

    const primeroConError = (['nombre', 'email'] as const).find(
      (campo) => errores[campo],
    )
    if (primeroConError) {
      document.getElementById(`perfil-${primeroConError}`)?.focus()
      return
    }

    const limpio = { nombre: datos.nombre.trim(), email: datos.email.trim() }
    setGuardado(limpio)
    setDatos(limpio)
    setTocados({ nombre: false, email: false })
    setAviso(true)
  }

  function descartar() {
    setDatos(guardado)
    setTocados({ nombre: false, email: false })
    setAviso(false)
  }

  return (
    <div className="max-w-xl">
      <header className="pb-6">
        <h1 className="text-2xl font-bold text-gray-900">Editar perfil</h1>
        <p className="mt-2 text-base text-gray-600">
          Así te llamaremos en Faro y aquí te avisaremos de tus citas y
          resultados.
        </p>
      </header>

      <form noValidate onSubmit={guardar}>
        <Card
          icon={IconUser}
          title="Tus datos"
          description="Puedes cambiarlos cuando quieras."
          footer={
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                variant="ghost"
                onClick={descartar}
                disabled={!hayCambios}
              >
                Descartar cambios
              </Button>
              <Button
                type="submit"
                iconLeft={IconDeviceFloppy}
                disabled={!hayCambios}
              >
                Guardar
              </Button>
            </div>
          }
        >
          <div className="space-y-5">
            <Input
              id="perfil-nombre"
              label="Nombre"
              autoComplete="name"
              icon={IconUser}
              value={datos.nombre}
              onChange={(evento) => cambiar('nombre', evento.target.value)}
              onBlur={() => salir('nombre')}
              error={tocados.nombre ? errores.nombre : undefined}
              required
            />
            <Input
              id="perfil-email"
              label="Email"
              type="email"
              inputMode="email"
              autoComplete="email"
              spellCheck={false}
              icon={IconMail}
              placeholder="nombre@correo.es"
              value={datos.email}
              onChange={(evento) => cambiar('email', evento.target.value)}
              onBlur={() => salir('email')}
              error={tocados.email ? errores.email : undefined}
              hint="Lo usamos para avisarte; no lo compartimos con nadie."
              required
            />
          </div>
        </Card>
      </form>

      {/* Zona que los lectores de pantalla anuncian en voz alta al cambiar. */}
      <div role="status" aria-live="polite" className="mt-4">
        {aviso && (
          <p className="flex items-center gap-2 text-sm text-teal-700">
            <IconCircleCheck size={18} stroke={2} aria-hidden="true" />
            Hemos guardado tus cambios.
          </p>
        )}
      </div>
    </div>
  )
}
