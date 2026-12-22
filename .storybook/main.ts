import { fileURLToPath } from 'node:url'
import type { StorybookConfig } from '@storybook/react-vite'

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: '@storybook/react-vite',
  // El alias «@/…» (la carpeta src), igual que en vite.config.ts y tsconfig.app.json.
  // Se declara aquí también para que Storybook no dependa de leer vite.config.ts.
  viteFinal: async (viteConfig) => {
    const src = fileURLToPath(new URL('../src', import.meta.url))
    const previos = viteConfig.resolve?.alias ?? {}
    // Vite acepta los alias como objeto o como lista: se añade el nuestro a cualquiera de las dos.
    const alias = Array.isArray(previos)
      ? [...previos, { find: '@', replacement: src }]
      : { ...previos, '@': src }
    // «npm run checks» mira qué props recibe cada componente y los reconoce por su nombre,
    // así que construye Storybook sin acortar los nombres del código.
    const build = process.env.FARO_CHECKS ? { ...viteConfig.build, minify: false } : viteConfig.build
    return { ...viteConfig, build, resolve: { ...viteConfig.resolve, alias } }
  },
}

export default config
