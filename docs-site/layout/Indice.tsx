import { Card } from '@/components'
import { esVistaGeneral, grupos } from './paginas'
import { Rejilla } from './Rejilla'

/** Una tarjeta por cada página de una carpeta de docs-site/paginas/, con su primer párrafo. */
export function Indice({ carpeta }: { carpeta: string }) {
  const grupo = grupos.find((g) => g.carpeta === carpeta)
  if (!grupo) return null
  return (
    <Rejilla>
      {grupo.paginas
        .filter((p) => !esVistaGeneral(p, grupo))
        .map((p) => (
          <Card key={p.ruta} interactive href={p.ruta} title={p.titulo} description={p.entrada} />
        ))}
    </Rejilla>
  )
}
