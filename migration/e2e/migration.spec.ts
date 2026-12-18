import baseline from './quickexam.json' with { type: 'json' }
import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const search = (page: Page) => page.getByRole('combobox', { name: 'Buscar exame' })
const narrative = (page: Page) => page.getByRole('textbox', { name: 'Evolução', exact: true })

async function demo(page: Page, exams = false) {
  await expect(search(page)).toHaveCount(0)
  await page.getByRole('button', { name: 'Explorar demonstração' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Painel de módulos' })).toBeVisible()
  if (exams) {
    await page.getByRole('link', { name: 'Exames', exact: true }).click()
    await expect(search(page)).toBeVisible()
  }
}

async function scan(page: Page, label: string) {
  await page.evaluate(() => document.fonts.ready)
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ),
    label,
  ).toBeLessThanOrEqual(1)
  const { violations, incomplete } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  await test.info().attach(label, {
    contentType: 'application/json',
    body: JSON.stringify({ incomplete: incomplete.map((rule) => rule.id), violations }),
  })
  expect
    .soft(
      violations.map((rule) => [
        rule.id,
        rule.nodes.map((node) => [node.target, node.failureSummary]),
      ]),
      label,
    )
    .toEqual([])
}

for (const width of [320, 390, 768, 1366]) {
  test(`Painel e exames em dois temas, ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('./')
    await demo(page)
    await scan(page, 'painel-escuro')
    await page.getByRole('button', { name: 'Usar tema claro' }).click()
    await expect(page.getByRole('button', { name: 'Usar tema escuro' })).toBeVisible()
    await scan(page, 'painel-claro')
    await page.getByRole('link', { name: /Exames laboratoriais/i }).click()
    await expect(search(page)).toBeVisible()
    await search(page).fill('glicada')
    await expect(page.getByRole('option', { name: /Hemoglobina glicada/i })).toBeVisible()
    await scan(page, 'exames-claro-lista')
    await search(page).press('Enter')
    await expect(page.getByRole('textbox', { name: 'Resultado', exact: true })).toBeFocused()
    await page.getByRole('button', { name: 'Usar tema escuro' }).click()
    await scan(page, 'exames-escuro-editor')
    await page.reload()
    await demo(page, true)
  })
}

test('Busca global e entrada de dez exames pelo teclado', async ({ page }) => {
  await page.goto('./')
  await demo(page)
  const open = page.getByRole('button', { name: 'Buscar módulos' })
  await open.focus()
  await page.keyboard.press('Control+k')
  const palette = page.getByRole('searchbox', { name: 'Buscar módulos' })
  await expect(palette).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(open).toBeFocused()
  await page.keyboard.press('Control+k')
  await palette.fill('exames')
  await palette.press('Enter')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page).toHaveURL(/#\/exames$/)
  const field = search(page)
  await field.focus()
  await field.pressSequentially('hemo')
  await expect(field).toHaveAttribute('aria-expanded', 'true')
  await field.press('ArrowDown')
  await expect(field).toHaveAttribute('aria-activedescendant', /.+/)
  const active = await field.getAttribute('aria-activedescendant')
  await field.press('ArrowUp')
  await expect(field).not.toHaveAttribute('aria-activedescendant', active!)
  await field.press('Escape')
  await expect(field).toHaveAttribute('aria-expanded', 'false')
  await field.press('Control+a')
  for (const { alias, value } of baseline.cases) {
    await expect(field).toBeFocused()
    await page.keyboard.type(alias)
    await page.keyboard.press('Enter')
    await expect(page.getByRole('textbox', { name: 'Resultado', exact: true })).toBeFocused()
    await page.keyboard.type(value)
    await page.keyboard.press('Enter')
    await expect(field).toBeFocused()
  }
  await expect(narrative(page)).toHaveValue(baseline.expected.split('\n')[1])
  await page.getByRole('checkbox', { name: 'Paciente solicitou avaliação dos exames' }).check()
  await expect(narrative(page)).toHaveValue(baseline.expected)
  await scan(page, 'exames-revisao')
})

test('Duplicidade, edição, remoção, desfazer e autoria manual', async ({ page }) => {
  await page.goto('./#/exames')
  await demo(page, true)
  const field = search(page)
  const enter = async (text: string) => {
    await field.fill(text)
    await field.press('Enter')
  }
  const output = narrative(page)
  await enter('glicada 7,2')
  await expect(output).toHaveValue(/LAB \(data não informada\): HbA1c 7,2%\./)
  const original = await output.inputValue()
  await enter('glicada 8,1')
  await expect(page.getByRole('alert').filter({ hasText: /já registrado/i })).toBeVisible()
  await expect(output).toHaveValue(original)
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click()
  await page.getByRole('button', { name: /Editar Hemoglobina glicada/i }).click()
  const result = page.getByRole('textbox', { name: 'Resultado', exact: true })
  await expect(result).toHaveValue('7,2')
  await result.fill('6,4')
  await result.press('Enter')
  await expect(output).toHaveValue(/HbA1c 6,4%/)
  const remove = page.getByRole('button', { name: /Remover Hemoglobina glicada/i })
  await remove.click()
  await expect(output).not.toHaveValue(/HbA1c/)
  await page.getByRole('button', { name: /Desfazer/ }).click()
  await expect(output).toHaveValue(/HbA1c 6,4%/)
  const revised = 'Revisão manual fictícia 027'
  await output.fill(revised)
  await enter('creat 0,9')
  await expect(page.getByRole('button', { name: /Editar Creatinina/i })).toBeVisible()
  await expect(output).toHaveValue(revised)
  await page.getByRole('link', { name: 'Painel', exact: true }).click()
  await expect(field).toBeHidden()
  await page.getByRole('link', { name: 'Exames', exact: true }).click()
  await expect(output).toHaveValue(revised)
  await expect(remove).toBeVisible()
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain(
    revised,
  )
  await page.reload()
  await demo(page, true)
  await expect(output).toHaveValue('')
  await expect(remove).toHaveCount(0)
})

test('Entrada em composição, Enter repetido e datas de coletas diferentes', async ({ page }) => {
  await page.goto('./#/exames')
  await demo(page, true)
  const field = search(page)
  const output = narrative(page)
  await page.getByLabel('Data geral da coleta').fill('2026-01-02')
  await field.fill('glicada 7,2')
  for (const event of [{ isComposing: true }, { repeat: true }]) {
    await field.dispatchEvent('keydown', { key: 'Enter', ...event })
    await expect(field).toHaveValue('glicada 7,2')
    await expect(output).toHaveValue('')
  }
  await field.press('Enter')
  await expect(output).toHaveValue(/LAB \(02\/01\/2026\): HbA1c 7,2%\./)
  await field.fill('glicada 6,4')
  await field.press('Enter')
  await page.getByRole('button', { name: 'Nova coleta' }).click()
  await page.getByRole('button', { name: 'Adicionar resultado' }).click()
  await expect(page.getByRole('alert').filter({ hasText: /datas distintas/ })).toBeVisible()
  await expect(output).not.toHaveValue(/6,4/)
  await page.getByLabel('Data da coleta', { exact: true }).fill('2026-02-02')
  await page.getByRole('button', { name: 'Adicionar resultado' }).click()
  await expect(output).toHaveValue(/HbA1c 7,2% \| HbA1c 6,4% · coleta 02\/02\/2026/)
})

test('EAS e EPF preservam coletas, revisão manual e bloqueiam cópia com conflito', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          document.body.dataset.transcricao = text
        },
      },
    }),
  )
  await page.goto('./')
  await demo(page, true)
  const q = search(page)
  await q.fill('urina tipo 1')
  await q.press('Enter')
  await expect(page.locator('[name=urineNotes]')).toBeFocused()
  await page.locator('[name=urineDate]').fill('2026-01-09')
  await page.locator('[name=urine_color]').fill('Amarelo')
  await page.getByLabel('Data geral da coleta').fill('2026-01-10')
  await q.fill('parasitologico')
  await q.press('Enter')
  await expect(page.locator('[name=epfNotes]')).toBeFocused()
  await page
    .locator('[name=epfStatus]')
    .selectOption({ label: 'Não encontrados na amostra examinada' })
  await page.locator('[name=epf_giardia]').selectOption({ label: 'Cistos' })
  const copy = page.getByRole('button', { name: 'Copiar revisão' })
  await expect(copy).toBeDisabled()
  await scan(page, 'laudos-conflito')
  await page.locator('[name=epfStatus]').selectOption({ label: 'Achados presentes' })
  await expect(narrative(page)).toHaveValue(
    'LAB (10/01/2026): EPF: Achados presentes; Giardia duodenalis (G. lamblia): Cistos | EAS (coleta 09/01/2026): Cor: Amarelo.',
  )
  await narrative(page).fill('Edição fictícia')
  await page.locator('[name=urine_color]').fill('Amarelo-claro')
  await copy.click()
  await expect(page.locator('body')).toHaveAttribute('data-transcricao', 'Edição fictícia')
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Limpar EPF' }).click()
  await expect(page.locator('[name=urine_color]')).toHaveValue('Amarelo-claro')
  await expect(narrative(page)).toHaveValue('Edição fictícia')
})

test('conjunto misto preserva laudos ao pular ou cancelar e valida o EPF antes de avançar', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  await demo(page, true)
  const q = search(page)
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  for (const query of ['urina tipo 1', 'creat', 'parasitologico']) {
    await q.fill(query)
    await page.getByRole('button', { name: /^Favorito ·/ }).click()
    await q.fill('')
  }
  await page.getByText(/Favoritos e atalhos da sessão \(3\)/).click()
  await page.getByLabel('Nome do conjunto de favoritos').fill('Rotina')
  await button('Salvar conjunto').click()
  await page.getByLabel('Data geral da coleta').fill('2026-01-10')
  await button('Iniciar Rotina').click()
  await expect(button('Confirmar EAS')).toBeDisabled()
  await page.locator('[name=urine_color]').fill('Amarelo')
  await expect(narrative(page)).toHaveValue('')
  await scan(page, 'conjunto-eas')
  await button('Confirmar EAS').click()
  await expect(page.getByLabel('Resultado', { exact: true })).toBeFocused()
  await page.keyboard.type('0,8')
  await page.keyboard.press('Enter')
  await page.locator('[name=epfStatus]').selectOption({ label: 'Achados presentes' })
  await expect(button('Confirmar EPF')).toBeDisabled()
  await page.locator('[name=epf_giardia]').selectOption({ label: 'Cistos' })
  await button('Confirmar EPF').click()
  await expect(q).toBeFocused()
  const saved = await narrative(page).inputValue()
  expect(saved).toContain('Cor: Amarelo')
  expect(saved).toContain('Cr 0,8 mg/dL')
  expect(saved).toContain('Cistos')
  await button('Iniciar Rotina').click()
  await page.locator('[name=urine_color]').fill('Descartar')
  await button('Pular EAS').click()
  await button('Pular').click()
  await page.locator('[name=epfNotes]').fill('Descartar')
  await page.keyboard.press('Escape')
  await expect(q).toBeFocused()
  await expect(narrative(page)).toHaveValue(saved)
})
