import { defineConfig, mergeConfig } from 'vitest/config'
import { paginasMdx } from './docs-site/mdx.ts'
import viteConfig from './vite.config.ts'

// Los tests de lógica de los componentes (src/components/*.test.tsx) y de la
// documentación (docs-site/). Reutiliza la configuración de Vite, con el alias
// @/components incluido.
export default mergeConfig(
  viteConfig,
  defineConfig({
    // Para poder dibujar las páginas de la documentación.
    plugins: [paginasMdx()],
    test: {
      // jsdom es un navegador simulado: tiene HTML y eventos, pero no dibuja nada.
      environment: 'jsdom',
      include: ['src/**/*.test.tsx', 'docs-site/**/*.test.tsx'],
      setupFiles: ['./src/test/setup.ts'],
      // Las historias de Storybook no son tests de Vitest: las comprueba Storybook.
      exclude: ['**/node_modules/**', '**/*.stories.tsx'],
      css: false,
    },
  }),
)
