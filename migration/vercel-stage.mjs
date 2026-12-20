// Empacota somente o cliente conectado e uma função Node. O código de TO fica na função.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, mkdtempSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { gzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { accessConfig } from './access-config.ts'
import { build } from 'vite'
import assert from 'node:assert/strict'

const { url, key, redirect } = accessConfig('connected')
const origin = new URL(redirect).origin
assert.equal(redirect, origin + '/')
assert.ok(origin.startsWith('https://'))
assert.equal(process.env.E027_PRIVATE_TO, '1')
const root = mkdtempSync(join(tmpdir(), 'e027-stage-'))
const client = join(root, 'public')
await build({ mode: 'connected', build: { outDir: client } })
const manifest = JSON.parse(readFileSync('../ot-embedded/bundle-manifest.json', 'utf8'))
const bytes = readFileSync('../ot-embedded/projeto-to-embedded.js')
assert.equal(createHash('sha256').update(bytes).digest('hex'), manifest.sha256)
const files = readdirSync(client, { recursive: true, withFileTypes: true }).filter((f) =>
  f.isFile(),
)
for (const f of files) {
  assert.ok(!/\.map$|ot-embedded|projeto-to|^\./i.test(f.name))
  const data = readFileSync(join(f.parentPath, f.name))
  assert.ok(
    !data.includes('mountProjetoTo:') &&
      !/sb_secret_[a-zA-Z0-9_-]{12,}/i.test(data.toString()) &&
      !data.includes('service_role') &&
      !data.includes('equipe027-test.supabase.co'),
    f.name,
  )
}
assert.ok(
  files.some(
    (f) =>
      f.name.endsWith('.js') && readFileSync(join(f.parentPath, f.name)).includes(manifest.sha256),
  ),
)
mkdirSync(join(root, 'api'))
writeFileSync(
  join(root, 'api/projeto-to.mjs'),
  [
    "import {gunzipSync} from 'node:zlib'",
    readFileSync('private-access.mjs', 'utf8'),
    "const bytes=gunzipSync(Buffer.from('" + gzipSync(bytes).toString('base64') + "','base64'))",
    'const config=' + JSON.stringify({ origin, url, key }),
    'export default function handler(req,res){return deliverProject(req,res,{...config,bytes})}',
  ].join('\n'),
)
const headers = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' " +
    url +
    "; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
}
writeFileSync(
  join(root, 'vercel.json'),
  JSON.stringify({
    framework: null,
    outputDirectory: 'public',
    headers: [
      { source: '/(.*)', headers: Object.entries(headers).map(([key, value]) => ({ key, value })) },
    ],
  }),
)
console.log(root)
