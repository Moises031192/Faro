import { useEffect, useId, useState, type FormEvent } from 'react'
import { IconDeviceFloppy, IconMail, IconUser } from '@tabler/icons-react'
import { Button, Card, Input, Toast } from '@/components'
import { isValidEmail } from '../lib/email'

export const titulo = 'Editar perfil'

/** Datos de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const INITIAL_PROFILE = {
  name: 'Lucía Martín',
  email: 'lucia.martin@correo.es',
}

/** Tiempo de espera simulado al guardar, en milisegundos. */
const SAVE_DELAY = 600

type Errors = { name?: string; email?: string }

function validate(name: string, email: string): Errors {
  const errors: Errors = {}
  if (name.trim() === '') errors.name = 'Escribe tu nombre'
  if (email.trim() === '') {
    errors.email = 'Escribe tu correo, como nombre@ejemplo.com'
  } else if (!isValidEmail(email)) {
    errors.email = 'Escribe un correo con @ y un dominio, como nombre@ejemplo.com'
  }
  return errors
}

export default function EditProfile() {
  const [name, setName] = useState(INITIAL_PROFILE.name)
  const [email, setEmail] = useState(INITIAL_PROFILE.email)
  // Los errores solo se enseñan después de salir del campo o de intentar guardar,
  // para no avisar mientras la persona todavía está escribiendo.
  const [touched, setTouched] = useState({ name: false, email: false })
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const nameId = useId()
  const emailId = useId()

  const errors = validate(name, email)

  useEffect(() => {
    if (!isSaving) return
    const timer = setTimeout(() => {
      setIsSaving(false)
      setSaved(true)
    }, SAVE_DELAY)
    return () => clearTimeout(timer)
  }, [isSaving])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched({ name: true, email: true })
    setSaved(false)

    // Con un error, el foco va al primer campo que falla para que se oiga su mensaje.
    if (errors.name) {
      document.getElementById(nameId)?.focus()
      return
    }
    if (errors.email) {
      document.getElementById(emailId)?.focus()
      return
    }
    setIsSaving(true)
  }

  return (
    <div className="flex flex-col gap-space-xl">
      {/*
        noValidate apaga el aviso propio del navegador para type="email": el error se
        explica con errorMessage, junto al campo y con el mismo texto en todos los navegadores.
      */}
      <form noValidate onSubmit={handleSubmit} className="w-full max-w-content-width-md">
        <Card
          headingLevel={2}
          iconStart={IconUser}
          title="Tu perfil"
          description="Cambia tu nombre y el correo donde te avisamos de tus citas."
          footer={
            <div className="flex justify-end">
              <Button type="submit" iconStart={IconDeviceFloppy} isLoading={isSaving}>
                Guardar cambios
              </Button>
            </div>
          }
        >
          <div className="flex flex-col gap-space-lg">
            <Input
              id={nameId}
              label="Nombre"
              name="name"
              autoComplete="name"
              iconStart={IconUser}
              value={name}
              onChange={(event) => setName(event.target.value)}
              onBlur={() => setTouched((previous) => ({ ...previous, name: true }))}
              errorMessage={touched.name ? errors.name : undefined}
            />
            <Input
              id={emailId}
              label="Correo"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              iconStart={IconMail}
              hint="Por ejemplo, nombre@ejemplo.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              onBlur={() => setTouched((previous) => ({ ...previous, email: true }))}
              errorMessage={touched.email ? errors.email : undefined}
            />
          </div>
        </Card>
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
