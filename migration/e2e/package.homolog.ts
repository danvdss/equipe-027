import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

for (const width of [320, 1366]) {
  test('Homologação dos 14 módulos em tema claro · ' + width, async ({ page, baseURL }) => {
    test.setTimeout(120000)
    const failures: string[] = []
    page.on('pageerror', () => failures.push('Erro de execução'))
    page.on('response', (r) => {
      if (!r.ok()) failures.push(String(r.status()))
    })
    page.on('request', (request) => {
      if (!request.url().startsWith(baseURL!) || request.method() !== 'GET')
        failures.push('Requisição fora da prévia')
    })
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const response = await page.goto('./')
    expect(response?.headers()['content-security-policy']).toContain("connect-src 'none'")
    await page.getByRole('button', { name: 'Explorar demonstração' }).click()
    await page.getByRole('button', { name: 'Usar tema claro' }).click()
    const links = page.locator('.dash-card h2 a')
    await expect(links).toHaveCount(14)
    const names = await links.allTextContents()
    expect(new Set(names).size).toBe(14)
    for (const name of names) {
      await test.step(name, async () => {
        await page.getByRole('link', { name, exact: true }).press('Enter')
        await expect(page.locator('main h1:visible')).toContainText(name)
        await page.evaluate(() => document.fonts.ready)
        expect
          .soft(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), name)
          .toBeLessThanOrEqual(1)
        const { violations, incomplete } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
        await test.info().attach(name, {
          contentType: 'application/json',
          body: JSON.stringify({ violations, incomplete: incomplete.map((r) => r.id) }),
        })
        expect
          .soft(
            violations.map((v) => [v.id, v.nodes[0].target]),
            name,
          )
          .toEqual([])
        await page.getByRole('link', { name: 'Painel', exact: true }).press('Enter')
        await expect(links).toHaveCount(14)
      })
    }
    expect(failures).toEqual([])
  })
}
test('Voltar e avançar após sair não restaura o receituário', async ({ page }) => {
  await page.goto('./')
  const enter = page.getByRole('button', { name: 'Explorar demonstração' })
  await enter.click()
  const rx = page.getByRole('link', { name: 'Receituário', exact: true })
  await rx.click()
  const field = page.getByLabel('Nome fictício', { exact: true })
  await field.fill('Pessoa de teste 027')
  await page.getByRole('link', { name: 'Painel', exact: true }).click()
  await page.getByRole('button', { name: 'Sair', exact: true }).click()
  await expect(enter).toBeVisible()
  await page.goBack()
  await expect(enter).toBeVisible()
  await expect(field).toHaveCount(0)
  await page.goForward()
  await expect(enter).toBeVisible()
  await enter.click()
  await rx.click()
  await expect(field).toHaveValue('')
})
