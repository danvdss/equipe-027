import { growthAssets } from './growth-assets.ts'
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
  const includeProject =
    mode === 'mock' || (mode === 'connected' && process.env.E027_PRIVATE_TO === '1')
  let projectPath: string | null = null
  let projectHash: string | null = null
  if (includeProject) {
    const manifest = JSON.parse(readFileSync(local('../ot-embedded/bundle-manifest.json'), 'utf8'))
    if (!/^[0-9a-f]{40}$/.test(manifest.commit) || manifest.asset !== 'projeto-to-embedded.js')
      throw Error('Manifesto de TO inválido')
    if (!/^[a-f0-9]{64}$/.test(manifest.sha256)) throw Error('Hash de TO inválido')
    projectPath = './api/projeto-to'
    projectHash = manifest.sha256
  }
  return {
    define: {
      __PROJECT_PATH__: JSON.stringify(projectPath),
      __PROJECT_HASH__: JSON.stringify(projectHash),
      __AUTH_CONFIG__: JSON.stringify(config),
      __DEMO__: !config,
    },
    base: './',
    envPrefix: 'E027_PUBLIC_',
    resolve: { alias: { '@': local('./src') } },
    server: {
      fs: { allow: [local('.'), local('../manrope.woff2'), local('../equipe-027.svg')] },
    },
    plugins: [
      specialtyPlugin(),
      documentAssets(),
      growthAssets(),
      react(),
      {
        name: 'connected-title',
        transformIndexHtml(html) {
          return config ? html.replace('Equipe 027 · Simulação', 'Equipe 027 · Homologação') : html
        },
      },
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
