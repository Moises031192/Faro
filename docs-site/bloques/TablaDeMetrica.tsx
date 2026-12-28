// El detalle de una métrica: lo que hay hoy en metrics/metrics.json detrás de su número.
import type { ReactNode } from 'react'
import { Badge } from '@/components'
import { columnas, metricas as estados } from '@/stories/estado/datos'
import { fecha, frase, metricas, SIN_DATO, type Gravedad, type Hallazgo, type IdDeCategoria, type Metricas, type Nota } from '@/stories/salud/datos'
import { Enlace, Pendiente, Tabla, type TablaProps } from './Piezas'

type Detalle = Omit<TablaProps, 'grupos'> & { filas: { clave: string; celdas: ReactNode[] }[] }

const nota = (valor: Nota) => valor ?? 'Sin medir'
const cumple = (passed: boolean | null) => (passed === null ? 'No cuenta' : passed ? 'Cumple' : 'No cumple')
const falta = (mensajes: string[]) => (mensajes.length > 0 ? mensajes.map(frase).join(' ') : 'Nada.')
const deComponente = (nombre: string) => (
  <Enlace key="nombre" href={`/componentes/${nombre.toLowerCase()}/`}>
    {nombre}
  </Enlace>
)
/** Un estado de desarrollo no es de salud: va en neutral (ADR-001, principio 5). */
const etiqueta = (texto: string) => (
  <span key="estado" className="whitespace-nowrap">
    <Badge>{texto}</Badge>
  </span>
)

const EN_FIGMA = { aligned: 'Alineado', outdated: 'Desactualizado', missing: 'No está' }
const HALLAZGO: Record<Hallazgo['status'], string> = { open: 'Abierto', retired: 'Ya no aplica', fixed: 'Corregido' }
const CHECKS: Record<string, string> = {
  'raw-values': 'Valores a mano',
  'prop-map': 'Nombres de props',
  contracts: 'Contratos',
  accesibilidad: 'Accesibilidad',
  drift: 'Figma',
}
const CATEGORIAS: Record<IdDeCategoria, string> = {
  usage: 'Uso de componentes',
  componentsVsHtml: 'Componentes frente a HTML hecho a mano',
  tokens: 'Tokens',
  usageRules: 'Reglas de uso',
  duplicates: 'Duplicados',
}
const GRAVEDAD: Record<Gravedad, string> = { critical: 'Crítico', warning: 'Aviso', info: 'Info' }

const DETALLES = {
  /** Cada componente con sus criterios. */
  components: () => {
    const filas = Object.entries(estados?.components ?? {})
    if (filas.length === 0) return null
    return {
      nombre: 'Estado de cada componente',
      columnas: ['Componente', 'Estado', ...columnas(filas[0][1]).map((c) => c.label), 'Qué falta'],
      filas: filas.map(([nombre, estado]) => ({
        clave: nombre,
        celdas: [
          deComponente(nombre),
          etiqueta(estado.status),
          ...columnas(estado).map((c) => cumple(c.passed)),
          falta(columnas(estado).flatMap((c) => c.missing)),
        ],
      })),
    }
  },
  /** La nota de cada componente en las cuatro reglas. */
  a11y: ({ a11y }) =>
    a11y && {
      nombre: 'Accesibilidad de cada componente',
      columnas: ['Componente', 'Nota', ...a11y.rules.map((r) => r.label), 'Qué falta'],
      filas: Object.entries(a11y.components).map(([nombre, c]) => ({
        clave: nombre,
        celdas: [
          deComponente(nombre),
          nota(c.score),
          ...a11y.rules.map(({ id }) => (c.rules[id].total === 0 ? 'No cuenta' : `${c.rules[id].passed} de ${c.rules[id].total}`)),
          falta([...a11y.rules.flatMap(({ id }) => c.rules[id].missing), ...c.other]),
        ],
      })),
    },
  /** Si cada componente está en Figma y dice lo mismo que el código. */
  figma: ({ figma }) =>
    figma && {
      nombre: 'Cada componente en Figma',
      columnas: ['Componente', 'Cómo está', 'Qué no coincide'],
      filas: Object.entries(figma.components).map(([nombre, c]) => ({
        clave: nombre,
        celdas: [deComponente(nombre), etiqueta(EN_FIGMA[c.status]), falta([...c.properties.map((p) => p.message), ...c.reasons])],
      })),
    },
  /** Los aciertos de cada encargo. */
  evals: ({ ai }) =>
    ai && {
      nombre: 'Aciertos por encargo',
      columnas: ['Encargo', 'Sin Faro DS', 'Con Faro DS, última ronda', 'Versión de main'],
      filas: ai.uses.prompts.map((p) => ({
        clave: p.id,
        celdas: [
          p.title,
          p.before ? `${p.before.passed} de ${p.before.total}` : 'Sin pasar',
          p.commit ? `${p.passed} de ${p.total}` : 'Sin pasar',
          p.commit ? <code key="commit">{p.commit}</code> : SIN_DATO,
        ],
      })),
    },
  /** Las cuatro partes que lee un agente. */
  ai: ({ ai }) =>
    ai && {
      nombre: 'Nota de cada parte que lee un agente',
      columnas: ['Parte', 'Nota', 'Comprobaciones que pasa', 'Qué se cuenta', 'Qué falta'],
      filas: ai.reads.parts.map((p) => ({ clave: p.id, celdas: [p.label, nota(p.score), `${p.passed} de ${p.total}`, p.how, falta(p.missing)] })),
    },
  /** Los fallos de hoy, por check. */
  checks: ({ history }) => {
    const hoy = history.at(-1)
    return hoy
      ? {
          nombre: `Fallos de cada check el ${fecha(hoy.date)}`,
          columnas: ['Check', 'Fallos'],
          filas: Object.entries(hoy.checks).map(([id, c]) => ({ clave: id, celdas: [CHECKS[id] ?? id, c.failures ?? 'Sin medir'] })),
        }
      : null
  },
  /** Los hallazgos de la auditoría inicial; primero, los abiertos. */
  audit: ({ audit }) =>
    audit && {
      nombre: 'Hallazgos de la auditoría inicial',
      columnas: ['Hallazgo', 'Sección', 'Cómo está'],
      filas: (Object.keys(HALLAZGO) as Hallazgo['status'][])
        .flatMap((estado) => audit.findings.filter((h) => h.status === estado))
        .map((h) => ({ clave: `${h.section} ${h.title}`, celdas: [h.title, h.section, etiqueta(HALLAZGO[h.status])] })),
    },
  /** Los tokens con el color de marca escrito. */
  brand: ({ brand }) =>
    brand && {
      nombre: 'Tokens que hay que tocar',
      columnas: ['Token'],
      filas: brand.tokens.map((t) => ({ clave: t, celdas: [<code key="token">{t}</code>] })),
    },
  /** Las notas de la última auditoría de uso. */
  usage: ({ usageAudit }) =>
    usageAudit && {
      nombre: `Notas de la auditoría de uso del ${fecha(usageAudit.date)}`,
      columnas: ['Categoría', 'Letra', 'Puntos', 'Por qué'],
      filas: [
        { clave: 'overall', celdas: ['Nota global', usageAudit.overall.grade ?? SIN_DATO, nota(usageAudit.overall.score), 'La media de las categorías medidas.'] },
        ...(Object.keys(CATEGORIAS) as IdDeCategoria[]).map((id) => {
          const c = usageAudit.categories[id]
          return { clave: id, celdas: [CATEGORIAS[id], c.grade ?? SIN_DATO, nota(c.score), c.reason] }
        }),
      ],
    },
  /** Lo que encontró la última auditoría de uso. */
  usageFindings: ({ usageAudit }) =>
    usageAudit && {
      nombre: 'Hallazgos de la auditoría de uso',
      columnas: ['Hallazgo', 'Gravedad', 'Componente', 'Cómo se arreglaría'],
      filas: usageAudit.list.map((h) => ({
        clave: String(h.id),
        celdas: [h.problem, etiqueta(GRAVEDAD[h.severity]), h.component ?? 'Ninguno', h.fix],
      })),
    },
} satisfies Record<string, (datos: Metricas) => Detalle | null | undefined>

export type NombreDeDetalle = keyof typeof DETALLES

export interface TablaDeMetricaProps {
  detalle: NombreDeDetalle
  /** Lo que hay en metrics/metrics.json. */
  datos?: Metricas
}

export function TablaDeMetrica({ detalle, datos = metricas }: TablaDeMetricaProps) {
  const leer: (datos: Metricas) => Detalle | null | undefined = DETALLES[detalle]
  if (!leer) return <Pendiente>No existe el detalle «{detalle}». Los que hay están en docs-site/bloques/TablaDeMetrica.tsx.</Pendiente>
  const tabla = datos && leer(datos)
  if (!tabla) return <Pendiente>No está en metrics/metrics.json.</Pendiente>
  const { filas, ...resto } = tabla
  return <Tabla {...resto} grupos={[{ filas }]} />
}
