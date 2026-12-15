// Índice de Faro DS: exporta todos los componentes y sus tipos.
// Las pantallas, las historias y los propios componentes los importan siempre desde
// aquí, con el alias @/components (configurado en Vite, TypeScript y Storybook):
//   import { Button, type ButtonProps } from '@/components'

export { Badge } from './Badge'
export type { BadgeProps, BadgeSize, BadgeVariant } from './Badge'

export { Button } from './Button'
export type { ButtonProps, ButtonSize, ButtonVariant } from './Button'

export { Card } from './Card'
export type { CardProps } from './Card'

export { Dialog } from './Dialog'
export type { DialogProps, DialogSize } from './Dialog'

export { Input } from './Input'
export type { InputProps, InputSize } from './Input'

export { Switch } from './Switch'
export type { SwitchProps } from './Switch'

export { Textarea } from './Textarea'
export type { TextareaProps, TextareaSize } from './Textarea'

export { Toast } from './Toast'
export type { ToastProps, ToastVariant } from './Toast'
