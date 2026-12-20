import { sentence } from './format.js'

const numeric = [
  'fc',
  'fr',
  'spo',
  'temp',
  'hgt',
  'glic',
  'a1c',
  'weight',
  'bmi',
  'pain',
  'au',
  'bcf',
  'pnWeight',
  'hysterometry',
  'threads',
  'painScore',
]

const value = (d, k) => String(d[k] ?? '').trim()

function normalize(raw) {
  const d = {}
  for (const [k, v] of Object.entries(raw))
    d[k] = Array.isArray(v) ? [...new Set(v)] : typeof v === 'string' ? v.trim() : v
  for (const k of ['pa', 'pnPa']) if (d[k]) d[k] = String(d[k]).replace(/\s+/g, '')
  return d
}

function error(key, message) {
  const e = new Error(message)
  e.field = key
  throw e
}

function date(key, v) {
  const n = Date.parse(v + 'T00:00:00Z')
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(v) ||
    !Number.isFinite(n) ||
    new Date(n).toISOString().slice(0, 10) !== v
  )
    error(key, 'Confira a data informada.')
}

function validate(d, p) {
  for (const [k, v] of Object.entries(d))
    if (v && (/Date$/.test(k) || ['date', 'dum', 'expiry', 'rxDate'].includes(k))) date(k, v)
  for (const k of numeric)
    if (value(d, k)) {
      if (!/^\d+(?:[.,]\d+)?$/.test(d[k]))
        error(k, 'Informe um número válido, com ponto ou vírgula decimal.')
      const n = Number(d[k].replace(',', '.'))
      if (['spo', 'a1c'].includes(k) && n > 100) error(k, 'O percentual deve ficar entre 0 e 100.')
      if (['pain', 'painScore'].includes(k) && n > 10)
        error(k, 'A intensidade de dor deve ficar entre 0 e 10.')
    }
  for (const k of ['pa', 'pnPa'])
    if (value(d, k) && !/^\d{1,3}\/\d{1,3}$/.test(d[k]))
      error(k, 'Informe a pressão no formato 120/80, em mmHg.')
  if (d.returnStatus === 'scheduled' && !value(d, 'returnDate'))
    error('returnDate', 'Informe a data da consulta agendada ou selecione agendamento orientado.')
  if (d.plan === 'Inserção programada' && !value(d, 'scheduledDate'))
    error('scheduledDate', 'Informe a data da inserção programada.')
  if (
    p === 'diu' &&
    d.mode === 'Inserção' &&
    d.outcome === 'Inserção concluída' &&
    ['Inserção adiada', 'Paciente optou por não prosseguir'].includes(d.plan)
  )
    error(
      'plan',
      'O planejamento informado contradiz a inserção concluída. Revise a situação atual.',
    )
  if (d.followStatus === 'Agendado' && !value(d, 'followDate'))
    error('followDate', 'Informe a data do retorno agendado.')
  if (d.followDate && !d.followStatus)
    error('followStatus', 'Informe se o retorno foi orientado ou agendado.')
  if (d.followDate && d.recordDate && d.followDate < d.recordDate)
    error('followDate', 'O retorno não pode ser anterior ao atendimento.')
  if (
    d.referralStatus &&
    d.referralStatus !== 'Realizado' &&
    [...(d['c:actions'] || []), ...(d['c:returns'] || []), ...(d['c:pnProcedures'] || [])].includes(
      'Encaminhamento realizado',
    )
  )
    error('referralStatus', 'Confira as situações incompatíveis do encaminhamento.')
  if (d.adminDrug && !d.adminDose) error('adminDose', 'Registre a dose da medicação administrada.')
  if (d.renewDone === 'Sim' && d.medicalDone !== 'Sim')
    error(
      'medicalDone',
      'Confirme a avaliação médica realizada antes de registrar renovação conforme orientação médica.',
    )
  if (d.medicalDone === 'Sim' && d.medicalRequested === 'Não')
    error('medicalRequested', 'Revise as etapas de solicitação e realização da avaliação médica.')
  return d
}

function warnings(d, p) {
  const a = []
  if (p === 'diu' && d.mode === 'Inserção' && d.outcome === 'Inserção concluída')
    for (const [k, l] of [
      ['deviceType', 'tipo de DIU'],
      ['model', 'modelo'],
      ['lot', 'lote'],
      ['expiry', 'validade da embalagem'],
      ['procedureDate', 'data do procedimento'],
      ['professional', 'profissional responsável'],
      ['consent', 'situação do consentimento'],
      ['assessment', 'avaliação profissional'],
    ])
      if (!value(d, k) || d[k] === 'Ainda não definido')
        a.push({ key: k, text: 'Não registrado: ' + l + '.' })
  if (
    p === 'diu' &&
    d.outcome === 'Inserção concluída' &&
    ['Gestação confirmada', 'Não foi possível afastar gestação'].includes(d.pregnancyAssessment)
  )
    a.push({
      key: 'pregnancyAssessment',
      text: 'Confira a avaliação de gestação e o procedimento registrado; documente a fundamentação profissional.',
    })
  for (const n of [1, 3])
    if (
      d['protege' + n + 'Status'] === 'available' &&
      !Object.keys(d).some((k) => k.startsWith('protege' + n + 'Result') && value(d, k)) &&
      !value(d, 'protege' + n + 'Other')
    )
      a.push({
        key: 'protege' + n + 'Status',
        text: 'Protege do ' + n + 'º trimestre: nenhum resultado transcrito.',
      })
  if (
    p === 'implante' &&
    d.requestStatus === 'Solicitação enviada / inserida na regulação' &&
    !value(d, 'reference')
  )
    a.push({
      key: 'reference',
      text: 'Número de protocolo / serviço não informado.',
    })
  return a
}

function conductBlocks(groups) {
  const titles = {
    procedureStatus: 'Situação do procedimento',
    performed: 'Procedimentos e ações realizados',
    requests: 'Solicitações e encaminhamentos',
    medical: 'Avaliação e decisão médica',
    guidance: 'Orientações realizadas',
    followup: 'Planejamento e acompanhamento',
    record: 'Informações complementares',
  }
  return Object.entries(titles).flatMap(([key, title]) => {
    const values = [
      ...new Set((groups[key] || []).map((v) => sentence(String(v ?? ''))).filter(Boolean)),
    ]
    return values.length ? [title + ': ' + values.join(' ')] : []
  })
}

function renewalParts(d, names = []) {
  const requests = [],
    medical = []
  if (d.medicalRequested === 'Sim') requests.push('Solicitada avaliação médica')
  else if (d.medicalRequested === 'Não')
    requests.push('Avaliação médica não solicitada neste atendimento')
  if (d.medicalDone === 'Sim') medical.push('Realizada avaliação médica')
  if (d.medicalDone === 'Não')
    medical.push(
      d.medicalRequested === 'Sim'
        ? 'Aguardando avaliação médica'
        : 'Avaliação médica não realizada',
    )
  const detail = value(d, 'renewedDetails')
  const confirmed = d.renewDone === 'Sim' && d.medicalDone === 'Sim' && d.medicalRequested !== 'Não'
  if (confirmed) {
    const list = detail
    medical.push('Medicamentos renovados conforme orientação médica' + (list ? ': ' + list : ''))
  } else if (d.renewDone === 'Sim') {
    medical.push(
      'Renovação assinalada como efetivada; etapas médicas a conferir antes de confirmar a renovação' +
        (detail ? ': ' + detail : ''),
    )
  } else if (d.renewDone === 'Não') medical.push('Não houve renovação de medicamentos')
  if (names.length) requests.push('Medicamentos considerados para renovação: ' + names.join(', '))
  return { requests, medical }
}

function referralText(d, performed = false) {
  const status = d.referralStatus
  const detail = value(d, 'referralDetails')
  const labels = {
    Realizado: 'Encaminhamento realizado',
    Solicitado: 'Encaminhamento solicitado',
    Planejado: 'Encaminhamento planejado',
    'Não realizado': 'Encaminhamento não realizado',
  }
  const label =
    labels[status] ||
    (performed
      ? 'Encaminhamento realizado'
      : 'Encaminhamento informado (situação não especificada)')
  return status || performed || detail ? label + (detail ? ': ' + detail : '') : ''
}

function locationOpening(d, subject = 'Paciente') {
  switch (d.recordSetting) {
    case 'Na unidade':
      return subject + ' comparece à unidade'
    case 'No domicílio':
      return subject + ' recebe atendimento no domicílio'
    case 'À beira do leito':
      return subject + ' recebe atendimento à beira do leito'
    default:
      return subject + ' recebe atendimento'
  }
}

function decorate(text, d, p) {
  if (p === 'lab') return text
  // Legacy opening only: never rewrite a location inside the user-entered narrative.
  const result = ['renewal', 'diu', 'implante'].includes(p)
    ? text.replace(/^Paciente(, [^,]+,)? comparece à unidade(?= para)/, (_, age) =>
        locationOpening(d, 'Paciente' + (age || '')),
      )
    : text
  const start = []
  if (d.recordDate)
    start.push('Atendimento em ' + d.recordDate.split('-').reverse().join('/') + '.')

  const tail = []
  if (d.followStatus)
    tail.push(
      'Retorno ' +
        d.followStatus.toLowerCase() +
        (d.followDate ? ' para ' + d.followDate.split('-').reverse().join('/') : '') +
        (d.followDetails ? ': ' + d.followDetails : '') +
        '.',
    )
  else if (d.followDetails) tail.push('Seguimento informado: ' + d.followDetails + '.')
  if (d.recordProfessional) tail.push('Profissional responsável: ' + d.recordProfessional + '.')
  return [result, ...tail.map(sentence), ...start].join('\n\n')
}

export const Care = {
  normalize,
  validate,
  decorate,
  warningList: warnings,
  locationOpening,
  conductBlocks,
  error,
  referralText,
  renewalParts,
}
