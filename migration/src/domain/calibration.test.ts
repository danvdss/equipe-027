import { expect, it } from 'vitest'
import { defaults, readLayout, writeLayout } from './calibration'
import { drawSheet, medications } from './prescription'

it('restaura as duas vias, descarta conteúdo da ficha e importa o formato original', () => {
  const raw = JSON.parse(writeLayout({ ...defaults, leftX: 2, scale: 97 }))
  expect(readLayout(raw)).toEqual({ ...defaults, leftX: 2, scale: 97 })
  delete raw.adjustments
  raw.style.exemplo = 'dado fictício'
  raw.fields.extra = raw.fields.nome
  raw.fields.nome.left.value = 'dado fictício'
  expect(readLayout(raw)).toEqual(defaults)
  expect(writeLayout(readLayout(raw))).not.toContain('fictício')
})
it('rejeita arquivo incompleto e versões, posições e estilos incompatíveis', () => {
  const raw = JSON.parse(writeLayout(defaults))
  for (const patch of [
    { fields: {} },
    { format: 'outro' },
    { version: 2 },
    { style: { ...raw.style, font: 'url(exemplo)' } },
    { adjustments: { ...raw.adjustments, scale: NaN } },
  ])
    expect(() => readLayout({ ...raw, ...patch })).toThrow(/incompatível/)
  raw.fields.endereco.left.y = Infinity
  expect(() => readLayout(raw)).toThrow(/incompatível/)
})
it('as oito linhas cabem nas duas vias e o limite inferior impede corte', () => {
  const ctx = {
    drawImage() {},
    save() {},
    restore() {},
    translate() {},
    rotate() {},
    measureText(s: string) {
      return { width: s.length * 10 }
    },
    fillText() {},
  } as unknown as CanvasRenderingContext2D
  const image = {} as HTMLImageElement
  const form: Record<string, string> = { nome: 'Exemplo', endereco: 'Endereço fictício' }
  expect(medications).toHaveLength(8)
  for (const key of medications) {
    form[key] = 'Exemplo'
    form[key + 'Pos'] = 'Simulação'
  }
  expect(drawSheet(ctx, image, form)).toEqual([])
  const longName = drawSheet(ctx, image, { ...form, nome: 'F'.repeat(200) })
  expect(longName).toEqual(
    ['esquerda', 'direita'].map((side) => ({
      field: 'nome',
      message:
        'Nome excede a largura da via ' +
        side +
        '. Confira a quebra de linha e o tamanho do texto.',
    })),
  )
  const longDirections = drawSheet(ctx, image, { ...form, medicamento1Pos: 'P'.repeat(200) })
  expect(longDirections.map((issue) => issue.field)).toEqual(['medicamento1Pos', 'medicamento1Pos'])
  const withoutName = drawSheet(ctx, image, { ...form, medicamento1: '' })
  expect(withoutName[0].field).toBe('medicamento1')
  const cal = structuredClone(defaults)
  cal.fields.medicamento8.left.y = 95
  expect(drawSheet(ctx, image, form, cal)).toEqual([
    { field: 'medicamento8', message: 'Medicamento 8 ultrapassa o espaço da via esquerda.' },
  ])
})
