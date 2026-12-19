// Exercita apenas artefatos estáticos de demonstração no loopback, sem publicar.
import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { inspect } from './preview-package.mjs'
import { once } from 'node:events'

if (!process.argv[2]) throw Error('Informe o diretório dist da versão anterior da demonstração.')
const prefix = '/equipe-027/'
function build(dir) {
  const { compressed } = inspect(dir)
  const html = readFileSync(join(dir, 'index.html'), 'utf8')
  assert.match(html, /Equipe 027 · Simulação/)
  const files = new Map([['', Buffer.from(html)]])
  for (const file of readdirSync(join(dir, 'assets'))) {
    const bytes = readFileSync(join(dir, 'assets', file))
    if (file.endsWith('.js'))
      assert.doesNotMatch(
        bytes.toString(),
        /supabase\.co|service_role|ot-embedded|projeto-to-embedded/,
      )
    files.set('assets/' + file, bytes)
  }
  const main = html.match(/src="\.\/(assets\/index-[\w-]+\.js)"/)?.[1]
  assert.ok(main && files.has(main))
  return { files, main, compressed, gzip: gzipSync(files.get(main)).length }
}
const previous = build(process.argv[2]),
  candidate = build('dist')
assert.notEqual(previous.main, candidate.main, 'Escolha dois builds distintos.')
let active = previous
const server = createServer((req, res) => {
  const route = req.url.startsWith(prefix) ? req.url.slice(prefix.length) : null
  const bytes = active.files.get(route)
  if (!bytes) {
    res.writeHead(404).end()
    return
  }
  const mime = route.endsWith('.js')
    ? 'text/javascript'
    : route.endsWith('.css')
      ? 'text/css'
      : route.endsWith('.woff2')
        ? 'font/woff2'
        : route.endsWith('.svg')
          ? 'image/svg+xml'
          : 'text/html'
  res
    .writeHead(200, {
      'content-type': mime,
      'cache-control': route ? 'public,max-age=31536000,immutable' : 'no-cache',
    })
    .end(bytes)
})
const browser = await chromium.launch({
  args: ['--enable-precise-memory-info'],
  executablePath: process.env.E027_BROWSER,
})
try {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = 'http://127.0.0.1:' + server.address().port + prefix
  for (const width of [390, 1366]) {
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      reducedMotion: 'reduce',
    })
    page.setDefaultTimeout(5000)
    await page.addInitScript(() => {
      const sample = (window.sample = { lcp: null, cls: 0, maxInteraction: null })
      for (const type of ['largest-contentful-paint', 'layout-shift', 'event']) {
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (type === 'largest-contentful-paint') sample.lcp = e.startTime
            if (type === 'layout-shift' && !e.hadRecentInput) sample.cls += e.value
            if (type === 'event' && e.interactionId)
              sample.maxInteraction = Math.max(sample.maxInteraction, e.duration)
          }
        }).observe({ type, buffered: true, durationThreshold: 16 })
      }
    })
    const errors = []
    await page.context().route('**/*', (route) => {
      if (route.request().url().startsWith(base)) return route.continue()
      errors.push('Requisição fora do pacote')
      return route.abort()
    })
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (!r.ok() && r.status() !== 304) errors.push(r.url())
    })
    for (const release of [previous, candidate, previous]) {
      active = release
      await page.goto(base + '#/exames')
      await page.reload()
      await page.waitForFunction(() => window.sample.lcp !== null)
      await page.getByRole('button', { name: 'Explorar demonstração' }).click()
      await page.getByRole('link', { name: 'Exames', exact: true }).click()
      await page.getByRole('combobox', { name: 'Buscar exame' }).waitFor()
      const feature = page.getByRole('button', { name: 'Solicitação de exames', exact: true })
      if (release === candidate) await feature.waitFor()
      const input = page.getByRole('combobox', { name: 'Buscar exame' })
      await input.pressSequentially('glicada')
      await input.press('Enter')
      await page.getByRole('textbox', { name: 'Resultado', exact: true }).waitFor()
      console.log(
        width,
        release.compressed,
        await page.evaluate(() => ({ ...window.sample, heap: performance.memory?.usedJSHeapSize })),
      )
      assert.equal(
        await page.locator('script[src]').first().getAttribute('src'),
        './' + release.main,
      )
      if (release === candidate) {
        const home = page.getByRole('link', { name: 'Painel', exact: true })
        await home.click()
        const cards = page.locator('.dash-card h2 a:visible')
        await cards.first().waitFor()
        const destinations = await cards.evaluateAll((links) => links.map((a) => a.textContent))
        assert.equal(new Set(destinations).size, 14)
        for (const name of destinations) {
          await page.getByRole('link', { name, exact: true }).click()
          await page.getByRole('heading', { level: 1, name, exact: false }).waitFor()
          await home.click()
        }
        console.log(width, '14 destinos visitados')
      }
      console.log(width, release.main, release.gzip, 'bytes gzip')
      assert.deepEqual(errors, [])
    }
    await page.close()
  }
} finally {
  server.close()
  await browser.close()
}
