import { defineConfig } from '@playwright/test'
import { spawnSync } from 'node:child_process'

export function settings(auth: boolean) {
  const port = auth ? 4174 : 4173
  const baseURL = 'http://127.0.0.1:' + port + '/'
  const executablePath =
    process.env.E027_BROWSER ||
    (!process.env.CI &&
    spawnSync('/usr/bin/chromium', ['--version'], { timeout: 3000 }).status === 0
      ? '/usr/bin/chromium'
      : undefined)
  return defineConfig({
    outputDir: auth ? 'test-results/auth' : 'test-results/demo',
    testDir: auth ? './auth-e2e' : './e2e',
    use: {
      baseURL,
      serviceWorkers: 'block',
      launchOptions: {
        executablePath,
        // Evita arredondamento variável nos cantos translúcidos das capturas no Windows.
        args: process.platform === 'win32' && !auth ? ['--disable-gpu'] : [],
      },
    },
    webServer: {
      command:
        'npm run preview -- --host 127.0.0.1 --port ' +
        port +
        ' --strictPort' +
        (auth ? ' --mode mock' : ''),
      url: baseURL,
    },
  })
}
export default settings(false)
