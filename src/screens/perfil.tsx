import { useState, type FormEvent } from 'react'
import { IconMail, IconUser } from '@tabler/icons-react'
import { Button, Input, Toast } from '@/components'

export const titulo = 'Editar perfil'

/** Datos de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const INITIAL_PROFILE = {
  name: 'Lucía Martín',
  email: 'lucia.martin@ejemplo.com',
}

/** Algo antes de la @, algo después y un punto en el dominio, sin espacios. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateName(name: string) {
  return name.trim() === '' ? 'Escribe tu nombre' : undefined
}

function validateEmail(email: string) {
  const value = email.trim()
  if (value === '') return 'Escribe tu correo electrónico'
  if (!EMAIL_PATTERN.test(value)) {
    return 'Escribe un correo con @ y un dominio, como nombre@ejemplo.com'
  }
  return undefined
}

export default function EditProfile() {
  const [name, setName] = useState(INITIAL_PROFILE.name)
  const [email, setEmail] = useState(INITIAL_PROFILE.email)
  // El error de cada campo solo se enseña después de salir de él o de pulsar «Guardar»,
  // para no avisar mientras la persona todavía está escribiendo.
  const [touched, setTouched] = useState({ name: false, email: false })
  const [saved, setSaved] = useState(false)

  const nameError = touched.name ? validateName(name) : undefined
  const emailError = touched.email ? validateEmail(email) : undefined

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched({ name: true, email: true })

    // Si algo falla, el foco va al primer campo con error: el lector de pantalla lee
    // su mensaje y quien usa el teclado puede corregirlo directamente.
    const form = event.currentTarget
    const focusField = (field: 'name' | 'email') =>
      (form.elements.namedItem(field) as HTMLInputElement | null)?.focus()

    if (validateName(name)) return focusField('name')
    if (validateEmail(email)) return focusField('email')

    setName(name.trim())
    setEmail(email.trim())
    setSaved(true)
  }

  return (
    <div className="max-w-content-width-md">
      <header className="pb-space-xl">
        <h1 className="text-heading text-text-neutral">Editar perfil</h1>
        <p className="mt-space-xs text-body text-text-neutral-subtle">
          Cambia tu nombre y el correo donde te avisamos de tus citas y resultados.
        </p>
      </header>

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-space-lg">
        <Input
          label="Nombre"
          name="name"
          autoComplete="name"
          iconStart={IconUser}
          value={name}
          errorMessage={nameError}
          onChange={(event) => {
            setName(event.target.value)
            setSaved(false)
          }}
          onBlur={() => setTouched((previous) => ({ ...previous, name: true }))}
        />
        <Input
          label="Correo electrónico"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          iconStart={IconMail}
          hint="Por ejemplo, nombre@ejemplo.com"
          value={email}
          errorMessage={emailError}
          onChange={(event) => {
            setEmail(event.target.value)
            setSaved(false)
          }}
          onBlur={() => setTouched((previous) => ({ ...previous, email: true }))}
        />
        <div>
          <Button type="submit">Guardar cambios</Button>
        </div>
      </form>

      <Toast
        open={saved}
        onClose={() => setSaved(false)}
        variant="success"
        title="Perfil guardado"
        className="fixed right-space-lg bottom-space-lg"
      />
    </div>
  )
}
