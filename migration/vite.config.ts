import { documentAssets } from './document-assets.ts'
import { specialtyPlugin } from './specialty-source.mjs'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'

import { accessConfig } from './access-config.ts'
const local = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig(({ mode }) => {
  const config = accessConfig(mode)
  return {
    define: { __AUTH_CONFIG__: JSON.stringify(config), __DEMO__: !config },
    base: './',
    envPrefix: 'E027_PUBLIC_',
    resolve: { alias: { '@': local('./src') } },
    server: {
      fs: { allow: [local('.'), local('../manrope.woff2'), local('../equipe-027.svg')] },
    },
    plugins: [
      specialtyPlugin(),
      documentAssets(),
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
    build: { outDir: config ? 'dist-' + mode : 'dist', license: { fileName: 'LICENSES.md' } },
    test: {
      include: ['src/**/*.test.{ts,tsx}'],
      environment: 'jsdom' as const,
      setupFiles: ['./src/tests/setup.ts'],
      restoreMocks: true,
    },
  }
})
