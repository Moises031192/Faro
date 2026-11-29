# Estado de los componentes

Esta tabla es la fuente única del estado de los componentes de Faro DS.
Para cambiar algo, cámbialo aquí: Storybook lee este archivo y lo pinta en su
página «Estado», así que no hay que tocar dos sitios.

Una columna en ✅ significa que el componente ya cumple esa casilla, y ❌ que todavía no.

Solo tokens: todos los colores, espacios, radios, bordes, letras, sombras y medidas
del componente salen de sus tokens de componente (tokens/tokens.json), sin clases de
la paleta ni de las escalas de Tailwind ni números sueltos.

| Componente | Storybook | Solo tokens |
| --- | --- | --- |
| Badge | ✅ | ❌ |
| Button | ✅ | ❌ |
| Card | ✅ | ❌ |
| Input | ✅ | ❌ |

Por qué todavía no hay ✅ en «Solo tokens»: los colores, espacios, radios, bordes, letras
y sombras ya salen de tokens en los cuatro, pero quedan medidas que aún no tienen token
semántico. Son el alto de botones, campos y etiquetas (h-8, h-10…), el ancho de los
botones de solo icono (w-8…), el recuadro del icono de Card (size-9), el hueco que deja
el icono dentro de Input (pl-8…) y el tamaño y grosor de los iconos.
