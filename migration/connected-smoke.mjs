// Executa cliente, cabeçalhos e função gerados pelo empacotador, sem credenciais reais.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { readFileSync, readdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium, expect } from '@playwright/test'

const site = 'https://homologacao.invalid'
const backend = 'https://e027-fixture.supabase.co'
const key = 'sb_publishable_apenas_fixture_local'
const path = execFileSync(process.execPath, ['vercel-stage.mjs'], {
  encoding: 'utf8',
  env: {
    ...process.env,
    E027_PRIVATE_TO: '1',
    E027_PUBLIC_SUPABASE_URL: backend,
    E027_PUBLIC_SUPABASE_KEY: key,
    E027_PUBLIC_REDIRECT_URL: site + '/',
  },
})
  .trim()
  .split('\n')
  .at(-1)
const root = resolve(path, 'public')
const assets = new Map(
  readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => {
      const file = join(f.parentPath, f.name)
      return [file.slice(root.length).replaceAll('\\', '/'), file]
    }),
)
const config = JSON.parse(readFileSync(join(path, 'vercel.json'), 'utf8'))
// Verificar o que será servido pela Vercel, inclusive os avisos fora dos módulos JS.
const notices = readFileSync(join(root, 'LICENSES.md'), 'utf8')
for (const library of ['react', 'react-dom', 'lucide-react', '@supabase/supabase-js']) {
  const { version } = JSON.parse(
    readFileSync(join('node_modules', library, 'package.json'), 'utf8'),
  )
  assert.ok(
    notices.includes('## ' + library + ' - ' + version + ' ('),
    'Aviso ausente ou desatualizado de ' + library,
  )
}
assert.match(notices, /Feather project/)
for (const [name, original] of [
  ['MANROPE-OFL.txt', '../MANROPE-OFL.txt'],
  ['TAILWIND-LICENSE.txt', 'node_modules/tailwindcss/LICENSE'],
]) {
  assert.deepEqual(readFileSync(join(root, name)), readFileSync(original))
}
for (const [name, file] of assets) {
  if (name.endsWith('.js')) {
    const script = readFileSync(file, 'utf8')
    assert.ok(!script.includes('Solicite Item Alfa'), 'Caso fictício no pacote conectado')
    assert.ok(!script.includes('Equipe027-Roteiro.md'), 'Roteiro no pacote conectado')
  }
}
const headers = Object.fromEntries(config.headers[0].headers.map((h) => [h.key, h.value]))
assert.equal(config.outputDirectory, 'public')
assert.ok(headers['Content-Security-Policy'].includes(backend))
const { default: handler } = await import(pathToFileURL(join(path, 'api/projeto-to.mjs')).href)
const failures = []
let confirmed = true,
  recoveryRequested = false,
  changed = false
let session = null
let logins = 0,
  downloads = 0,
  signouts = 0
const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
function login(recovery = false) {
  if (!recovery) logins++
  const now = Math.floor(Date.now() / 1000)
  const id = 'ac9f4318-61e3-41c4-a733-157b496a074' + logins
  const user = {
    id,
    email: 'teste' + logins + '@example.invalid',
    role: 'authenticated',
    aud: 'authenticated',
    email_confirmed_at: '2026-01-01',
  }
  const token = [
    encode({ alg: 'HS256', typ: 'JWT' }),
    encode({ sub: id, iat: now, exp: now + 3600, aud: user.aud }),
    'dGVzdGU',
  ].join('.')
  session = { user, token }
  return { access_token: token, refresh_token: 'teste-' + logins }
}
const authorized = (auth) => session && auth === 'Bearer ' + session.token
const original = globalThis.fetch
globalThis.fetch = async (url, options) => {
  if (
    url !== backend + '/auth/v1/user' ||
    options.headers.apikey !== key ||
    !authorized(options.headers.authorization)
  ) {
    failures.push('Consulta inesperada no servidor')
    return new Response(null, { status: 401 })
  }
  downloads++
  return Response.json(session.user)
}
const api = createServer(handler)
api.listen(0, '127.0.0.1')
await once(api, 'listening')
let browser
try {
  browser = await chromium.launch({
    executablePath: process.env.E027_BROWSER,
    // No Windows a GPU pode arredondar os gradientes de formas diferentes entre capturas.
    // Usar rasterização por software mantém a comparação exata entre as duas contas.
    args: process.platform === 'win32' ? ['--disable-gpu'] : [],
  })
  for (const width of [390, 1366]) {
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      serviceWorkers: 'block',
      reducedMotion: 'reduce',
    })
    await context.routeWebSocket('**/*', (ws) => {
      failures.push('WebSocket')
      void ws.close()
    })
    await context.route('**/*', async (route) => {
      const req = route.request()
      const url = new URL(req.url())
      if (url.origin === site && url.pathname === '/api/projeto-to' && req.method() === 'POST') {
        assert.equal(req.headers().origin, site)
        const response = await route.fetch({
          url: 'http://127.0.0.1:' + api.address().port + url.pathname,
          headers: req.headers(),
          maxRedirects: 0,
        })
        assert.equal(response.status(), 200)
        assert.match(response.headers()['cache-control'], /no-store/)
        return route.fulfill({ response })
      }
      if (url.origin === site && req.method() === 'GET') {
        const file = assets.get(url.pathname === '/' ? '/index.html' : url.pathname)
        if (file) return route.fulfill({ path: file, headers })
      }
      if (url.origin === backend) {
        const cors = {
          'Access-Control-Allow-Origin': site,
          'Access-Control-Allow-Headers': req.headers()['access-control-request-headers'] || '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
        }
        if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors })
        const call = req.method() + ' ' + url.pathname
        if (call === 'POST /functions/v1/username-login' && !session)
          return route.fulfill({ headers: cors, json: login() })
        if (call === 'POST /auth/v1/recover') {
          assert.equal(url.searchParams.get('redirect_to'), site + '/')
          assert.equal(req.postDataJSON().email, 'teste@example.invalid')
          recoveryRequested = true
          return route.fulfill({ headers: cors, json: {} })
        }
        if (authorized(req.headers().authorization)) {
          if (call === 'PUT /auth/v1/user') {
            assert.ok(recoveryRequested)
            assert.equal(req.postDataJSON().password, 'somente-fixture-nova')
            changed = true
            return route.fulfill({ headers: cors, json: session.user })
          }
          if (call === 'GET /auth/v1/user')
            return route.fulfill({
              headers: cors,
              json: confirmed ? session.user : { ...session.user, email_confirmed_at: null },
            })
          if (call === 'POST /auth/v1/logout') {
            session = null
            signouts++
            return route.fulfill({ status: 204, headers: cors })
          }
        }
      }
      failures.push('Requisição fora do cenário')
      return route.abort()
    })
    const page = await context.newPage()
    page.setDefaultTimeout(10000)
    page.on('pageerror', () => failures.push('Falha de execução'))
    page.on('console', (msg) => {
      if (/content security policy/i.test(msg.text())) failures.push('CSP')
    })
    const button = (name) => page.getByRole('button', { name, exact: true })
    const link = (name) => page.getByRole('link', { name, exact: true })
    await page.goto(site + '/')
    await expect(page.locator('.access-badge')).toHaveText('TCR - pesquisa em desenvolvimento')
    await expect(page).toHaveTitle('Equipe 027 · TCR - pesquisa em desenvolvimento')
    let previous, sheet
    for (const account of ['primeira', 'segunda']) {
      const before = logins
      await page.getByLabel('Usuário', { exact: true }).fill(account)
      await page.getByLabel('Senha', { exact: true }).fill('somente-fixture')
      await button('Entrar').click()
      const cards = page.locator('.dash-card h2 a')
      await expect(cards).toHaveCount(14)
      await expect(page.locator('.notice strong')).toHaveText('TCR - pesquisa em desenvolvimento')
      await expect(page.locator('.notice')).toContainText('prontuário oficial')
      await page.evaluate(() => document.fonts.ready)
      const dashboard = page.locator('.dashboard')
      const digest = createHash('sha256')
        .update(await dashboard.screenshot({ animations: 'disabled' }))
        .digest('hex')
      if (previous) assert.equal(digest, previous, 'O painel inicial mudou entre contas')
      previous = digest
      const names = await cards.allTextContents()
      assert.equal(new Set(names).size, 14)
      for (const name of names) {
        await link(name).press('Enter')
        await expect(page.locator('main h1:visible')).toContainText(name)
        await expect(page.locator('body')).not.toContainText(
          /homologação|dados fictícios|simulação sem validade|evolução simulada/i,
        )
        if (name === 'Evolução geral') {
          await button('Modelos').click()
          const dialog = page.getByRole('dialog', { name: 'Modelos de Evolução geral' })
          await expect(dialog.getByRole('option')).toHaveCount(3)
          if (account === 'primeira') {
            await dialog.getByLabel('Nome do modelo').fill('Modelo da primeira conta')
            await dialog.getByLabel('Demanda (opcional)').fill('TESTE-027-NÃO-PERSISTIR')
            await button('Salvar modelo').click()
            await expect(dialog.getByRole('option')).toHaveCount(4)
          }
          await page.keyboard.press('Escape')
          await expect(dialog).not.toBeVisible()
        }
        if (name === 'Receituário') {
          await expect(page.locator('.qe.docs:visible')).not.toContainText(
            /minuta|simulação|sem validade/i,
          )
          await expect(page.locator('canvas:visible')).toHaveAccessibleName(
            'Duas vias do receituário',
          )
          const field = (label) => page.getByLabel(label, { exact: true })
          await expect(field('Nome do paciente')).toHaveValue('')
          for (const [label, value] of Object.entries({
            'Nome do paciente': 'TESTE-027-IMPRESSÃO',
            'Endereço do paciente': 'Endereço fictício',
            'Medicamento 1': 'Exemplo de teste',
            'Posologia 1': 'Sem validade',
          }))
            await field(label).fill(value)
          const review = page.getByRole('checkbox')
          await expect(review).toBeEnabled()
          await review.check()
          await expect(button('Exportar PNG')).toBeEnabled()
          const png = Buffer.from(
            await page
              .locator('canvas:visible')
              .evaluate((canvas) => canvas.toDataURL().split(',')[1]),
            'base64',
          )
          assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1684, 1190])
          const hash = createHash('sha256').update(png).digest('hex')
          if (account === 'primeira') {
            const pending = page.waitForEvent('download')
            await button('Exportar PNG').click()
            const download = await pending
            assert.equal(download.suggestedFilename(), 'receituario.png')
            const exported = Buffer.concat(await (await download.createReadStream()).toArray())
            assert.deepEqual([exported.readUInt32BE(16), exported.readUInt32BE(20)], [3368, 2380])
            await page.evaluate(() => {
              const open = window.open.bind(window)
              window.open = (...args) => {
                const target = open(...args)
                if (target)
                  target.print = () => {
                    target.document.body.dataset.printed = 'yes'
                  }
                return target
              }
            })
            const popup = page.waitForEvent('popup')
            await button('Imprimir').click()
            const print = await popup
            await expect(print).toHaveTitle('Receituário')
            await expect(print.locator('body')).toHaveAttribute('data-printed', 'yes')
            const source = await print.locator('img').getAttribute('src')
            assert.ok(exported.equals(Buffer.from(source.split(',')[1], 'base64')))
            await print.close()
          }
          if (sheet) assert.equal(hash, sheet, 'Resultado gráfico da ficha divergiu')
          sheet = hash
          await field('Nome do paciente').fill('TESTE-027-' + account)
          await expect(button('Exportar PNG')).toBeDisabled()
        }
        if (name === 'Terapia Ocupacional') {
          const field = page.locator('[name=otDemand]:visible')
          await expect(field).toHaveValue('')
          await field.fill('TESTE-027-' + account)
          await page.getByRole('tab', { name: 'Ferramentas de TO' }).click()
          await expect(
            page
              .locator('.projeto-to-host')
              .getByText('Nova evolução / Limpar', { exact: false })
              .first(),
          ).toBeVisible()
          await expect(page.locator('input[type=password]')).toHaveCount(0)
          if (account === 'segunda') {
            confirmed = false
            await page.evaluate(() => window.dispatchEvent(new Event('focus')))
            await expect(page.getByRole('tabpanel').getByRole('alert')).toBeVisible()
            await expect(page.locator('.projeto-to-host')).toHaveCount(0)
            await button('Tentar novamente').click()
            await expect(page.getByRole('tabpanel').getByRole('alert')).toBeVisible()
            assert.equal(downloads, logins)
            confirmed = true
          }
          await page.getByRole('tab', { name: 'Evolução rápida' }).click()
          await expect(page.getByRole('tab', { name: 'Evolução rápida' })).toBeFocused()
          await expect(field).toHaveValue('TESTE-027-' + account)
        }
        await link('Painel').click()
        await expect(cards).toHaveCount(14)
        await expect(page.locator('.notice strong')).toHaveText('TCR - pesquisa em desenvolvimento')
        await expect(page.locator('.notice')).toContainText('prontuário oficial')
      }
      assert.equal(logins, before + 1)
      assert.equal(downloads, logins)
      await button('Sair').click()
      await expect(button('Entrar')).toBeEnabled()
      await page.goBack()
      await expect(button('Entrar')).toBeVisible()
      await expect(page.locator('.dashboard,.projeto-to-host,[name=otDemand]')).toHaveCount(0)
      await page.goto(site + '/')
      await expect(button('Entrar')).toBeEnabled()
      assert.equal(signouts, logins)
      assert.equal(session, null)
      assert.equal(
        await page.evaluate(() =>
          /Modelo da primeira conta|TESTE-027-|somente-fixture|access_token|refresh_token/.test(
            JSON.stringify([localStorage, sessionStorage]),
          ),
        ),
        false,
      )
      assert.deepEqual(failures, [])
      console.log(
        width,
        account,
        '14 destinos, uma autenticação, receituário, TO, saída e isolamento OK',
      )
    }
    recoveryRequested = changed = false
    await button('Esqueci minha senha').click()
    await page.getByLabel('E-mail de recuperação').fill('teste@example.invalid')
    await button('Enviar link').click()
    await expect(page.getByText(/se houver/i)).toBeVisible()
    assert.ok(recoveryRequested)
    const reset = await context.newPage()
    reset.setDefaultTimeout(10000)
    const tokens = login(true)
    await reset.goto(site + '/#' + new URLSearchParams({ ...tokens, type: 'recovery' }))
    await reset.getByLabel('Nova senha', { exact: true }).fill('somente-fixture-nova')
    assert.equal(reset.url(), site + '/')
    await expect(reset.locator('.dashboard')).toHaveCount(0)
    await reset.getByLabel('Confirme a senha', { exact: true }).fill('somente-fixture-nova')
    await reset.getByRole('button', { name: 'Salvar senha' }).click()
    await expect(reset.getByRole('button', { name: 'Entrar', exact: true })).toBeEnabled()
    assert.ok(changed)
    assert.equal(session, null)
    assert.deepEqual(failures, [])
    console.log(
      width,
      'recuperação, redirecionamento, descarte de sessão e perda de confirmação OK',
    )
    assert.equal(signouts, logins + 1)
    logins = downloads = signouts = 0
    await context.close()
  }
} finally {
  globalThis.fetch = original
  api.close()
  await browser?.close()
}
