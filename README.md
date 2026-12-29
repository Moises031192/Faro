# Faro DS

**Faro DS** es el design system de **Faro**, la app de salud personal. Reúne los componentes, los tokens (valores visuales con nombre propio, como «color principal») y los patrones con los que se construye la app, para que cada pantalla sea clara, accesible y calmada.

## ¿Qué es Faro?

Faro es una app de salud donde cada persona entra en **su propio portal** y tiene su información médica en un solo sitio:

- 💊 **Recetas y medicación**: qué le han recetado y qué tiene que tomar.
- 🧪 **Análisis y chequeos**: las pruebas que se ha hecho a lo largo del año.
- 📅 **Citas**: las próximas y las pasadas, por ejemplo con el dentista.
- 🎙️ **Consultas grabadas y notas**: puede grabar sus consultas y tomar notas sobre ellas.
- 🤖 **Agente de IA**: una conversación para contar cómo se siente.
- 🎯 **Objetivos anuales de revisiones**: vista, dientes, medicina general, etc.
- 📊 **Panel de datos y métricas**: para seguir todo lo anterior de un vistazo.

## Alcance y principios

Qué entra en Faro DS, qué queda fuera y los principios con los que se construye están en el [ADR-001](docs/adr/001-alcance.md). Un ADR (registro de decisión) es un documento corto que explica qué se decidió y por qué. Todas las decisiones están en [`docs/adr/`](docs/adr/), y la lista con su estado, en [`AGENTS.md`](AGENTS.md#decisiones).

## Cómo está hecho

React con TypeScript y Vite, Tailwind para los estilos y Tabler Icons para los iconos. Los componentes se escriben desde cero, sin librerías de componentes (la web de documentación es la única excepción: [ADR-010](docs/adr/010-shadcn-en-la-documentacion.md)). Storybook sirve para verlos y documentarlos, y Vitest para los tests.

## Dónde está cada cosa

| Qué | Dónde |
| --- | --- |
| **Web de documentación**: cada componente, cada token y cada métrica, explicados | [`docs-site/README.md`](docs-site/README.md) (se abre con `npm run docs:dev`) |
| **Servidor MCP**: las herramientas con las que un agente de IA consulta Faro DS y abre tickets | [`mcp/README.md`](mcp/README.md) (Claude Code lo encuentra solo) |
| **Usar Faro DS en otro proyecto**: prepararlo, y la revisión de cada PR | [`mcp/README.md`](mcp/README.md#cómo-se-consume-este-ds) |
| Componentes, con sus historias y sus tests | [`src/components/`](src/components/) (se importan desde `@/components`) |
| Estado de cada componente | [`docs/componentes.md`](docs/componentes.md) (generada) |
| Qué componente usa a cuál, y qué tokens | [`docs/relaciones.json`](docs/relaciones.json) (generada) |
| **Índice** de todo el design system: dónde está cada cosa y para qué sirve | [`docs/indice.json`](docs/indice.json) (generado) |
| Contratos de los componentes (una ficha por componente) | [`contracts/`](contracts/) |
| Tokens y cómo se construyen | [`tokens/tokens.json`](tokens/tokens.json) y [`tokens/README.md`](tokens/README.md) |
| Tabla de tokens y clases de Tailwind | [`docs/tokens.md`](docs/tokens.md) (generada) |
| Contraste de los colores | [`docs/contraste.md`](docs/contraste.md) (generada) |
| Nombres de las props | [`docs/prop-map.md`](docs/prop-map.md) |
| Accesibilidad | [`docs/accesibilidad.md`](docs/accesibilidad.md) |
| Decisiones | [`docs/adr/`](docs/adr/) |
| Manual para agentes de IA | [`AGENTS.md`](AGENTS.md) |

## Cómo empezar

Hace falta Node.js. Instala las dependencias:

```bash
npm install
```

Abre Storybook para ver los componentes:

```bash
npm run storybook
```

Abre la web de documentación en <http://localhost:4000>, con Storybook a la vez:

```bash
npm run docs:dev
```

Los demás comandos (tests, comprobaciones, generar los tokens…) están en los `scripts` de [`package.json`](package.json), y en [`AGENTS.md`](AGENTS.md) se explica cuáles ejecutar antes de cada PR.

## Cómo contribuir

Todo en español. Cada cambio va en una rama propia y con una PR. Las reglas completas están en [`AGENTS.md`](AGENTS.md), que sirve igual para personas que para agentes.

## Licencia

Pendiente de definir.
