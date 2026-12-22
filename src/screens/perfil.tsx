import { useId, useState, type FormEvent } from 'react'
import { Button, Input, Toast } from '@/components'

export const titulo = 'Editar perfil'

/** Datos de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const INITIAL_PROFILE = {
  name: 'Lucía Martín',
  email: 'lucia.martin@ejemplo.com',
}

/** Algo antes de la @, algo después y un punto en el dominio: nombre@ejemplo.com. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Devuelve el texto del error del nombre, o undefined si está bien. */
function validateName(name: string) {
  if (name.trim() === '') return 'Escribe tu nombre'
  return undefined
}

/** Devuelve el texto del error del correo, o undefined si está bien. */
function validateEmail(email: string) {
  const clean = email.trim()
  if (clean === '') return 'Escribe tu correo'
  if (!clean.includes('@')) return 'Escribe un correo con @, como nombre@ejemplo.com'
  if (!EMAIL_PATTERN.test(clean)) return 'Revisa el correo: tiene que ser como nombre@ejemplo.com'
  return undefined
}

export default function EditProfile() {
  const [name, setName] = useState(INITIAL_PROFILE.name)
  const [email, setEmail] = useState(INITIAL_PROFILE.email)
  // Cada error se enseña cuando la persona sale del campo o intenta guardar; desde
  // entonces se actualiza al escribir, para que desaparezca en cuanto se arregla.
  const [touched, setTouched] = useState({ name: false, email: false })
  const [saved, setSaved] = useState(false)

  // Input no recibe ref: el foco se lleva al campo por su id.
  const nameId = useId()
  const emailId = useId()
  const focusField = (id: string) => document.getElementById(id)?.focus()

  const nameError = touched.name ? validateName(name) : undefined
  const emailError = touched.email ? validateEmail(email) : undefined

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched({ name: true, email: true })

    // Lleva el foco al primer campo con error, para que se oiga su mensaje.
    if (validateName(name)) {
      focusField(nameId)
      return
    }
    if (validateEmail(email)) {
      focusField(emailId)
      return
    }

    setName(name.trim())
    setEmail(email.trim())
    setSaved(true)
  }

  return (
    <div className="flex max-w-content-width-sm flex-col gap-space-xl">
      <header className="flex flex-col gap-space-xs">
        <h1 className="text-heading text-text-neutral">Editar perfil</h1>
        <p className="text-body text-text-neutral-subtle">
          Así te llamaremos en Faro y aquí te escribiremos.
        </p>
      </header>

      {/* noValidate: el aviso del navegador no se lee igual en todos y no se puede
          redactar; el error lo da Input con errorMessage. */}
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-space-lg">
        <Input
          id={nameId}
          label="Nombre"
          name="name"
          autoComplete="name"
          required
          value={name}
          errorMessage={nameError}
          onChange={(event) => setName(event.target.value)}
          onBlur={() => setTouched((previous) => ({ ...previous, name: true }))}
        />
        <Input
          id={emailId}
          label="Correo"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          hint="Por ejemplo, nombre@ejemplo.com"
          value={email}
          errorMessage={emailError}
          onChange={(event) => setEmail(event.target.value)}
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
