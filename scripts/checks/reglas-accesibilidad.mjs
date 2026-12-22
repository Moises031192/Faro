// Reparte lo que encuentra el check de accesibilidad entre las cuatro reglas comprobadas de
// docs/accesibilidad.md, para poder dar una nota por componente y por regla.

export const REGLAS = [
  { id: 'contrast', label: 'Contraste' },
  { id: 'keyboard', label: 'Teclado' },
  { id: 'name', label: 'Nombre accesible' },
  { id: 'screenReader', label: 'Lectura con lector de pantalla' },
]

/**
 * A qué regla de la guía pertenece una regla de axe (el programa que revisa cada historia),
 * por la categoría que le pone axe. «other»: mira algo que ninguna de las cuatro cubre, como
 * el tamaño de la zona táctil.
 */
export function reglaDeAxe({ regla, etiquetas }) {
  const es = (...categorias) => categorias.some((c) => etiquetas.includes(`cat.${c}`))
  if (es('color')) return 'contrast'
  if (es('keyboard')) return 'keyboard'
  // axe guarda en «aria» tanto el nombre de un control como el uso de sus atributos.
  if (/-name$|^label/.test(regla) || es('name-role-value', 'forms')) return 'name'
  if (es('structure', 'semantics', 'text-alternatives', 'aria', 'language', 'tables', 'parsing')) return 'screenReader'
  return 'other'
}

/** Un contador de comprobaciones por componente y regla: { passed, total, missing }. */
export function crearReglas(nombres) {
  const ids = [...REGLAS.map((r) => r.id), 'other']
  const porComponente = Object.fromEntries(
    nombres.map((n) => [n, Object.fromEntries(ids.map((id) => [id, { passed: 0, total: 0, missing: [] }]))]),
  )
  const apuntar = (componente, regla, pasa, mensaje) => {
    const r = porComponente[componente][regla]
    r.total++
    if (pasa) r.passed++
    else if (!r.missing.includes(mensaje)) r.missing.push(mensaje)
  }
  return {
    porComponente,
    apuntar,
    /** Lo que no se ha comprobado no está aprobado: cuenta como fallo en las cuatro reglas. */
    sinRevisar: (componente, mensaje) => {
      if (componente) for (const { id } of REGLAS) apuntar(componente, id, false, mensaje)
    },
  }
}
