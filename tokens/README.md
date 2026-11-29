# Cómo se construye un token

Este es el manual para crear o cambiar un token de Faro DS. Un **token** es un valor
visual con nombre propio: en vez de escribir «#0F766E» se escribe «el fondo de los
botones principales». Todos viven en un solo archivo, [`tokens.json`](tokens.json), y
todo token nuevo sigue las reglas de este manual.

Las decisiones de fondo están en dos ADR (registros de decisión):
[ADR-001](../docs/adr/001-alcance.md), donde está el principio «todo valor visual sale de
un token», y [ADR-002](../docs/adr/002-tokens-tres-niveles.md), que fija los tres niveles
y la fórmula para nombrar los colores. Si este manual y un ADR dicen cosas distintas,
manda el ADR.

---

## 1. Los tres niveles

`tokens.json` tiene tres bloques, uno por nivel, y cada uno se apoya en el de abajo:

```
component   →   semantic   →   primitive
(dónde)         (para qué)      (cuánto)
```

| Nivel | Qué guarda | Su `$value` es… | Ejemplo |
| --- | --- | --- | --- |
| **primitive** | Los valores en bruto, sin significado: la paleta, la escala de espacios… | Un valor real (un color, una medida) | `primitive.color.brand.700` = #0F766E |
| **semantic** | El papel de un valor en la interfaz, sin saber en qué componente se usa | Siempre un alias a un token **primitive** | `semantic.color.background.primary.default` → `{primitive.color.brand.700}` |
| **component** | Qué valor usa cada parte de un componente concreto | Siempre un alias a un token **semantic** | `component.button.primary.background.default` → `{semantic.color.background.primary.default}` |

Un **alias** es un token que no guarda un valor propio: apunta a otro token y toma su
valor. Si cambia el token al que apunta, el alias cambia con él.

### La regla: cada nivel solo apunta al de abajo

- **primitive** no apunta a nada. Es el único nivel con valores reales.
- **semantic** solo apunta a **primitive**. Nunca a otro semantic ni a un component.
- **component** solo apunta a **semantic**. Nunca a primitive (no se salta niveles) ni a
  otro component.
- **Nunca se apunta hacia arriba.** Un primitive no puede depender de un semantic.

Así, para cambiar el color de marca se toca un primitive; para que los botones
principales usen otro color se toca un semantic; y para que solo cambie un botón se toca
su component. Cada cambio tiene un único sitio.

### Quién usa cada nivel

- El código de un componente (`src/components/`) solo usa **sus** tokens de component.
- Los niveles primitive y semantic no se usan en el código: sirven para construir el
  nivel de encima.
- Las pantallas no usan tokens directamente: usan componentes (ADR-001, principio 2).
  Solo las clases de colocación (`gap-4`, `p-4`…) leen la escala de espacios.

---

## 2. El formato: DTCG

`tokens.json` sigue el formato **DTCG** (el estándar de design tokens del W3C, que
también entienden Figma y otras herramientas). Lo que cuenta de este formato:

- Un **grupo** es un objeto que contiene tokens u otros grupos (`color`, `brand`…).
- Un **token** es un objeto con `$value`. Las claves que empiezan por `$` son propiedades
  del formato. Las demás son nombres de grupos o de tokens.
- El nombre completo de un token es su **ruta**: los nombres desde la raíz del archivo
  separados por puntos, por ejemplo `primitive.color.brand.700`.

### Las reglas de Faro DS

1. **Cada token lleva `$value` y `$description`.**
   - `$value` es el valor real en primitive y un alias en semantic y en component.
   - `$description` dice, en español y en una frase, para qué sirve: «Fondo de los
     botones principales al pasar el ratón por encima».
2. **El `$type` va en el grupo, no en cada token.** Lo declara el grupo más cercano que
   solo contiene un tipo de token (`color`, `dimension`, `fontFamily`…), y todos los
   tokens de dentro lo heredan. En el nivel component, donde un mismo componente mezcla
   colores y medidas, se declara en el grupo de cada parte (`background`, `padding`…).
3. **Los alias se escriben `"{ruta.del.token}"`**: la ruta completa desde la raíz,
   empezando por el nivel y entre llaves, como un texto.
   - Bien: `"{primitive.color.brand.700}"`
   - Mal: `"{color.brand.700}"` (falta el nivel), `"primitive.color.brand.700"` (faltan
     las llaves), `"{primitive.color.brand}"` (apunta a un grupo, no a un token).
4. **Un alias apunta a un token del mismo tipo.** Un color apunta a un color y una medida
   a una medida.
5. **Un nombre es un token o un grupo, nunca las dos cosas.** Si un grupo necesita un
   valor «normal» además de sus variantes, ese valor es un token hijo llamado `default`.

### Así se ve en el archivo

```json
{
  "primitive": {
    "color": {
      "$type": "color",
      "brand": {
        "700": {
          "$value": { "colorSpace": "oklch", "components": [0.5109, 0.0861, 186.391], "hex": "#0F766E" },
          "$description": "Verde azulado de la marca Faro. Es el color principal."
        }
      }
    }
  },
  "semantic": {
    "color": {
      "$type": "color",
      "background": {
        "primary": {
          "default": {
            "$value": "{primitive.color.brand.700}",
            "$description": "Fondo de los elementos principales, como el botón de la acción más importante."
          }
        }
      }
    }
  },
  "component": {
    "button": {
      "primary": {
        "background": {
          "$type": "color",
          "default": {
            "$value": "{semantic.color.background.primary.default}",
            "$description": "Fondo del botón principal en reposo."
          }
        }
      }
    }
  }
}
```

Cómo se escribe el `$value` en primitive según el tipo:

| `$type` | Forma del `$value` |
| --- | --- |
| `color` | `{ "colorSpace": "oklch", "components": [L, C, H], "hex": "#RRGGBB" }`. El `hex` es la conversión a sRGB, para herramientas que no leen oklch. Un color con transparencia añade `"alpha"` (de 0 a 1), como los de `primitive.shadow.color` |
| `dimension` | `{ "value": 0.25, "unit": "rem" }` |
| `fontFamily` | Una lista de nombres: `["Inter", "sans-serif"]` |
| `fontWeight` | Un número: `600` |

---

## 3. Cómo se nombra un color

Los tokens de color del nivel semantic se nombran con esta fórmula:

```
[category].[element].[role].[modifier].[state]
```

Cada parte sale de una **lista cerrada**. Las listas no comparten palabras, así que al
leer un nombre siempre se sabe qué es cada parte. Todas van en inglés y en minúsculas,
como los nombres que usa el código (ADR-001, «Idioma»).

| Parte | Responde a… | ¿Obligatoria? | Valores |
| --- | --- | --- | --- |
| **category** | ¿Qué tipo de token es? | Sí | `color` |
| **element** | ¿Qué se pinta? | Sí | `background` (fondos), `text` (textos), `icon` (iconos), `border` (bordes y anillo de foco) |
| **role** | ¿Qué significa? | Sí | `neutral`, `primary`, `info`, `success`, `warning`, `danger` |
| **modifier** | ¿Con qué intensidad? | No | `subtle` (más suave), `strong` (más intenso), `inverse` (para usar sobre un fondo del color contrario) |
| **state** | ¿En qué momento de la interacción? | No | `hover` (ratón encima), `pressed` (pulsado), `focus` (con el foco del teclado), `disabled` (desactivado), `selected` (elegido) |

**Qué significa cada role.** Los cuatro de estado tienen el significado fijo del
principio 5 del ADR-001: `success` (algo ha ido bien o está en rango), `info` (un dato
neutro), `warning` (hay que atenderlo pronto) y `danger` (un problema o una acción que no
se puede deshacer). `primary` es el color de marca para la acción más importante, y
`neutral` es todo lo demás: fondos de página, textos normales, bordes.

**Cuándo se escribe `default`.** Si no hay modificador ni estado, o si hace falta el
valor «normal» al lado de sus variantes, el último segmento es `default`. Así un nombre
nunca es a la vez token y grupo (regla 5 del formato), y todo color tiene al menos
cuatro partes.

### Ejemplos

| Token | Para qué |
| --- | --- |
| `semantic.color.background.neutral.default` | Fondo de la página |
| `semantic.color.text.neutral.default` | Texto normal |
| `semantic.color.text.neutral.subtle` | Texto secundario, como una fecha o una ayuda |
| `semantic.color.background.primary.default` | Fondo de la acción principal |
| `semantic.color.background.primary.hover` | El mismo fondo con el ratón encima |
| `semantic.color.text.primary.inverse` | Texto sobre un fondo `primary` |
| `semantic.color.background.danger.subtle.default` | Fondo suave de un aviso de error |
| `semantic.color.background.danger.subtle.hover` | Ese fondo suave con el ratón encima |
| `semantic.color.border.primary.focus` | Anillo de foco al navegar con el teclado |

Incumplen la fórmula:

- `semantic.color.primary`: le faltan `element` y el último segmento.
- `semantic.color.button-background`: un nombre de componente no va en semantic.
- `semantic.color.background.green.default`: `green` es un color, no un significado. Los
  colores van en primitive.
- `semantic.color.background.available.default`: «Disponible» no es un role. Usa
  `neutral` (ADR-001, principio 5).

### Los colores en el nivel component

El nivel component repite las partes de la fórmula, cambiando `category` y `role` por el
componente y su variante:

```
component.[component].[variant].[element].[modifier].[state]
```

- `component` es el nombre del componente en minúsculas: `button`, `badge`, `input`,
  `card`.
- `variant` es una de las variantes del componente, de la lista del principio 4 del
  ADR-001 (`primary`, `secondary`, `ghost`…). Si el componente no tiene variantes, se
  omite.
- `element`, `modifier` y `state` usan las mismas listas que en semantic, y también
  terminan en `default` cuando hace falta.

Ejemplo: `component.button.secondary.border.hover` →
`{semantic.color.border.primary.hover}`. Variantes como `secondary` o `ghost` solo
existen en component: en semantic se construyen con los roles de la tabla.

### Ampliar una lista

Si un color nuevo no encaja en ninguna palabra de las listas, no se inventa un nombre:
se añade la palabra a la lista de este manual en la misma PR, explicando por qué no
servía ninguna. Un role nuevo cambia el significado de los colores de estado, así que
necesita un ADR nuevo.

### Los demás tokens

Por ahora la fórmula solo cubre los colores. Cuando se creen tokens semantic de
espacios, radios, sombras o tipografía, su fórmula se añadirá a este manual.

---

## 4. Pendiente

- **Modo claro y modo oscuro.** El ADR-001 pide que cada token semantic tenga un valor
  para el modo claro y otro para el oscuro. Este manual todavía no fija cómo se escriben
  los dos valores en el archivo. Hay que decidirlo, y añadirlo aquí, antes de crear el
  bloque `semantic` en `tokens.json`.
- **Descripciones de los primitive.** Hoy la mayoría de los tokens de `primitive` solo
  tienen `$description` en su grupo. Hay que añadirles la suya a cada uno.

---

## 5. Lista de comprobación para un token nuevo

Antes de abrir la PR, revisa que el token:

- [ ] Está en el bloque de su nivel: `primitive`, `semantic` o `component`.
- [ ] Tiene `$value` y `$description`, y la descripción dice para qué sirve.
- [ ] No repite el `$type`: lo hereda de su grupo.
- [ ] Si es primitive, su `$value` es un valor real con la forma de la tabla de la
      sección 2.
- [ ] Si es semantic, su `$value` es un alias a un token primitive.
- [ ] Si es component, su `$value` es un alias a un token semantic.
- [ ] Los alias tienen la forma `"{ruta.completa.del.token}"`, apuntan a un token (no a
      un grupo) y del mismo tipo.
- [ ] Si es un color, su nombre sigue la fórmula y usa solo palabras de las listas.
- [ ] Su nombre no es también el de un grupo: si hacía falta, se ha usado `default`.
