// Todos los tokens de un nivel, agrupados como en tokens/tokens.json.
import { apuntaA, claseDe, tokens, valorLegible, type Nivel } from './datos'
import { Muestra } from './Muestra'
import { Pendiente, Tabla, Texto, type GrupoDeFilas } from './Piezas'

const NOMBRES: Record<Nivel, string> = { primitive: 'primitivos', semantic: 'semánticos', component: 'de componente' }

export function TablaDeTokens({ nivel }: { nivel: Nivel }) {
  const grupos = new Map<string, GrupoDeFilas>()
  for (const token of tokens) {
    const [capa, titulo] = token.ruta.split('.')
    if (capa !== nivel) continue
    const alias = apuntaA(token)
    const clase = claseDe(token.ruta)
    const grupo = grupos.get(titulo) ?? { titulo, filas: [] }
    grupos.set(titulo, grupo)
    grupo.filas.push({
      clave: token.ruta,
      celdas: [
        <code key="token">{token.ruta}</code>,
        <Muestra key="muestra" token={token} />,
        <>
          {valorLegible(token)}
          {alias.map((a) => (
            <code key={a} className="block text-caption text-text-neutral-subtle">
              {a}
            </code>
          ))}
        </>,
        token.descripcion ? <Texto>{token.descripcion}</Texto> : <Pendiente>Sin descripción.</Pendiente>,
        clase ? (
          <code key="clase">{clase}</code>
        ) : nivel === 'primitive' ? (
          'No tiene'
        ) : (
          <Pendiente>No está en docs/tokens.md.</Pendiente>
        ),
      ],
    })
  }
  if (grupos.size === 0) return <Pendiente>No hay tokens del nivel {nivel} en tokens/tokens.json.</Pendiente>
  return (
    <div className="flex flex-col gap-space-md">
      <Tabla
        nombre={`Tokens ${NOMBRES[nivel]}`}
        columnas={['Token', 'Muestra', 'Valor', 'Descripción', 'Clase de Tailwind']}
        grupos={[...grupos.values()]}
      />
      {nivel === 'primitive' && (
        <p className="text-caption text-text-neutral-subtle">
          Los primitivos no tienen clase porque no se usan directamente: los usan los tokens semánticos.
        </p>
      )}
    </div>
  )
}
