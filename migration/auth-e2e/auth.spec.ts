import { expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { frontend, test } from './server'
import corpus from '../../docs/tcr/fase-2/corpus-to-incorporado.json' with { type: 'json' }
import { checkDocuments } from './documents'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const username = (page: Page) => page.getByLabel('Usuário', { exact: true })
const password = (page: Page) => page.getByLabel('Senha', { exact: true })
const panel = (page: Page) => page.getByRole('heading', { name: 'Painel de módulos' })
const loginCall = 'POST /functions/v1/username-login'

async function fillLogin(page: Page, name = 'primeiro') {
  await username(page).fill(name)
  await password(page).fill('senha-ficticia')
  await button(page, 'Entrar').click()
}

async function accessible(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(
    violations.map((rule) => [rule.id, rule.nodes.map((n) => [n.target, n.failureSummary])]),
  ).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  )
}

test('Rota protegida, envio único, verificação e descarte na troca de usuário', async ({
  page,
  server,
}) => {
  await page.goto('./#/exames')
  await expect(username(page)).toBeVisible()
  await expect(button(page, 'Explorar demonstração')).toHaveCount(0)
  await expect(page.getByRole('combobox')).toHaveCount(0)
  let resolve!: () => void
  const pending = new Promise<void>((done) => {
    resolve = done
  })
  server.holdLogin = pending
  await fillLogin(page)
  await expect.poll(() => server.calls).toContain(loginCall)
  await expect(button(page, 'Entrar')).toBeDisabled()
  await page.locator('form').evaluate((form) => (form as HTMLFormElement).requestSubmit())
  await expect(panel(page)).toHaveCount(0)
  resolve()
  await expect(panel(page)).toBeVisible()
  expect(server.calls.filter((c) => c === loginCall)).toHaveLength(1)
  expect(server.calls).toContain('GET /auth/v1/user')
  await page.getByRole('link', { name: 'Exames', exact: true }).click()
  const text = page.getByRole('textbox', { name: 'Evolução', exact: true })
  const marker = 'Rascunho fictício de outro acesso'
  await text.fill(marker)
  expect(await page.evaluate(() => JSON.stringify([sessionStorage, localStorage]))).not.toMatch(
    /refresh-ficticio|senha-ficticia|Rascunho fictício/,
  )
  await button(page, 'Sair').click()
  await expect(username(page)).toBeEnabled()
  await expect(text).toHaveCount(0)
  expect(server.calls).toContain('POST /auth/v1/logout')
  await fillLogin(page, 'segundo')
  await expect(panel(page)).toBeVisible()
  await page.getByRole('link', { name: 'Exames', exact: true }).click()
  await expect(text).toHaveValue('')
  await page.reload()
  await expect(username(page)).toBeVisible()
  await expect(text).toHaveCount(0)
})

async function servePrivateTools(page: Page) {
  await page.route('**/api/projeto-to', (route) =>
    route.fulfill({
      contentType: 'application/octet-stream',
      path: '../ot-embedded/projeto-to-embedded.js',
    }),
  )
}

test('Duas contas no mesmo perfil mantêm rascunhos e saída por aba', async ({
  page,
  context,
  server,
}) => {
  const other = await context.newPage()
  const demand = (tab: Page) => tab.locator('[name=otDemand]:visible')
  async function open(tab: Page, username: string) {
    await fillLogin(tab, username)
    await tab.getByRole('link', { name: 'Terapia Ocupacional', exact: true }).click()
    await expect(demand(tab)).toHaveValue('')
  }
  await page.setViewportSize({ width: 1366, height: 768 })
  await other.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  await open(page, 'primeiro')
  await demand(page).fill('Amostra alfa')
  await other.goto('./')
  await open(other, 'segundo')
  await demand(other).fill('Amostra beta')

  async function revalidate(tab: Page) {
    await servePrivateTools(tab)
    await tab.getByRole('tab', { name: 'Ferramentas de TO' }).click()
    await expect(tab.locator('.projeto-to-host .session-editor-grid')).toBeVisible()
    await tab.getByRole('tab', { name: 'Evolução rápida' }).click()
  }
  await revalidate(page)
  await expect(demand(page)).toHaveValue('Amostra alfa')
  await button(page, 'Sair').click()
  await expect(username(page)).toBeEnabled()
  await expect(page.getByText(/Sessão encerrada nesta aba.*outras abas/)).toBeVisible()
  expect(server.logouts).toEqual(['primeiro'])
  await revalidate(other)
  await expect(demand(other)).toHaveValue('Amostra beta')
  await open(page, 'segundo')
  await expect(demand(other)).toHaveValue('Amostra beta')
  await other.reload()
  await expect(username(other)).toBeEnabled()
  await expect(demand(page)).toHaveValue('')
})

test('Sobre mantém a entrada intacta sem autenticar ou abrir módulos', async ({ page, server }) => {
  await page.goto('./')
  await username(page).fill('primeiro')
  await password(page).fill('senha-ficticia')
  await button(page, 'Sobre').click()
  const guide = page.getByRole('dialog', { name: 'Sobre o Equipe 027' })
  await expect(guide).toBeVisible()
  await expect(guide).not.toContainText('demonstração')
  await expect(guide.getByRole('button', { name: 'Roteiro' })).toHaveCount(0)
  await expect(guide).toContainText('v0.02 · Em desenvolvimento')
  await button(page, 'O que mudou').click()
  await expect(guide.getByRole('heading', { name: /v0\.02 · 29\/12\/2026/ })).toBeVisible()
  await accessible(page)
  await button(page, 'Fechar').click()
  await expect(button(page, 'Sobre')).toBeFocused()
  await expect(username(page)).toHaveValue('primeiro')
  await expect(password(page)).toHaveAttribute('type', 'password')
  await expect(password(page)).toHaveValue('senha-ficticia')
  await expect(panel(page)).toHaveCount(0)
  expect(server.calls).not.toContain(loginCall)
})

test('histórico no mesmo perfil fica na aba e é descartado na troca de conta', async ({
  page,
  context,
}) => {
  const other = await context.newPage()
  await page.setViewportSize({ width: 1366, height: 768 })
  await other.setViewportSize({ width: 390, height: 844 })
  async function save(tab: Page, username: string, marker: string) {
    await tab.goto('./')
    await fillLogin(tab, username)
    await tab.getByRole('link', { name: 'Evolução geral', exact: true }).click()
    await tab.getByLabel('Queixa relatada').fill(marker)
    await button(tab, 'Salvar no histórico').click()
    await tab.getByRole('link', { name: 'Painel', exact: true }).click()
    await button(tab, 'Histórico').click()
    const history = tab.getByRole('dialog', { name: 'Histórico da sessão' })
    await expect(history.getByRole('article')).toHaveCount(1)
    await expect(history).toContainText(marker)
    return history
  }
  const first = await save(page, 'primeiro', 'Exemplo alfa')
  const second = await save(other, 'segundo', 'Exemplo beta')
  await expect(first).not.toContainText('Exemplo beta')
  await expect(second).not.toContainText('Exemplo alfa')
  await button(page, 'Fechar histórico').click()
  await button(page, 'Sair').click()
  await expect(username(page)).toBeEnabled()
  await fillLogin(page, 'segundo')
  await button(page, 'Histórico').click()
  await expect(first).toContainText('Nenhum texto nesta sessão')
  await expect(second).toContainText('Exemplo beta')
  await other.reload()
  await expect(username(other)).toBeEnabled()
  await fillLogin(other, 'segundo')
  await button(other, 'Histórico').click()
  await expect(second).toContainText('Nenhum texto nesta sessão')
})

test('SDK renova token vencido sem persistir sessão', async ({ page, server }) => {
  server.lifetime = -5
  await page.goto('./')
  await fillLogin(page)
  await expect(panel(page)).toBeVisible()
  expect(server.calls).toContain('POST /auth/v1/token')
  expect(server.calls).toContain('GET /auth/v1/user')
  await page.reload()
  await expect(username(page)).toBeVisible()
})

test('Falha de saída descarta a área de trabalho e bloqueia novo envio', async ({
  page,
  server,
}) => {
  server.logoutStatus = 503
  await page.goto('./')
  await fillLogin(page)
  await expect(panel(page)).toBeVisible()
  await button(page, 'Sair').click()
  await expect(panel(page)).toHaveCount(0)
  await expect(page.getByText(/feche esta aba/i)).toBeVisible()
  await expect(button(page, 'Entrar')).toBeDisabled()
  await expect(password(page)).toHaveValue('')
})

for (const status of [401, 429, 200]) {
  test(
    'Falha segura em ' + (status === 200 ? 'conta sem confirmação' : 'HTTP ' + status),
    async ({ page, server }) => {
      server.loginStatus = status
      server.confirmed = false
      await page.goto('./')
      await fillLogin(page)
      await expect(
        page.getByText(status === 429 ? /muitas tentativas/i : /não foi possível entrar/i),
      ).toBeVisible()
      await expect(page.getByText(/detalhe interno fictício/)).toHaveCount(0)
      await expect(panel(page)).toHaveCount(0)
      await expect(password(page)).toHaveValue('')
      await expect(button(page, 'Entrar')).toBeEnabled()
      if (status === 200) expect(server.calls).toContain('GET /auth/v1/user')
    },
  )
}

test('Recuperação sem revelar cadastro, com redirecionamento local e retorno ao login', async ({
  page,
  server,
}) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('./')
  await expect(username(page)).toBeVisible()
  await accessible(page)
  await button(page, 'Esqueci minha senha').click()
  await page.getByLabel('E-mail de recuperação').fill('pessoa@example.invalid')
  await button(page, 'Enviar link').click()
  await expect(page.getByText(/se houver/i)).toBeVisible()
  expect(server.redirect).toBe(frontend)
  expect(server.calls).toEqual(['POST /auth/v1/recover'])
  await accessible(page)
  await button(page, 'Voltar ao login').click()
  await expect(username(page)).toHaveValue('')
})

for (const type of ['invite', 'recovery'] as const) {
  test(
    'Callback ' + type + ' exige senha válida antes de sair e remove tokens da URL',
    async ({ page, server }) => {
      await page.goto(server.callback(type))
      await expect(page.getByLabel('Nova senha', { exact: true })).toBeVisible()
      await expect(page).not.toHaveURL(/access_token|refresh_token|refresh-ficticio/)
      await expect(panel(page)).toHaveCount(0)
      expect(server.calls).toContain('GET /auth/v1/user')
      await accessible(page)
      if (type === 'invite') {
        await button(page, 'Cancelar e sair').click()
        expect(server.calls).not.toContain('PUT /auth/v1/user')
      } else {
        await page.getByLabel('Nova senha', { exact: true }).fill('nova-senha-ficticia')
        const confirm = page.getByLabel('Confirme a senha', { exact: true })
        await confirm.fill('outra-senha-ficticia')
        await button(page, 'Salvar senha').click()
        await expect(page.getByText(/senhas.*iguais|senhas.*coincid/i)).toBeVisible()
        expect(server.calls).not.toContain('PUT /auth/v1/user')
        await confirm.fill('nova-senha-ficticia')
        await button(page, 'Salvar senha').click()
        await expect.poll(() => server.calls).toContain('PUT /auth/v1/user')
      }
      await expect(username(page)).toBeEnabled()
      expect(server.calls).toContain('POST /auth/v1/logout')
      await expect(panel(page)).toHaveCount(0)
    },
  )
}

test('Link expirado remove detalhes da URL e falha fechado', async ({ page, server }) => {
  await page.goto(
    './#error=access_denied&error_code=otp_expired&error_description=interno-ficticio',
  )
  await expect(username(page)).toBeVisible()
  await expect(page).not.toHaveURL(/otp_expired|interno-ficticio/)
  await expect(page.getByText(/interno-ficticio/)).toHaveCount(0)
  await expect(panel(page)).toHaveCount(0)
  expect(server.calls).toEqual([])
  await accessible(page)
})

test('Senha volta a ficar oculta e o acesso respeita perda de conexão', async ({
  page,
  context,
}) => {
  await page.goto('./')
  await password(page).fill('senha-ficticia')
  await button(page, 'Mostrar senha').click()
  await expect(password(page)).toHaveAttribute('type', 'text')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await expect(password(page)).toHaveAttribute('type', 'password')
  await context.setOffline(true)
  await expect(button(page, 'Entrar')).toBeDisabled()
  await context.setOffline(false)
  await expect(button(page, 'Entrar')).toBeEnabled()
  await button(page, 'Usar tema claro').click()
  await accessible(page)
})

test('Sair da página durante o login impede acesso tardio', async ({ page, server }) => {
  let release!: () => void
  server.holdLogin = new Promise<void>((done) => {
    release = done
  })
  await page.goto('./')
  await fillLogin(page)
  await expect.poll(() => server.calls).toContain(loginCall)
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })),
  )
  release()
  await expect(username(page)).toBeEnabled()
  await expect(panel(page)).toHaveCount(0)
  expect(server.calls).not.toContain('GET /auth/v1/user')
})

test('Projeto-TO revalida a identidade, tenta novamente e mantém a evolução rápida', async ({
  page,
  server,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  let requests = 0
  await page.route('**/api/projeto-to', async (route) => {
    expect(route.request().method()).toBe('POST')
    expect(!!route.request().headers().authorization?.startsWith('Bearer ')).toBe(true)
    expect(route.request().postData()).toBeNull()
    requests++
    if (requests === 1) return route.fulfill({ status: 503, body: '' })
    return route.fulfill({
      contentType: 'application/octet-stream',
      path: '../ot-embedded/projeto-to-embedded.js',
    })
  })
  await page.goto('./')
  await fillLogin(page)
  await page.getByRole('link', { name: 'Terapia Ocupacional', exact: true }).click()
  await page.locator('[name=otDemand]:visible').fill('Exemplo inicial')
  expect(requests).toBe(0)
  server.confirmed = false
  await page.getByRole('tab', { name: 'Ferramentas de TO' }).click()
  await expect(page.getByRole('tabpanel').getByRole('alert')).toContainText(
    'Não foi possível abrir',
  )
  expect(requests).toBe(0)
  server.confirmed = true
  await button(page, 'Tentar novamente').click()
  await expect.poll(() => requests).toBe(1)
  await button(page, 'Tentar novamente').click()
  await expect(
    page.locator('.projeto-to-host').getByText('Nova evolução / Limpar', { exact: false }).first(),
  ).toBeVisible()
  expect(requests).toBe(2)
  const host = page.locator('.projeto-to-host')
  await expect(host.locator('input[type=password]')).toHaveCount(0)
  await expect(host.locator('.embedded-subnav')).toBeHidden()
  await expect(host.locator('.page-heading')).toBeHidden()
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
  await expect(host).toHaveCSS('background-color', 'rgb(26, 37, 47)')
  await button(page, 'Usar tema claro').click()
  await expect(host).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await page.setViewportSize({ width: 1366, height: 850 })
  const columns = await host
    .locator('.session-editor-grid')
    .evaluate(
      (el) =>
        Number.parseFloat(getComputedStyle(el).gridTemplateColumns.split(' ')[1]) / el.clientWidth,
    )
  expect(columns).toBeCloseTo(0.32, 2)
  for (const width of [768, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await expect(host).toBeVisible()
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width)
    const tools = page.getByRole('tab', { name: 'Ferramentas de TO' })
    const quick = page.getByRole('tab', { name: 'Evolução rápida' })
    await tools.press('Home')
    await expect(quick).toBeFocused()
    await expect(page.locator('[name=otDemand]:visible')).toHaveValue('Exemplo inicial')
    await quick.press('ArrowRight')
    await expect(tools).toBeFocused()
    await expect(host).toBeVisible()
    expect(requests).toBe(2)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  expect(server.calls.filter((c) => c === loginCall)).toHaveLength(1)
  await expect(host.getByText('Nova evolução / Limpar', { exact: false }).first()).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('tabpanel')).toHaveAccessibleName('Ferramentas de TO')
  await expect(page.getByRole('tabpanel').locator('.projeto-to-host')).toBeVisible()
  await page.getByRole('tab', { name: 'Ferramentas de TO' }).press('ArrowLeft')
  await expect(host).toBeHidden()
  await expect(page.locator('[name=otDemand]:visible')).toHaveValue('Exemplo inicial')
  await page.getByRole('tab', { name: 'Evolução rápida' }).press('End')
  await expect(host).toBeVisible()
  await page.getByRole('link', { name: 'Painel', exact: true }).click()
  await expect(host).toBeHidden()
  await page.getByRole('link', { name: 'Terapia Ocupacional', exact: true }).click()
  await expect(host).toBeVisible()
  expect(requests).toBe(2)
  await button(page, 'Encerrar ferramentas').click()
  await expect(host).toHaveCount(0)
  await expect(page.locator('[name=otDemand]:visible')).toHaveValue('Exemplo inicial')
})

async function openPrivateTools(page: Page) {
  await servePrivateTools(page)
  await page.goto('./')
  await fillLogin(page)
  await page.getByRole('link', { name: 'Terapia Ocupacional', exact: true }).click()
  await page.locator('[name=otDemand]:visible').fill('Somente na ficha rápida')
  await page.getByRole('tab', { name: 'Ferramentas de TO' }).click()
  const host = page.locator('.projeto-to-host')
  await expect(host.locator('.session-editor-grid')).toBeVisible()
  return host
}

test('TO privada mantém a prévia ao lado dos instrumentos e o foco no registro novo', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  const host = await openPrivateTools(page)
  const add = host.getByRole('button', { name: /Adicionar instrumento/ })
  await add.click()
  const print = host.getByRole('button', { name: 'Imprimir / PDF' })
  await expect(print).toBeInViewport({ ratio: 1 })
  const instrument = host.getByRole('combobox', { name: 'Instrumento', exact: true })
  await expect(instrument).toBeFocused()
  await instrument.selectOption({ label: 'Índice de Katz' })
  const result = host.getByRole('textbox', { name: /Resultado informado/ })
  await result.fill('Registro fictício')
  await button(page, 'Expandir menu').click()
  for (const width of [1920, 1024, 900, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 768 })
    await button(page, 'Ir aos instrumentos').click()
    await expect(host.getByRole('heading', { name: 'Instrumentos de avaliação' })).toBeInViewport()
    await button(page, 'Revisar evolução').click()
    await expect(print).toBeInViewport({ ratio: 1 })
    await button(page, 'Ir aos instrumentos').click()
    await expect(result).toHaveValue('Registro fictício')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
  }
  await page.getByRole('tab', { name: 'Evolução rápida' }).click()
  await expect(button(page, 'Ir aos instrumentos')).toBeHidden()
  await expect(page.locator('[name=otDemand]:visible')).toHaveValue('Somente na ficha rápida')
})

for (const width of [1366, 390]) {
  test('TO privada compara revisão, cópia e documento em ' + width, async ({ page }) => {
    test.setTimeout(75_000)
    await page.setViewportSize({ width, height: 800 })
    const host = await openPrivateTools(page)
    const outputs = await checkDocuments(page, host)
    const field = (name: string) => host.getByRole('textbox', { name })
    const choose = (name: string, label: string) =>
      host.getByRole('combobox', { name, exact: true }).selectOption({ label })
    const review = field('Prévia da evolução')
    async function show(section: 'form' | 'review') {
      if (width === 390)
        await button(
          page,
          section === 'review' ? 'Revisar evolução' : 'Ir aos instrumentos',
        ).click()
    }
    async function newRecord(sector: string) {
      await show('form')
      page.once('dialog', (dialog) => dialog.accept())
      await host.getByRole('button', { name: 'Nova evolução / Limpar', exact: true }).click()
      await choose('Contexto de atendimento', 'Hospitalar')
      await choose('Modalidade', 'Acompanhamento')
      await choose('Setor hospitalar', sector)
    }
    await test.step('Ambulatório, edição manual do SOAP e volta à modalidade', async () => {
      const a = corpus.ambulatorial
      await choose('Contexto de atendimento', 'Ambulatorial')
      await choose('Modalidade', 'Acompanhamento')
      await field('Demanda e relato').fill(a.demanda)
      const interventions = field('Intervenções efetivamente realizadas, uma por linha')
      await interventions.fill(a.intervencao)
      await field('Plano ou retorno documentado').fill(a.plano)
      await show('review')
      await outputs(a.narrativa)
      await choose('Formato', 'SOAP')
      await expect(review).toHaveValue(a.soap)
      await host.getByText(/Revisar e editar trechos da evolução/).click()
      await field('Editar trecho: Intervenções').fill(a.edicao)
      await show('form')
      await interventions.fill('Texto de origem alterado após a revisão.')
      await show('review')
      await outputs(a.soapEditado)
      await show('form')
      await choose('Modalidade', 'Ausência / não atendimento')
      await show('review')
      await expect(field('Prévia da ocorrência')).toHaveValue(
        'Modalidade registrada: Ausência / não atendimento\nContexto: Ambulatorial',
      )
      await expect(field('Editar trecho: Intervenções')).toHaveCount(0)
      await show('form')
      await choose('Modalidade', 'Acompanhamento')
      await show('review')
      await expect(review).toHaveValue(a.soapEditado)
    })
    await test.step('UTI, medidas antes e depois e registro de ausência separado', async () => {
      const u = corpus.uti
      await newRecord('UTI')
      await field('RASS observado').fill(u.rass)
      await field('Temperatura antes').fill(u.temperaturaAntes)
      await field('Temperatura depois').fill(u.temperaturaDepois)
      await field('Continuidade do cuidado').fill(u.continuidade)
      await show('review')
      await outputs(u.narrativa)
      await show('form')
      await choose('Contexto de atendimento', 'Ambulatorial')
      await show('review')
      await expect(review).toHaveValue(
        'Modalidade registrada: Acompanhamento\nContexto: Ambulatorial',
      )
      await show('form')
      await choose('Contexto de atendimento', 'Hospitalar')
      await show('review')
      await expect(review).toHaveValue(u.narrativa)
      const f = corpus.ausencia
      await show('form')
      await choose('Modalidade', 'Ausência / não atendimento')
      await field('Data da ocorrência').fill(f.data)
      await show('review')
      await expect(field('Prévia da ocorrência')).toHaveValue(f.cabecalho)
      await show('form')
      await field('Registro da ocorrência (opcional)').fill(f.ocorrencia)
      await show('review')
      await outputs(f.registro, 'ausência')
      await show('form')
      await choose('Modalidade', 'Acompanhamento')
      await field('Data do atendimento').clear()
      await show('review')
      await expect(review).toHaveValue(u.narrativa)
    })
    for (const { setor, campos, narrativa } of corpus.outrosSetores) {
      await test.step(setor, async () => {
        await newRecord(setor)
        for (const [name, value] of Object.entries(campos)) await field(name).fill(value)
        await show('review')
        await outputs(narrativa)
      })
    }
    await page.getByRole('tab', { name: 'Evolução rápida' }).click()
    await expect(page.locator('[name=otDemand]:visible')).toHaveValue('Somente na ficha rápida')
  })
}

test('TO privada revisa instrumentos e imprime apenas a ficha ativa em A4', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  const host = await openPrivateTools(page)
  const print = host.locator('.session-print-button')
  await expect(print).toBeDisabled()
  await host.getByRole('button', { name: /Adicionar instrumento/ }).click()
  const instrument = host.getByRole('combobox', { name: 'Instrumento', exact: true })
  const choices = await instrument
    .locator('option')
    .evaluateAll((nodes) =>
      nodes.filter((n) => n.getAttribute('value') !== '').map((n) => n.textContent!.trim()),
    )
  expect(choices).toHaveLength(8)
  const preview = host.locator('.session-preview textarea').first()
  for (const label of choices) {
    await instrument.selectOption({ label })
    await expect(instrument.locator('option:checked')).toHaveText(label)
    if (label !== 'Outro') await expect.poll(() => preview.inputValue()).toContain(label)
  }
  await instrument.selectOption({ label: 'Índice de Katz' })
  const result = host.getByRole('textbox', { name: /Resultado informado/ })
  await result.fill('Linha fictícia para revisar a paginação.\n'.repeat(52) + 'FIM DO TESTE')
  await expect(preview).toHaveValue(/FIM DO TESTE/)
  await page.evaluate(() => {
    window.print = () => {
      document.body.dataset.printed = 'true'
    }
    window.addEventListener('beforeprint', () => {
      const text = document.querySelector(
        'body > .session-print-sheet .clinical-print-text',
      )?.textContent
      document.body.dataset.sheet = !text
        ? 'ausente'
        : text.includes('FIM DO TESTE') &&
            text.includes('Índice de Katz') &&
            !text.includes('Somente na ficha rápida')
          ? 'revisada'
          : 'inesperada'
    })
  })
  await print.click()
  const body = page.locator('body')
  await expect(body).toHaveAttribute('data-printed', 'true')
  const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1')
  await expect(body).toHaveAttribute('data-sheet', 'revisada')
  expect(pdf.match(/\/Type\s*\/Page\b/g)?.length).toBeGreaterThan(1)
  const size = pdf.match(/\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/)
  expect(Math.abs(Number(size?.[1]) - 595)).toBeLessThan(2)
  expect(Math.abs(Number(size?.[2]) - 842)).toBeLessThan(2)
  await expect(page.locator('body > .session-print-sheet')).toHaveCount(0)
  await page.getByRole('tab', { name: 'Evolução rápida' }).click()
  await expect(page.locator('.private-tools')).toHaveAttribute('data-active', 'false')
  await page.emulateMedia({ media: 'print' })
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')))
  await expect(page.locator('body > .session-print-sheet')).toBeHidden()
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')))
  await expect(page.locator('body > .session-print-sheet')).toHaveCount(0)
})

test('fechar enquanto o pacote chega impede montagem tardia', async ({ page }) => {
  let release!: () => void
  const paused = new Promise<void>((done) => {
    release = done
  })
  await page.route('**/api/projeto-to', async (route) => {
    await paused
    await route.fulfill({
      contentType: 'application/octet-stream',
      path: '../ot-embedded/projeto-to-embedded.js',
    })
  })
  await page.goto('./')
  await fillLogin(page)
  await page.getByRole('link', { name: 'Terapia Ocupacional', exact: true }).click()
  const pending = page.waitForRequest('**/api/projeto-to')
  await page.getByRole('tab', { name: 'Ferramentas de TO' }).click()
  const req = await pending
  await button(page, 'Cancelar abertura').click()
  release()
  await (await req.response())?.finished()
  await page.evaluate(
    () =>
      new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  )
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await expect(page.locator('.projeto-to-host')).toHaveCount(0)
})
test('ponte privada envia só o identificador, confirma descarte e encerra a instância', async ({
  page,
}) => {
  await servePrivateTools(page)
  // Espião do ciclo de vida instalado apenas no navegador do teste, após a validação dos bytes.
  await page.addInitScript(() => {
    const create = URL.createObjectURL.bind(URL)
    URL.createObjectURL = (data) =>
      data instanceof Blob && data.type === 'text/javascript'
        ? create(
            new Blob(
              [
                `export function mountProjetoTo(host,options){
 const keys=Object.keys(options).join(',')
 options.verifyShellIdentity().then(identity=>{host.textContent=keys+' '+Object.keys(identity).join(',')})
 return {hasUnsavedChanges:()=>true,unmount(force){if(force)document.body.dataset.ended="true"}}
 }`,
              ],
              { type: data.type },
            ),
          )
        : create(data)
  })
  await page.goto('./')
  await fillLogin(page)
  await page.getByRole('link', { name: 'Terapia Ocupacional', exact: true }).click()
  await page.getByRole('tab', { name: 'Ferramentas de TO' }).click()
  await expect(page.getByText('verifyShellIdentity userId', { exact: true })).toBeVisible()
  page.once('dialog', (dialog) => dialog.dismiss())
  await button(page, 'Encerrar ferramentas').click()
  await expect(page.getByRole('tabpanel')).toHaveAccessibleName('Ferramentas de TO')
  page.once('dialog', (dialog) => dialog.accept())
  await button(page, 'Encerrar ferramentas').click()
  await expect(page.locator('body')).toHaveAttribute('data-ended', 'true')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('TO nega pacote divergente antes de executar JavaScript e preserva a ficha', async ({
  page,
}) => {
  await page.route('**/api/projeto-to', (route) =>
    route.fulfill({
      contentType: 'application/octet-stream',
      body: 'document.body.dataset.unexpected="true"',
    }),
  )
  await page.goto('./')
  await fillLogin(page)
  await page.getByRole('link', { name: 'Terapia Ocupacional', exact: true }).click()
  await page.locator('[name=otDemand]:visible').fill('Amostra')
  await page.getByRole('tab', { name: 'Ferramentas de TO' }).click()
  await expect(page.getByRole('tabpanel').getByRole('alert')).toBeVisible()
  await expect(page.locator('body')).not.toHaveAttribute('data-unexpected', 'true')
  await page.getByRole('tab', { name: 'Evolução rápida' }).click()
  await expect(page.locator('[name=otDemand]:visible')).toHaveValue('Amostra')
})
test('TO usa a sessão da equipe e encerra o módulo quando a conta perde confirmação', async ({
  page,
  server,
}) => {
  let loads = 0
  await page.route('**/api/projeto-to', (route) => {
    loads++
    return route.fulfill({
      contentType: 'application/octet-stream',
      path: '../ot-embedded/projeto-to-embedded.js',
    })
  })
  await page.goto('./')
  await fillLogin(page)
  await page.getByRole('link', { name: 'Terapia Ocupacional', exact: true }).click()
  await page.locator('[name=otDemand]:visible').fill('Amostra')
  server.confirmed = false
  await page.getByRole('tab', { name: 'Ferramentas de TO' }).click()
  const alert = page.getByRole('tabpanel').getByRole('alert')
  await expect(alert).toBeVisible()
  expect(loads).toBe(0)
  server.confirmed = true
  await button(page, 'Tentar novamente').click()
  await expect(
    page.locator('.projeto-to-host').getByText('Nova evolução / Limpar', { exact: false }).first(),
  ).toBeVisible()
  server.confirmed = false
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await expect(alert).toBeVisible()
  await expect(page.locator('.projeto-to-host')).toHaveCount(0)
  expect(loads).toBe(1)
  await page.getByRole('tab', { name: 'Evolução rápida' }).click()
  await expect(page.locator('[name=otDemand]:visible')).toHaveValue('Amostra')
})

test('copiar não arquiva e Novo atendimento apaga texto e histórico explícito', async ({
  page,
  server,
}) => {
  await page.goto('./')
  await fillLogin(page)
  await expect(panel(page)).toBeVisible()
  expect(server.calls).toContain(loginCall)
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          if (!text.includes('Marcador temporário')) throw Error('texto')
        },
      },
    }),
  )
  const open = () => page.getByRole('link', { name: 'Evolução geral', exact: true }).click()
  const history = page.getByRole('dialog', { name: 'Histórico da sessão' })
  await open()
  await page.getByLabel('Queixa relatada').fill('Marcador temporário')
  await button(page, 'Copiar revisão').click()
  await expect(page.getByText(/Texto copiado. Confira o paciente/)).toBeVisible()
  await page.getByRole('link', { name: 'Painel', exact: true }).click()
  await button(page, 'Histórico').click()
  await expect(history).toContainText('Nenhum texto nesta sessão')
  await button(page, 'Fechar histórico').click()
  await open()
  await expect(page.getByLabel('Queixa relatada')).toHaveValue('Marcador temporário')
  await button(page, 'Salvar no histórico').click()
  await page.getByRole('link', { name: 'Painel', exact: true }).click()
  await button(page, 'Histórico').click()
  await expect(history).toContainText('Marcador temporário')
  await button(page, 'Fechar histórico').click()
  page.once('dialog', (d) => d.accept())
  await button(page, 'Novo atendimento').click()
  await button(page, 'Histórico').click()
  await expect(history).toContainText('Nenhum texto nesta sessão')
  await button(page, 'Fechar histórico').click()
  await open()
  await expect(page.getByLabel('Queixa relatada')).toHaveValue('')
})
