import { useId, useState, type ChangeEvent, type FormEvent } from 'react'
import { IconMail, IconUser } from '@tabler/icons-react'
import { Button, Card, Input, Toast } from '@/components'
import { emailError, nameError } from '../lib/profile'

export const titulo = 'Editar perfil'

type ProfileData = {
  name: string
  email: string
}

type FieldErrors = Partial<Record<keyof ProfileData, string>>

/** Datos de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const SAVED_PROFILE: ProfileData = {
  name: 'Lucía Martín',
  email: 'lucia.martin@ejemplo.com',
}

function validate(data: ProfileData): FieldErrors {
  const errors: FieldErrors = {}
  const name = nameError(data.name)
  const email = emailError(data.email)
  if (name) errors.name = name
  if (email) errors.email = email
  return errors
}

export default function EditProfile() {
  const nameId = useId()
  const emailId = useId()

  const [saved, setSaved] = useState<ProfileData>(SAVED_PROFILE)
  const [draft, setDraft] = useState<ProfileData>(SAVED_PROFILE)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [toastOpen, setToastOpen] = useState(false)

  const hasChanges = draft.name !== saved.name || draft.email !== saved.email

  /**
   * Al escribir, el error solo se actualiza si ya se estaba mostrando: así desaparece
   * en cuanto el dato es correcto, pero no salta mientras la persona aún está escribiendo.
   */
  function handleChange(field: keyof ProfileData) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      const next = { ...draft, [field]: event.target.value }
      setDraft(next)
      if (errors[field]) setErrors((previous) => ({ ...previous, [field]: validate(next)[field] }))
    }
  }

  /** Al salir del campo se comprueba, para avisar antes de pulsar «Guardar cambios». */
  function handleBlur(field: keyof ProfileData) {
    return () => setErrors((previous) => ({ ...previous, [field]: validate(draft)[field] }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validate(draft)
    setErrors(found)

    // Con errores, el foco va al primer campo que falla: quien usa el teclado o un
    // lector de pantalla oye allí mismo qué tiene que corregir.
    if (found.name) return document.getElementById(nameId)?.focus()
    if (found.email) return document.getElementById(emailId)?.focus()

    const clean = { name: draft.name.trim(), email: draft.email.trim() }
    setSaved(clean)
    setDraft(clean)
    setToastOpen(true)
  }

  function handleDiscard() {
    setDraft(saved)
    setErrors({})
  }

  return (
    <div className="max-w-content-width-md">
      <Card
        headingLevel={2}
        iconStart={IconUser}
        title="Tu perfil"
        description="Cambia tu nombre y el correo donde te llegan los avisos de Faro."
      >
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-space-lg">
          <Input
            id={nameId}
            label="Nombre"
            name="name"
            autoComplete="name"
            required
            value={draft.name}
            onChange={handleChange('name')}
            onBlur={handleBlur('name')}
            errorMessage={errors.name}
          />
          <Input
            id={emailId}
            label="Correo electrónico"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            iconStart={IconMail}
            hint="Por ejemplo, nombre@ejemplo.com"
            value={draft.email}
            onChange={handleChange('email')}
            onBlur={handleBlur('email')}
            errorMessage={errors.email}
          />
          <div className="flex flex-wrap justify-end gap-space-sm">
            {hasChanges && (
              <Button variant="ghost" onClick={handleDiscard}>
                Descartar cambios
              </Button>
            )}
            <Button type="submit">Guardar cambios</Button>
          </div>
        </form>
      </Card>

      <Toast
        open={toastOpen}
        onClose={() => setToastOpen(false)}
        variant="success"
        title="Perfil guardado"
        className="fixed right-space-xl bottom-space-xl"
      />
    </div>
  )
}
