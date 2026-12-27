import { scalar, selections } from './values'
import type { Values as Data } from '../index'
import { Care } from './care'

import { Notes } from './notes'

import { PrenatalExams } from './prenatalExams'

import { sentence, join } from './format'

const DAY = 86400000

const assays = [
  'HIV',
  'Sífilis',
  'Toxoplasmose IgM',
  'Toxoplasmose IgG',
  'HBsAg',
  'Anti-HCV',
  'HTLV',
]

const present = (v: string) => String(v ?? '').trim() !== ''

const list = selections

const fmt = (v: string) => v.split('-').reverse().join('/')

function dateDay(value: string, label = 'data') {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) throw Error('Informe uma ' + label + ' válida.')
  const n = Date.parse(value + 'T00:00:00Z')
  if (!Number.isFinite(n) || new Date(n).toISOString().slice(0, 10) !== value)
    throw Error('Confira a ' + label + '.')
  return n / DAY
}

function age(d: Data) {
  const method = d.igMethod || 'dum'
  if (method === 'none') return null
  let days
  if (method === 'dum') {
    if (!present(scalar(d, 'dum'))) return null
    days = dateDay(scalar(d, 'visitDate'), 'data da consulta') - dateDay(scalar(d, 'dum'), 'DUM')
    if (days < 0) throw Error('A DUM não pode ser posterior à consulta.')
  } else if (method === 'usg') {
    const fields = ['usgDate', 'usgWeeks', 'usgDays']
    const missing = fields.filter((key) => !present(scalar(d, key)))
    if (missing.length === fields.length) return null
    if (missing.length)
      throw Object.assign(Error('Complete a data e a idade da USG em semanas e dias.'), {
        field: missing[0],
      })
    const invalidWeeks = !/^\d+$/.test(scalar(d, 'usgWeeks'))
    if (invalidWeeks || !/^\d+$/.test(scalar(d, 'usgDays')) || Number(d.usgDays) > 6)
      throw Object.assign(Error('Na USG, informe semanas inteiras e dias entre 0 e 6.'), {
        field: invalidWeeks ? 'usgWeeks' : 'usgDays',
      })
    const elapsed =
      dateDay(scalar(d, 'visitDate'), 'data da consulta') -
      dateDay(scalar(d, 'usgDate'), 'data da USG')
    if (elapsed < 0)
      throw Object.assign(Error('A USG não pode ser posterior à consulta.'), { field: 'usgDate' })
    days = Number(d.usgWeeks) * 7 + Number(d.usgDays) + elapsed
  } else throw Error('Selecione DUM ou USG para o cálculo.')
  if (days > 45 * 7 + 6)
    throw Error('Idade calculada acima de 45 semanas. Confira as datas e a idade da USG.')
  return { weeks: Math.floor(days / 7), days: days % 7, method, total: days }
}

function compose(d: Data, partial = false) {
  const p = []
  let a
  try {
    a = age(d)
  } catch (e) {
    if (!partial) throw e
    p.push(
      'Referência de datação a conferir: ' +
        [
          ['dum', 'DUM'],
          ['usgDate', 'Data da USG'],
          ['usgWeeks', 'Semanas na USG'],
          ['usgDays', 'Dias na USG'],
        ]
          .filter(([k]) => present(scalar(d, k)))
          .map(([k, l]) => l + ': ' + d[k])
          .join('; ') +
        '.',
    )
  }

  if (a) {
    const reference =
      a.method === 'dum'
        ? `DUM ${fmt(scalar(d, 'dum'))}`
        : `USG de ${fmt(scalar(d, 'usgDate'))}, com ${scalar(d, 'usgWeeks')} semana${Number(scalar(d, 'usgWeeks')) === 1 ? '' : 's'} e ${scalar(d, 'usgDays')} dia${Number(scalar(d, 'usgDays')) === 1 ? '' : 's'} no exame`
    p.push(
      `Idade gestacional de ${a.weeks} semana${a.weeks === 1 ? '' : 's'} e ${a.days} dia${a.days === 1 ? '' : 's'} em ${fmt(scalar(d, 'visitDate'))}, calculada pela ${reference}.`,
    )
  }
  if (d.complaintStatus === 'none') p.push('Gestante sem queixas no momento.')
  if (scalar(d, 'complaintStatus') === 'yes' || present(scalar(d, 'pnComplaint')))
    p.push(
      present(scalar(d, 'pnComplaint'))
        ? Notes.complaintText(scalar(d, 'pnComplaint'), 'Gestante refere: ')
        : 'Gestante refere queixas.',
    )
  if (d.medicineUse === 'no') p.push('Gestante nega uso de medicamentos.')
  if (d.medicineUse === 'yes') {
    const used = [
      ...list(d, 'pnUsing'),
      ...(present(scalar(d, 'medicineOther')) ? [scalar(d, 'medicineOther')] : []),
    ]
    p.push(
      used.length ? sentence('Em uso de ' + join(used)) : 'Gestante refere uso de medicamentos.',
    )
  }
  const physical = []
  if (present(scalar(d, 'au'))) physical.push('altura uterina ' + scalar(d, 'au') + ' cm')
  if (present(scalar(d, 'presentation')))
    physical.push('apresentação fetal ' + scalar(d, 'presentation').toLowerCase())
  if (present(scalar(d, 'bcf'))) physical.push('BCF ' + scalar(d, 'bcf') + ' bpm')
  if (present(scalar(d, 'pnPa'))) physical.push('PA ' + scalar(d, 'pnPa') + ' mmHg')
  if (present(scalar(d, 'pnWeight'))) physical.push('peso ' + scalar(d, 'pnWeight') + ' kg')
  if (present(scalar(d, 'physicalOther'))) physical.push(scalar(d, 'physicalOther'))
  if (physical.length) p.push(sentence('Exame físico: ' + physical.join('; ')))
  else if (list(d, 'pnPhysical').length) p.push('Exame físico realizado.')

  for (const n of [1, 3]) {
    const prefix = 'protege' + n,
      status = scalar(d, prefix + 'Status')
    if (!present(status)) continue
    const states: Record<string, string> = {
      not: 'não coletado',
      requested: 'coleta solicitada',
      collected: 'coletado',
      pending: 'coletado, aguardando resultados',
      available: 'resultados disponíveis',
    }
    if (!partial && !states[status]) throw Error('Confira a situação do Protege.')
    const date = scalar(d, prefix + 'Date')
    let dateText = ''
    if (present(date) && ['collected', 'pending', 'available'].includes(status)) {
      try {
        const day = dateDay(date, 'data da coleta do Protege')
        if (
          present(scalar(d, 'visitDate')) &&
          day > dateDay(scalar(d, 'visitDate'), 'data da consulta')
        )
          throw Error('A coleta do Protege não pode ser posterior à consulta.')
        dateText = ' (coleta em ' + fmt(date) + ')'
      } catch (error) {
        if (!partial) throw error
        dateText = ' (data de coleta a conferir: ' + fmt(date) + ')'
      }
    }
    let s = `Protege do ${n}º trimestre: ${states[status] || status}${dateText}`
    if (status === 'available') {
      const results = assays.flatMap((name, i) =>
        present(scalar(d, prefix + 'Result' + i))
          ? [name + ': ' + scalar(d, prefix + 'Result' + i)]
          : [],
      )
      if (present(scalar(d, prefix + 'Other'))) results.push(scalar(d, prefix + 'Other'))
      if (results.length) s += '; ' + results.join(' | ')
    }
    p.push(sentence(s))
  }
  const examText = PrenatalExams.compose(d)
  if (examText) p.push(examText)
  const performed = [],
    requests = [],
    medical = [],
    guidance = [],
    followup: string[] = [],
    record = []
  const renewed = [
    ...list(d, 'pnRenew'),
    ...(present(scalar(d, 'renewOther')) ? [scalar(d, 'renewOther')] : []),
  ]
  const exams = list(d, 'pnExams')
  if (exams.length) requests.push('Solicitados exames referentes ao ' + join(exams))
  if (present(scalar(d, 'pnExamOther')))
    requests.push('Exames solicitados: ' + scalar(d, 'pnExamOther'))
  const renewal = Care.renewalParts(d, renewed)
  requests.push(...renewal.requests)
  medical.push(...renewal.medical)
  const selected = list(d, 'pnProcedures')
  const referral = Care.referralText(d, selected.includes('Encaminhamento realizado'))
  if (referral) (scalar(d, 'referralStatus') === 'Planejado' ? followup : requests).push(referral)
  if (
    d.referralStatus &&
    d.referralStatus !== 'Realizado' &&
    selected.includes('Encaminhamento realizado')
  )
    record.push('Encaminhamento também assinalado como realizado; situações divergentes a conferir')
  for (const item of selected) {
    if (
      [
        'Consulta de enfermagem realizada',
        'Caderneta da gestante atualizada',
        'Resultados de exames avaliados',
      ].includes(item)
    )
      performed.push(item)
    else if (item === 'Acompanhamento pré-natal mantido')
      followup.push('Mantido acompanhamento pré-natal')
    else if (item === 'Avaliação médica solicitada' && d.medicalRequested !== 'Sim')
      requests.push(item)
  }
  const guides = list(d, 'pnGuides')
  if (guides.length)
    guidance.push('Realizadas orientações sobre ' + join(guides.map((v) => v.toLowerCase())))
  if (present(scalar(d, 'pnOther'))) record.push(scalar(d, 'pnOther'))
  if (present(scalar(d, 'pnCarePlan'))) followup.push('Plano pactuado: ' + scalar(d, 'pnCarePlan'))
  if (d.returnStatus === 'scheduled') {
    if (!partial && present(scalar(d, 'returnTime')) && !present(scalar(d, 'returnDate')))
      throw Error('Informe a data da próxima consulta junto ao horário.')
    if (!partial && present(scalar(d, 'returnDate'))) {
      const date = dateDay(scalar(d, 'returnDate'), 'data de retorno')
      if (
        present(scalar(d, 'visitDate')) &&
        date < dateDay(scalar(d, 'visitDate'), 'data da consulta')
      )
        throw Error('O retorno não pode ser anterior à consulta.')
    }
    followup.push(
      'Próxima consulta agendada' +
        (present(scalar(d, 'returnDate')) ? ' para ' + fmt(scalar(d, 'returnDate')) : '') +
        (present(scalar(d, 'returnTime')) ? ' às ' + scalar(d, 'returnTime') : '') +
        (present(scalar(d, 'returnWith')) ? ' com ' + scalar(d, 'returnWith').toLowerCase() : '') +
        '.',
    )
  } else if (d.returnStatus === 'advised')
    guidance.push('Orientado agendamento da próxima consulta de pré-natal.')
  p.push(...Care.conductBlocks({ performed, requests, medical, guidance, followup, record }))
  if (!p.length) throw Error('Preencha ou selecione ao menos uma informação do pré-natal.')
  return [Notes.opening(d, 'prenatal'), ...p].join('\n\n')
}

export const Prenatal = { age, compose }
