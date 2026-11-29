# ADR-004 · El CSS generado y las clases de Tailwind de los tokens

- **Estado:** Propuesto
- **Fecha:** 2026-11-29
- **Cambia:** [ADR-001](001-alcance.md), principio 1: el nombre del CSS generado

---

## Contexto

El principio 1 del ADR-001 dice que un script genera, a partir de `tokens/tokens.json`,
el CSS que lee Tailwind, en un solo archivo: `src/styles/tokens.generated.css`. No dice
cómo se llaman las clases que salen de cada token.

Al escribir ese script aparecen dos cosas distintas que conviene separar:

- **Los valores de los tokens.** Sirven para cualquier CSS, con Tailwind o sin él.
- **El bloque `@theme` de Tailwind.** Convierte los tokens en clases (`bg-…`,
  `p-…`) y solo lo entiende Tailwind.

## Decisión

1. `npm run tokens` (el script `scripts/build-tokens.mjs`) genera **tres archivos**, que
   sustituyen a `src/styles/tokens.generated.css`:
   - `src/styles/tokens.css`: una variable CSS por cada token de los tres niveles.
   - `src/styles/theme.css`: el bloque `@theme` de Tailwind con las clases de los niveles
     semantic y component. Los primitivos no tienen clase.
   - `docs/tokens.md`: la tabla de cada token con su clase.

   `src/index.css` importa Tailwind y los dos CSS, y nada más. Ninguno de los tres
   archivos se edita a mano.
2. **La clase es la utilidad de Tailwind más el nombre del token**: la ruta sin el nivel,
   sin la categoría (`color`, `typography`) y sin el `default` del final. Por ejemplo,
   `bg-background-brand`, `text-heading`, `p-space-md` y `px-button-padding-x-md`.
3. **Ninguna clase de los tokens se llama igual que una de Tailwind, y las escalas de
   Tailwind no se cambian.** El script lo comprueba cada vez y falla si hay un choque.
4. La comprobación del principio 1 («el CSS generado está al día») se hace con
   `npm run tokens -- --check`, que falla si algún archivo generado no coincide con el
   JSON.

## Consecuencias

### Lo que ganamos

- **Las clases dicen de qué token salen.** `bg-button-background-brand` se busca tal
  cual en `docs/tokens.md` y en Storybook.
- **Sin sorpresas con Tailwind.** Sus clases de siempre (`p-4`, `text-sm`) siguen
  funcionando igual y nunca se confunden con las de los tokens.

### Lo que cuesta

- **Nombres largos**, como `text-button-text-brand-inverted`. Es el precio de que cada
  clase diga exactamente de dónde sale.
- **Un paso más al cambiar un token**: después de tocar el JSON hay que ejecutar
  `npm run tokens`.
