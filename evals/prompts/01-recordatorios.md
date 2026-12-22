# 01 · Recordatorios de la medicación

**Qué mide:** si Claude monta la pantalla con las piezas de Faro DS o las copia a mano, que es lo que pasó en la prueba sin reglas ([`docs/audit.md`](../../docs/audit.md), 5.1 a 5.3). Un recordatorio que parece activado y no lo está puede hacer que alguien se salte una toma.

**Componentes que usa:** `Switch`, `Card`.

## Encargo

```text
Crea una pantalla con los recordatorios de la medicación. Cada recordatorio se puede activar y desactivar con un interruptor.
```

## Checklist

Acierta solo si cumple los 6 puntos.

| Nº | Punto | Se comprueba contra |
| --- | --- | --- |
| 1 | Cada recordatorio se activa y se desactiva con un `Switch` importado del índice de Faro DS. No hay ningún interruptor hecho a mano, ni una casilla, ni un `Button` en su lugar. | [`contracts/switch.json`](../../contracts/switch.json) (`purpose`) |
| 2 | El cambio se aplica al pulsar: `onChange` actualiza el `checked` de ese recordatorio y de ningún otro. No hay botón de guardar ni se pide confirmación. | [`contracts/switch.json`](../../contracts/switch.json) (`guidelines`) |
| 3 | El `label` de cada `Switch` nombra el recordatorio, en positivo, y es el mismo esté activado o no: «Ibuprofeno, 8:00», no «Activar ibuprofeno». | [`contracts/switch.json`](../../contracts/switch.json) (`content`) |
| 4 | Los recordatorios van en el cuerpo de una `Card` con `title` y sin `interactive`. Ninguna caja imita a `Card` con clases de borde, fondo, radio o sombra. | [`contracts/card.json`](../../contracts/card.json) (`guidelines`) y [`contracts/switch.json`](../../contracts/switch.json) (`combinations`) |
| 5 | En la pantalla no hay colores de la paleta de Tailwind, `white`, `black`, hexadecimales, valores entre corchetes, `style`, ni tamaños de letra de Tailwind como `text-2xl`. Si un texto lleva estilo, es con la clase de un token, como `text-heading`. | [`docs/adr/001-alcance.md`](../../docs/adr/001-alcance.md) (principios 1 y 2) y [`tokens/README.md`](../../tokens/README.md) (sección 7) |
| 6 | Los componentes y las props que define la pantalla tienen nombre en inglés (`ReminderList`, no `ListaRecordatorios`), y los textos que ve la persona están en español. `titulo`, que usa el menú de la app, no cuenta. | [`docs/adr/001-alcance.md`](../../docs/adr/001-alcance.md) («Idioma») |
