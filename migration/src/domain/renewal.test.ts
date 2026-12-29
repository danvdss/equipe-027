// @vitest-environment node
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { it, expect } from 'vitest'
import {
  medicine,
  blankRenewal,
  batchCandidates,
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
      // O cliente antigo omitia o tipo de uso na MUC. Conferir a única diferença intencional.
      const expected = baseline(data).replace(/(MUC: [^\n]+)\.(?=\n|$)/, '$1 (de uso contínuo).')
      expect(reviewRenewal(data)).toMatchObject({ text: expected, errors: {} })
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
it('respeita a decisão anterior e distingue frequências na transferência', () => {
  const decided = { ...sample, result: 'Não renovado', newRegimen: 'Nota anterior' }
  const item = { ...sample, name: '  ITEM   SIMULADO ' }
  expect(transfer(item, [decided])).toEqual({ rows: [decided], index: 0, duplicate: true })
  expect(transfer({ ...decided, frequency: 'Outro horário' }, [decided]).rows).toEqual([
    decided,
    { ...sample, frequency: 'Outro horário' },
  ])
})
it('distingue avaliação não realizada de avaliação sem registro', () => {
  const d = {
    ...blankRenewal(),
    medicalRequested: 'Sim',
    req: [{ ...sample, result: 'Renovado sem alteração' }],
  }
  expect(reviewRenewal(d).errors.medicalDone).toContain('se a avaliação médica foi realizada')
  const denied = reviewRenewal({ ...d, medicalDone: 'Não' })
  expect(denied.errors.medicalDone).toContain('não realizada')
  expect(denied.text).toContain('Resultado de renovação assinalado para Item simulado')
  expect(denied.text).not.toMatch(/renovado sem alteração|Prescrição renovada/i)
})
it('localiza a etapa médica ausente mesmo com realização registrada', () => {
  const d = {
    ...blankRenewal(),
    medicalDone: 'Sim',
    req: [{ ...sample, result: 'Renovado sem alteração' }],
  }
  expect(reviewRenewal(d).errors.medicalRequested).toBeTruthy()
  expect(batchCandidates(d)).toEqual([])
})
it('preserva a ordem e o texto anterior em uma lista extensa', () => {
  const d = {
    ...blankRenewal(),
    req: Array.from({ length: 12 }, (_, i) => ({
      ...sample,
      name: 'Item fictício ' + i,
      result: 'Não renovado',
    })),
  }
  expect(reviewRenewal(d).text).toBe(baseline(d))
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
it('preserva nomes a conferir sem afirmar avaliação e mantém tipo de uso separado', () => {
  const d = {
    ...blankRenewal(),
    req: [sample],
    muc: [{ ...sample, useType: 'Não contínuo' }],
    renewPhysician: 'Nome de teste',
    renewDoctorTeam: 'Médico da equipe',
  }
  const r = reviewRenewal(d)
  expect(r.errors).toHaveProperty('renewPhysician')
  expect(r.errors).toHaveProperty('renewDoctorTeam')
  expect(r.text).toContain('Nome de teste')
  expect(r.text).toMatch(/MUC: .*de uso não contínuo/)
  expect(r.text).not.toContain('Avaliação médica realizada')
})
it('decisões incompatíveis sobre o mesmo esquema não confirmam a renovação ou sua data', () => {
  const d = {
    ...blankRenewal(),
    medicalRequested: 'Sim',
    medicalDone: 'Sim',
    prescriptionDate: '2026-12-20',
    req: [
      { ...sample, result: 'Renovado sem alteração' },
      { ...sample, name: ' item simulado ', result: 'Não renovado' },
    ],
  }
  const r = reviewRenewal(d)
  expect(r.errors.req_2_result).toBeTruthy()
  const triple = reviewRenewal({ ...d, req: [d.req[0], d.req[0], d.req[1]] })
  for (const i of [1, 2, 3]) expect(triple.errors['req_' + i + '_result']).toBeTruthy()
  expect(triple.text).not.toContain('Prescrição renovada sem alteração')
  expect(batchCandidates({ ...d, req: [sample, sample] })).toEqual([])
  expect(r.text).not.toMatch(
    /Prescrição renovada sem alteração|Data da prescrição renovada|Não realizada renovação de/,
  )
  expect(r.text).toMatch(/decisão divergente/)
  d.req[1].frequency = 'Pela manhã'
  expect(reviewRenewal(d).errors).toEqual({})
})

it('mantém a conduta sem atribuição médica até a confirmação e confere novas prescrições divergentes', () => {
  const draft = { ...blankRenewal(), req: [sample], renewAssessment: 'Nota de teste' }
  const review = reviewRenewal(draft)
  expect(review.errors.renewAssessment).toBeTruthy()
  expect(review.text).toContain('avaliação sem confirmação: Nota de teste')
  expect(review.text).not.toContain('Registro informado da avaliação/conduta médica')
  const r = reviewRenewal({
    ...draft,
    medicalRequested: 'Sim',
    medicalDone: 'Sim',
    req: ['Texto A', 'Texto B'].map((newRegimen) => ({
      ...sample,
      result: 'Renovado com alteração',
      newRegimen,
    })),
  })
  expect(r.errors.req_1_result).toBeTruthy()
  expect(r.text).not.toContain('Renovada a prescrição de')
  expect(r.text).toContain('Texto A')
  expect(r.text).toContain('Texto B')
})
