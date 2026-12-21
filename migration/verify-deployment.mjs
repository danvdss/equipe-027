// Compara a compilação candidata com o domínio configurado. Não envia credenciais.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { accessConfig } from './access-config.ts'

const { url, redirect } = accessConfig('connected')
const origin = new URL(redirect).origin
assert.equal(redirect, origin + '/')
assert.ok(origin.startsWith('https://'))
assert.ok(process.argv[2], 'Informe o diretório gerado por stage:vercel')
const stage = resolve(process.argv[2])
const dir = join(stage, 'public')
const config = JSON.parse(readFileSync(join(stage, 'vercel.json'), 'utf8'))
assert.equal(config.outputDirectory, 'public')
const files = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile())
const request = (path, init = {}) =>
  fetch(path, {
    ...init,
    redirect: 'error',
    cache: 'no-store',
    credentials: 'omit',
    signal: AbortSignal.timeout(30000),
  })
const html = readFileSync(join(dir, 'index.html'), 'utf8')
assert.match(html, /Equipe 027 · TCR - pesquisa em desenvolvimento/)
for (const [, path] of html.matchAll(/(?:href|src)="\.\/(assets\/[\w.-]+)"/g))
  assert.ok(files.some((f) => join(f.parentPath, f.name) === join(dir, path)))
const pending = [...files]
async function compare() {
  while (pending.length) {
    const f = pending.pop()
    const file = join(f.parentPath, f.name)
    const path = relative(dir, file).split(sep).join('/')
    const isHome = path === 'index.html'
    const response = await request(redirect + (isHome ? '' : path))
    assert.equal(response.status, 200, path)
    if (isHome) {
      for (const { key, value } of config.headers[0].headers)
        assert.equal(response.headers.get(key), value, key)
      assert.match(response.headers.get('strict-transport-security') || '', /max-age=[1-9]/i)
    }
    assert.ok(
      Buffer.from(await response.arrayBuffer()).equals(readFileSync(file)),
      'Arquivo divergente: ' + path,
    )
  }
}
await Promise.all(Array.from({ length: 5 }, compare))
console.log(files.length, 'arquivos idênticos e cabeçalhos conferidos')
const denied = await request(redirect + 'api/projeto-to', {
  method: 'POST',
  headers: { Origin: origin },
})
assert.equal(denied.status, 401)
assert.match(denied.headers.get('cache-control') || '', /no-store/i)
assert.equal((await denied.arrayBuffer()).byteLength, 0)
const legacy = await request(redirect + 'ot-embedded/projeto-to-embedded.js')
assert.equal(legacy.status, 404)
await legacy.body?.cancel()
console.log('TO bloqueado sem sessão e arquivo ausente no caminho estático')
const preflight = await request(url + '/functions/v1/username-login', {
  method: 'OPTIONS',
  headers: {
    Origin: origin,
    'Access-Control-Request-Method': 'POST',
    'Access-Control-Request-Headers': 'apikey,content-type',
  },
})
assert.equal(preflight.status, 204)
assert.equal(preflight.headers.get('access-control-allow-origin'), origin)
for (const [h, expected] of [
  ['methods', 'post'],
  ['headers', 'apikey'],
  ['headers', 'content-type'],
]) {
  assert.ok(
    preflight.headers
      .get('access-control-allow-' + h)
      ?.toLowerCase()
      .split(/,\s*/)
      .includes(expected),
    expected,
  )
}
console.log('Origem permitida para login. Nenhuma conta utilizada.')
