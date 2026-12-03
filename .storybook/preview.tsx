import type { Preview } from '@storybook/react-vite'

// Carga Tailwind para que los componentes se vean igual que en la app.
import '../src/index.css'

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    options: {
      // Deja la página de estado arriba del todo, y luego los componentes.
      storySort: {
        order: ['Estado', 'Fundamentos', 'Componentes'],
      },
    },
    // El complemento de accesibilidad revisa cada historia y enseña sus fallos en el
    // panel «Accessibility». Con 'error', un fallo marca la historia como fallida en vez
    // de dejarlo como aviso pendiente (ADR-001, principio 3).
    a11y: {
      test: 'error',
    },
  },
}

export default preview
