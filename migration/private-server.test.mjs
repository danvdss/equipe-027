import { privateServer } from './private-server.mjs'
import { test } from 'node:test'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const origin = 'http://127.0.0.1:4174'
const env = {
  E027_PUBLIC_SUPABASE_URL: 'https://equipe027-test.supabase.co',
  E027_PUBLIC_SUPABASE_KEY: 'sb_publishable_somente_para_interceptacao_local',
  E027_PUBLIC_REDIRECT_URL: origin + '/',
}
const headers = { origin, authorization: 'Bearer ficticio.somente.teste' }
const member = {
  id: 'simulado',
  email_confirmed_at: '2026-01-01',
  role: 'authenticated',
  app_metadata: { projeto_to: true },
}
const route = '/api/projeto-to'
async function fixture(t, auth) {
  const calls = []
  const server = privateServer(
    env,
    async (url, opts) => {
      calls.push([url, opts])
      return auth()
    },
    'dist-mock',
  )
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.address().port
  const get = (path = route, options = {}) =>
    fetch(base + path, { method: 'POST', headers, ...options })
  return { get, calls }
}
test('sem credencial, outra origem e recurso estático ficam bloqueados sem consultar o provedor', async (t) => {
  const { get, calls } = await fixture(t, () => Response.json(member))
  assert.equal((await get(route, { headers: { origin } })).status, 401)
  assert.equal(
    (await get(route, { headers: { ...headers, origin: 'https://example.invalid' } })).status,
    403,
  )
  assert.equal((await get(route, { method: 'GET' })).status, 405)
  assert.equal((await get('/ot-embedded/projeto-to-embedded.js', { method: 'GET' })).status, 404)
  assert.equal((await get('/api/projeto-to?v=1')).status, 404)
  assert.equal(calls.length, 0)
})
for (const [name, change] of Object.entries({
  unconfirmed: { email_confirmed_at: null },
  anonymous: { is_anonymous: true },
  role: { role: 'anon' },
  own: { app_metadata: {}, user_metadata: { projeto_to: true } },
  string: { app_metadata: { projeto_to: 'true' } },
})) {
  test('nega autorização inválida · ' + name, async (t) => {
    const { get } = await fixture(t, () => Response.json({ ...member, ...change }))
    const response = await get()
    assert.equal(response.status, 403)
    assert.equal(await response.text(), '')
    assert.match(response.headers.get('cache-control'), /no-store/)
  })
}
test('confere identidade em cada solicitação e respeita remoção de permissão e expiração', async (t) => {
  let active = member
  const { get, calls } = await fixture(t, () =>
    active ? Response.json(active) : new Response(null, { status: 401 }),
  )
  const response = await get()
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('content-type'), 'application/octet-stream')
  assert.match(response.headers.get('cache-control'), /no-store/)
  assert.deepEqual(
    Buffer.from(await response.arrayBuffer()),
    readFileSync('../ot-embedded/projeto-to-embedded.js'),
  )
  active = { ...member, app_metadata: {} }
  assert.equal((await get()).status, 403)
  active = null
  assert.equal((await get()).status, 401)
  assert.equal(calls.length, 3)
  for (const [url, opts] of calls) {
    assert.equal(url, env.E027_PUBLIC_SUPABASE_URL + '/auth/v1/user')
    assert.equal(opts.redirect, 'error')
    assert.equal(opts.headers.authorization, headers.authorization)
    assert.equal(opts.headers.apikey, env.E027_PUBLIC_SUPABASE_KEY)
  }
})
test('indisponibilidade de autenticação não vaza detalhes nem entrega o arquivo', async (t) => {
  const { get } = await fixture(t, () => {
    throw Error('interno')
  })
  const r = await get()
  assert.equal(r.status, 503)
  assert.equal(await r.text(), '')
})
