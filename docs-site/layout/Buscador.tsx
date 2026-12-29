// El buscador de la barra: solo el campo y, al escribir, la lista de resultados debajo.
import { useState } from 'react'
import { IconSearch } from '@tabler/icons-react'
import { Input } from '@/components'
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '../ui/command'
import { buscar } from './buscar'

const NOMBRE = 'Buscar en la documentación'

export function Buscador() {
  const [texto, setTexto] = useState('')
  const [abierto, setAbierto] = useState(false)
  const resultados = buscar(texto)
  const seVe = abierto && texto.trim() !== ''

  return (
    <Command
      label={NOMBRE}
      shouldFilter={false}
      loop
      className="relative"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setAbierto(false)
        // Con la lista cerrada, Enter no lleva a un resultado que no se ve.
        if (e.key === 'Enter' && !seVe) e.preventDefault()
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setAbierto(false)
      }}
    >
      <CommandInput
        asChild
        value={texto}
        onValueChange={(valor) => {
          setTexto(valor)
          setAbierto(true)
        }}
      >
        <Input aria-label={NOMBRE} aria-expanded={seVe} iconStart={IconSearch} onFocus={() => setAbierto(true)} />
      </CommandInput>
      {seVe && (
        // Pulsar un resultado no le quita el foco al campo: si no, la lista se cerraría antes.
        <div className="absolute top-full right-space-none z-50 mt-space-sm w-web-results" onMouseDown={(e) => e.preventDefault()}>
          <CommandList label="Resultados">
            <CommandEmpty>No hay nada con «{texto.trim()}».</CommandEmpty>
            {resultados.map((r) => (
              <CommandItem key={`${r.ruta} ${r.donde}`} value={`${r.ruta} ${r.donde}`} onSelect={() => window.location.assign(r.ruta)}>
                {r.titulo}
                <span className="text-caption text-text-neutral-subtle">{r.donde}</span>
              </CommandItem>
            ))}
          </CommandList>
        </div>
      )}
    </Command>
  )
}
