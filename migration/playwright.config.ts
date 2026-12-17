import { defineConfig } from '@playwright/test'
import { spawnSync } from 'node:child_process'

const baseURL = 'http://127.0.0.1:4173/'
const executablePath =
  process.env.E027_BROWSER ||
  (!process.env.CI && spawnSync('/usr/bin/chromium', ['--version'], { timeout: 3000 }).status === 0
    ? '/usr/bin/chromium'
    : undefined)
export default defineConfig({
  testDir: './e2e',
  use: { baseURL, launchOptions: { executablePath } },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
  },
})
