import { useState, type FormEvent } from 'react'
import {
  IconCircleCheck,
  IconDeviceFloppy,
  IconMail,
  IconUser,
} from '@tabler/icons-react'
import { Button, Card, Input } from '../components'

export const titulo = 'Editar perfil'

type Perfil = {
  nombre: string
  email: string
}

type Campo = keyof Perfil

const ID_NOMBRE = 'perfil-nombre'
const ID_EMAIL = 'perfil-email'

/** Datos de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const PERFIL_INICIAL: Perfil = {
  nombre: 'Lucía Martín',
  email: 'lucia.martin@ejemplo.com',
}

/**
 * Comprueba que el email tenga la forma algo@dominio.ext: sin espacios, con
 * una sola arroba y con al menos un punto después de ella.
 */
const FORMA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validar(perfil: Perfil): Partial<Record<Campo, string>> {
  const errores: Partial<Record<Campo, string>> = {}
  const nombre = perfil.nombre.trim()
  const email = perfil.email.trim()

  if (nombre === '') {
    errores.nombre = 'Escribe tu nombre.'
  }

  if (email === '') {
    errores.email = 'Escribe tu email.'
  } else if (!FORMA_EMAIL.test(email)) {
    errores.email =
      'Este email no parece correcto. Revisa que tenga la forma nombre@dominio.com.'
  }

  return errores
}

export default function EditarPerfil() {
  const [guardado, setGuardado] = useState<Perfil>(PERFIL_INICIAL)
  const [perfil, setPerfil] = useState<Perfil>(PERFIL_INICIAL)
  /**
   * Campos que la persona ya ha dejado atrás. Los errores solo se enseñan en
   * ellos (o al intentar guardar), para no regañar mientras aún se escribe.
   */
  const [tocados, setTocados] = useState<Record<Campo, boolean>>({
    nombre: false,
    email: false,
  })
  const [avisoGuardado, setAvisoGuardado] = useState(false)

  const errores = validar(perfil)
  const hayCambios =
    perfil.nombre.trim() !== guardado.nombre ||
    perfil.email.trim() !== guardado.email

  function cambiar(campo: Campo, valor: string) {
    setPerfil((previo) => ({ ...previo, [campo]: valor }))
    setAvisoGuardado(false)
  }

  function marcarTocado(campo: Campo) {
    setTocados((previo) => ({ ...previo, [campo]: true }))
  }

  function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setTocados({ nombre: true, email: true })

    // Si algo falla, llevamos el cursor al primer campo con error.
    if (errores.nombre) {
      document.getElementById(ID_NOMBRE)?.focus()
      return
    }
    if (errores.email) {
      document.getElementById(ID_EMAIL)?.focus()
      return
    }

    const limpio = {
      nombre: perfil.nombre.trim(),
      email: perfil.email.trim(),
    }
    setGuardado(limpio)
    setPerfil(limpio)
    setTocados({ nombre: false, email: false })
    setAvisoGuardado(true)
  }

  function descartar() {
    setPerfil(guardado)
    setTocados({ nombre: false, email: false })
    setAvisoGuardado(false)
  }

  return (
    <div className="max-w-xl">
      <header className="pb-6">
        <h1 className="text-2xl font-bold text-gray-900">Editar perfil</h1>
        <p className="mt-2 text-base text-gray-600">
          Estos datos se usan para identificarte y para enviarte avisos de tus
          citas y revisiones.
        </p>
      </header>

      <form noValidate onSubmit={guardar}>
        <Card
          icon={IconUser}
          title="Datos personales"
          description="Los dos campos son obligatorios."
          footer={
            <div className="flex flex-wrap justify-end gap-2">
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
              id={ID_NOMBRE}
              label="Nombre"
              icon={IconUser}
              autoComplete="name"
              required
              value={perfil.nombre}
              onChange={(evento) => cambiar('nombre', evento.target.value)}
              onBlur={() => marcarTocado('nombre')}
              error={tocados.nombre ? errores.nombre : undefined}
            />
            <Input
              id={ID_EMAIL}
              label="Email"
              type="email"
              icon={IconMail}
              autoComplete="email"
              inputMode="email"
              required
              value={perfil.email}
              onChange={(evento) => cambiar('email', evento.target.value)}
              onBlur={() => marcarTocado('email')}
              hint="Por ejemplo: nombre@dominio.com"
              error={tocados.email ? errores.email : undefined}
            />
          </div>
        </Card>
      </form>

      <div role="status" aria-live="polite" className="mt-4 min-h-6">
        {avisoGuardado && (
          <p className="flex items-center gap-2 text-sm text-teal-700">
            <IconCircleCheck size={18} stroke={2} aria-hidden="true" />
            Cambios guardados.
          </p>
        )}
      </div>
    </div>
  )
}
