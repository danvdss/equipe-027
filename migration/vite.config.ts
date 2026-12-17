import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'

const local = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  base: './',
  envPrefix: 'E027_PUBLIC_',
  resolve: { alias: { '@': local('./src') } },
  server: {
    fs: { allow: [local('.'), local('../manrope.woff2'), local('../equipe-027.svg')] },
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'asset-licenses',
      apply: 'build',
      generateBundle() {
        for (const [fileName, path] of Object.entries({
          'MANROPE-OFL.txt': '../MANROPE-OFL.txt',
          'TAILWIND-LICENSE.txt': './node_modules/tailwindcss/LICENSE',
        }))
          this.emitFile({ type: 'asset', fileName, source: readFileSync(local(path)) })
      },
    },
  ],
  build: { license: { fileName: 'LICENSES.md' } },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.ts'],
    restoreMocks: true,
  },
})
