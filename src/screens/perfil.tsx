import { useId, useState, type FormEvent } from 'react'
import {
  IconCircleCheck,
  IconDeviceFloppy,
  IconMail,
  IconUser,
} from '@tabler/icons-react'
import { Badge, Button, Card, Input } from '../components'

export const titulo = 'Editar perfil'

type Perfil = {
  nombre: string
  email: string
}

type Errores = Partial<Record<keyof Perfil, string>>

/** Datos de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const PERFIL_INICIAL: Perfil = {
  nombre: 'Lucía Martín',
  email: 'lucia.martin@ejemplo.com',
}

/**
 * Comprobación sencilla de la forma de un email: algo, una arroba, algo, un
 * punto y algo más, sin espacios. No garantiza que la dirección exista; solo
 * que está bien escrita.
 */
const FORMA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validar(perfil: Perfil): Errores {
  const errores: Errores = {}

  if (perfil.nombre.trim() === '') {
    errores.nombre = 'Escribe tu nombre.'
  }

  const email = perfil.email.trim()
  if (email === '') {
    errores.email = 'Escribe tu email.'
  } else if (!FORMA_EMAIL.test(email)) {
    errores.email =
      'Este email no está bien escrito. Debe tener la forma nombre@dominio.com.'
  }

  return errores
}

export default function EditarPerfil() {
  const [guardado, setGuardado] = useState<Perfil>(PERFIL_INICIAL)
  const [perfil, setPerfil] = useState<Perfil>(PERFIL_INICIAL)
  /**
   * Campos en los que ya se puede enseñar el error: los que la persona ha
   * dejado (al salir del campo) o todos, si ha intentado guardar. Así no
   * aparece un error rojo mientras todavía está escribiendo por primera vez.
   */
  const [revisados, setRevisados] = useState<Set<keyof Perfil>>(new Set())
  const [avisoGuardado, setAvisoGuardado] = useState(false)

  const idBase = useId()
  const idNombre = `${idBase}-nombre`
  const idEmail = `${idBase}-email`

  const errores = validar(perfil)
  const hayCambios =
    perfil.nombre.trim() !== guardado.nombre ||
    perfil.email.trim() !== guardado.email

  function cambiar(campo: keyof Perfil, valor: string) {
    setPerfil((previo) => ({ ...previo, [campo]: valor }))
    setAvisoGuardado(false)
  }

  function revisar(campo: keyof Perfil) {
    setRevisados((previos) => new Set(previos).add(campo))
  }

  function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setRevisados(new Set(['nombre', 'email']))

    // Lleva el cursor al primer campo con error, para que se oiga y se vea.
    if (errores.nombre) {
      document.getElementById(idNombre)?.focus()
      return
    }
    if (errores.email) {
      document.getElementById(idEmail)?.focus()
      return
    }

    const limpio = { nombre: perfil.nombre.trim(), email: perfil.email.trim() }
    setGuardado(limpio)
    setPerfil(limpio)
    setRevisados(new Set())
    setAvisoGuardado(true)
  }

  function descartar() {
    setPerfil(guardado)
    setRevisados(new Set())
    setAvisoGuardado(false)
  }

  return (
    <div className="max-w-xl">
      <header className="pb-6">
        <h1 className="text-2xl font-bold text-gray-900">Editar perfil</h1>
      </header>

      <form noValidate onSubmit={guardar}>
        <Card
          icon={IconUser}
          title="Tus datos"
          description="Así te llamaremos en la app y aquí te escribiremos."
          footer={
            <div className="flex flex-wrap items-center justify-end gap-2">
              {/* role="status": un lector de pantalla lo lee en voz alta al aparecer. */}
              <div role="status" className="mr-auto">
                {avisoGuardado && (
                  <Badge variant="success" icon={IconCircleCheck}>
                    Cambios guardados
                  </Badge>
                )}
              </div>
              <Button
                variant="secondary"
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
                Guardar cambios
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <Input
              id={idNombre}
              label="Nombre"
              icon={IconUser}
              autoComplete="name"
              value={perfil.nombre}
              onChange={(evento) => cambiar('nombre', evento.target.value)}
              onBlur={() => revisar('nombre')}
              error={revisados.has('nombre') ? errores.nombre : undefined}
            />
            <Input
              id={idEmail}
              label="Email"
              type="email"
              inputMode="email"
              icon={IconMail}
              autoComplete="email"
              placeholder="nombre@dominio.com"
              hint="Lo usamos para avisarte de tus citas y resultados."
              value={perfil.email}
              onChange={(evento) => cambiar('email', evento.target.value)}
              onBlur={() => revisar('email')}
              error={revisados.has('email') ? errores.email : undefined}
            />
          </div>
        </Card>
      </form>
    </div>
  )
}
