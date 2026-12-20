import { Care } from './care.js'

import { Notes } from './notes.js'

import { PrenatalExams } from './prenatalExams.js'

import { sentence, join } from './format.js'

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

const present = (v) => String(v ?? '').trim() !== ''

const list = (d, k) => (Array.isArray(d['c:' + k]) ? d['c:' + k] : [])

const fmt = (v) => v.split('-').reverse().join('/')

function dateDay(value, label = 'data') {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) throw Error('Informe uma ' + label + ' válida.')
  const n = Date.parse(value + 'T00:00:00Z')
  if (!Number.isFinite(n) || new Date(n).toISOString().slice(0, 10) !== value)
    throw Error('Confira a ' + label + '.')
  return n / DAY
}

function age(d) {
  const method = d.igMethod || 'dum'
  if (method === 'none') return null
  let days
  if (method === 'dum') {
    if (!present(d.dum)) return null
    days = dateDay(d.visitDate, 'data da consulta') - dateDay(d.dum, 'DUM')
    if (days < 0) throw Error('A DUM não pode ser posterior à consulta.')
  } else if (method === 'usg') {
    if (![d.usgDate, d.usgWeeks].some(present)) return null
    if (!present(d.usgDate) || !present(d.usgWeeks) || !present(d.usgDays))
      throw Error('Complete a data e a idade da USG em semanas e dias.')
    if (!/^\d+$/.test(d.usgWeeks) || !/^\d+$/.test(d.usgDays) || Number(d.usgDays) > 6)
      throw Error('Na USG, informe semanas inteiras e dias entre 0 e 6.')
    const elapsed = dateDay(d.visitDate, 'data da consulta') - dateDay(d.usgDate, 'data da USG')
    if (elapsed < 0) throw Error('A USG não pode ser posterior à consulta.')
    days = Number(d.usgWeeks) * 7 + Number(d.usgDays) + elapsed
  } else throw Error('Selecione DUM ou USG para o cálculo.')
  if (days > 45 * 7 + 6)
    throw Error('Idade calculada acima de 45 semanas. Confira as datas e a idade da USG.')
  return { weeks: Math.floor(days / 7), days: days % 7, method, total: days }
}

function compose(d, partial = false) {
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
          .filter(([k]) => present(d[k]))
          .map(([k, l]) => l + ': ' + d[k])
          .join('; ') +
        '.',
    )
  }

  if (a) {
    let reference =
      a.method === 'dum'
        ? `DUM ${fmt(d.dum)}`
        : `USG de ${fmt(d.usgDate)}, com ${d.usgWeeks} semana${Number(d.usgWeeks) === 1 ? '' : 's'} e ${d.usgDays} dia${Number(d.usgDays) === 1 ? '' : 's'} no exame`
    p.push(
      `Idade gestacional de ${a.weeks} semana${a.weeks === 1 ? '' : 's'} e ${a.days} dia${a.days === 1 ? '' : 's'} em ${fmt(d.visitDate)}, calculada pela ${reference}.`,
    )
  }
  if (d.complaintStatus === 'none') p.push('Gestante sem queixas no momento.')
  if (d.complaintStatus === 'yes' || present(d.pnComplaint))
    p.push(
      present(d.pnComplaint)
        ? Notes.complaintText(d.pnComplaint, 'Gestante refere: ')
        : 'Gestante refere queixas.',
    )
  if (d.medicineUse === 'no') p.push('Gestante nega uso de medicamentos.')
  if (d.medicineUse === 'yes') {
    const used = [...list(d, 'pnUsing'), ...(present(d.medicineOther) ? [d.medicineOther] : [])]
    p.push(
      used.length ? sentence('Em uso de ' + join(used)) : 'Gestante refere uso de medicamentos.',
    )
  }
  const physical = []
  if (present(d.au)) physical.push('altura uterina ' + d.au + ' cm')
  if (present(d.presentation)) physical.push('apresentação fetal ' + d.presentation.toLowerCase())
  if (present(d.bcf)) physical.push('BCF ' + d.bcf + ' bpm')
  if (present(d.pnPa)) physical.push('PA ' + d.pnPa + ' mmHg')
  if (present(d.pnWeight)) physical.push('peso ' + d.pnWeight + ' kg')
  if (present(d.physicalOther)) physical.push(d.physicalOther)
  if (physical.length) p.push(sentence('Exame físico: ' + physical.join('; ')))
  else if (list(d, 'pnPhysical').length) p.push('Exame físico realizado.')

  for (const n of [1, 3]) {
    const prefix = 'protege' + n,
      status = d[prefix + 'Status']
    if (!present(status)) continue
    const states = {
      not: 'não coletado',
      requested: 'coleta solicitada',
      collected: 'coletado',
      pending: 'coletado, aguardando resultados',
      available: 'resultados disponíveis',
    }
    if (!partial && !states[status]) throw Error('Confira a situação do Protege.')
    const date = d[prefix + 'Date']
    let dateText = ''
    if (present(date) && ['collected', 'pending', 'available'].includes(status)) {
      try {
        const day = dateDay(date, 'data da coleta do Protege')
        if (present(d.visitDate) && day > dateDay(d.visitDate, 'data da consulta'))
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
        present(d[prefix + 'Result' + i]) ? [name + ': ' + d[prefix + 'Result' + i]] : [],
      )
      if (present(d[prefix + 'Other'])) results.push(d[prefix + 'Other'])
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
    followup = [],
    record = []
  const renewed = [...list(d, 'pnRenew'), ...(present(d.renewOther) ? [d.renewOther] : [])]
  const exams = list(d, 'pnExams')
  if (exams.length) requests.push('Solicitados exames referentes ao ' + join(exams))
  if (present(d.pnExamOther)) requests.push('Exames solicitados: ' + d.pnExamOther)
  const renewal = Care.renewalParts(d, renewed)
  requests.push(...renewal.requests)
  medical.push(...renewal.medical)
  const selected = list(d, 'pnProcedures')
  const referral = Care.referralText(d, selected.includes('Encaminhamento realizado'))
  if (referral) (d.referralStatus === 'Planejado' ? followup : requests).push(referral)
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
  if (present(d.pnOther)) record.push(d.pnOther)
  if (present(d.pnCarePlan)) followup.push('Plano pactuado: ' + d.pnCarePlan)
  if (d.returnStatus === 'scheduled') {
    if (!partial && present(d.returnTime) && !present(d.returnDate))
      throw Error('Informe a data da próxima consulta junto ao horário.')
    if (!partial && present(d.returnDate)) {
      const date = dateDay(d.returnDate, 'data de retorno')
      if (present(d.visitDate) && date < dateDay(d.visitDate, 'data da consulta'))
        throw Error('O retorno não pode ser anterior à consulta.')
    }
    followup.push(
      'Próxima consulta agendada' +
        (present(d.returnDate) ? ' para ' + fmt(d.returnDate) : '') +
        (present(d.returnTime) ? ' às ' + d.returnTime : '') +
        (present(d.returnWith) ? ' com ' + d.returnWith.toLowerCase() : '') +
        '.',
    )
  } else if (d.returnStatus === 'advised')
    guidance.push('Orientado agendamento da próxima consulta de pré-natal.')
  p.push(...Care.conductBlocks({ performed, requests, medical, guidance, followup, record }))
  if (!p.length) throw Error('Preencha ou selecione ao menos uma informação do pré-natal.')
  return [Notes.opening(d, 'prenatal'), ...p].join('\n\n')
}

export const Prenatal = { age, compose }
