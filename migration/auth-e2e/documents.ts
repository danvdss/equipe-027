import { expect, type Locator, type Page } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'

const pdfReader =
  process.env.E027_PDFTOTEXT || (existsSync('/usr/bin/pdftotext') ? '/usr/bin/pdftotext' : '')
const normalize = (text: string) => text.trim().replace(/\s+/gu, ' ')

// Exercitar os botões reais sem abrir o diálogo do sistema ou usar a área de transferência da pessoa.
export async function checkDocuments(page: Page, host: Locator) {
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (value: string) => {
          document.body.dataset.copied = value
        },
      },
    })
    window.print = () => {
      document.body.dataset.printed = 'true'
    }
  })
  const body = page.locator('body')
  const printSheet = page.locator('body > .session-print-sheet')
  return async (text: string, kind: 'evolução' | 'ausência' = 'evolução') => {
    const occurrence = kind === 'ausência'
    const preview = occurrence ? 'Prévia da ocorrência' : 'Prévia da evolução'
    const copy = occurrence ? 'Copiar registro revisado' : 'Copiar evolução revisada'
    await expect(host.getByRole('textbox', { name: preview })).toHaveValue(text)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
    await body.evaluate((el) => {
      delete el.dataset.copied
      delete el.dataset.printed
      delete el.dataset.sheet
    })
    await host.getByRole('button', { name: copy, exact: true }).click()
    await expect(body).toHaveAttribute('data-copied', text)
    await host.getByRole('button', { name: 'Imprimir / PDF', exact: true }).click()
    await expect(body).toHaveAttribute('data-printed', 'true')
    // A ficha reinstala a preparação da folha ao editar. Observar depois dessa preparação.
    await page.evaluate(() => {
      window.addEventListener(
        'beforeprint',
        () => {
          const sheet = document.querySelector('body > .session-print-sheet .clinical-print-text')
          document.body.dataset.sheet = sheet?.textContent ?? ''
        },
        { once: true },
      )
    })
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true })
    await expect(body).toHaveAttribute('data-sheet', text)
    await expect(printSheet).toHaveCount(0)
    expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(1)
    if (pdfReader) {
      const content = execFileSync(pdfReader, ['-enc', 'UTF-8', '-layout', '-', '-'], {
        input: pdf,
        encoding: 'utf8',
      })
      const title = occurrence
        ? 'Registro de ausência / não atendimento'
        : 'Evolução de Terapia Ocupacional'
      const note =
        'Documento temporário, gerado localmente. Revisar antes de registrar em sistema institucional.'
      expect(normalize(content)).toBe(normalize([title, note, text].join('\n')))
    }
  }
}
