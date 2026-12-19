// @vitest-environment node
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { expect, it } from 'vitest'
import { collectionIndexes, composeDetails, organisms, urineFields, type Details } from './details'

// O código da origem é executado somente neste teste. O adaptador de Care.error
// mantém a mensagem da validação sem exigir controles HTML.
const source = readFileSync(new URL('../../../lab-details.js', import.meta.url), 'utf8')
const legacy: {
  compose: (fields: Details, partial?: boolean) => string[]
  organisms: typeof organisms
  urineFields: typeof urineFields
} = runInNewContext(
  source.replace('return { form, compose }', 'return { form, compose, organisms, urineFields }') +
    '\nLabDetails',
  {
    Care: {
      error: (_key: string, message: string) => {
        throw new Error(message)
      },
    },
  },
)

it('mantém o catálogo do laudo e suas opções na ordem original', () => {
  expect(organisms).toEqual(legacy.organisms)
  expect(urineFields).toEqual(legacy.urineFields)
  expect(organisms).toHaveLength(6)
  expect(urineFields).toHaveLength(20)
})

it('reproduz cada campo e valor de EAS e cada forma de EPF sem inferir normalidade', () => {
  expect(composeDetails({})).toEqual([])
  expect(composeDetails({ urine_blood: ' ', epfNotes: '  ', urineMethod: '\t' })).toEqual([])
  for (const [key, , choices] of legacy.urineFields) {
    for (const value of [...choices, '0', ' 5–10/campo ']) {
      const details = { ['urine_' + key]: value }
      expect(composeDetails(details)).toEqual(legacy.compose(details))
    }
  }
  for (const [key] of legacy.organisms) {
    for (const value of [
      'Presente conforme laudo',
      'Cistos',
      'Trofozoítos',
      'Cistos e trofozoítos',
    ]) {
      const details = { epfStatus: 'Achados presentes', ['epf_' + key]: value }
      expect(composeDetails(details)).toEqual(legacy.compose(details))
    }
  }
})

it('preserva a nomenclatura, as datas, o método e os valores literais dos dois laudos', () => {
  const fields: Details = {
    date: '2026-12-01',
    epfDate: '2026-12-01',
    urineDate: '2026-12-02',
    epfMethod: 'Método A',
    epfSamples: '2 amostras',
    epfStatus: 'Achados presentes',
    epf_histolytica: 'Cistos',
    epfNotes: 'Amostra A',
    epfOther: 'Texto fictício',
    urineMethod: 'Jato médio',
    urine_leukocytes: '5–10/campo',
    urine_rbc: '0/campo',
    urineNotes: 'Texto livre.',
  }
  for (const partial of [false, true]) {
    expect(composeDetails(fields, partial)).toEqual(legacy.compose(fields, partial))
  }
  const [epf, eas] = composeDetails(fields)
  expect(epf).toContain('Entamoeba histolytica/dispar: Cistos')
  expect(epf).not.toContain('coleta')
  expect(eas).toContain('coleta 02/12/2026')
  expect(eas).toContain('Hemácias: 0/campo')
})

it('compõe coletas adicionais de EAS e EPF com datas próprias e sem alterar a transcrição', () => {
  const fields: Details = {
    date: '2026-12-01',
    epfStatus: 'Achados presentes',
    epf_giardia: 'Cistos',
    epf2Date: '2026-12-03',
    epf2Status: 'Achados presentes',
    epf2_giardia: 'Trofozoítos',
    urine_blood: 'Ausente',
    urine2Date: '2026-12-02',
    urine2_blood: 'Traços',
  }
  expect(composeDetails(fields)).toEqual([
    'EPF: Achados presentes; Giardia duodenalis (G. lamblia): Cistos',
    'EPF (coleta 03/12/2026): Achados presentes; Giardia duodenalis (G. lamblia): Trofozoítos',
    'EAS: Sangue / hemoglobina: Ausente',
    'EAS (coleta 02/12/2026): Sangue / hemoglobina: Traços',
  ])
  expect(collectionIndexes(fields, 'EAS')).toEqual([0, 1])
  expect(collectionIndexes(fields, 'EPF')).toEqual([0, 1])
})

it('exige data própria e datas distintas para coletas estruturadas adicionais', () => {
  const base: Details = {
    date: '2026-12-01',
    urine_blood: 'Ausente',
    urine2_blood: 'Traços',
  }
  expect(() => composeDetails(base)).toThrow('data própria para a coleta adicional de EAS')
  expect(() => composeDetails({ ...base, urine2Date: '2026-12-01' })).toThrow(
    'datas distintas para as coletas de EAS',
  )
  expect(composeDetails({ ...base, urine2Date: '2026-12-02' })).toHaveLength(2)
})

const invalid: Details[] = [
  { epfStatus: 'Não encontrados na amostra examinada', epf_giardia: 'Cistos' },
  { epfStatus: 'Não encontrados na amostra examinada', epfOther: 'Achado fictício' },
  { epfStatus: 'Achados presentes', epfOther: ' ', epfNotes: 'Amostra B' },
  { epfMethod: 'Método A' },
  { epfDate: '2026-12-01', date: '2026-12-01' },
  { epfSamples: '2 amostras' },
  { urineMethod: 'Jato médio' },
  { urineDate: '2026-12-01' },
]
it.each(invalid)('permite apenas prévia e preserva a mensagem de validação em %j', (fields) => {
  expect(composeDetails(fields, true)).toEqual(legacy.compose(fields, true))
  let message = ''
  try {
    legacy.compose(fields)
  } catch (error) {
    if (error instanceof Error) message = error.message
  }
  expect(message).not.toBe('')
  expect(() => composeDetails(fields)).toThrow(new Error(message))
})
