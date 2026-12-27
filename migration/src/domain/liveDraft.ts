import { sentence } from './clinical/compose'
import { presentedLabels } from './clinical/presented'
import { Narrative } from './specialty/engines/narrative'
import type { ClinicalData } from './clinical'
import type { Renewal } from './renewal'
import type { Section, Values } from './specialty'

export type Conflict = { keys: string[]; values?: string[]; message: string }

// Prévia transitória. Não substituir a saída validada dos motores por estes trechos.
export function partialSections(data: Values, sections: Section[]) {
  const parts: string[] = []
  for (const { title, fields } of sections) {
    const lines: string[] = []
    for (const f of fields) {
      const raw = data[f.key]
      if (Array.isArray(raw)) {
        if (f.value && raw.includes(f.value)) lines.push(sentence(f.value))
        continue
      }
      if (!raw?.trim() || f.value) continue
      const value = f.options?.find(([k]) => k === raw)?.[1] ?? raw
      lines.push(sentence(Narrative.field(f.key, f.title, value, data)))
    }
    if (lines.length) parts.push(title + ': ' + lines.join(' '))
  }
  return parts.join('\n\n')
}
function block(title: string, values: Values, labels: Record<string, string>) {
  const rows = Object.entries(labels).flatMap(([key, label]) => {
    const value = values[key]
    if (!value?.length) return []
    return [sentence(label + ': ' + (Array.isArray(value) ? value.join(', ') : value))]
  })
  return rows.length ? title + ': ' + rows.join(' ') : ''
}
export function clinicalDraft(data: ClinicalData, measures: Record<string, string>) {
  return [
    block('Atendimento', data, {
      recordDate: 'Data',
      recordProfessional: 'Profissional',
      encounterCustom: 'Motivo',
      complaint: 'Queixa relatada',
      state: 'Estado geral',
    }),
    block('Avaliação', data, {
      ...measures,
      evaluation: 'Observações',
      observations: 'Observações adicionais',
      adherence: 'Adesão',
      adherenceBarriers: 'Barreiras relatadas',
    }),
    block('Registros apresentados', data, presentedLabels),
    block('Registro', data, {
      actions: 'Ações assinaladas',
      adminDrug: 'Medicação',
      adminDose: 'Dose',
      adminRoute: 'Via',
      adminTime: 'Horário',
      adminNotes: 'Observações da administração',
      guides: 'Orientações',
      examFlag: 'Exames',
      exams: 'Exames solicitados',
      otherExams: 'Outros exames',
      returns: 'Retorno',
    }),
    block('Avaliação médica', data, {
      medicalRequested: 'Solicitada',
      medicalDone: 'Realizada',
      renewDone: 'Renovação informada',
      renewedDetails: 'Detalhes da renovação',
      referralStatus: 'Encaminhamento',
      referralDetails: 'Detalhes do encaminhamento',
    }),
    block('Seguimento', data, {
      followStatus: 'Retorno',
      followDate: 'Data de retorno',
      followDetails: 'Detalhes',
      carePlan: 'Plano pactuado',
      otherActions: 'Outras condutas',
    }),
  ]
    .filter(Boolean)
    .join('\n\n')
}
export function renewalDraft(data: Renewal) {
  const { req, muc, ...visit } = data
  const labels = {
    name: 'Medicamento',
    strength: 'Apresentação',
    strengthUnit: 'Unidade',
    dose: 'Quantidade',
    doseUnit: 'Unidade da quantidade',
    frequency: 'Frequência',
    route: 'Via',
    schedule: 'Horários',
    useType: 'Uso',
  }
  return [
    ...req.map((item, i) =>
      block('Solicitação ' + (i + 1), item, {
        ...labels,
        result: 'Resultado informado',
        newRegimen: 'Observações',
      }),
    ),
    ...muc.map((item, i) => block('Medicamento em uso ' + (i + 1), item, labels)),
    block('Atendimento', visit, {
      recordDate: 'Data',
      recordSetting: 'Local',
      recordProfessional: 'Profissional',
      medicalRequested: 'Avaliação solicitada',
      medicalDone: 'Avaliação realizada',
      renewDoctorTeam: 'Médico solicitado',
      renewPhysician: 'Médico responsável',
      prescriptionDate: 'Data da prescrição',
      renewAssessment: 'Avaliação',
      renewReason: 'Motivo',
      renewComplaints: 'Queixas',
      renewAllergies: 'Alergias informadas',
      renewSource: 'Fonte',
      renewOther: 'Outras informações',
      guides: 'Orientações',
      renewGuidance: 'Outras orientações',
      renewCarePlan: 'Plano pactuado',
      followStatus: 'Retorno',
      followDate: 'Data de retorno',
      followDetails: 'Detalhes',
    }),
  ]
    .filter(Boolean)
    .join('\n\n')
}
