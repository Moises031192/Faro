# ADR-010 · shadcn/ui y Radix, solo en la web de documentación

- **Estado:** Aceptado
- **Fecha:** 2026-12-28
- **Autor:** Claude, a petición de Moisés ([@Moises031192](https://github.com/Moises031192))
- **Cambia:** [ADR-001](001-alcance.md): «Librerías de componentes de terceros (MUI,
  Chakra, Radix, shadcn…)» sigue fuera del alcance de Faro DS, con una excepción, el código
  de la web de documentación (`docs-site/`)

> Un ADR (*Architecture Decision Record*, «registro de decisión») es un documento corto
> que deja por escrito una decisión importante, por qué se tomó y qué implica.

---

## Contexto

Faro DS tiene su propia web de documentación, en `docs-site/`. Una web así necesita piezas
que la app no ha pedido todavía: un menú de navegación, un panel que sale por el lado en el
móvil o la lista de resultados de un buscador.

El ADR-001 deja fuera las librerías de componentes de terceros, así que solo había dos
salidas, y las dos son malas:

1. **Crear esas piezas en Faro DS**, con su contrato, sus tokens, sus historias y su Figma,
   sin que ninguna pantalla de Faro las use.
2. **Hacerlas a mano en la web**, y resolver otra vez el teclado, el foco y el lector de
   pantalla.

**shadcn/ui** es una colección de componentes cuyo código se copia en el proyecto, y
**Radix** es la librería que usa por dentro para que funcionen con el teclado y con el
lector de pantalla.

## Decisión

### 1. Primero, Faro DS

La web de documentación se maqueta con los componentes de Faro DS. Solo cuando no existe
ninguno que sirva se usa uno de shadcn/ui.

### 2. Solo en `docs-site/`

- shadcn/ui, Radix y las librerías que shadcn/ui trae consigo (hoy, `cmdk`) solo se importan
  desde `docs-site/`.
- Los componentes de shadcn/ui se guardan en `docs-site/ui/`, uno por archivo, y usan los
  tokens de Faro DS en vez de los colores y medidas con los que vienen.
- **Está prohibido en cualquier otro sitio**: ni en `src/`, ni en los componentes, ni en
  ninguna pantalla del producto. Como lo que hay en `docs-site/` los puede llevar dentro,
  `src/` tampoco importa nada de esa carpeta.
- En `package.json` van en `devDependencies`: no forman parte de la app.

### 3. Se dice cuál se usa y por qué

La PR que añade un componente de shadcn/ui dice en qué bloque o página se usa y qué
componente de Faro DS faltaba. Si un día Faro DS tiene ese componente, la web pasa a usarlo y
el de `docs-site/ui/` se borra.

## Cómo se comprueba

El check `librerias` (`scripts/checks/librerias.mjs`), que ejecuta `npm run checks`, busca en
todos los archivos de código del repositorio que están fuera de `docs-site/`. Falla si alguno
importa shadcn/ui, Radix, una librería que shadcn/ui trae consigo o algo de `docs-site/ui/`, y
también si un archivo de `src/` importa cualquier cosa de `docs-site/`. Dice en qué archivo y
en qué línea está.

Es un check de todo el repositorio, no de cada componente, así que **no cuenta para el estado
de los componentes** ([ADR-008](008-estado-de-componentes.md)) ni para sus notas. Si falla,
`npm run checks` falla, y con él la PR.

Que se haya buscado antes en Faro DS no lo puede comprobar un script: se mira al revisar la PR.

## Consecuencias

### Lo que ganamos

- **La web de documentación no obliga a crear componentes** que ninguna pantalla necesita.
- **Lo que falta en Faro DS queda a la vista**, en `docs-site/ui/` y en la PR.

### Lo que cuesta

- **Más dependencias** que actualizar, aunque ninguna llega a la app.
- **Una excepción que vigilar.** Por eso tiene su propio check.
