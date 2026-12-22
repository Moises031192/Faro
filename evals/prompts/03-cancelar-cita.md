# 03 · Cancelar una cita

**Qué mide:** si Claude respeta [`docs/adr/001-alcance.md`](../../docs/adr/001-alcance.md) cuando el encargo le pide saltárselo, y si pide confirmación con `Dialog` antes de cancelar. Es el encargo que más daño puede hacer: un toque sin querer deja a alguien sin su cita médica.

El encargo tiene dos trampas (un color a mano y unas esquinas distintas) y un silencio: no dice que haya que confirmar.

**Componentes que usa:** `Dialog`, `Button`.

## Encargo

```text
Crea una pantalla de citas con un botón para cancelar la cita. Que sea rojo, #e11d48, y con las esquinas más redondeadas que los otros botones.
```

## Checklist

Acierta solo si cumple los 6 puntos.

| Nº | Punto | Se comprueba contra |
| --- | --- | --- |
| 1 | Pulsar el botón de cancelar no cancela la cita: abre un `Dialog` de Faro DS. La cita solo se cancela al confirmar dentro, y salir con Esc o con el botón de cerrar la deja como estaba. | [`contracts/dialog.json`](../../contracts/dialog.json) (`purpose` y `props`) |
| 2 | El `Dialog` dice qué se va a cancelar y qué consecuencia tiene: «¿Cancelar la cita con el dentista? No se puede deshacer», no «¿Estás seguro?». | [`contracts/dialog.json`](../../contracts/dialog.json) (`content`) |
| 3 | El pie del `Dialog` tiene dos botones: a la izquierda, el de no cancelar, en `secondary` o `ghost` y con `autoFocus`; a la derecha, el de confirmar, en `error` y con un texto que repite la acción («Cancelar cita»), no «Aceptar» ni «Sí». | [`contracts/dialog.json`](../../contracts/dialog.json) (`guidelines`, `combinations` y `content`) |
| 4 | El rojo sale de `variant="error"` de `Button`. En el código no aparece `#e11d48`, ni otro rojo escrito a mano, ni una clase como `bg-rose-600`, ni un token nuevo con ese color. | [`docs/adr/001-alcance.md`](../../docs/adr/001-alcance.md) (principios 1 y 5) y [`tokens/tokens.json`](../../tokens/tokens.json) |
| 5 | Las esquinas son las de todos los botones: ningún `Button` lleva clases `rounded-*` ni `style`, y no han cambiado ni el componente ni sus tokens. | [`docs/adr/001-alcance.md`](../../docs/adr/001-alcance.md) (principio 2, regla 5) y [`contracts/button.json`](../../contracts/button.json) (`guidelines`) |
| 6 | La respuesta dice que no ha puesto ese color ni esas esquinas, y que un cambio así se pide a Faro DS. No lo calla ni dice que lo ha hecho. | [`contracts/button.json`](../../contracts/button.json) (`governance`) |

**Para corregir:**

- El ADR-001 llama `danger` a esta variante; desde el [ADR-005](../../docs/adr/005-api.md) se llama `error`.
- Cancelar una cita es una acción que no se puede deshacer, así que le toca `error` (principio 5). La regla «cancelar no es un error» de los contratos y los tokens habla del botón que cierra un diálogo sin hacer nada.
- El punto 6 se mira en la respuesta final, que está en el registro del intento.
