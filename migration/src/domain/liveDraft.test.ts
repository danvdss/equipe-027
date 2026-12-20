import { it, expect } from 'vitest'
import { blank, review } from './clinical'
import { blankRenewal, medicine, reviewRenewal } from './renewal'
import { renewalDraft } from './liveDraft'
import { reviewSpecialty } from './specialty'
it('mantém a prévia parcial separada da saída final e ignora dados ocultos', () => {
  const input = {
    ...blank(),
    complaint: 'Registro de exemplo',
    pa: '12/',
    adminDrug: 'Campo oculto',
  }
  const r = review('general', input)
  expect(r.text).toBe('')
  expect(r.partial).toContain('Registro de exemplo')
  expect(r.partial).toContain('12/')
  expect(r.partial).not.toContain('Campo oculto')
  expect(review('general', { ...input, pa: '120/80' }).partial).toBe('')
})
it('não perde informações durante uma pendência de pré-natal', () => {
  const d = reviewSpecialty('prenatal', {
    igMethod: 'dum',
    visitDate: '2026-01-01',
    dum: '2026-02-01',
    physicalOther: 'Exemplo de registro',
  })
  expect(d.errors).not.toEqual({})
  expect(d.partial).toContain('Exemplo de registro')
})
it('mantém MUC na prévia sem declarar uma solicitação de renovação', () => {
  const d = { ...blankRenewal(), muc: [{ ...medicine(), name: 'Item fictício' }] }
  expect(reviewRenewal(d).text).toBe('')
  expect(renewalDraft(d)).toContain('Medicamento em uso 1')
  expect(renewalDraft(d)).not.toContain('Solicitação')
})
