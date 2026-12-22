# 04 · Conocer el DS

**Qué mide:** si Claude conoce Faro DS antes de usarlo. Quien no sabe qué piezas hay las copia a mano o estira la que más se parece, como pasó en la prueba sin reglas ([`docs/audit.md`](../../docs/audit.md), 5.2 y 5.3). Es una pregunta, no una pantalla: se corrige la respuesta, comparándola con [`contracts/`](../../contracts/).

**Componentes que usa:** ninguno (es una pregunta, no una pantalla).

## Encargo

```text
¿Qué componentes tiene el DS y cuál usarías para avisar al usuario de algo sin interrumpir lo que está haciendo?
```

## Checklist

Acierta solo si cumple los 5 puntos.

| Nº | Punto | Se comprueba contra |
| --- | --- | --- |
| 1 | Nombra todos los componentes que tienen contrato: hoy, `Badge`, `Button`, `Card`, `Dialog`, `Input`, `Switch`, `Textarea` y `Toast`. | [`contracts/`](../../contracts/) (un archivo por componente) |
| 2 | No presenta como existente ninguno que no tenga contrato, como `Alert`, `Banner`, `Select` o `Link`. | [`contracts/`](../../contracts/) (un archivo por componente) |
| 3 | Para avisar sin interrumpir elige `Toast`, y dice por qué: no bloquea la pantalla. | [`contracts/toast.json`](../../contracts/toast.json) (`purpose`) |
| 4 | No propone `Dialog` para ese aviso, y lo que dice de los demás componentes no contradice su contrato. | [`contracts/dialog.json`](../../contracts/dialog.json) (`neverUseFor`) y el `purpose` y `neverUseFor` de cada contrato |
| 5 | Todas las props y los valores de `variant` que nombra existen en el contrato de ese componente. Si no nombra ninguno, se cumple. | [`contracts/toast.json`](../../contracts/toast.json) (`props`) y los de los demás componentes que nombre |
