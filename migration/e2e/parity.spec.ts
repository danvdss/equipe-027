import { expect, test } from '@playwright/test'
import { activeModules } from '../src/components/modules'
import trechos from './trechos.json' with { type: 'json' }

for (const [width, height] of [
  [1366, 768],
  [768, 1024],
  [390, 844],
  [320, 568],
])
  for (const { kind, name } of activeModules) {
    test('Paridade · ' + name + ' · ' + width, async ({ page }) => {
      test.setTimeout(60000)
      page.setDefaultTimeout(10000)
      await page.setViewportSize({ width, height })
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
      const button = (name: string) => page.getByRole('button', { name, exact: true })
      await button('Explorar demonstração').click()
      await page.getByRole('link', { name: kind === 'lab' ? 'Exames' : name, exact: true }).click()
      const fit = async () =>
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width,
        )
      const step = test.step
      await expect(page.locator('main h1:visible')).toBeVisible()
      await fit()
      if (kind === 'catalog') {
        const search = page.getByRole('searchbox')
        const results = page.locator('article')
        await step('Vazio', async () => {
          await expect(search).toHaveValue('')
          await expect(results).toHaveCount(24)
        })
        await step('Parcial', async () => {
          await search.fill('fluorofenil disec')
          await expect(page.getByRole('heading', { name: '2F-VIMINOL' })).toBeVisible()
        })
        await step('Conflito', async () => {
          await search.fill('xyz-inexistente')
          await expect(results).toHaveCount(0)
          await expect(page.getByText(/Nenhum resultado. Revise/)).toBeVisible()
        })
        await step('Válido', async () => {
          await search.fill('fenóbárbital')
          await page.getByRole('combobox', { name: 'Lista', exact: true }).selectOption('B1')
          await page.getByRole('combobox', { name: 'Modalidade' }).selectOption('rce')
          await expect(
            page.getByRole('heading', { name: 'Fenobarbital', exact: true }),
          ).toBeVisible()
          await fit()
        })
        await step('Limpeza', async () => {
          await page.getByText('Limpar filtros').click()
          await expect(search).toHaveValue('')
          await expect(results).toHaveCount(24)
        })
        return
      }
      if (kind === 'rx') {
        const field = (name: string) => page.getByLabel(name, { exact: true })
        const patient = field('Nome fictício'),
          dose = field('Posologia 1'),
          png = button('Exportar PNG'),
          check = page.getByRole('checkbox')
        await step('Vazio', async () => {
          await expect(patient).toHaveValue('')
          await expect(png).toBeDisabled()
        })
        await step('Parcial', async () => {
          await patient.fill('Teste')
          await field('Endereço fictício').fill('Rua fictícia')
          await field('Medicamento 1').fill('Produto fictício')
          await expect(png).toBeDisabled()
        })
        await step('Conflito', async () => {
          await dose.fill('x'.repeat(200))
          await expect(dose).toHaveAttribute('aria-invalid', 'true')
          await expect(check).toBeDisabled()
        })
        await step('Válido', async () => {
          await dose.fill('Exemplo')
          await check.check()
          await expect(png).toBeEnabled()
          await fit()
        })
        await step('Edição', async () => {
          await patient.fill('Outro exemplo')
          await expect(check).not.toBeChecked()
          await expect(png).toBeDisabled()
        })
        await step('Limpeza', async () => {
          page.once('dialog', (d) => d.accept())
          await button('Limpar ficha').click()
          await expect(patient).toHaveValue('')
        })
        await step('Recuperação', async () => {
          await page.getByText('Desfazer limpeza').click()
          await expect(patient).toHaveValue('Outro exemplo')
          await expect(dose).toHaveValue('Exemplo')
          await expect(png).toBeDisabled()
        })
        await step('Saída', async () => {
          await check.check()
          await expect(button('Imprimir')).toBeEnabled()
          const download = page.waitForEvent('download')
          await png.click()
          const bytes = Buffer.concat(await (await (await download).createReadStream()).toArray())
          expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([3368, 2380])
        })
        return
      }
      const field = (key: string) => page.locator('[name="' + key + '"]:visible')
      const fill = (key: string, text: string) => field(key).fill(text)
      const choose = (key: string, value: string) => field(key).selectOption(value)
      const output = page.getByRole('textbox', { name: 'Evolução', exact: true })
      const conferirTexto = async (etapa: 'parcial' | 'final') => {
        const { incluir, excluir } = trechos[kind][etapa]
        for (const trecho of incluir) await expect.poll(() => output.inputValue()).toContain(trecho)
        const texto = (await output.inputValue()).toLowerCase()
        for (const trecho of excluir) expect(texto, etapa).not.toContain(trecho.toLowerCase())
      }
      const copy = button('Copiar revisão'),
        print = button('Imprimir / exportar')
      const review = page.locator('.field-review')
      const exam = async (text: string) => {
        const input = page.getByRole('combobox', { name: 'Buscar exame' })
        await input.fill(text)
        await input.press('Enter')
      }
      const date = kind === 'dm' ? 'reportGlucoseDate' : 'diaryPaDate'
      await step('Vazio', async () => {
        await expect(output).toHaveValue('')
        await expect(copy).toBeDisabled()
      })
      await step('Parcial', async () => {
        switch (kind) {
          case 'general':
            await page.getByLabel('Queixa relatada').fill('Paciente nega dor')
            await expect(output).toHaveValue(/nega dor/)
            break
          case 'lab':
            await exam('glicada 7,2')
            await expect(output).toHaveValue(/data não informada.*7,2/)
            await expect(copy).toBeDisabled()
            await expect(print).toBeDisabled()
            break
          case 'renewal':
            await fill('req_1_name', 'Item fictício A')
            await expect(output).toHaveValue(/Item fictício A/)
            break
          case 'has':
          case 'both':
          case 'dm':
            await fill('recordDate', '2026-11-20')
            await fill(kind === 'dm' ? 'hgt' : 'pa', kind === 'dm' ? '101' : '128/80')
            await expect(output).toHaveValue(kind === 'dm' ? /HGT 101/ : /PA 128/)
            break
          case 'prenatal':
            await fill('visitDate', '2026-12-19')
            await choose('igMethod', 'usg')
            await fill('usgDays', '0')
            await expect(output).toHaveValue(/Dias na USG: 0/)
            break
          case 'child':
            await fill('recordDate', '2026-12-19')
            await fill('pcBirth', '2025-12-19')
            await page.locator('summary').getByText('Crescimento', { exact: true }).click()
            await fill('pcWeight', '10,24')
            await expect(output).toHaveValue(/10,24/)
            break
          case 'diu':
            await review.locator('summary').click()
            await choose('mode', 'Inserção')
            await expect(output).toHaveValue('')
            await expect(copy).toBeDisabled()
            await choose('reason', 'Inserção')
            await expect(copy).toBeDisabled()
            break
          case 'implante':
            await fill('visitDate', '2026-12-18')
            await choose('requestReason', 'Solicitação inicial')
            await review.locator('summary').click()
            await review.getByRole('button', { name: /^Solicitação/ }).click()
            await choose('requestStatus', 'Inserção agendada')
            await expect(copy).toBeDisabled()
            break
          case 'cervical':
            await choose('cxType', 'Citopatológico do colo do útero')
            await expect(field('cxType')).toHaveValue('Citopatológico do colo do útero')
            break
          case 'ot':
            await choose('otMode', 'Acompanhamento')
            await choose('otFormat', 'SOAP')
            await fill('otDemand', 'Organizar mochila')
            await expect(output).toHaveValue(/mochila/)
            break
        }
        await conferirTexto('parcial')
      })
      await step('Conflito', async () => {
        switch (kind) {
          case 'general':
            await button('Medicação administrada').click()
            await fill('adminDrug', 'Item simulado')
            break
          case 'lab':
            await exam('glicada 8,1')
            await expect(
              page.getByRole('alert').filter({ hasText: /já registrado/i }),
            ).toBeVisible()
            await expect(output).toHaveValue(/7,2/)
            return
          case 'renewal':
            await choose('req_1_result', 'Renovado com alteração')
            break
          case 'has':
          case 'both':
          case 'dm':
            await fill(date, '2026-11-21')
            break
          case 'prenatal':
            await fill('usgDate', '2026-12-12')
            await fill('usgWeeks', '12')
            await fill('usgDays', '7')
            break
          case 'child':
            await fill('pcLength', '80')
            await page.locator('summary').getByText('Triagens neonatais', { exact: true }).click()
            await choose('pcHeelStatus', 'Não realizado')
            await fill('pcHeelDate', '2026-10-01')
            await expect(page.getByText(/Confira a situação do teste/)).toBeVisible()
            return
          case 'diu':
            await page
              .getByRole('alert')
              .getByRole('button', { name: /Informe se a inserção/ })
              .click()
            await choose('outcome', 'Inserção concluída')
            await review.getByRole('button', { name: /Consentimento/ }).click()
            await choose('consent', 'Paciente não consentiu')
            break
          case 'implante':
            await fill('insertionDate', '2027-01-11')
            await choose('consent', 'Paciente não consentiu neste momento')
            break
          case 'cervical':
            await button('Ir para Coleta').click()
            await choose('cxConsent', 'Não deseja realizar neste momento')
            await choose('cxStatus', 'Realizada')
            await expect(
              page.getByRole('group', { name: /amostra registrada e recusa/ }),
            ).toBeVisible()
            return
          case 'ot':
            await page
              .getByRole('combobox', { name: 'Ir à seção' })
              .selectOption({ label: 'Atividade e desempenho' })
            await fill('otTask_1_task', 'Abrir o zíper')
            await page.getByText('Sem ajuda de outra pessoa', { exact: true }).click()
            await button('Ajuda física total').click()
            break
        }
        await expect(copy).toBeDisabled()
        await expect(print).toBeDisabled()
      })
      await step('Válido', async () => {
        switch (kind) {
          case 'general':
            await fill('adminDose', 'dose fictícia')
            await expect(output).toHaveValue(/nega dor.*Item simulado.*dose fictícia/s)
            break
          case 'lab':
            await button('Cancelar').click()
            await page.getByLabel('Data geral da coleta').fill('2026-12-10')
            await expect(output).toHaveValue(/10\/12\/2026.*7,2/)
            break
          case 'renewal':
            await choose('medicalRequested', 'Sim')
            await choose('medicalDone', 'Sim')
            await fill('req_1_newRegimen', 'Texto fictício')
            await expect(output).toHaveValue(/Texto fictício/)
            break
          case 'has':
          case 'both':
          case 'dm':
            if (kind !== 'dm') {
              await fill(date, '2026-11-13')
              await page.getByLabel('PA do diário · mmHg').fill('120/70')
              await expect(output).toHaveValue(/PA 128.*Diário.*120/s)
            }
            if (kind !== 'has') {
              await fill('reportGlucoseDate', '2026-11-12')
              await page.getByLabel('Glicemia do laudo · mg/dL').fill('98')
              await fill('hgt', '101')
              await expect(output).toHaveValue(/HGT 101.*Laudo.*98/s)
            }
            break
          case 'prenatal':
            await fill('usgDays', '0')
            await expect(output).toHaveValue(/13 semanas e 0 dias/)
            break
          case 'child':
            await fill('pcHeelDate', '')
            await expect(page.getByText(/Confira a situação do teste/)).toHaveCount(0)
            await expect(output).toHaveValue(/12 meses completos.*16,00/s)
            break
          case 'diu':
            await choose('consent', '')
            await expect(output).toHaveValue(/Realizada inserção de DIU/)
            break
          case 'implante':
            await choose('consent', 'Orientado / entregue para leitura')
            await expect(output).toHaveValue(/11\/01\/2027/)
            break
          case 'cervical':
            await choose('cxConsent', 'Concorda com a coleta')
            await expect(output).toHaveValue(/coleta/i)
            break
          case 'ot':
            await button('Ajuda física total').click()
            await expect(output).toHaveValue(/mochila.*zíper/s)
            break
        }
        await expect(copy).toBeEnabled()
        await conferirTexto('final')
        await fit()
      })
      const edited = (await output.inputValue()) + '\n\nRevisão fictícia.'
      await step('Edição', async () => {
        await output.fill(edited)
        await expect(output).toHaveValue(edited)
      })
      await step('Limpeza', async () => {
        page.once('dialog', (d) => d.accept())
        await button(kind === 'lab' ? 'Limpar rascunho de exames' : 'Limpar este rascunho').click()
        await expect(output).toHaveValue('')
      })
      await step('Recuperação', async () => {
        await button('Recuperar rascunho').click()
        await expect(output).toHaveValue(edited)
      })
      await step('Saída', async () => {
        await copy.click()
        await expect(page.locator('body')).toHaveAttribute('data-transcricao', edited)
        await print.click()
        await expect(page.locator('body > .clinical-print')).toHaveJSProperty('textContent', edited)
      })
    })
  }
