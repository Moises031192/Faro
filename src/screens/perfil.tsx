import { useState, type FormEvent } from 'react'
import {
  IconCircleCheck,
  IconDeviceFloppy,
  IconMail,
  IconUser,
} from '@tabler/icons-react'
import { Badge, Button, Card, Input } from '../components'

export const titulo = 'Editar perfil'

/** Datos de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const PERFIL_INICIAL = {
  nombre: 'Lucía Martín',
  email: 'lucia.martin@correo.es',
}

/**
 * Comprueba que el email tenga la forma «algo@dominio.ext»: sin espacios,
 * con una sola arroba y con al menos un punto en la parte del dominio.
 */
const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const ID_NOMBRE = 'perfil-nombre'
const ID_EMAIL = 'perfil-email'

function errorDeNombre(nombre: string): string | undefined {
  if (nombre.trim() === '') return 'Escribe tu nombre.'
  return undefined
}

function errorDeEmail(email: string): string | undefined {
  const limpio = email.trim()
  if (limpio === '') return 'Escribe tu email.'
  if (!FORMATO_EMAIL.test(limpio)) {
    return 'Este email no parece correcto. Revisa que tenga la forma nombre@dominio.com.'
  }
  return undefined
}

export default function Perfil() {
  const [nombre, setNombre] = useState(PERFIL_INICIAL.nombre)
  const [email, setEmail] = useState(PERFIL_INICIAL.email)
  const [guardado, setGuardado] = useState(PERFIL_INICIAL)

  /**
   * Los errores solo se enseñan cuando la persona ha salido del campo o ha
   * pulsado «Guardar»: así no aparece un aviso rojo mientras aún escribe.
   */
  const [tocados, setTocados] = useState({ nombre: false, email: false })
  const [avisoGuardado, setAvisoGuardado] = useState(false)

  const fallos = { nombre: errorDeNombre(nombre), email: errorDeEmail(email) }
  const hayCambios =
    nombre.trim() !== guardado.nombre || email.trim() !== guardado.email

  function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setTocados({ nombre: true, email: true })

    // Lleva el cursor al primer campo con error para corregirlo enseguida.
    if (fallos.nombre) return document.getElementById(ID_NOMBRE)?.focus()
    if (fallos.email) return document.getElementById(ID_EMAIL)?.focus()

    const nuevo = { nombre: nombre.trim(), email: email.trim() }
    setNombre(nuevo.nombre)
    setEmail(nuevo.email)
    setGuardado(nuevo)
    setAvisoGuardado(true)
  }

  function descartar() {
    setNombre(guardado.nombre)
    setEmail(guardado.email)
    setTocados({ nombre: false, email: false })
  }

  return (
    <div className="max-w-xl">
      <header className="pb-6">
        <h1 className="text-2xl font-bold text-gray-900">Editar perfil</h1>
        <p className="mt-2 text-base text-gray-600">
          Mantén al día tus datos de contacto. Usaremos tu email para avisarte
          de citas y resultados.
        </p>
      </header>

      <form noValidate onSubmit={guardar}>
        <Card
          icon={IconUser}
          title="Tus datos"
          description="Los cambios se aplican al pulsar «Guardar»."
          footer={
            <div className="flex flex-wrap items-center justify-end gap-2">
              <div className="mr-auto" aria-live="polite">
                {avisoGuardado && !hayCambios && (
                  <Badge variant="success" icon={IconCircleCheck}>
                    Cambios guardados
                  </Badge>
                )}
              </div>
              <Button
                variant="ghost"
                onClick={descartar}
                disabled={!hayCambios}
              >
                Descartar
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
              name="nombre"
              autoComplete="name"
              icon={IconUser}
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value)
                setAvisoGuardado(false)
              }}
              onBlur={() => setTocados((t) => ({ ...t, nombre: true }))}
              error={tocados.nombre ? fallos.nombre : undefined}
            />
            <Input
              id={ID_EMAIL}
              label="Email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              icon={IconMail}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setAvisoGuardado(false)
              }}
              onBlur={() => setTocados((t) => ({ ...t, email: true }))}
              error={tocados.email ? fallos.email : undefined}
              hint="Por ejemplo: nombre@dominio.com"
            />
          </div>
        </Card>
      </form>
    </div>
  )
}
