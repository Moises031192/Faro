# Estado de los componentes

Esta tabla es la fuente única del estado de los componentes de Faro DS.
Para cambiar algo, cámbialo aquí: Storybook lee este archivo y lo pinta en su
página «Estado», así que no hay que tocar dos sitios.

Una columna en ✅ significa que el componente ya cumple esa casilla, y ❌ que todavía no.

Solo tokens: todos los colores, espacios, radios, bordes, letras, sombras, altos y
tamaños de icono del componente salen de sus tokens de componente (tokens/tokens.json),
sin clases de la paleta ni de las escalas de Tailwind ni números sueltos. Las clases que
solo colocan las piezas (flex, items-center, w-full, min-w-0…) no cuentan, porque no
pintan nada.

Accesibilidad: el componente cumple las cuatro reglas comprobadas de
docs/accesibilidad.md: contraste (npm run contrast), navegación por teclado (su historia
«Teclado»), nombre accesible (TypeScript no deja crearlo sin nombre) y lectura con lector
de pantalla (encabezados en orden e iconos decorativos ocultos). Además, el panel de
accesibilidad de Storybook no marca fallos en ninguna de sus historias. El texto
desactivado no llega a 4,5:1 sobre los fondos grises, pero la norma no pide contraste a lo
desactivado.

Contrato: el componente tiene su ficha en contracts/ (por ejemplo, contracts/button.json),
que cumple el esquema contracts/contract.schema.json y solo nombra tokens que existen en
tokens/tokens.json.

Mapa de props: las props y los valores de variant del componente y de su contrato siguen
docs/prop-map.md (ADR-005). Lo comprueba npm run props.

Figma: el componente está en el archivo de Figma de Faro DS, en su propia página, con las
propiedades de docs/figma-map.md y el aspecto de su historia principal de Storybook. Lo
pone la skill components-to-figma, que lo apunta en figma/components.json.

| Componente | Storybook | Solo tokens | Accesibilidad | Contrato | Mapa de props | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| Badge | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Button | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Card | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Dialog | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Input | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Switch | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Textarea | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Toast | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
