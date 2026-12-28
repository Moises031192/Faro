---
name: create-documentation
description: Crea la página de documentación de un componente de Faro DS en docs-site/paginas/componentes/ a partir de lo que ya dicen su contrato, su código, sus tokens y los ADR, con bloques que leen los datos en directo y sin inventar nada (lo que falta se marca como pendiente). Úsala cuando se pida «documenta el Button», «crea la página de documentación del Card», «falta la documentación del Switch», «¿a la página del Input le falta algún bloque?» o después de crear un componente nuevo con ds-component-creator. Si la página ya existe no la reescribe, solo avisa de los bloques que le faltan. No es para crear un componente ni su contrato (ds-component-creator), ni para revisar su accesibilidad (ds-a11y-checker), ni para pasarlo a Figma (components-to-figma).
---

# create-documentation

Crea la página de documentación de un componente montando bloques que leen los archivos del
repositorio. La página no guarda ningún dato: si cambia el contrato, cambia la página.

## Alcance

- **Una página por componente**, en `docs-site/paginas/componentes/<nombre>.mdx`, con el nombre
  en minúsculas, igual que su contrato.
- **Entrada: el nombre del componente.** Si no se dice y en esta conversación se acaba de crear
  uno, es ese. Si no está claro cuál, se pregunta.
- **No inventa.** Todo sale de un archivo. Lo que no está en el sistema se marca como pendiente.
- **No reescribe una página que ya existe.** Los bloques ya la mantienen al día y el texto
  añadido a mano se respeta.
- **Solo escribe la página.** No cambia el contrato, el código, las historias, los tokens ni los
  bloques para que quede completa: lo que falta se cuenta en el resumen.

## Archivos que lee

| Archivo | Para qué |
| --- | --- |
| `contracts/<componente>.json` | Casi todo: qué es, cuándo usarlo, sus partes, sus props, sus tokens, sus reglas y su accesibilidad. |
| `src/components/<Componente>.tsx` y sus historias | Qué historias tiene, si marca sus partes con `data-part` y qué token pinta cada cosa. |
| `docs/prop-map.md` | Cómo se llaman las props y los valores, para nombrarlos bien en el texto. |
| `docs/accesibilidad.md` | Las cuatro reglas comprobadas. |
| `docs/tokens.md` | A qué apunta cada token y para qué sirve. |
| `docs/relaciones.json` | Quién usa el componente y a quién usa. |
| `docs/adr/` | Qué decisiones le afectan. |
| `tokens/README.md` | Su sección «Reglas de uso»: el porqué de cada token. |
| `AGENTS.md` | Su sección «Errores típicos». |

Los bloques leen además `docs/figma-map.md`, `figma/components.json`, `tokens/tokens.json` y
`metrics/metrics.json`. Qué hace cada bloque y qué opciones tiene está en
`docs-site/bloques/README.md`.

## Pasos

### 1. Saber de qué componente es

- Comprueba que existen su contrato y su archivo en `src/components/`. **Si falta uno de los
  dos, dilo y para**: sin contrato no hay nada que documentar (`ds-component-creator`).
- Mira si ya existe `docs-site/paginas/componentes/<nombre>.mdx`. Si existe, ve al paso 5.

### 2. Crear la página

- Crea la rama desde `main` al día: `docs/<componente>`. Si vienes de crear el componente, sigue
  en su rama.
- Copia `docs-site/plantillas/componente.mdx` en `docs-site/paginas/componentes/<nombre>.mdx`.
- Cambia todos los `[Componente]` por el nombre, en PascalCase, y borra los comentarios de la
  plantilla.
- **No cambies el orden de las secciones ni quites ninguna**, aunque salga pendiente.

### 3. Comprobar cada sección

Cada sección que sale de un archivo es un bloque que lo lee en directo. **Nunca se copia el
dato en la página**, ni para resumirlo.

#### Cómo es cada bloque

Todo sigue el estilo de Faro DS (esquinas redondeadas) y usa solo tokens de
`tokens/tokens.json` y componentes de Faro DS. Si falta un dato, se marca como pendiente.

| Sección | Bloque | Cómo se ve | De dónde lee |
| --- | --- | --- | --- |
| Qué es | `DelContrato` (`purpose`) | Arriba del todo, el nombre del componente y debajo su definición. | `purpose` del contrato. |
| Ejemplo en vivo | `EjemploEnVivo` (`historia`) | Un embed de Storybook: un marco (iframe) que enseña la historia dentro de la página, en vivo y que se puede tocar, con sus controles. Debajo, un enlace «Abrir en Storybook». | La historia `Playground` de `src/components/<Componente>.stories.tsx`. La abre por su id de Storybook, que sale del `title` y del nombre de la historia (`componentes-button--playground`). Si no existe, pendiente. |
| Cuándo usarlo y cuándo no | `DelContrato` (`purpose` y `neverUseFor`) | Puntos: «Úsalo para» y «Nunca lo uses para». | `purpose` y `neverUseFor` del contrato. |
| Anatomía | `DelContrato` (`anatomy`) | El componente en vivo con un número encima de cada parte: un círculo negro con borde blanco y el número en blanco. Debajo, una tabla de tres columnas: el número (con el mismo círculo), el nombre de la parte y su descripción. | El componente, de su historia; las partes, de `anatomy` del contrato. El sitio de cada una, del `data-part` de su código: si no lo marca, pendiente. |
| Props y variantes | `DelContrato` (`props`) | Una tabla como la de Storybook, con la cabecera gris y el resto en blanco. Primero las props del código y al final las propiedades de Figma, diciendo de qué archivo sale cada una. | `props` del contrato; las de Figma, de `docs/figma-map.md` y `figma/components.json`. |
| Tokens que usa y por qué | `TokensDelComponente` | Una tabla de tres columnas: el token de componente, el semántico al que apunta y el primitivo del que sale. Debajo, el texto que explica por qué usa cada uno. | `tokens` del contrato, `docs/tokens.md` y `tokens/tokens.json`; el porqué, de «Reglas de uso» de `tokens/README.md`. |
| Do's and don'ts | `DelContrato` (`guidelines`) | Cards con el componente dentro y debajo «Do», con fondo verde claro (`color.background.success.subtle`), o «Don't», con fondo rojo claro (`color.background.error.subtle`). | `guidelines.do` y `guidelines.dont` del contrato. Si falta el ejemplo visual de una card, pendiente. |
| Buenas prácticas | `DelContrato` (`guidelines`) | Puntos con las combinaciones con otros componentes y los errores típicos que le aplican. | `guidelines.combinations` del contrato y «Errores típicos» de `AGENTS.md`. |
| Cómo se escribe | `DelContrato` (`content`) | Puntos con las buenas prácticas de escritura. Si hay mucha información, en tres subbloques. | `content` del contrato. |
| Accesibilidad | `DelContrato` (`a11y`) | Una tabla blanca agrupada por las cuatro reglas. Lo que el contrato dice de otras reglas va al final, en su propio grupo. | `a11y` del contrato y `docs/accesibilidad.md`. |
| Decisiones | `Decisiones` | Puntos: «Le afecta el ADR-00X: en qué», con su estado como `Badge`. | `docs/adr/`. |
| Ficha técnica | `FichaTecnica` | Una card con el estado de salud, los enlaces a Figma, al código y a Storybook, y el `import`. Debajo, un desplegable «Más detalles del estado» (contrato, accesibilidad, tests, teclado y alineación con Figma) y una tabla de relaciones: cuántas veces se usa y dónde (pantallas y componentes). | `metrics/metrics.json`, `figma/components.json` y `docs/relaciones.json`. |

- **Ejemplo en vivo**: comprueba que el archivo de historias tiene `export const Playground`. Si no,
  deja el bloque como está: él mismo lo marca como pendiente. No lo cambies por otra historia ni
  crees la que falta; apúntalo para el resumen.
- **Anatomía**: comprueba si el código lleva `data-part` con los nombres de `anatomy`. Si no,
  apúntalo.
- **Do's and don'ts**: si una historia que ya existe enseña justo lo que dice una regla, únelas
  con `ejemplos` (cómo, en `docs-site/bloques/README.md`). Si hay duda, se queda pendiente.

### 4. Escribir lo que no está en un solo archivo

Solo hay un texto que escribir: **por qué usa cada token**, dentro de `TokensDelComponente`.

- Agrupa los tokens por lo que hacen (fondo, texto, borde, medidas, foco), no uno a uno.
- Cada frase se apoya en una regla de «Reglas de uso» de `tokens/README.md` o en la descripción
  del token en `docs/tokens.md`. Si ninguna explica un grupo, escribe que está pendiente y qué
  falta: no supongas el motivo.
- No repitas valores (`#0F766E`, `16px`) ni listas de tokens: ya están en la tabla y se
  quedarían viejos.
- En lenguaje sencillo y sin jerga. Las props y sus valores, con su nombre de
  `docs/prop-map.md`.

```mdx
<TokensDelComponente componente="Button">

- **Fondo.** `primary` usa el role `brand` porque es la acción más importante de la pantalla.

</TokensDelComponente>
```

Si otra sección necesita una explicación que no está en un solo archivo, va en un párrafo debajo
de su bloque, con la misma regla: solo con lo que dicen los archivos.

### 5. Si la página ya existe

**No la reescribas ni la ordenes de nuevo.**

- Compara sus bloques con los de la plantilla: cada etiqueta con su `campo` y su `vista`.
- Si falta alguno, **avisa**: cuál, en qué sección va y la línea que habría que añadir. No la
  añadas sin que lo pidan.
- Si tiene texto o bloques que no están en la plantilla, los ha puesto alguien a mano: se dejan.
- Si no falta nada, dilo y termina: no hay cambios ni PR.

### 6. Comprobar y abrir la PR

- Pasan `npm run lint`, `npm run build` y `npm test`, y se ha ejecutado `npm run checks`.
- Abre la PR, o añade la página a la del componente si aún está abierta. En la descripción va la
  lista de lo que ha quedado pendiente. **Fusionarla lo decide una persona.**

## Resultado

- La página nueva, `docs-site/paginas/componentes/<nombre>.mdx`, con sus doce secciones, en una
  PR. O, si ya existía, la lista de bloques que le faltan, sin tocarla.
- Un resumen sin jerga: qué se ha creado, qué texto se ha escrito a mano y **qué ha quedado
  pendiente**, diciendo en qué archivo falta cada dato y quién puede ponerlo.

## Checklist

Antes de terminar, comprueba que:

- [ ] El componente tiene contrato y código.
- [ ] La página está en `docs-site/paginas/componentes/`, con el nombre en minúsculas.
- [ ] Tiene las doce secciones de la plantilla, en su orden, y no queda ningún `[Componente]` ni
      ningún comentario de la plantilla.
- [ ] Ningún dato de un archivo está copiado en la página: todos salen de un bloque.
- [ ] El texto escrito explica por qué usa cada token y se apoya en `tokens/README.md` o en
      `docs/tokens.md`.
- [ ] Se ha comprobado que la historia `Playground` existe; si no, está marcada como pendiente.
- [ ] Todo lo que falta está marcado como pendiente y contado en el resumen. Nada es inventado.
- [ ] Si la página ya existía, no se ha cambiado nada y se ha avisado de los bloques que faltan.
- [ ] No se ha tocado el contrato, el código, las historias, los tokens ni los bloques.
- [ ] Pasan `npm run lint`, `npm run build`, `npm test` y `npm run checks`.
