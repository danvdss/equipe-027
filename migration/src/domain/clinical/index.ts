import { clinicalDraft, type Conflict } from '../liveDraft'
import { z } from 'zod'
import { clinicalCatalog, generalState, evaluation, returns } from './catalog'
import { compose } from './compose'
import { presented } from './presented'

export type ClinicalKind = 'general' | 'has' | 'dm' | 'both'
export const measures = {
  pa: 'PA · mmHg',
  fc: 'FC · bpm',
  fr: 'FR · irpm',
  spo: 'SpO₂ · %',
  temp: 'T · °C',
  hgt: 'HGT · mg/dL',
  pain: 'Dor · /10',
  glic: 'Glicemia · mg/dL',
  a1c: 'HbA1c · %',
  weight: 'Peso · kg',
  bmi: 'IMC',
}
export function measureKeys(kind: ClinicalKind): (keyof typeof measures)[] {
  if (kind === 'general') return ['pa', 'fc', 'fr', 'spo', 'temp', 'hgt', 'pain']
  return (Object.keys(measures) as (keyof typeof measures)[]).filter((k) =>
    [
      'weight',
      'bmi',
      ...(kind === 'dm' ? [] : ['pa', 'fc']),
      ...(kind === 'has' ? [] : ['glic', 'hgt', 'a1c']),
    ].includes(k),
  )
}
export const choices = {
  encounterSetting: ['neutral', 'unit', 'home', 'bed'],
  encounterReason: ['default', 'renew', 'results', 'request', 'complaint', 'followup', 'custom'],
  adherence: ['Boa', 'Parcial', 'Baixa'],
  medicalRequested: ['Sim', 'Não'],
  renewDone: ['Sim', 'Não'],
  medicalDone: ['Sim', 'Não'],
  referralStatus: ['Realizado', 'Solicitado', 'Planejado', 'Não realizado'],
  followStatus: ['Orientado', 'Agendado'],
} as const
const textKeys = [
  ...presented.flatMap(({ key, date }) => [key, date]),
  'complaint',
  'observations',
  'otherExams',
  'encounterCustom',
  'adminDrug',
  'adminDose',
  'adminRoute',
  'adminTime',
  'adminNotes',
  'adherenceBarriers',
  'referralDetails',
  'otherActions',
  'carePlan',
  'recordProfessional',
  'renewedDetails',
  'recordDate',
  'followDetails',
  'followDate',
] as const
export type TextKey = (typeof textKeys)[number] | keyof typeof measures | keyof typeof choices
export type Group = 'state' | 'evaluation' | 'actions' | 'guides' | 'exams' | 'examFlag' | 'returns'
export type ClinicalData = Record<TextKey, string> & Record<Group, string[]>
export const examFlag = 'Exames laboratoriais solicitados'
export function blank(): ClinicalData {
  const text = Object.fromEntries(
    [...textKeys, ...Object.keys(measures), ...Object.keys(choices)].map((key) => [key, '']),
  ) as Record<TextKey, string>
  return {
    ...text,
    encounterReason: 'default',
    encounterSetting: 'neutral',
    state: [],
    evaluation: [],
    actions: [],
    guides: [],
    exams: [],
    examFlag: [],
    returns: [],
  }
}
export function groupsFor(kind: ClinicalKind): Record<Group, string[]> {
  const general = kind === 'general'
  return {
    ...clinicalCatalog(kind),
    state: general ? generalState : [],
    evaluation: general ? evaluation : [],
    returns: general ? [] : returns,
    examFlag: general ? [] : [examFlag],
  }
}
const decimal = z.string().regex(/^\d+(?:[.,]\d+)?$/)
const pressure = z.string().regex(/^\d{1,3}\/\d{1,3}$/)
export function review(kind: ClinicalKind, input: ClinicalData) {
  const d = blank()
  const errors: Partial<Record<keyof ClinicalData, string>> = {}
  const options = groupsFor(kind)
  for (const k of Object.keys(options) as Group[])
    d[k] = options[k].filter((v) => input[k].includes(v))
  for (const k of textKeys) d[k] = input[k].trim()
  for (const k of Object.keys(choices) as (keyof typeof choices)[]) {
    const value = input[k]
    if (value && !(choices[k] as readonly string[]).includes(value))
      errors[k] = 'Confira a opção selecionada.'
    else if (value) d[k] = value
  }
  if (kind === 'general') {
    d.adherence = d.adherenceBarriers = d.otherExams = ''
  } else d.observations = ''
  for (const { key, date, name, dateLabel, kind: module } of presented) {
    if (kind !== 'both' && kind !== module) {
      d[key] = d[date] = ''
      continue
    }
    if (key === 'diaryPa') {
      d[key] = d[key].replace(/\s+/g, '')
      if (d[key] && !pressure.safeParse(d[key]).success)
        errors[key] = 'Informe a PA do diário no formato 120/80.'
    } else if (d[key] && !decimal.safeParse(d[key]).success)
      errors[key] = 'Confira o valor de ' + name + ' no laudo.'
    else if (key === 'reportA1c' && Number(d[key].replace(',', '.')) > 100)
      errors[key] = 'Informe a HbA1c do laudo entre 0 e 100%.'
    if (!d[date]) continue
    if (!d[key]) errors[key] = 'Informe o valor de ' + name + ' ou retire a data correspondente.'
    if (!z.iso.date().safeParse(d[date]).success) errors[date] = dateLabel + ' inválida.'
    else if (d.recordDate && d[date] > d.recordDate)
      errors[date] = dateLabel + ' posterior ao atendimento.'
  }
  if (!d.actions.includes('Medicação administrada'))
    d.adminDrug = d.adminDose = d.adminRoute = d.adminTime = d.adminNotes = ''
  if (d.encounterReason !== 'custom') d.encounterCustom = ''
  else if (!d.encounterCustom.replace(/[.\s]+$/, ''))
    errors.encounterCustom = 'Informe o motivo do atendimento.'
  for (const k of measureKeys(kind)) {
    const value = input[k].trim()
    if (!value) continue
    d[k] = value
    if (k === 'pa') {
      d.pa = value.replace(/\s+/g, '')
      if (!pressure.safeParse(d.pa).success) errors.pa = 'Informe a pressão no formato 120/80.'
    } else if (!decimal.safeParse(value).success)
      errors[k] = 'Use apenas números e um separador decimal.'
    else if (
      ['a1c', 'spo', 'pain'].includes(k) &&
      Number(value.replace(',', '.')) > (k === 'pain' ? 10 : 100)
    )
      errors[k] = k === 'pain' ? 'Use a escala de 0 a 10.' : 'Informe um percentual de 0 a 100.'
  }
  for (const key of ['recordDate', 'followDate'] as const)
    if (d[key] && !z.iso.date().safeParse(d[key]).success) errors[key] = 'Confira a data.'
  if (d.followStatus === 'Agendado' && !d.followDate)
    errors.followDate = 'Informe a data do retorno agendado.'
  if (d.followDate && !d.followStatus) errors.followStatus = 'Informe a situação do retorno.'
  if (d.followDate && d.recordDate && d.followDate < d.recordDate)
    errors.followDate = 'O retorno não pode anteceder o atendimento.'
  if (d.adminDrug && !d.adminDose) errors.adminDose = 'Registre a dose da medicação administrada.'
  if (d.renewDone !== 'Sim') d.renewedDetails = ''
  if (d.renewDone === 'Sim' && d.medicalDone !== 'Sim')
    errors.medicalDone = 'Confirme a avaliação médica realizada antes de registrar a renovação.'
  if (d.medicalRequested === 'Não' && d.medicalDone === 'Sim')
    errors.medicalRequested = 'Confira a solicitação e a realização da avaliação médica.'
  if (
    d.referralStatus &&
    d.referralStatus !== 'Realizado' &&
    [...d.actions, ...d.returns].includes('Encaminhamento realizado')
  )
    errors.referralStatus = 'Confira as situações incompatíveis do encaminhamento.'
  if (
    d.state.includes('Sem queixas no momento') &&
    (d.complaint ||
      d.state.includes('Queixa principal') ||
      d.evaluation.some((x) => ['Refere queixas', 'Apresenta queixa'].includes(x)))
  )
    errors.complaint = 'Confira a queixa e a opção “Sem queixas no momento”.'
  if (d.state.includes('Bom estado geral') && d.state.includes('Regular estado geral'))
    errors.state = 'Selecione apenas um estado geral.'
  if (d.state.includes('Deambulando') && d.state.includes('Restrito ao leito'))
    errors.state = 'Confira a mobilidade registrada.'
  const conflicts: Conflict[] = []
  if (errors.complaint)
    conflicts.push({
      message: errors.complaint,
      keys: ['complaint', 'state', 'evaluation'],
      values: ['Sem queixas no momento', 'Queixa principal', 'Refere queixas', 'Apresenta queixa'],
    })
  for (const pair of [
    ['Bom estado geral', 'Regular estado geral'],
    ['Deambulando', 'Restrito ao leito'],
  ]) {
    if (pair.every((v) => d.state.includes(v)))
      conflicts.push({ message: 'Confira as opções incompatíveis.', keys: ['state'], values: pair })
  }
  if (errors.referralStatus)
    conflicts.push({
      message: errors.referralStatus,
      keys: ['referralStatus', 'actions', 'returns'],
      values: ['Encaminhamento realizado'],
    })
  const pending = Object.keys(errors).length > 0
  // Uma decisão não confirmada ou uma data sem situação não pode desaparecer da prévia.
  const fallback =
    presented.some(({ key, date }) => errors[key] || errors[date]) ||
    errors.encounterCustom ||
    errors.encounterReason ||
    errors.encounterSetting ||
    (d.renewDone === 'Sim' && (errors.medicalDone || errors.medicalRequested)) ||
    (d.followDate && !d.followStatus)
  const narrative = fallback ? '' : compose(d, kind)

  return {
    errors,
    conflicts,
    text: pending ? '' : narrative,
    partial: pending ? narrative || clinicalDraft(d, measures) : '',
  }
}
