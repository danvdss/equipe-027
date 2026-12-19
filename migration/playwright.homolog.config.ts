import { defineConfig } from '@playwright/test'
import { settings } from './playwright.config'
import { resolve } from 'node:path'
const dir = resolve(process.env.E027_PACKAGE || '.')
const baseURL = 'http://127.0.0.1:4175/equipe-027/'
const defaults = settings(false)
export default defineConfig({
  ...defaults,
  testMatch: ['**/*.spec.ts', '**/*.homolog.ts'],
  outputDir: 'test-results/homolog',
  webServer: { command: 'node homolog-server.mjs', env: { E027_PACKAGE: dir }, url: baseURL },
  use: { ...defaults.use, baseURL },
})
