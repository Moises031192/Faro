// PROVISIONAL: dibujo de Switch para aprobar cómo se ve antes de programarlo. Se borra al
// construir el componente. Los estados van pintados fijos, con las clases de sus tokens.
import type { Meta, StoryObj } from '@storybook/react-vite'
import { cn } from '../lib/cn'

const meta = { title: 'Provisional/Switch' } satisfies Meta
export default meta

type Estado = 'reposo' | 'hover' | 'focus' | 'disabled'

function Dibujo({ checked, estado, label }: { checked: boolean; estado: Estado; label: string }) {
  const disabled = estado === 'disabled'
  const hover = estado === 'hover'
  return (
    <label className={cn('inline-flex items-center gap-switch-gap', disabled && 'cursor-not-allowed')}>
      <span
        className={cn(
          'relative flex h-switch-height w-switch-width shrink-0 items-center rounded-switch-radius border-switch-border-width p-switch-padding',
          checked ? 'justify-end' : 'justify-start',
          disabled && 'border-switch-border-neutral-strong bg-switch-background-neutral-disabled',
          !disabled && !checked && 'border-switch-border-neutral-strong',
          !disabled && !checked && (hover ? 'bg-switch-background-neutral-hover' : 'bg-switch-background-neutral'),
          !disabled && checked && 'border-transparent',
          !disabled && checked && (hover ? 'bg-switch-background-brand-hover' : 'bg-switch-background-brand'),
          estado === 'focus' &&
            'outline-switch-border-width-focus outline-offset-switch-border-width-focus outline-switch-border-focus shadow-switch-elevation-focus',
        )}
      >
        <input
          type="checkbox"
          role="switch"
          checked={checked}
          disabled={disabled}
          readOnly
          className="absolute inset-0 size-full opacity-0"
        />
        <span
          className={cn(
            'size-switch-icon-size rounded-switch-radius bg-current',
            disabled
              ? 'text-switch-icon-neutral-disabled'
              : checked
                ? 'text-switch-icon-brand-inverted'
                : 'text-switch-icon-neutral-subtle',
          )}
        />
      </span>
      <span
        className={cn(
          'text-switch-font-size-label',
          disabled ? 'text-switch-text-neutral-disabled' : 'text-switch-text-neutral',
        )}
      >
        {label}
      </span>
    </label>
  )
}

const FILAS: [Estado, string, string][] = [
  ['reposo', 'Reposo', 'Recordatorios de medicación'],
  ['hover', 'hover (ratón encima)', 'Avisos de citas'],
  ['focus', 'focus (con el teclado)', 'Resumen semanal'],
  ['disabled', 'disabled (desactivado)', 'Avisos por correo'],
]

export const VistaPrevia: StoryObj<typeof meta> = {
  render: () => (
    <table className="text-left">
      <thead>
        <tr className="text-label text-text-neutral-subtle">
          <td />
          <th className="p-space-md">checked: false</th>
          <th className="p-space-md">checked: true</th>
        </tr>
      </thead>
      <tbody>
        {FILAS.map(([estado, nombre, label]) => (
          <tr key={estado}>
            <th className="p-space-md text-label text-text-neutral-subtle">{nombre}</th>
            <td className="p-space-lg">
              <Dibujo checked={false} estado={estado} label={label} />
            </td>
            <td className="p-space-lg">
              <Dibujo checked estado={estado} label={label} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
}
