// @vitest-environment node
import { blankVisit, composeVisit, guides, visitErrors } from './labVisit'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { expect, it } from 'vitest'
import {
  catalog,
  parseExam,
  searchExams,
  composeLab,
  splitResult,
  type Exam,
  type ExamResult,
} from './exams'

// O código legado é lido somente no teste. Não entra no aplicativo nem depende de sessão.
const read = (name: string) =>
  readFileSync(new URL('../../../' + name + '.js', import.meta.url), 'utf8')
function section(name: string, start: string, end: string) {
  const source = read(name)
  const from = source.indexOf(start),
    to = source.indexOf(end, from)
  if (from < 0 || to < 0) throw Error('Revisar a extração de ' + start + ' no legado ' + name)
  return source.slice(from, to)
}
interface Legacy {
  catalog: Exam[]
  entries: (Exam & { terms: string[] })[]
  parse: (
    query: string,
    usage?: Record<string, number>,
  ) => { hits: { entry: Exam; rank: number }[]; value?: string }
  compose: (input: Record<string, unknown>) => string
  split: (
    entry: { field: boolean; unit: { value: string } },
    text: string,
  ) => { value: string; unit: string; structured: boolean }
}
const legacy: Legacy = runInNewContext(
  [
    read('care'),
    read('lab-details'),
    read('quickexam-search'),
    section('app', 'const labs =', 'const esc ='),
    section('enhancements', 'const definitions', 'const memory='),
    section('app', 'const sentence =', 'function toast'),
    section('app', 'const labModeGuidance', 'function labForm'),
    section('app', 'function composeBody', 'async function generate'),
    section('quickexam', 'function split(entry', 'function highlight'),
    `
 const catalog=labs.flatMap(([group,keys])=>keys.map(key=>({
   group,key,title:definitions[key]?.label||examNames[key]||key,
   unit:definitions[key]?.unit||(percent.has(key)?"%":"")
 })))
 const index=QuickExamSearch.index([
  ...catalog,
  ${section('quickexam', '{ key: "Hemograma",', '    ]);')}
 ])
 const entries=index
 ;({catalog,entries,parse:(query,usage)=>QuickExamSearch.parse(index,query,usage),compose:d=>composeBody(d,"lab",true),split})
 `,
  ].join('\n'),
)

it('mantém os 91 campos individuais, títulos, grupos e unidades iniciais', () => {
  expect(catalog).toHaveLength(91)
  expect(catalog).toEqual(legacy.catalog)
  for (const exam of legacy.catalog) expect(searchExams(exam.key)[0]).toEqual(exam)
})
it('reproduz o ranking, os empates e a separação de números do nome e do resultado', () => {
  // Inclui os três atalhos para grupos.
  const keys = new Set(legacy.entries.map((exam) => exam.key))
  expect(keys.size).toBe(94)
  const queries = new Set(
    legacy.entries.flatMap((entry) => [
      entry.group,
      ...entry.terms,
      ...entry.terms.map((term) => term + ' 7,2'),
      ...entry.terms.map((term) => term.slice(0, 4)),
    ]),
  )
  expect(queries.size).toBeGreaterThanOrEqual(352)
  for (const query of [
    ...queries,
    ...legacy.catalog.flatMap((exam) => [exam.key, exam.title]),
    'hemo',
    'tireoide',
    'glicada',
    'glicada 7,2',
    'a1c',
    'creatininna',
    'T4 livre 1,2',
    'vitamina b12 0',
    'creat <0.02 mg/dL',
    'sodio',
    'AST',
    'alt',
    '25 oh vitamina d',
    'ácido fólico',
    'triglicerides',
    '',
    'indisponível',
  ]) {
    const typed = parseExam(query)
    const old = legacy.parse(query)
    const hits = old.hits.filter((hit) => keys.has(hit.entry.key))
    expect(
      typed.hits.map((exam) => exam.key),
      query,
    ).toEqual(hits.map((hit) => hit.entry.key))
    expect(typed.value, query).toBe(old.value)
    expect(typed.ambiguous, query).toBe(hits.length > 1 && hits[0].rank === hits[1].rank)
  }
})
it('prioriza frequência apenas em empate e mantém a escolha explícita', () => {
  const usage = { HbA1c: 100, Hb: 1 }
  for (const query of ['hemo', 'Hemoglobina', 'glicada']) {
    const typed = parseExam(query, usage)
    const hits = legacy
      .parse(query, usage)
      .hits.filter((hit) => legacy.entries.some((exam) => exam.key === hit.entry.key))
    expect(typed.hits.map((exam) => exam.key)).toEqual(hits.map((hit) => hit.entry.key))
  }
  expect(parseExam('hemo', usage).ambiguous).toBe(true)
  expect(parseExam('Hemoglobina', usage).hits[0].key).toBe('Hb')
})
it('separa comparadores, texto e conflito de unidade sem converter medidas', () => {
  for (const exam of catalog) {
    for (const text of ['7,2', '7.2%', '0', '≤ 2', '>0.01 mg/dL', '-3 mmol/L', 'não detectado']) {
      expect(splitResult(exam, text)).toMatchObject(
        legacy.split({ field: true, unit: { value: exam.unit } }, text),
      )
    }
  }
  expect(splitResult(searchExams('Cr')[0], '1 g/L').conflict).toBe(true)
})
it('compõe a avaliação na ordem documental do legado, mesmo com inclusão inversa', () => {
  const results: ExamResult[] = []
  const fields: Record<string, string> = { labMode: 'avaliacao', date: '2026-01-05' }
  const meta: Record<string, object> = {}
  for (const [i, exam] of [...catalog].reverse().entries()) {
    const value = ['0', '7,2', '<0.02', 'não detectado', '5%'][i % 5]
    const details = {
      unit: exam.unit,
      date: i % 4 ? '' : '2026-01-02',
      note: i % 5 ? '' : 'transcrição fictícia',
    }
    results.push({ exam, value, ...details })
    fields['lab:' + exam.key] = value
    meta[exam.key] = details
  }
  fields.labRecordMeta = JSON.stringify(meta)
  expect(composeLab(results, fields.date, true)).toBe(legacy.compose(fields))
})
it('não presume atendimento por data, observação, unidade ou campos em branco', () => {
  expect(composeLab([])).toBe('')
  expect(composeLab([], '2026-01-01')).toBe('')
  const blank = catalog.map((exam) => ({
    exam,
    unit: exam.unit,
    value: '   ',
    date: '2026-01-02',
    note: 'nota isolada',
  }))
  expect(composeLab(blank, '2026-01-01')).toBe('')
  expect(composeLab([...blank, { exam: catalog[0], value: '0', unit: 'g/dL' }], '', true)).toBe(
    legacy.compose({
      labMode: 'avaliacao',
      'lab:Hb': '0',
      labRecordMeta: JSON.stringify({ Hb: { unit: 'g/dL' } }),
    }),
  )
})
it('preserva coletas adicionais em ordem de inclusão', () => {
  const exam = searchExams('glicada')[0]
  const first = { exam, value: '7,2', unit: '%' }
  const fields = { labMode: 'avaliacao', 'lab:HbA1c': '7,2' }
  expect(composeLab([first])).toBe('LAB (data não informada): HbA1c 7,2%.')
  expect(composeLab([first], '', true)).toBe(legacy.compose(fields))
  expect(
    composeLab([first, { ...first, value: '0', date: '2026-01-02' }], '2026-01-01', true),
  ).toBe(
    legacy.compose({
      ...fields,
      date: '2026-01-01',
      'extraName:1': 'HbA1c',
      'extraDate:1': '2026-01-02',
      'extraValue:1': '0',
      'extraUnit:1': '%',
    }),
  )
})
for (const mode of ['request', 'evaluation'] as const) {
  for (const location of ['Na unidade', 'No domicílio', 'À beira do leito', '']) {
    it('compara motivo, encaminhamento e condutas para ' + mode + ' ' + location, () => {
      const visit = {
        ...blankVisit(),
        location,
        reason: 'Outro motivo',
        other: 'Motivo fictício',
        referral: 'Solicitada',
        guides: [guides[mode][0]],
        conduct: 'Conduta fictícia',
      }
      const input =
        mode === 'request'
          ? { mode, mentioned: 'Glicemia', ordered: 'Creatinina' }
          : { mode, lab: '', findings: 'Achado simulado' }
      const result = composeVisit(input, visit, true)
      const expected = legacy.compose({
        labMode: mode === 'request' ? 'solicitacao' : 'avaliacao',
        recordSetting: location,
        labReason: visit.reason,
        labOtherReason: visit.other,
        labMedicalAssessment: visit.referral,
        labEvaluationReferral: visit.referral,
        labRequestedExams: 'Glicemia',
        labOrdered: 'Creatinina',
        labFindings: 'Achado simulado',
        'c:labGuides': visit.guides,
        labConduct: visit.conduct,
      })
      expect(result).toBe(expected)
    })
  }
}
it('não presume pedido, execução ou encaminhamento e exclui condutas de outra ficha', () => {
  const input = { mode: 'request' as const, mentioned: 'TSH', ordered: '' }
  expect(composeVisit(input, { ...blankVisit(), guides: guides.evaluation }, false)).toBe(
    'Exames mencionados: TSH.',
  )
  expect(composeVisit({ ...input, mentioned: '' }, blankVisit(), false)).toBe('')
  expect(
    composeVisit(
      { mode: 'evaluation', findings: '', lab: '' },
      { ...blankVisit(), guides: guides.request },
      false,
    ),
  ).toBe('')
})

it('cruza modalidade, local, motivo, avaliação médica e orientações com o legado', () => {
  let comparisons = 0
  for (const mode of ['request', 'evaluation'] as const)
    for (const location of ['Na unidade', 'No domicílio', 'À beira do leito', ''])
      for (const reason of ['', 'Rotina', 'Outro motivo'])
        for (const referral of ['', 'Solicitada', 'Não solicitada'])
          for (const selected of [
            [],
            [guides.common[0]],
            [guides[mode][0]],
            [guides.common[1], guides[mode][1]],
          ]) {
            const visit = {
              location,
              reason,
              other: 'Cenário fictício',
              referral,
              guides: selected,
              conduct: 'Rever anotação',
            }
            const input =
              mode === 'request'
                ? { mode, mentioned: 'Glicemia', ordered: 'TSH' }
                : {
                    mode,
                    lab: composeLab([{ exam: searchExams('glicada')[0], value: '0', unit: '%' }]),
                    findings: 'Exemplo',
                  }
            const expected = legacy.compose({
              labMode: mode === 'request' ? 'solicitacao' : 'avaliacao',
              recordSetting: location,
              labReason: reason,
              labOtherReason: visit.other,
              labMedicalAssessment: mode === 'request' ? referral : 'Solicitada',
              labEvaluationReferral: mode === 'evaluation' ? referral : 'Não solicitada',
              labRequestedExams: 'Glicemia',
              labOrdered: 'TSH',
              labFindings: 'Exemplo',
              'lab:HbA1c': '0',
              'c:labGuides': selected,
              labConduct: visit.conduct,
            })
            expect(composeVisit(input, visit, true), JSON.stringify({ mode, visit })).toBe(expected)
            comparisons++
          }
  expect(comparisons).toBe(288)
})

it('motivo condicional não bloqueia nem vaza com a confirmação desmarcada', () => {
  const visit = { ...blankVisit(), reason: 'Outro motivo', other: '   ' }
  expect(visitErrors(visit, true)).toHaveProperty('v_other')
  expect(visitErrors(visit, false)).toEqual({})
  const input = { mode: 'evaluation' as const, lab: '', findings: 'Nota fictícia' }
  expect(composeVisit(input, { ...visit, other: 'Oculto' }, false)).toBe(
    'Achados documentados: Nota fictícia.',
  )
  expect(composeVisit(input, { ...visit, other: 'Oculto', reason: 'Rotina' }, true)).not.toContain(
    'Oculto',
  )
})
