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

| Componente | Storybook | Solo tokens |
| --- | --- | --- |
| Badge | ✅ | ✅ |
| Button | ✅ | ✅ |
| Card | ✅ | ✅ |
| Input | ✅ | ✅ |
