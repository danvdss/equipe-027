// @vitest-environment node
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { it, expect } from 'vitest'
import {
  medicine,
  blankRenewal,
  reviewRenewal,
  keys,
  outcomes,
  transfer,
  guides,
  type Renewal,
} from './renewal'
import { mergeText } from './merge'
const read = (name: string) =>
  readFileSync(new URL('../../../' + name + '.js', import.meta.url), 'utf8')
const source = read('app')
const legacy = runInNewContext(
  source.slice(source.indexOf('const unique ='), source.indexOf('function toast(')) +
    '\n' +
    read('care') +
    '\n' +
    read('renewal') +
    '\n(d=>Care.decorate(Renewal.compose(d),d,"renewal"))',
  { parseRecordDate: (v: string) => !!v },
) as (data: Record<string, unknown>) => string
function baseline(data: Renewal) {
  const raw: Record<string, unknown> = { ...data, 'c:renewGuides': data.guides }
  for (const group of ['req', 'muc'] as const)
    data[group].forEach((row, i) => {
      for (const k of keys) raw[group + '_' + (i + 1) + '_' + k] = row[k]
    })
  return legacy(raw)
}
const sample = {
  ...medicine(),
  name: 'Item simulado',
  strength: '1',
  strengthUnit: 'mg',
  dose: '1',
  doseUnit: 'comprimido(s)',
  frequency: 'À noite',
  useType: 'Contínuo',
}
for (const result of ['', ...outcomes])
  for (const recordSetting of ['', 'Na unidade', 'No domicílio', 'À beira do leito']) {
    it('equivalência de renovação · ' + result + ' · ' + recordSetting, () => {
      const data = {
        ...blankRenewal(),
        recordSetting,
        req: [
          { ...sample, result, newRegimen: 'Nota de teste' },
          { ...sample, dose: '2', result: 'Não renovado' },
        ],
        muc: [sample],
        medicalRequested: 'Sim',
        medicalDone: 'Sim',
        renewDoctorTeam: 'Médico da equipe',
        renewAssessment: 'Registro fictício',
        recordDate: '2026-12-19',
        prescriptionDate: result.startsWith('Renovado') ? '2026-12-18' : '',
        guides,
        renewCarePlan: 'Rever registro',
        followStatus: 'Agendado',
        followDate: '2027-01-19',
      }
      expect(reviewRenewal(data)).toMatchObject({ text: baseline(data), errors: {} })
    })
  }
it('sem solicitação não inventa atendimento nem confunde MUC', () => {
  expect(reviewRenewal(blankRenewal()).started).toBe(false)
  expect(reviewRenewal({ ...blankRenewal(), muc: [sample] }).text).toBe('')
})
it.each([
  { dose: '0' },
  { doseUnit: '' },
  { name: 'Insulina' },
  { strength: '' },
  { frequency: '' },
  { name: '' },
])('bloqueia linha incompleta %j', (changes) => {
  const result = reviewRenewal({
    ...blankRenewal(),
    medicalRequested: 'Sim',
    medicalDone: 'Sim',
    req: [{ ...sample, result: 'Renovado sem alteração', ...changes }],
  })
  expect(Object.keys(result.errors)).not.toHaveLength(0)
  expect(result.text).not.toContain('Prescrição renovada sem alteração')
})
it('não duplica nem transfere o desfecho entre listas', () => {
  const item = { ...sample, result: 'Não renovado', newRegimen: 'motivo' }
  expect(transfer(item, [medicine()]).rows).toEqual([sample])
  expect(transfer(sample, [item]).rows).toEqual([item])
})
it('não confirma prescrição posterior ao atendimento', () => {
  const out = reviewRenewal({
    ...blankRenewal(),
    req: [{ ...sample, result: 'Renovado sem alteração' }],
    medicalRequested: 'Sim',
    medicalDone: 'Sim',
    prescriptionDate: '2026-12-20',
    recordDate: '2026-12-19',
  })
  expect(out.errors.prescriptionDate).toBeTruthy()
  expect(out.text).not.toContain('Data da prescrição renovada:')
})
it('mescla preservando espaços, quebras e ordem dos acréscimos', () => {
  expect(
    mergeText('  A  \n \n\nB', 'um\n\ndois\n\ntrês', { 0: '1', 1: 'append', 2: 'append' }).value,
  ).toBe('  A  \n \n\num\n\ndois\n\ntrês')
  expect(mergeText('A', 'B\n\nC', { 0: '0', 1: '0' }).error).toBeTruthy()
  expect(mergeText('A', 'B', { 0: '2' }).error).toBeTruthy()
})
