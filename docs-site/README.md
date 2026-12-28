# La web de documentación de Faro DS

Una web propia, aparte de Storybook, hecha con los componentes de Faro DS. Está pensada para
maquetarla a mano.

```bash
npm run docs:dev
```

Abre la web en <http://localhost:4000> y Storybook en <http://localhost:6006>, que hace falta
para los ejemplos en vivo. Los cambios se ven al guardar.

```bash
npm run docs
```

Genera la web en `docs-web/`. Es solo el resultado: no se edita a mano ni se sube al repositorio.
Para ver esa versión hace falta un servidor: `npx vite preview --config vite.docs.config.ts`.

## Qué hay en cada carpeta

| Carpeta | Qué se cambia ahí |
| --- | --- |
| `tema/` | Los fondos, los anchos y los espacios de la web. Apuntan a los tokens de Faro DS. |
| `layout/` | Lo común a todas las páginas: la barra, el buscador, el menú y el aspecto del banner, las secciones, las tablas y el código. |
| `plantillas/` | El punto de partida de una página nueva: `componente.mdx`, `tokens.mdx` y `metrica.mdx`. |
| `bloques/` | Las piezas que leen los datos del repositorio. Cada una está explicada en su [`README.md`](bloques/README.md). |
| `paginas/` | Un archivo `.mdx` por página. Se edita a mano. |
| `ui/` | Los componentes de shadcn/ui que usa la web porque faltan en Faro DS ([ADR-010](../docs/adr/010-shadcn-en-la-documentacion.md)). |

`mdx.ts` convierte cada `.mdx` en una página, `main.tsx` la dibuja y `vite.docs.config.ts`, en la
raíz, genera la web.

## Cómo se escribe una página

- `# Título` y lo que va debajo es el **banner**.
- Cada `## Sección` es un **bloque aparte**, separado del siguiente. Para cambiar el orden, se
  mueve la sección entera.
- Si algo va antes de la primera sección pero fuera del banner, se separa con una línea `---`.
- Se puede añadir texto, listas, tablas y cualquier bloque de `bloques/`. Con `Rejilla`, de
  `layout/`, se ponen en dos columnas.
- Un enlace a otro archivo del repositorio, como `../../../docs/audit.md`, lleva a GitHub.

## Cómo se añade una página

Se copia su plantilla en su carpeta de `paginas/` y sale sola en el menú y en el buscador. La
dirección es el nombre del archivo: `paginas/tokens/primitivos.mdx` es `/tokens/primitivos/`. El
orden del menú está en `layout/paginas.ts`. La página de un componente la crea la skill
[`create-documentation`](../.claude/skills/create-documentation/SKILL.md).
