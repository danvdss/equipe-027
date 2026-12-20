// Servidor de homologação atrás de TLS. Sem acesso ao restante do repositório.
import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'

const local = (name) => fileURLToPath(new URL(name, import.meta.url))
export function privateServer(env, request = fetch, dir = local('./dist-connected')) {
  const url = env.E027_PUBLIC_SUPABASE_URL
  const key = env.E027_PUBLIC_SUPABASE_KEY
  const target = new URL(env.E027_PUBLIC_REDIRECT_URL)
  if (
    !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) ||
    !/^sb_publishable_[\w-]{16,}$/.test(key) ||
    !target.pathname.endsWith('/') ||
    target.href !== target.origin + target.pathname ||
    (target.protocol !== 'https:' &&
      !['http://127.0.0.1', 'http://localhost'].includes(target.protocol + '//' + target.hostname))
  )
    throw Error('Configuração de homologação inválida')
  const base = target.pathname
  const types = {
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.woff2': 'font/woff2',
    '.svg': 'image/svg+xml',
  }
  const assets = new Map([
    [base, { type: 'text/html; charset=utf-8', data: readFileSync(join(dir, 'index.html')) }],
  ])
  for (const file of readdirSync(join(dir, 'assets'), { withFileTypes: true })) {
    const type = types[extname(file.name)]
    if (!file.isFile() || !type || !/^[-\w.]+-[\w-]{8}\.\w+$/.test(file.name))
      throw Error('Arquivo inesperado')
    assets.set(base + 'assets/' + file.name, {
      type,
      data: readFileSync(join(dir, 'assets', file.name)),
    })
  }
  const manifest = JSON.parse(readFileSync(local('../ot-embedded/bundle-manifest.json'), 'utf8'))
  const bytes = readFileSync(local('../ot-embedded/projeto-to-embedded.js'))
  if (
    bytes.length !== manifest.bytes ||
    createHash('sha256').update(bytes).digest('hex') !== manifest.sha256
  )
    throw Error('Pacote de TO divergente')
  return createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' " +
        url +
        "; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    )
    const deny = (status) => res.writeHead(status).end()
    if (req.url !== base + 'api/projeto-to') {
      const asset = assets.get(req.url)
      if (!asset || req.method !== 'GET') return deny(404)
      return res.writeHead(200, { 'Content-Type': asset.type }).end(asset.data)
    }
    if (req.method !== 'POST') return deny(405)
    if (req.headers.origin !== target.origin) return deny(403)
    const authorization = req.headers.authorization
    if (!authorization || !/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(authorization)) return deny(401)
    try {
      const response = await request(url + '/auth/v1/user', {
        headers: { authorization, apikey: key },
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(10000),
      })
      if (!response.ok) return deny([401, 403].includes(response.status) ? 401 : 503)
      const user = await response.json()
      if (
        !user?.id ||
        user.role !== 'authenticated' ||
        !user.email_confirmed_at ||
        user.is_anonymous ||
        user.app_metadata?.projeto_to !== true
      )
        return deny(403)
      return res.writeHead(200, { 'Content-Type': 'application/octet-stream' }).end(bytes)
    } catch {
      return deny(503)
    }
  })
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const env = loadEnv('connected', local('.'), 'E027_PUBLIC_')
  privateServer(env).listen(Number(process.env.PORT || 4180), '127.0.0.1')
}
