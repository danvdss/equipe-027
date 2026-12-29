// Compila uma cópia mínima. Os scripts do cliente anterior e o pacote privado ficam de fora.
import { cpSync, mkdtempSync, mkdirSync, rmSync, symlinkSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import { inspect } from './preview-package.mjs'
import assert from 'node:assert/strict'

const dir = mkdtempSync(join(tmpdir(), 'e027-independent-'))
const app = join(dir, 'migration')
try {
  mkdirSync(app)
  for (const name of [
    'manrope.woff2',
    'MANROPE-OFL.txt',
    'equipe-027.svg',
    'controlados-dados.json',
    'growth-sources.json',
  ]) {
    cpSync(resolve('..', name), join(dir, name))
  }
  for (const name of [
    'src',
    'CHANGELOG.md',
    'index.html',
    'package.json',
    'tsconfig.json',
    'vite.config.ts',
    'growth-assets.ts',
    'access-config.ts',
  ]) {
    cpSync(resolve(name), join(app, name), {
      recursive: true,
      filter: (file) => !file.endsWith('.test.ts') && !file.endsWith('.test.tsx'),
    })
  }
  symlinkSync(resolve('node_modules'), join(app, 'node_modules'), 'junction')
  execFileSync(process.execPath, [resolve('node_modules/vite/bin/vite.js'), 'build'], {
    cwd: app,
    stdio: ['ignore', 'ignore', 'inherit'],
  })
  const { files } = inspect(join(app, 'dist'))
  assert.ok(Object.keys(files).some((name) => name.includes('SpecialtyForm')))
  assert.ok(!existsSync(join(dir, 'app.js')))
  assert.ok(!existsSync(join(dir, 'growth-data.js')))
  console.log('Build independente verificado, ' + Object.keys(files).length + ' arquivos')
} finally {
  rmSync(dir, { recursive: true, force: true })
}
