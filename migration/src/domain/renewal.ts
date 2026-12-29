// Transcrição dos dados registrados. Adaptado de renewal.js, sem sugestão de tratamento.
import { z } from 'zod'
import { sentence, conductBlocks, decorate } from './clinical/compose'
const requested = [
  'Glifage XR',
  'Sinvastatina',
  'Rosuvastatina',
  'Insulina',
  'Insulina NPH',
  'Clonazepam',
  'Sertralina',
  'Escitalopram',
  'Risperidona',
  'Amitriptilina',
]
const municipal = ['Losartana potássica', 'Ácido fólico', 'Pregabalina']
export const keys = [
  'name',
  'strength',
  'strengthUnit',
  'dose',
  'doseUnit',
  'frequency',
  'route',
  'schedule',
  'result',
  'newRegimen',
  'useType',
] as const
export const drugNames = [...requested, ...municipal]
export const guides = [
  'Uso conforme prescrição médica',
  'Conferência da receita e das doses',
  'Não alterar ou interromper medicamentos por conta própria',
  'Seguimento com a equipe de referência',
  'Como acompanhar o pedido de renovação',
  'Apresentação da receita anterior e da lista de medicamentos em uso',
]
export const outcomes = [
  'Renovado sem alteração',
  'Renovado com alteração',
  'Não renovado',
  'Aguardando avaliação',
]
export const fields = [
  'recordDate',
  'recordSetting',
  'recordProfessional',
  'medicalRequested',
  'medicalDone',
  'renewDoctorTeam',
  'renewPhysician',
  'prescriptionDate',
  'renewAssessment',
  'renewReason',
  'renewComplaints',
  'renewAllergies',
  'renewSource',
  'renewOther',
  'renewGuidance',
  'renewCarePlan',
  'followStatus',
  'followDate',
  'followDetails',
] as const
export type Medicine = Record<(typeof keys)[number], string>
export type Group = 'req' | 'muc'
export type Encounter = Record<(typeof fields)[number], string>
export type Renewal = Encounter & { req: Medicine[]; muc: Medicine[]; guides: string[] }
export function medicine(): Medicine {
  return Object.fromEntries(keys.map((k) => [k, ''])) as Medicine
}
export function blankRenewal(): Renewal {
  const empty = Object.fromEntries(fields.map((k) => [k, ''])) as Encounter
  return { ...empty, req: [medicine()], muc: [medicine()], guides: [] }
}
export function filled(item: Medicine) {
  return keys.some((k) => item[k].trim())
}
export function transfer(item: Medicine, rows: Medicine[]) {
  const copy = { ...item, result: '', newRegimen: '' }
  const key = identity(copy)
  const index = rows.findIndex((row) => identity(row) === key)
  if (index >= 0) return { rows, index, duplicate: true }
  const empty = rows.findIndex((row) => !filled(row))
  const next = rows.slice()
  const target = empty < 0 ? next.length : empty
  next[target] = copy
  return { rows: next, index: target, duplicate: false }
}
function locationOpening(d: Encounter) {
  switch (d.recordSetting) {
    case 'Na unidade':
      return 'Paciente comparece à unidade'
    case 'No domicílio':
      return 'Paciente recebe atendimento no domicílio'
    case 'À beira do leito':
      return 'Paciente recebe atendimento à beira do leito'
    default:
      return 'Paciente recebe atendimento'
  }
}
function parseRecordDate(v: string) {
  return z.iso.date().safeParse(v).success
}
type Row = Medicine & { prefix: string }
function describe(r: Medicine) {
  const units: Record<string, string> = {
    'comprimido(s)': 'cp',
    'cápsula(s)': 'cápsula(s)',
    'gota(s)': 'gota(s)',
  }
  const medicine = [
    r.name,
    r.strength ? r.strength + (r.strengthUnit ? ' ' + r.strengthUnit : '') : '',
  ]
    .filter(Boolean)
    .join(' ')
  const dose = r.dose ? r.dose + ' ' + (units[r.doseUnit] || r.doseUnit || '') : ''
  const frequency = r.frequency ? r.frequency.charAt(0).toLowerCase() + r.frequency.slice(1) : ''
  const timing = /^(à noite|pela manhã|à tarde|ao deitar)$/i.test(frequency)
  const regimen = timing
    ? [dose, frequency].filter(Boolean).join(' ')
    : [dose, frequency].filter(Boolean).join(', ')
  return [medicine, regimen, r.route ? 'via ' + r.route.toLowerCase() : '', r.schedule]
    .filter(Boolean)
    .join(', ')
}
function withUseType(r: Medicine) {
  const usage =
    r.useType === 'Contínuo'
      ? ' (de uso contínuo)'
      : r.useType === 'Não contínuo'
        ? ' (de uso não contínuo)'
        : ''
  return describe(r) + usage
}
// Comparar o esquema inteiro. Apresentações ou horários distintos podem ter decisões distintas.
function normalized(value: string) {
  return value.trim().toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ')
}
function counts(values: string[]) {
  const result = new Map<string, number>()
  for (const value of values) result.set(value, (result.get(value) ?? 0) + 1)
  return result
}
function identity(r: Medicine) {
  return JSON.stringify(
    keys.filter((k) => k !== 'result' && k !== 'newRegimen').map((k) => normalized(r[k])),
  )
}
function rowIssue(r: Row, d: Encounter): [string, string] | null {
  if (!r.name) return [r.prefix + 'name', 'Informe o nome do medicamento nesta linha.']
  if (r.strengthUnit && !r.strength)
    return [r.prefix + 'strength', 'Informe a concentração ou retire sua unidade.']
  if (Boolean(r.dose) !== Boolean(r.doseUnit))
    return [r.prefix + (r.dose ? 'doseUnit' : 'dose'), 'Informe a quantidade e sua unidade.']
  if (r.dose && (!/^\d+(?:[.,]\d+)?$/.test(r.dose) || Number(r.dose.replace(',', '.')) <= 0))
    return [r.prefix + 'dose', 'Informe uma quantidade maior que zero.']
  if (r.name.toLowerCase() === 'insulina')
    return [r.prefix + 'name', 'Especifique o tipo de insulina conforme a receita.']
  if (r.result?.startsWith('Renovado')) {
    if (d.medicalRequested !== 'Sim')
      return [
        'medicalRequested',
        d.medicalRequested === 'Não'
          ? 'Avaliação marcada como não solicitada. Confira a solicitação e o resultado do item.'
          : 'Informe se a avaliação médica foi solicitada.',
      ]
    if (d.medicalDone !== 'Sim')
      return [
        'medicalDone',
        d.medicalDone === 'Não'
          ? 'Avaliação marcada como não realizada. Confira a avaliação e o resultado do item.'
          : 'Informe se a avaliação médica foi realizada.',
      ]
  }
  if (r.result === 'Renovado sem alteração' && (!r.strength || !r.dose || !r.frequency))
    return [
      r.prefix + (!r.strength ? 'strength' : !r.dose ? 'dose' : 'frequency'),
      'Complete concentração, quantidade e frequência conforme a prescrição renovada.',
    ]
  if (r.result === 'Renovado com alteração' && !r.newRegimen)
    return [r.prefix + 'newRegimen', 'Transcreva a prescrição renovada com a alteração realizada.']
  return null
}
function rows(input: Renewal, group: Group) {
  return input[group]
    .map((row, i) => {
      const item = { ...row, prefix: group + '_' + (i + 1) + '_' }
      for (const k of keys) item[k] = item[k].trim()
      if (group === 'muc') item.result = item.newRegimen = ''
      return item
    })
    .filter(filled)
}
export function batchCandidates(data: Renewal) {
  if (data.medicalRequested !== 'Sim' || data.medicalDone !== 'Sim') return []
  const identities = data.req.map(identity)
  const occurrences = counts(identities)
  return data.req.flatMap((item, index) => {
    if (
      !item.name.trim() ||
      item.result ||
      item.newRegimen.trim() ||
      occurrences.get(identities[index]) !== 1
    )
      return []
    const row = { ...item, prefix: 'req_' + (index + 1) + '_' }
    for (const k of keys) row[k] = row[k].trim()
    row.result = 'Renovado sem alteração'
    if (rowIssue(row, data)) return []
    return [{ index, label: index + 1 + '. ' + describe(row) }]
  })
}
export function reviewRenewal(input: Renewal) {
  const d = { ...input }
  for (const field of fields) d[field] = input[field].trim()
  const req = rows(d, 'req'),
    muc = rows(d, 'muc')
  const errors: Record<string, string> = {}
  const started = !!(req.length || muc.length || fields.some((k) => d[k]) || d.guides.length)
  if (!started) return { text: '', errors, started }
  if (!req.length) errors.req_1_name = 'Informe ao menos um medicamento solicitado para renovação.'
  for (const row of [...req, ...muc]) {
    const issue = rowIssue(row, d)
    if (issue) errors[issue[0]] = issue[1]
  }
  const decisions = new Map<string, Row[]>()
  const disputed = new Set<Row>()
  for (const row of req) {
    if (!row.name || !row.result) continue
    const key = identity(row)
    const group = decisions.get(key) ?? []
    group.push(row)
    decisions.set(key, group)
  }
  for (const group of decisions.values()) {
    const outcomes = group.map((row) =>
      row.result === 'Renovado com alteração'
        ? row.result + ': ' + row.newRegimen.replace(/\s+/g, ' ')
        : row.result,
    )
    if (new Set(outcomes).size < 2) continue
    const items = group.map((row) => row.prefix.split('_')[1]).join(', ')
    for (const row of group) {
      disputed.add(row)
      errors[row.prefix + 'result'] =
        'Decisões diferentes para o mesmo esquema. Confira os itens ' + items + '.'
    }
  }
  if (d.renewDoctorTeam && d.medicalRequested !== 'Sim')
    errors.renewDoctorTeam = 'Confira a solicitação de avaliação ou retire a equipe indicada.'
  if (d.renewAssessment && d.medicalDone !== 'Sim')
    errors.renewAssessment = 'Confira a realização da avaliação antes de atribuir a conduta médica.'
  if (d.renewPhysician && d.medicalDone !== 'Sim')
    errors.renewPhysician = 'Confira se houve avaliação ou retire o nome do responsável.'
  if (d.medicalDone === 'Sim' && d.medicalRequested === 'Não')
    errors.medicalRequested = 'Confira a solicitação e a realização da avaliação médica.'
  if (d.prescriptionDate && !req.some((r) => r.result.startsWith('Renovado')))
    errors.prescriptionDate =
      'Indique quais medicamentos foram renovados antes de registrar a data.'
  if (d.prescriptionDate && d.recordDate && d.prescriptionDate > d.recordDate)
    errors.prescriptionDate = 'A prescrição não pode ser posterior ao atendimento.'
  if (d.followStatus === 'Agendado' && !d.followDate)
    errors.followDate = 'Informe a data do retorno agendado.'
  if (d.followDate && !d.followStatus) errors.followStatus = 'Informe a situação do retorno.'
  if (d.followDate && d.recordDate && d.followDate < d.recordDate)
    errors.followDate = 'O retorno não pode anteceder o atendimento.'
  for (const k of ['recordDate', 'prescriptionDate', 'followDate'] as const)
    if (d[k] && !parseRecordDate(d[k])) errors[k] = 'Confira a data.'
  if (!req.length) return { text: '', errors, started }
  const requestedText = req.map(withUseType)
  const p = [locationOpening(d) + ' para solicitar renovação de receituário.']
  if (req.length) p.push(sentence('Medicamentos solicitados: ' + requestedText.join('; ')))
  if (d.renewReason) p.push(sentence('Motivo informado: ' + d.renewReason))
  if (muc.length) p.push(sentence('MUC: ' + muc.map(withUseType).join('; ')))
  if (d.renewSource) p.push(sentence('Fonte das informações: ' + d.renewSource.toLowerCase()))
  if (d.renewComplaints) p.push(sentence('Queixas relatadas: ' + d.renewComplaints))
  if (d.renewAllergies) p.push(sentence('Alergias informadas: ' + d.renewAllergies))
  if (d.renewOther) p.push(sentence(d.renewOther))
  const requests = [],
    medical = [],
    guidance = [],
    followup = [],
    record = []
  if (d.medicalRequested === 'Não')
    requests.push('Avaliação médica não solicitada neste atendimento')
  if (d.medicalRequested === 'Sim')
    requests.push(
      d.renewDoctorTeam === 'Médico da equipe'
        ? 'Solicitada avaliação do médico da equipe'
        : d.renewDoctorTeam === 'Médico de outra equipe por ausência do médico da equipe'
          ? 'Solicitada avaliação de médico de outra equipe devido à ausência do médico da equipe'
          : 'Solicitada avaliação médica',
    )
  const confirmed = d.medicalDone === 'Sim' && d.medicalRequested === 'Sim'
  if (d.medicalDone === 'Sim')
    medical.push(
      'Avaliação médica realizada' + (d.renewPhysician ? ' por ' + d.renewPhysician : ''),
    )
  if (d.medicalDone === 'Não')
    medical.push(
      d.medicalRequested === 'Sim'
        ? 'Avaliação médica ainda não realizada'
        : 'Avaliação médica não realizada',
    )
  if (errors.renewDoctorTeam)
    record.push('Equipe indicada, solicitação a conferir: ' + d.renewDoctorTeam)
  if (errors.renewPhysician)
    record.push('Responsável informado, avaliação a conferir: ' + d.renewPhysician)
  if (errors.renewAssessment)
    record.push('Registro a conferir, avaliação sem confirmação: ' + d.renewAssessment)
  else if (d.renewAssessment)
    medical.push('Registro informado da avaliação/conduta médica: ' + d.renewAssessment)
  const names = counts(req.map((row) => normalized(row.name)))
  for (const r of req) {
    const name =
      names.get(normalized(r.name)) !== 1 ? describe(r) : r.name || 'Medicamento não identificado'
    if (disputed.has(r)) {
      record.push(
        'Item ' +
          r.prefix.split('_')[1] +
          ' · ' +
          name +
          ' · decisão divergente a conferir: ' +
          r.result +
          (r.newRegimen ? ' — ' + r.newRegimen : ''),
      )
      continue
    }
    if (r.result.startsWith('Renovado')) {
      const incomplete = rowIssue(r, d)
      if (!confirmed || incomplete)
        medical.push(
          'Resultado de renovação assinalado para ' +
            name +
            '. ' +
            (!confirmed
              ? d.medicalDone === 'Não'
                ? 'Avaliação médica registrada como não realizada. Confira o resultado informado'
                : d.medicalRequested === 'Não'
                  ? 'Avaliação médica registrada como não solicitada. Confira o resultado informado'
                  : d.medicalDone === 'Sim'
                    ? 'Solicitação da avaliação médica não confirmada ou divergente neste registro'
                    : 'Realização da avaliação médica não confirmada neste registro'
              : 'Dados da prescrição incompletos. Confira o registro antes de confirmar a renovação') +
            (r.newRegimen ? '. Anotação a conferir — ' + r.newRegimen : ''),
        )
      else if (r.result === 'Renovado sem alteração')
        medical.push(
          'Prescrição renovada sem alteração do esquema informado: ' +
            describe(r) +
            (r.newRegimen ? '; ' + r.newRegimen : ''),
        )
      else medical.push('Renovada a prescrição de ' + name + ' com alteração: ' + r.newRegimen)
    } else if (r.result === 'Não renovado')
      medical.push('Não realizada renovação de ' + name + (r.newRegimen ? ': ' + r.newRegimen : ''))
    else if (r.result === 'Aguardando avaliação')
      requests.push(
        'Solicitação de ' +
          name +
          ' aguardando avaliação médica' +
          (r.newRegimen ? ': ' + r.newRegimen : ''),
      )
    else if (r.newRegimen)
      record.push('Anotação sobre ' + name + ' (resultado não informado): ' + r.newRegimen)
  }
  const validDate =
    parseRecordDate(d.prescriptionDate) &&
    (!d.recordDate || (parseRecordDate(d.recordDate) && d.prescriptionDate <= d.recordDate))
  if (d.prescriptionDate)
    medical.push(
      (validDate &&
      confirmed &&
      req.some((r) => r.result.startsWith('Renovado') && !disputed.has(r) && !rowIssue(r, d))
        ? 'Data da prescrição renovada: '
        : 'Data informada para prescrição (a conferir): ') +
        d.prescriptionDate.split('-').reverse().join('/'),
    )
  const guides = d.guides
  if (guides.length)
    guidance.push(
      'Realizadas orientações sobre ' +
        guides.map((x) => x.charAt(0).toLowerCase() + x.slice(1)).join('; '),
    )
  if (d.renewGuidance) guidance.push(d.renewGuidance)
  if (d.renewCarePlan) followup.push('Plano pactuado: ' + d.renewCarePlan)
  p.push(...conductBlocks({ requests, medical, guidance, followup, record }))
  return { text: decorate(p.join('\n\n'), d), errors, started }
}
