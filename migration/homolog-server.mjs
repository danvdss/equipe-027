import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { join, extname } from 'node:path'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { inspect } from './preview-package.mjs'
const dir = process.env.E027_PACKAGE
const root = join(dir, 'dist')
const prefix = '/equipe-027/'
const assets = new Map(
  Object.keys(inspect(root).files).map((name) => [prefix + name, readFileSync(join(root, name))]),
)
const mime = {
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml',
}
const manifest = JSON.parse(readFileSync(join(dir, 'test-results', 'preview.json'), 'utf8'))
const hashes = Object.fromEntries(
  [...assets].map(([path, data]) => [
    path.slice(prefix.length),
    createHash('sha256').update(data).digest('hex'),
  ]),
)
assert.deepEqual(hashes, manifest, 'A cópia servida diverge do manifesto.')
createServer((req, res) => {
  const path = req.url === prefix ? prefix + 'index.html' : req.url
  if (!assets.has(path)) return res.writeHead(404).end()
  res
    .writeHead(200, {
      'Content-Type': mime[extname(path)] || 'text/plain',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
      'Content-Security-Policy':
        "default-src 'self'; connect-src 'none'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'none'",
    })
    .end(assets.get(path))
}).listen(4175, '127.0.0.1')
