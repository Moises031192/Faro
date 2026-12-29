# ADR-011 · Faro DS se puede usar desde otros proyectos

- **Estado:** Propuesto
- **Fecha:** 2026-12-29
- **Autor:** Claude, a petición de Moisés ([@Moises031192](https://github.com/Moises031192))
- **Cambia:** [ADR-001](001-alcance.md): «Una sola app: Faro. Faro DS existe para servir a esta
  app, no como librería genérica para otros productos» pasa a admitir otros proyectos, sin que
  Faro DS cambie para ellos

> Un ADR (*Architecture Decision Record*, «registro de decisión») es un documento corto
> que deja por escrito una decisión importante, por qué se tomó y qué implica.

---

## Contexto

El ADR-001 dice que Faro DS sirve a una sola app. Ahora se quiere poder usar sus componentes, sus
tokens y su servidor MCP desde el repositorio de otro producto y desde Claude Desktop, y que otro
proyecto se prepare con un solo comando.

## Decisión

### 1. Se instala desde GitHub

Otro proyecto instala Faro DS con npm desde este repositorio, como un paquete que se llama
`faro-ds`. No se publica en npm.

### 2. Faro sigue mandando

- Qué componentes, variantes y tokens hay se decide por lo que necesita Faro. Otro proyecto pide
  lo que le falta con un ticket (`ds_create_ticket`), y lo decide una persona.
- Sigue habiendo **una sola marca** y solo modo claro. No hay temas para otros productos.

### 3. Las mismas reglas

Un proyecto que usa Faro DS pasa el mismo examen que las pantallas de Faro: `faro-ds check`
aplica las reglas de `scripts/checks/` y las de `docs/accesibilidad.md` que se ven en el código.

### 4. Los componentes van ya construidos

`npm run paquete` traduce los componentes a JavaScript y los deja en `paquete/`, que se sube al
repositorio. Así npm los instala tal cual, sin construir nada. Es un archivo generado: no se edita
a mano, y `npm run paquete -- --check` falla en la PR si no está al día.

### 5. shadcn/ui y Radix siguen sin salir de aquí

Están en `devDependencies` (ADR-010), así que no se instalan en otros proyectos.

## Consecuencias

### Lo que ganamos

- **Otro proyecto empieza con un comando** y con las mismas garantías de accesibilidad.
- **El agente de otro proyecto no adivina**: consulta los mismos archivos que el de aquí.

### Lo que cuesta

- **Cambiar un componente afecta a más gente.** Quitar una prop puede romper otro proyecto. Lo
  frena que cada proyecto se queda con la versión que instaló hasta que la actualiza.
- **Un archivo generado más** que mantener al día, `paquete/`.
- **Más peso al instalar**: el proyecto recibe también lo que necesita el servidor MCP.
