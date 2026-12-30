// @vitest-environment node
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { expect, it } from 'vitest'
import { blank, groupsFor, review, type ClinicalData, type ClinicalKind, type Group } from './index'
import * as catalog from './catalog'
const read = (name: string) =>
  readFileSync(new URL('../../../../' + name + '.js', import.meta.url), 'utf8')
const app = read('app')
const baseline = runInNewContext(
  app.slice(app.indexOf('const unique ='), app.indexOf('function toast(')) +
    '\n' +
    read('care') +
    '\n' +
    read('notes') +
    '\n((d,p,partial)=>Care.decorate(Notes.compose(d,p,partial),d,p))',
) as (d: Record<string, unknown>, p: ClinicalKind, partial?: boolean) => string
it('confere as opções e a ordem do catálogo com app.js', () => {
  const names = Object.keys(catalog).filter((k) => k !== 'clinicalCatalog')
  const original = runInNewContext(
    app.slice(app.indexOf('const generalState ='), app.indexOf('const labs =')) +
      '\n({' +
      names.join(',') +
      '})',
  )
  expect(original).toEqual(
    Object.fromEntries(Object.entries(catalog).filter(([k]) => names.includes(k))),
  )
})
for (const kind of ['general', 'has', 'dm', 'both'] as const) {
  const groups = groupsFor(kind)
  function compare(fields: Partial<ClinicalData>) {
    const data = { ...blank(), ...fields }
    const source: Record<string, unknown> = { ...data }
    for (const k of Object.keys(groups) as Group[]) source['c:' + k] = data[k]
    const result = review(kind, data)
    expect(result.errors).toEqual({})
    expect(result.text).toBe(baseline(source, kind))
  }
  it(kind + ' preserva a redação anterior durante a digitação incompleta', () => {
    const data = {
      ...blank(),
      complaint: 'Relato fictício',
      followStatus: 'Agendado',
      carePlan: 'Plano fictício',
    }
    const source: Record<string, unknown> = { ...data }
    for (const k of Object.keys(groups) as Group[]) source['c:' + k] = data[k]
    const result = review(kind, data)
    expect(result.errors.followDate).toBeTruthy()
    expect(result.text).toBe('')
    expect(result.partial).toBe(baseline(source, kind, true))
  })
  it(kind + ' inicia vazio e sem condutas', () => expect(review(kind, blank()).text).toBe(''))
  for (const [key, options] of Object.entries(groups))
    for (const option of options) {
      it(kind + ' · ' + key + ' · ' + option, () => compare({ [key]: [option] }))
    }
  it(kind + ' compara contexto, atribuição, decisão e seguimento completos', () => {
    for (const encounterSetting of ['unit', 'bed', 'neutral', 'home'])
      for (const encounterReason of [
        'default',
        'results',
        'renew',
        'request',
        'complaint',
        'custom',
        'followup',
      ]) {
        compare({
          encounterSetting,
          encounterReason,
          encounterCustom: 'revisão do registro',
          complaint: 'Mãe nega queixas.',
          medicalRequested: 'Sim',
          medicalDone: 'Sim',
          renewDone: 'Sim',
          renewedDetails: 'item fictício',
          referralStatus: 'Planejado',
          referralDetails: 'destino fictício',
          carePlan: 'Rever registro',
          followStatus: 'Agendado',
          followDate: '2027-01-04',
          recordDate: '2026-12-18',
          recordProfessional: 'Profissional fictício',
          otherActions: 'Informação complementar',
        })
      }
  })
  it(kind + ' cruza avaliação, renovação, encaminhamento e acompanhamento', () => {
    let comparisons = 0
    for (const medicalRequested of ['', 'Sim', 'Não'])
      for (const medicalDone of ['', 'Sim', 'Não'])
        for (const renewDone of ['', 'Sim', 'Não'])
          for (const referralStatus of [
            '',
            'Planejado',
            'Realizado',
            'Solicitado',
            'Não realizado',
          ])
            for (const followStatus of ['', 'Agendado', 'Orientado']) {
              const fields = {
                complaint: 'Relato fictício',
                medicalRequested,
                medicalDone,
                renewDone,
                referralStatus,
                followStatus,
                followDate: followStatus === 'Agendado' ? '2027-01-02' : '',
                renewedDetails: renewDone === 'Sim' ? 'Item fictício' : '',
                recordDate: '2026-12-20',
              }
              if (
                (medicalRequested === 'Não' && medicalDone === 'Sim') ||
                (renewDone === 'Sim' && medicalDone !== 'Sim')
              ) {
                const result = review(kind, { ...blank(), ...fields })
                expect(result.text).toBe('')
                expect(Object.keys(result.errors).length).toBeGreaterThan(0)
              } else compare(fields)
              comparisons++
            }
    expect(comparisons).toBe(405)
  })
  it(kind + ' mantém pedido separado de avaliação realizada', () =>
    compare({ medicalRequested: 'Sim', medicalDone: 'Não', renewDone: 'Não' }),
  )
}
it('HAS separa a pressão do diário dos sinais vitais e das ações da consulta', () => {
  const data = {
    ...blank(),
    diaryPa: '118 / 76',
    diaryPaDate: '2026-12-01',
    recordDate: '2026-12-03',
  }
  const result = review('has', data)
  expect(result.text).toContain('Diário de pressão de 01/12/2026: PA 118/76 mmHg.')
  expect(result.text).not.toMatch(/sinais vitais|aferição|revisadas/i)
  const both = review('has', { ...data, pa: '126/80' })
  expect(both.text).toContain('Sinais vitais: PA 126/80 mmHg.')
  expect(both.text).toContain('Diário de pressão de 01/12/2026: PA 118/76 mmHg.')
  expect(review('dm', data).text).toBe('')
})
it('mantém o diário na prévia e pede correção de valores ou datas incompatíveis', () => {
  const data = { ...blank(), diaryPa: '123/80', recordDate: '2026-11-30' }
  expect(review('has', data).text).toContain('Diário de pressão: PA 123/80 mmHg.')
  for (const diaryPaDate of ['2026-11-31', '2026-12-01']) {
    const pending = review('has', { ...data, diaryPaDate })
    expect(pending.errors.diaryPaDate).toBeTruthy()
    expect(pending.text).toBe('')
    expect(pending.partial).toContain('Registros apresentados: PA do diário · mmHg: 123/80')
  }
  const dateOnly = review('has', { ...blank(), diaryPaDate: '2026-11-01' })
  expect(dateOnly.errors.diaryPa).toBeTruthy()
  expect(dateOnly.partial).toContain('2026-11-01')
  expect(review('has', { ...data, diaryPa: '123/' }).errors.diaryPa).toBeTruthy()
  const partial = review('has', { ...data, followDate: '2026-12-12' })
  expect(partial.partial).toContain('PA do diário')
})
it('DM identifica cada laudo separadamente sem deduzir aferição ou avaliação dos pés', () => {
  const data = {
    ...blank(),
    reportGlucose: '99',
    reportGlucoseDate: '2026-11-01',
    reportA1c: '6,2',
    reportA1cDate: '2026-11-10',
  }
  const result = review('dm', data)
  expect(result.text).toContain('Laudo de 01/11/2026: glicemia 99 mg/dL.')
  expect(result.text).toContain('Laudo de 10/11/2026: HbA1c 6,2%.')
  expect(result.text).not.toMatch(/HGT|aferição|pés|revisados|solicitados/i)
  expect(review('has', data).text).toBe('')
  const combined = review('both', {
    ...data,
    diaryPa: '105/70',
    hgt: '99',
    actions: ['Avaliação dos pés realizada'],
  })
  expect(combined.text).toMatch(
    /HGT 99 mg\/dL.*Diário de pressão: PA 105\/70 mmHg.*Laudo de 01\/11\/2026: glicemia 99 mg\/dL.*Realizada avaliação dos pés/s,
  )
  expect(review('dm', { ...data, reportA1c: '101' }).errors.reportA1c).toBeTruthy()
  expect(review('dm', { ...data, reportGlucose: 'abc' }).errors.reportGlucose).toBeTruthy()
  const invalid = review('dm', { ...data, recordDate: '2026-11-05' })
  expect(invalid.errors.reportA1cDate).toBeTruthy()
  expect(invalid.errors.reportGlucoseDate).toBeUndefined()
  expect(invalid.partial).toContain('6,2')
  expect(invalid.text).toBe('')
})
it('compara a composição completa das medidas e da administração', () => {
  const d = { pa: '120/80', fc: '80', hgt: '100' }
  const data = {
    adherence: 'Parcial',
    adherenceBarriers: 'Acesso relatado',
    weight: '60,5',
    bmi: '22',
    a1c: '6,0',
    glic: '91',
    ...d,
  }
  for (const kind of ['general', 'both'] as const) {
    const values =
      kind === 'general'
        ? {
            ...d,
            fr: '20',
            spo: '97',
            temp: '36,5',
            pain: '0',
            actions: ['Medicação administrada'],
            adminDrug: 'Fictício',
            adminDose: 'unidade simulada',
            adminTime: '10:00',
            adminRoute: 'simulada',
            observations: 'Registro fictício',
          }
        : {
            ...data,
            actions: ['Avaliação dos pés realizada'],
            guides: ['Inspeção dos pés'],
            exams: ['Hemograma', 'HbA1c'],
          }
    const input = { ...blank(), ...values }
    expect(review(kind, input).text).toBe(
      baseline(
        { ...input, 'c:actions': input.actions, 'c:guides': input.guides, 'c:exams': input.exams },
        kind,
      ),
    )
  }
})
it.each([
  ['fictícia', 'simulada', 'dose fictícia, via simulada'],
  ['dose fictícia', 'via simulada', 'dose fictícia, via simulada'],
  ['Dose: fictícia', 'VIA: simulada', 'Dose: fictícia, VIA: simulada'],
  ['doseamento fictício', 'ViaX', 'dose doseamento fictício, via ViaX'],
])('conserva o registro sem duplicar o rótulo em %s e %s', (adminDose, adminRoute, trecho) => {
  const input = {
    ...blank(),
    actions: ['Medicação administrada'],
    adminDrug: 'Item simulado',
    adminDose,
    adminRoute,
    adminTime: '10:00',
  }
  const s = review('general', input)
  expect(s.errors).toEqual({})
  expect(s.text).toContain('Medicação administrada: Item simulado, ' + trecho + ', às 10:00.')
  expect(s.text).not.toContain('prescrita')
})
it('ignora valores inativos, duplicatas e campos de outro módulo', () => {
  const result = review('has', {
    ...blank(),
    actions: ['Avaliação dos pés realizada'],
    hgt: '120',
    adminDrug: 'inativo',
    renewedDetails: 'inativo',
    exams: ['EAS', 'EAS'],
  })
  expect(result.text).toBe(
    'Paciente em consulta para acompanhamento da hipertensão arterial.\n\nSolicitações e encaminhamentos: Solicitados exames: EAS.',
  )
})
const problems: Partial<ClinicalData>[] = [
  { complaint: 'dor', state: ['Sem queixas no momento'] },
  { state: ['Deambulando', 'Restrito ao leito'] },
  { pa: '120' },
  { pain: '11' },
  { spo: '101' },
  { temp: '1,2,3' },
  { followStatus: 'Agendado' },
  { followDate: '2026-12-01', followStatus: 'Agendado', recordDate: '2026-12-02' },
  { recordDate: '2026-02-30' },
  { medicalDone: 'Sim', medicalRequested: 'Não' },
  { renewDone: 'Sim' },
  { actions: ['Medicação administrada'], adminDrug: 'Fictício' },
  { referralStatus: 'Planejado', actions: ['Encaminhamento realizado'] },
  { encounterReason: 'custom', encounterCustom: '...' },
]
it.each(problems)('impede fechamento em caso de conflito %j', (fields) => {
  const result = review('general', { ...blank(), observations: 'exemplo', ...fields })
  expect(Object.keys(result.errors).length).toBeGreaterThan(0)
  expect(result.text).toBe('')
})
