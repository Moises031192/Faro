# Auditoría de uso de Faro DS

Fecha: 23/12/2026, sobre el commit 28eb5cb. La escribe la skill ds-audit; no arregla nada.

Los componentes están bien hechos por dentro: todas sus clases salen de tokens que existen y
no hay nada crítico. Pero la nota global solo habla de eso: **no hay ninguna pantalla en
`src/screens/`**, así que no se puede saber si Faro DS se usa bien, y dos de las cinco notas
quedan sin medir. Lo primero sería decidir el hallazgo 1, el único aviso.

## Notas

| Categoría | Nota | Puntos | Por qué |
| --- | --- | --- | --- |
| Uso de componentes | — | — | No hay pantallas. |
| Componentes frente a HTML hecho a mano | — | — | No hay pantallas. |
| Tokens | A | 100 | Las 287 clases con valor visual de los componentes salen de un token que existe. |
| Reglas de uso | A | 92 | 1 aviso y 3 info. |
| Duplicados | A | 99 | 1 info. |
| **Global** | **A** | **97** | Media de las tres categorías medidas. |

## Resumen por componente

| Componente | Usos directos | Dentro de otros | Crítico | Aviso | Info |
| --- | --- | --- | --- | --- | --- |
| Badge | 0 | 0 | 0 | 0 | 0 |
| Button | 0 | 0 | 0 | 0 | 1 |
| Card | 0 | 0 | 0 | 0 | 1 |
| Dialog | 0 | 0 | 0 | 0 | 0 |
| Input | 0 | 0 | 0 | 0 | 1 |
| Switch | 0 | 0 | 0 | 0 | 0 |
| Textarea | 0 | 0 | 0 | 0 | 0 |
| Toast | 0 | 0 | 0 | 1 | 1 |
| Sin componente | — | — | 0 | 0 | 1 |

Los usos son los de las pantallas, y no hay ninguna. Los ocho componentes son de uso
`general`, así que sin usar serían un problema si hubiera pantallas; hoy no cuenta como
hallazgo de cada uno. Entre componentes, solo se usa `Button`: una vez en `Dialog` y otra en
`Toast`, para el botón de cerrar.

## Hallazgos

| N.º | Gravedad | Categoría | Dónde | Qué pasa | Cómo se arreglaría |
| --- | --- | --- | --- | --- | --- |
| 1 | aviso | Reglas de uso | `src/components/Toast.tsx:154`, `tokens/tokens.json:3512` | La frase bajo el título usa el estilo label, y en Card y en Dialog esa misma frase usa body. La regla es «Un solo estilo de texto por papel» y dice que el párrafo es body (tokens/README.md, sección 7). | Apuntar component.toast.font-size.description a body, o escribir en la regla que un aviso breve usa label. Lo decide una persona. |
| 2 | info | Reglas de uso | `src/components/Card.tsx:100` | El recuadro del icono lleva el color de marca de adorno. La regla dice que brand «no es un color de adorno» (tokens/README.md, sección 7), pero el contrato de Card lo describe así y el token background.brand.subtle dice que sirve «para destacar una zona». Los documentos se contradicen. | Decidir cuál manda: añadir la excepción a la regla, o pasar el recuadro a neutral. Lo decide una persona. |
| 3 | info | Reglas de uso | `src/components/Dialog.tsx:157` | El botón de cerrar de Dialog se llama «Cerrar» y el de Toast, «Cerrar aviso». El contrato de Button pide en un botón solo con icono «la acción completa», pero el de Dialog fija «Cerrar». | Poner el mismo criterio en los dos contratos, por ejemplo «Cerrar diálogo». Cambiar un contrato lo decide una persona. |
| 4 | info | Reglas de uso | `src/components/Toast.tsx:149`, `src/components/Card.tsx:101`, `tokens/README.md:350` | Dos iconos del mismo tamaño (xl, 20 px) tienen distinto grosor: default en Toast y light en Card. La regla dice light «para los grandes o decorativos», pero no desde qué tamaño un icono es grande. | Escribir en la regla qué grosor toca a cada icon-size y, después, revisar los dos. |
| 5 | info | Duplicados | `src/components/Textarea.tsx:69`, `src/components/Textarea.tsx:97`, `src/components/Textarea.tsx:36` | Textarea repite de Input la etiqueta, el mensaje de ayuda o de error y las reglas del nombre accesible. Un cambio en uno hay que acordarse de hacerlo en el otro. | Una pieza común para lo que rodea a un campo, que Input y Textarea lleven dentro. No existe: lo decide una persona. |
| 6 | info | Uso de componentes | `src/screens/` | No hay ninguna pantalla, así que no se puede medir si los componentes se usan ni cuánto de cada pantalla es de Faro DS. | Repetir la auditoría cuando haya pantallas. |

## Comparación con la auditoría anterior

Es la primera auditoría: no hay con qué comparar.

## Uso por pantalla

No hay pantallas en `src/screens/`, así que no hay porcentajes.

## Fricción

| Componente | Hallazgos | Cuáles y de qué tipo |
| --- | --- | --- |
| Toast | 2 | 1 (falta documentación), 4 (falta documentación) |
| Button | 1 | 3 (falta documentación) |
| Card | 1 | 2 (falta documentación) |
| Input | 1 | 5 (falta un componente: lo que rodea a un campo) |
| Sin componente | 1 | 6 (sin tipo: no es de fricción) |

## Cómo se ha comprobado

El primer repaso dio 34 pistas: 25 del comando y 9 de leer los contratos y las reglas. Al
abrirlas en los archivos, 6 se han confirmado y 28 se han descartado:

| Pistas | Descartadas | Por qué |
| --- | --- | --- |
| Componentes sin usar | 8 de 8 | Es verdad que ninguna pantalla los usa, pero porque no hay pantallas: es un solo hallazgo, el 6. |
| HTML hecho a mano en `src/components/` | 17 de 17 | Es la estructura propia de cada componente, descrita en su contrato. También el `<button>` y el `<a>` de `Card.tsx:78` y `:82`, que hacen pulsable la tarjeta. |
| Borde de marca de `Card` al pasar el ratón (`Card.tsx:92`) | 1 de 1 | `tokens/README.md` lo pone como ejemplo de token correcto. |
| `Badge` empieza en `sm` y no en `md` (`Badge.tsx:59`) | 1 de 1 | Es una excepción escrita en su contrato. |
| Un token `semantic` dentro de `Card` (`Card.tsx:51`) | 1 de 1 | Es una excepción escrita en su contrato. |

`docs/relaciones.json` está al día y `npm run lint` pasa. No se ha podido mirar nada de las
pantallas: ni imitaciones, ni estilos pisados, ni si los textos siguen las reglas.
