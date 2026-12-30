// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { blank, review, type ClinicalKind } from './clinical'
import { catalog, composeLab } from './exams'
import { blankVisit, composeVisit, visitErrors } from './labVisit'
import { reviewOT } from './ot'
import { blankRenewal, fields, keys, medicine, reviewRenewal } from './renewal'
import { reviewSpecialty, type Kind, type Values } from './specialty'

type Scenario = {
  id: string
  module: ClinicalKind | Kind | 'lab' | 'renewal' | 'occupational'
  data: Values
  expected: string
  forbidden: string[]
  finalError?: string
}

const cases: Scenario[] = JSON.parse(
  readFileSync(
    new URL('../../../docs/tcr/fase-2/corpus-inicial.json', import.meta.url),
    'utf8',
  ).replace(/^\uFEFF/, ''),
)

// Converte nomes e linhas da referência para os campos que a pessoa vê na ficha.
function render({ module, data }: Scenario) {
  const get = (key: string) => {
    const value = data[key]
    return typeof value === 'string' ? value : ''
  }
  switch (module) {
    case 'general':
    case 'has':
    case 'dm':
    case 'both': {
      const actions = data['c:actions']
      return review(module, { ...blank(), ...data, actions: Array.isArray(actions) ? actions : [] })
    }
    case 'occupational':
      return reviewOT(data)
    case 'renewal': {
      const form = blankRenewal()
      for (const field of fields) form[field] = get(field)
      form.req = [1, 2].map((index) => {
        const row = medicine()
        for (const key of keys) row[key] = get('req_' + index + '_' + key)
        return row
      })
      return reviewRenewal(form)
    }
    case 'lab': {
      const request = get('labMode') === 'solicitacao'
      const visit = {
        ...blankVisit(),
        location: get('recordSetting'),
        referral: get(request ? 'labMedicalAssessment' : 'labEvaluationReferral'),
      }
      const exam = catalog.find((item) => item.key === 'Hb')!
      const input = request
        ? {
            mode: 'request' as const,
            mentioned: get('labRequestedExams'),
            ordered: get('labOrdered'),
          }
        : {
            mode: 'evaluation' as const,
            lab: composeLab([{ exam, value: get('lab:Hb'), unit: '' }], get('date')),
            findings: '',
          }
      // O cliente anterior presumia a solicitação. No React ela exige confirmação explícita.
      expect(composeVisit(input, visit, false)).not.toContain('Paciente recebe atendimento')
      return { text: composeVisit(input, visit, true), errors: visitErrors(visit, true) }
    }
    case 'prenatal': {
      // A descrição só existe na ficha quando se escolhe "Refere queixas".
      if (!data.pnComplaint) return reviewSpecialty(module, data)
      expect(reviewSpecialty(module, data).text).not.toContain(data.pnComplaint)
      expect(reviewSpecialty(module, { ...data, complaintStatus: 'none' }).text).not.toContain(
        data.pnComplaint,
      )
      return reviewSpecialty(module, { ...data, complaintStatus: 'yes' })
    }
    default:
      return reviewSpecialty(module, data)
  }
}

it.each(cases)('confronta o registro fictício $id com o texto de referência', (scenario) => {
  const output = render(scenario)
  const draft = 'partial' in output ? output.partial : ''
  for (const fragment of scenario.forbidden)
    expect((output.text + '\n' + draft).toLowerCase(), scenario.id).not.toContain(
      fragment.toLowerCase(),
    )
  if (scenario.id === 'DIU-001') {
    // Selecionar apenas a modalidade não cria um atendimento.
    expect(scenario.finalError).toBeTruthy()
    expect(output.text).toBe('')
    expect(draft).toBe('')
  } else if (scenario.id === 'IMP-002') {
    // A data do retorno do exemplo antigo não comprova a data de inserção.
    expect(output.text).toBe('')
    expect(output.errors).toMatchObject({
      insertionDate: expect.stringMatching(/data da inserção/i),
    })
    expect(draft).toContain('Inserção agendada')
    expect(draft).not.toMatch(/inserção agendada: 30\/12\/2026/i)
  } else {
    expect(output.text).toBe(scenario.expected)
    // A data de coleta é validada pela tela de exames. Conferir o bloqueio em LAB-AVA-002 no navegador.
    if (scenario.finalError) {
      expect(scenario.id).toBe('LAB-AVA-002')
      expect(output.text).toContain('data não informada')
    }
    expect(output.errors).toEqual({})
  }
})
