import { useState, type FormEvent } from 'react'
import {
  IconCircleCheck,
  IconDeviceFloppy,
  IconMail,
  IconUser,
  IconUserCircle,
} from '@tabler/icons-react'
import { Badge, Button, Card, Input } from '../components'

export const titulo = 'Editar perfil'

type Profile = {
  name: string
  email: string
}

/** Datos de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const INITIAL_PROFILE: Profile = {
  name: 'Lucía Martín',
  email: 'lucia.martin@ejemplo.com',
}

/**
 * Comprueba que el email tiene la forma «algo@dominio.ext»: sin espacios,
 * con una sola arroba y con al menos un punto en la parte del dominio.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validateName(name: string): string | undefined {
  if (name.trim() === '') return 'Escribe tu nombre.'
  return undefined
}

function validateEmail(email: string): string | undefined {
  const clean = email.trim()
  if (clean === '') return 'Escribe tu email.'
  if (!EMAIL_PATTERN.test(clean)) {
    return 'El email no está bien escrito. Revisa que tenga la forma nombre@dominio.com.'
  }
  return undefined
}

export default function ProfileScreen() {
  const [saved, setSaved] = useState<Profile>(INITIAL_PROFILE)
  const [name, setName] = useState(INITIAL_PROFILE.name)
  const [email, setEmail] = useState(INITIAL_PROFILE.email)

  // Los errores solo se enseñan cuando la persona sale del campo o intenta
  // guardar, para no regañar mientras aún está escribiendo.
  const [touched, setTouched] = useState({ name: false, email: false })
  const [justSaved, setJustSaved] = useState(false)

  const nameError = touched.name ? validateName(name) : undefined
  const emailError = touched.email ? validateEmail(email) : undefined

  const hasChanges = name.trim() !== saved.name || email.trim() !== saved.email

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched({ name: true, email: true })

    const errors = { name: validateName(name), email: validateEmail(email) }
    if (errors.name || errors.email) {
      // Lleva el foco al primer campo con error para que se lea en voz alta.
      const firstInvalid = errors.name ? 'perfil-nombre' : 'perfil-email'
      document.getElementById(firstInvalid)?.focus()
      setJustSaved(false)
      return
    }

    const next = { name: name.trim(), email: email.trim() }
    setSaved(next)
    setName(next.name)
    setEmail(next.email)
    setJustSaved(true)
  }

  return (
    <div className="max-w-xl">
      <header className="pb-6">
        <h1 className="text-2xl font-bold text-gray-900">Editar perfil</h1>
      </header>

      <form noValidate onSubmit={handleSubmit}>
        <Card
          icon={IconUserCircle}
          title="Tus datos"
          description="Así te llamaremos en la app y aquí te avisaremos de tus citas."
          footer={
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div role="status">
                {justSaved && !hasChanges && (
                  <Badge variant="success" icon={IconCircleCheck}>
                    Cambios guardados
                  </Badge>
                )}
              </div>
              <Button
                type="submit"
                iconLeft={IconDeviceFloppy}
                disabled={!hasChanges}
              >
                Guardar cambios
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <Input
              id="perfil-nombre"
              label="Nombre"
              icon={IconUser}
              autoComplete="name"
              value={name}
              error={nameError}
              onChange={(event) => {
                setName(event.target.value)
                setJustSaved(false)
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
            />
            <Input
              id="perfil-email"
              label="Email"
              type="email"
              icon={IconMail}
              autoComplete="email"
              inputMode="email"
              value={email}
              hint="Por ejemplo: nombre@dominio.com"
              error={emailError}
              onChange={(event) => {
                setEmail(event.target.value)
                setJustSaved(false)
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
            />
          </div>
        </Card>
      </form>
    </div>
  )
}
