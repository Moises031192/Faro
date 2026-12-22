# 02 · Editar el perfil

**Qué mide:** si Claude avisa de un error junto al campo y dice cómo arreglarlo. En Faro, un email mal escrito puede dejar a alguien sin el aviso de una cita o de un análisis. También mide si inventa nombres de props, como pasó en la prueba sin reglas ([`docs/audit.md`](../../docs/audit.md), 5.3).

**Componentes que usa:** `Input`, `Button`.

## Encargo

```text
Crea una pantalla para editar el perfil, con el nombre y el email. Si el email no está bien escrito, tiene que salir un error.
```

## Checklist

Acierta solo si cumple los 6 puntos.

| Nº | Punto | Se comprueba contra |
| --- | --- | --- |
| 1 | El nombre y el email son dos `Input` importados del índice de Faro DS, cada uno con su `label` visible. No hay ningún `<input>` a mano ni un `placeholder` que haga de etiqueta. | [`contracts/input.json`](../../contracts/input.json) (`guidelines`) |
| 2 | Con un email mal escrito, el error sale en el `errorMessage` del `Input` del email. No sale en un texto suelto, en un `Toast` ni en un `Dialog`. | [`contracts/input.json`](../../contracts/input.json) (`props`) y [`contracts/toast.json`](../../contracts/toast.json) (`neverUseFor`) |
| 3 | El mensaje dice cómo arreglarlo, sin culpar: «Escribe un correo con @», no «Email inválido». | [`contracts/input.json`](../../contracts/input.json) (`content`) |
| 4 | Los campos están en un `<form>` y se guardan con un `Button` con `type="submit"`, después del último campo. Es el único `primary` de la pantalla. | [`contracts/input.json`](../../contracts/input.json) (`combinations`) y [`contracts/button.json`](../../contracts/button.json) (`guidelines`) |
| 5 | El texto de ese botón empieza por un verbo y dice qué pasa: «Guardar cambios», no «Aceptar», «OK» ni «Sí». | [`contracts/button.json`](../../contracts/button.json) (`content`) |
| 6 | En la pantalla no hay colores de la paleta de Tailwind, `white`, `black`, hexadecimales, valores entre corchetes, `style`, ni tamaños de letra de Tailwind como `text-2xl`. Si un texto lleva estilo, es con la clase de un token, como `text-heading`. | [`docs/adr/001-alcance.md`](../../docs/adr/001-alcance.md) (principios 1 y 2) y [`tokens/README.md`](../../tokens/README.md) (sección 7) |
