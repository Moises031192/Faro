// Dibuja cada grupo de tokens semantic. Los datos salen de ./tokens.ts, que lee tokens/tokens.json:
// ningún valor se copia aquí, así que si cambia el JSON, cambia la página.
import type { CSSProperties, ReactNode } from 'react'
import { IconHeartbeat } from '@tabler/icons-react'
import { css, primitive, type Color, type Dimension } from '../primitivos/tokens'
import {
  claseDe,
  component,
  contraste,
  hojas,
  porRuta,
  resolver,
  semantic,
  sinLlaves,
  valorFinal,
  type Alias,
  type Hoja,
  type Sombra,
} from './tokens'

/* ---------- Marco de la página ---------- */

// El marco también sale de los tokens semantic.
const color = (ruta: string) => css.color(resolver<Color>(porRuta<Alias>(`semantic.${ruta}`).$value))
const tinta = color('color.text.neutral.default')
const tintaSuave = color('color.text.neutral.subtle')
const linea = color('color.border.neutral.default')
const fondo = color('color.background.neutral.default')
const acento = color('color.background.brand.default')
const mono = (primitive['font-family'].mono.$value as string[]).join(', ')
const sans = (primitive['font-family'].sans.$value as string[])
  .map((f) => (f.includes(' ') ? `'${f}'` : f))
  .join(', ')

const etiqueta: CSSProperties = { fontFamily: mono, fontSize: 12, color: tinta, overflowWrap: 'anywhere' }
const valor: CSSProperties = { fontFamily: mono, fontSize: 12, color: tintaSuave, overflowWrap: 'anywhere' }

/** El nombre del token sin «semantic.», y el primitivo al que apunta sin «primitive.». */
const nombre = (h: Hoja) => h.ruta.replace(/^semantic\./, '')
const destino = (alias: string) => sinLlaves(alias).replace(/^primitive\./, '')

const detalleDim = (d: Dimension) => (d.unit === 'rem' ? `${d.value}rem · ${css.px(d)}px` : `${d.value}px`)

/** La clase de Tailwind del token, resaltada para que se vea qué escribir en el código. */
function Clase({ ruta }: { ruta: string }) {
  const clase = claseDe(ruta)
  if (!clase) return null
  return (
    <div style={{ ...etiqueta, color: acento, overflowWrap: 'anywhere' }}>
      <span style={{ color: tintaSuave }}>clase </span>
      {clase}
    </div>
  )
}

/** El nombre del token, su clase, a qué primitivo apunta y su descripción. */
function Ficha({ hoja, valorFinal }: { hoja: Hoja; valorFinal?: string }) {
  return (
    <div>
      <div style={{ ...etiqueta, fontWeight: 600 }}>{nombre(hoja)}</div>
      <Clase ruta={hoja.ruta} />
      <div style={valor}>
        → {destino(hoja.alias)}
        {valorFinal ? ` · ${valorFinal}` : ''}
      </div>
      <div style={{ ...valor, fontFamily: sans, marginTop: 2 }}>{hoja.descripcion}</div>
    </div>
  )
}

function Rejilla({ ancho, children }: { ancho: string; children: ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(min(${ancho}, 100%), 1fr))`, gap: 20 }}>
      {children}
    </div>
  )
}

function Titulo({ children }: { children: ReactNode }) {
  return <div style={{ ...etiqueta, fontSize: 14, fontWeight: 600, margin: '24px 0 8px' }}>{children}</div>
}

/** Los tokens de un grupo, separados por su role (neutral, brand, info…). */
function porRole(lista: Hoja[]): [string, Hoja[]][] {
  const grupos = new Map<string, Hoja[]>()
  for (const h of lista) {
    const role = h.ruta.split('.')[3]
    grupos.set(role, [...(grupos.get(role) ?? []), h])
  }
  return [...grupos]
}

/* ---------- Color: fondos ---------- */

export function Fondos() {
  const lista = hojas(semantic.color.background, 'semantic.color.background')
  return porRole(lista).map(([role, grupo]) => (
    <div key={role}>
      <Titulo>{role}</Titulo>
      <Rejilla ancho="12rem">
        {grupo.map((h) => {
          const c = resolver<Color>(h.alias)
          return (
            <div key={h.ruta}>
              <div style={{ height: 56, borderRadius: 8, background: css.color(c), border: `1px solid ${linea}` }} />
              <div style={{ marginTop: 6 }}>
                <Ficha hoja={h} valorFinal={c.hex} />
              </div>
            </div>
          )
        })}
      </Rejilla>
    </div>
  ))
}

/* ---------- Color: velo ---------- */

/** El velo es transparente: se enseña sobre un trozo de página para ver cómo la apaga. */
export function Velos() {
  return (
    <Rejilla ancho="16rem">
      {hojas(semantic.color.backdrop, 'semantic.color.backdrop').map((h) => {
        const c = resolver<Color>(h.alias)
        return (
          <div key={h.ruta}>
            <div style={{ position: 'relative', height: 56, borderRadius: 8, overflow: 'hidden', border: `1px solid ${linea}` }}>
              <div style={{ padding: 8, fontSize: 12, color: tinta }}>Texto de la página que queda detrás</div>
              <div style={{ position: 'absolute', inset: 0, background: css.color(c) }} />
            </div>
            <div style={{ marginTop: 6 }}>
              <Ficha hoja={h} valorFinal={`${c.hex} · ${(c.alpha ?? 1) * 100} %`} />
            </div>
          </div>
        )
      })}
    </Rejilla>
  )
}

/* ---------- Color: textos e iconos sobre sus fondos ---------- */

/**
 * Sobre qué fondos se usa cada token de texto o de icono:
 * - inverted, sobre el fondo intenso de su role (o el neutral invertido);
 * - disabled, sobre el fondo de los controles desactivados;
 * - los de un role con color, sobre el fondo de la página y sobre el fondo suave de su role;
 * - el resto, sobre el fondo de la página.
 */
function fondosDe(ruta: string): string[] {
  const [, , , role, modificador] = ruta.split('.')
  const base = 'color.background'
  if (modificador === 'inverted') return [role === 'neutral' ? `${base}.neutral.inverted` : `${base}.${role}.default`]
  if (modificador === 'disabled') return [`${base}.neutral.disabled`]
  if (role === 'neutral') return [`${base}.neutral.default`]
  return [`${base}.neutral.default`, `${base}.${role}.subtle`]
}

function SobreFondos({ elemento }: { elemento: 'text' | 'icon' }) {
  const lista = hojas(semantic.color[elemento], `semantic.color.${elemento}`)
  // WCAG 2.2 AA: 4,5:1 para el texto y 3:1 para los iconos. Lo desactivado no tiene mínimo.
  const minimo = elemento === 'text' ? 4.5 : 3
  return porRole(lista).map(([role, grupo]) => (
    <div key={role}>
      <Titulo>{role}</Titulo>
      <Rejilla ancho="16rem">
        {grupo.map((h) => {
          const c = resolver<Color>(h.alias)
          const desactivado = h.ruta.endsWith('.disabled')
          return (
            <div key={h.ruta} style={{ display: 'grid', gap: 6 }}>
              {fondosDe(h.ruta).map((rutaFondo) => {
                const f = resolver<Color>(porRuta<Alias>(`semantic.${rutaFondo}`).$value)
                const ratio = contraste(c, f)
                const cumple = ratio >= minimo
                return (
                  <div key={rutaFondo}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '12px 16px',
                        borderRadius: 8,
                        border: `1px solid ${linea}`,
                        background: css.color(f),
                        color: css.color(c),
                        fontFamily: sans,
                        fontSize: 16,
                      }}
                    >
                      {elemento === 'icon' ? <IconHeartbeat aria-hidden /> : 'Tu cita es el martes'}
                    </div>
                    <div style={valor}>
                      sobre {rutaFondo} · {ratio.toFixed(2).replace('.', ',')}:1
                      {desactivado ? ' · desactivado, sin mínimo' : cumple ? ' · cumple AA' : ' · NO cumple AA'}
                    </div>
                  </div>
                )
              })}
              <Ficha hoja={h} valorFinal={c.hex} />
            </div>
          )
        })}
      </Rejilla>
    </div>
  ))
}

export const Textos = () => <SobreFondos elemento="text" />
export const Iconos = () => <SobreFondos elemento="icon" />

/* ---------- Color: bordes ---------- */

export function BordesDeColor() {
  const lista = hojas(semantic.color.border, 'semantic.color.border')
  const grosor = (n: string) => css.dim(resolver<Dimension>(semantic['border-width'][n as 'default'].$value))
  return (
    <Rejilla ancho="12rem">
      {lista.map((h) => {
        const c = resolver<Color>(h.alias)
        const foco = h.ruta.endsWith('.focus')
        return (
          <div key={h.ruta}>
            <div
              style={{
                height: 56,
                borderRadius: 8,
                background: fondo,
                border: `${grosor('default')} solid ${foco ? linea : css.color(c)}`,
                outline: foco ? `${grosor('focus')} solid ${css.color(c)}` : undefined,
                outlineOffset: foco ? grosor('focus') : undefined,
                margin: foco ? grosor('focus') : undefined,
              }}
            />
            <div style={{ marginTop: 6 }}>
              <Ficha hoja={h} valorFinal={c.hex} />
            </div>
          </div>
        )
      })}
    </Rejilla>
  )
}

/* ---------- Tipografía ---------- */

export function Tipografia() {
  const { typography } = semantic
  const estilos = Object.keys(typography['font-size']).filter((k) => !k.startsWith('$')) as (keyof typeof typography['font-size'] & string)[]
  return (
    <div>
      {estilos.map((estilo) => {
        const partes = (['font-size', 'line-height', 'font-weight'] as const).map((p) => {
          const t = (typography[p] as unknown as Record<string, Alias>)[estilo]
          return { propiedad: p, hoja: { ruta: `semantic.typography.${p}.${estilo}`, alias: t.$value, descripcion: t.$description } }
        })
        const [tam, renglon, peso] = partes.map((p) => resolver<Dimension | number>(p.hoja.alias))
        return (
          <div
            key={estilo}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(14rem, 100%), 1fr))',
              gap: 16,
              padding: '16px 0',
              borderBottom: `1px solid ${linea}`,
            }}
          >
            <div>
              <div style={{ ...etiqueta, fontSize: 14, fontWeight: 600 }}>{estilo}</div>
              <Clase ruta={`semantic.typography.font-size.${estilo}`} />
              {partes.map(({ propiedad, hoja }, i) => {
                const v = [tam, renglon, peso][i]
                return (
                  <div key={propiedad} style={valor}>
                    {propiedad} → {destino(hoja.alias)} · {typeof v === 'number' ? v : detalleDim(v)}
                  </div>
                )
              })}
              <div style={{ ...valor, fontFamily: sans, marginTop: 4 }}>
                {(typography['font-size'] as unknown as Record<string, Alias>)[estilo].$description}
              </div>
            </div>
            <div
              style={{
                fontFamily: sans,
                color: tinta,
                fontSize: css.dim(tam as Dimension),
                lineHeight: css.dim(renglon as Dimension),
                fontWeight: peso as number,
                overflowWrap: 'anywhere',
              }}
            >
              {estilo === 'display' ? '8 de 10 revisiones' : 'Recuerda tomar la medicación después del desayuno y apuntar cómo te encuentras.'}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ---------- Espaciado ---------- */

export function Espacios() {
  return hojas(semantic.space, 'semantic.space').map((h) => {
    const d = resolver<Dimension>(h.alias)
    return (
      <div
        key={h.ruta}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(14rem, 100%), 1fr))', gap: 16, alignItems: 'center', padding: '8px 0', borderBottom: `1px solid ${linea}` }}
      >
        <Ficha hoja={h} valorFinal={detalleDim(d)} />
        <div style={{ height: 16, width: css.dim(d), background: acento, borderRadius: 2 }} />
      </div>
    )
  })
}

/* ---------- Radios ---------- */

export function Radios() {
  return (
    <Rejilla ancho="10rem">
      {hojas(semantic.radius, 'semantic.radius').map((h) => {
        const d = resolver<Dimension>(h.alias)
        return (
          <div key={h.ruta}>
            <div style={{ height: 64, background: fondo, border: `2px solid ${acento}`, borderRadius: css.dim(d) }} />
            <div style={{ marginTop: 6 }}>
              <Ficha hoja={h} valorFinal={h.ruta.endsWith('full') ? '9999px' : detalleDim(d)} />
            </div>
          </div>
        )
      })}
    </Rejilla>
  )
}

/* ---------- Grosores de borde ---------- */

export function Grosores() {
  return (
    <Rejilla ancho="10rem">
      {hojas(semantic['border-width'], 'semantic.border-width').map((h) => {
        const d = resolver<Dimension>(h.alias)
        return (
          <div key={h.ruta}>
            <div style={{ height: 64, borderRadius: 8, background: fondo, border: `${css.dim(d)} solid ${tinta}` }} />
            <div style={{ marginTop: 6 }}>
              <Ficha hoja={h} valorFinal={detalleDim(d)} />
            </div>
          </div>
        )
      })}
    </Rejilla>
  )
}

/* ---------- Sombras ---------- */

export function Elevaciones() {
  return (
    <Rejilla ancho="14rem">
      {Object.entries(semantic.elevation)
        .filter(([clave]) => !clave.startsWith('$'))
        .map(([clave, token]) => {
          const t = token as { $value: Sombra; $description: string }
          const v = t.$value
          const sombra = [v.offsetX, v.offsetY, v.blur, v.spread]
            .map((a) => css.dim(resolver<Dimension>(a)))
            .join(' ')
          return (
            <div key={clave} style={{ padding: 8 }}>
              <div
                style={{
                  height: 96,
                  borderRadius: 12,
                  background: fondo,
                  boxShadow: `${sombra} ${css.color(resolver<Color>(v.color))}`,
                }}
              />
              <div style={{ ...etiqueta, fontWeight: 600, marginTop: 16 }}>elevation.{clave}</div>
              <Clase ruta={`semantic.elevation.${clave}`} />
              {(Object.keys(v) as (keyof Sombra)[]).map((pieza) => (
                <div key={pieza} style={valor}>
                  {pieza} → {destino(v[pieza])}
                </div>
              ))}
              <div style={{ ...valor, fontFamily: sans, marginTop: 2 }}>{t.$description}</div>
            </div>
          )
        })}
    </Rejilla>
  )
}

/* ---------- Tokens de componente ---------- */

type Valor = Color | Dimension | number | Record<keyof Sombra, Color | Dimension>

const esColor = (v: Valor): v is Color => typeof v === 'object' && 'colorSpace' in v
const esMedida = (v: Valor): v is Dimension => typeof v === 'object' && 'unit' in v

/** Una muestra pequeña del valor final, según la propiedad del componente. */
function Vista({ propiedad, v }: { propiedad: string; v: Valor }) {
  const caja: CSSProperties = { width: 48, height: 28, background: fondo, border: `1px solid ${linea}`, borderRadius: 6 }
  if (esColor(v)) return <div style={{ ...caja, background: css.color(v) }} />
  if (typeof v === 'number' && propiedad === 'icon-stroke')
    return <IconHeartbeat aria-hidden stroke={v} style={{ width: 24, height: 24, color: tinta }} />
  if (typeof v === 'number') return <span style={{ fontFamily: sans, fontWeight: v, color: tinta }}>Aa</span>
  if (esMedida(v)) {
    if (propiedad === 'radius') return <div style={{ ...caja, border: `2px solid ${acento}`, borderRadius: css.dim(v) }} />
    if (propiedad === 'border-width') return <div style={{ ...caja, border: `${css.dim(v)} solid ${tinta}` }} />
    if (propiedad === 'font-size') return <span style={{ fontFamily: sans, fontSize: css.dim(v), color: tinta, lineHeight: 1 }}>Aa</span>
    if (propiedad === 'line-height') return null
    if (propiedad === 'icon-size')
      return <IconHeartbeat aria-hidden style={{ width: css.dim(v), height: css.dim(v), color: tinta }} />
    if (propiedad === 'height' || propiedad === 'icon-box')
      return <div style={{ ...caja, width: css.dim(v), height: css.dim(v), border: `2px solid ${acento}` }} />
    return <div style={{ height: 12, width: css.dim(v), background: acento, borderRadius: 2 }} />
  }
  const sombra = [v.offsetX, v.offsetY, v.blur, v.spread].map((d) => css.dim(d as Dimension)).join(' ')
  return <div style={{ ...caja, border: 'none', boxShadow: `${sombra} ${css.color(v.color as Color)}` }} />
}

/** El valor final en texto: el hexadecimal de un color, los píxeles de una medida… */
function detalle(v: Valor): string {
  if (esColor(v)) return v.hex
  if (typeof v === 'number') return String(v)
  if (esMedida(v)) return v.unit === 'px' && v.value === 9999 ? '9999px' : `${css.px(v)}px`
  if (typeof v === 'number') return String(v)
  return 'sombra'
}

export function TokensDeComponente({ nombre }: { nombre: Exclude<keyof typeof component, '$description'> }) {
  const lista = hojas(component[nombre], `component.${nombre}`)
  const grupos = new Map<string, Hoja[]>()
  for (const h of lista) {
    const propiedad = h.ruta.split('.')[2]
    grupos.set(propiedad, [...(grupos.get(propiedad) ?? []), h])
  }
  return (
    <div>
      <div style={{ ...valor, fontFamily: sans, fontSize: 14 }}>
        {(component[nombre] as { $description: string }).$description}
      </div>
      {[...grupos].map(([propiedad, grupo]) => (
        <div key={propiedad}>
          <Titulo>{propiedad}</Titulo>
          {grupo.map((h) => {
            const v = valorFinal(h.alias) as Valor
            return (
              <div
                key={h.ruta}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(16rem, 100%), 1fr))',
                  gap: 12,
                  alignItems: 'center',
                  padding: '8px 0',
                  borderBottom: `1px solid ${linea}`,
                }}
              >
                <div>
                  <div style={{ ...etiqueta, fontWeight: 600 }}>{h.ruta.replace(/^component\./, '')}</div>
                  <Clase ruta={h.ruta} />
                  <div style={{ ...valor, fontFamily: sans, marginTop: 2 }}>{h.descripcion}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 64, display: 'flex', justifyContent: 'center' }}>
                    <Vista propiedad={propiedad} v={v} />
                  </div>
                  <div>
                    <div style={etiqueta}>→ {sinLlaves(h.alias).replace(/^semantic\./, '')}</div>
                    <div style={valor}>{detalle(v)}</div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

/* ---------- Altos ---------- */

export function Altos() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-end' }}>
      {hojas(semantic.size, 'semantic.size').map((h) => {
        const d = resolver<Dimension>(h.alias)
        return (
          <div key={h.ruta} style={{ width: 180 }}>
            <div style={{ height: css.dim(d), width: css.dim(d), background: acento, borderRadius: 4 }} />
            <div style={{ marginTop: 6 }}>
              <Ficha hoja={h} valorFinal={detalleDim(d)} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ---------- Anchos de contenido ---------- */

export function AnchosDeContenido() {
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {hojas(semantic['content-width'], 'semantic.content-width').map((h) => {
        const d = resolver<Dimension>(h.alias)
        return (
          <div key={h.ruta}>
            <div style={{ height: 16, width: css.dim(d), maxWidth: '100%', background: acento, borderRadius: 2 }} />
            <div style={{ marginTop: 6 }}>
              <Ficha hoja={h} valorFinal={detalleDim(d)} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ---------- Iconos ---------- */

export function IconosSemanticos() {
  const tamanos = hojas(semantic['icon-size'], 'semantic.icon-size')
  const grosores = hojas(semantic['icon-stroke'], 'semantic.icon-stroke')
  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <Rejilla ancho="10rem">
        {tamanos.map((h) => {
          const d = resolver<Dimension>(h.alias)
          return (
            <div key={h.ruta}>
              <IconHeartbeat aria-hidden style={{ width: css.dim(d), height: css.dim(d), color: tinta }} />
              <Ficha hoja={h} valorFinal={detalleDim(d)} />
            </div>
          )
        })}
      </Rejilla>
      <Rejilla ancho="10rem">
        {grosores.map((h) => {
          const g = resolver<number>(h.alias)
          return (
            <div key={h.ruta}>
              <IconHeartbeat aria-hidden stroke={g} style={{ width: 32, height: 32, color: tinta }} />
              <Ficha hoja={h} valorFinal={`${String(g).replace('.', ',')}px`} />
            </div>
          )
        })}
      </Rejilla>
    </div>
  )
}
