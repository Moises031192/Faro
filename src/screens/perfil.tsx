import { useState, type FormEvent } from 'react'
import { IconDeviceFloppy, IconMail, IconUser } from '@tabler/icons-react'
import { Button, Input, Toast } from '@/components'

export const titulo = 'Editar perfil'

type ProfileValues = {
  name: string
  email: string
}

type ProfileErrors = Partial<Record<keyof ProfileValues, string>>

/** Datos de ejemplo: no hay ningún servidor detrás de esta pantalla. */
const INITIAL_PROFILE: ProfileValues = {
  name: 'Lucía Martín',
  email: 'lucia.martin@correo.com',
}

/**
 * Un correo bien escrito: algo, una @, algo, un punto y algo, sin espacios.
 * No comprueba que el correo exista, solo que tiene la forma de un correo.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateEmail(email: string): string | undefined {
  const value = email.trim()
  if (value === '') return 'Escribe tu correo electrónico'
  if (!value.includes('@')) return 'Escribe un correo con @, como nombre@correo.com'
  if (!EMAIL_PATTERN.test(value))
    return 'Revisa el correo: tiene que ser como nombre@correo.com, sin espacios'
  return undefined
}

function validateName(name: string): string | undefined {
  if (name.trim() === '') return 'Escribe tu nombre'
  return undefined
}

function validate(values: ProfileValues): ProfileErrors {
  return {
    name: validateName(values.name),
    email: validateEmail(values.email),
  }
}

export default function EditProfile() {
  const [values, setValues] = useState<ProfileValues>(INITIAL_PROFILE)
  const [errors, setErrors] = useState<ProfileErrors>({})
  const [savedOpen, setSavedOpen] = useState(false)

  function handleChange(field: keyof ProfileValues, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }))
    // Si el campo ya tenía un error, se revisa al escribir para quitarlo en cuanto
    // esté bien. Si no lo tenía, no se avisa hasta salir del campo o guardar.
    if (errors[field]) {
      const check = field === 'email' ? validateEmail : validateName
      setErrors((previous) => ({ ...previous, [field]: check(value) }))
    }
  }

  function handleBlur(field: keyof ProfileValues) {
    const check = field === 'email' ? validateEmail : validateName
    setErrors((previous) => ({ ...previous, [field]: check(values[field]) }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)

    // Lleva el foco al primer campo con error, para que quien usa el teclado o el
    // lector de pantalla oiga qué falla sin buscarlo.
    const firstInvalid = (['name', 'email'] as const).find((field) => found[field])
    if (firstInvalid) {
      const field = event.currentTarget.elements.namedItem(firstInvalid)
      if (field instanceof HTMLInputElement) field.focus()
      setSavedOpen(false)
      return
    }

    setValues({ name: values.name.trim(), email: values.email.trim() })
    setSavedOpen(true)
  }

  return (
    <div className="max-w-content-width-sm">
      <header className="pb-space-xl">
        <h1 className="text-heading text-text-neutral">Editar perfil</h1>
        <p className="mt-space-xs text-body text-text-neutral-subtle">
          Así te llamamos en Faro y aquí te escribimos los avisos de tus citas.
        </p>
      </header>

      <form noValidate onSubmit={handleSubmit} className="space-y-space-lg">
        <Input
          label="Nombre"
          name="name"
          autoComplete="name"
          required
          iconStart={IconUser}
          value={values.name}
          onChange={(event) => handleChange('name', event.target.value)}
          onBlur={() => handleBlur('name')}
          errorMessage={errors.name}
        />
        <Input
          label="Correo electrónico"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          iconStart={IconMail}
          hint="Por ejemplo, nombre@correo.com"
          value={values.email}
          onChange={(event) => handleChange('email', event.target.value)}
          onBlur={() => handleBlur('email')}
          errorMessage={errors.email}
        />
        <div className="pt-space-xs">
          <Button type="submit" iconStart={IconDeviceFloppy}>
            Guardar cambios
          </Button>
        </div>
      </form>

      {/* Solo coloca el aviso abajo a la derecha, sin salirse en pantallas estrechas. */}
      <div className="pointer-events-none fixed inset-x-space-lg bottom-space-lg flex justify-end">
        <Toast
          open={savedOpen}
          onClose={() => setSavedOpen(false)}
          variant="success"
          title="Perfil guardado"
          description="Tus datos ya están al día."
          className="pointer-events-auto"
        />
      </div>
    </div>
  )
}
