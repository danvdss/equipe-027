// Portado de notes.js, care.js e app.js. Os testes comparam a saída com os scripts de origem.
import type { ClinicalData, ClinicalKind, Group } from './index'
import { presentedFor } from './presented'
const unique = (a: string[]) => [...new Set(a)]
const join = (a: string[]) =>
  a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a.at(-1)
export const sentence = (s: string) => {
  s = String(s ?? '')
    .trim()
    .replace(/[.\s]+$/, '')
  return s ? s.charAt(0).toUpperCase() + s.slice(1) + '.' : ''
}
const defaults = {
  general: 'consulta',
  has: 'consulta para acompanhamento da hipertensão arterial',
  dm: 'consulta para acompanhamento do diabetes',
  both: 'consulta para acompanhamento da hipertensão arterial e do diabetes',
  prenatal: 'consulta de pré-natal',
}
const reasons = {
  renew: 'solicitar renovação de medicamentos',
  results: 'apresentar resultados de exames',
  request: 'solicitar exames',
  complaint: 'avaliação de queixas',
  followup: 'consulta de retorno',
}
function opening(d: ClinicalData, p: ClinicalKind) {
  const key = d.encounterReason || 'default'
  let reason =
    key === 'default'
      ? defaults[p]
      : key === 'custom'
        ? String(d.encounterCustom ?? '').trim()
        : reasons[key as keyof typeof reasons]
  if (!reason) throw Error('Informe o motivo do atendimento.')
  reason = reason.replace(/[.\s]+$/, '')
  if (!reason) throw Error('Informe o motivo do atendimento.')
  const subject = 'Paciente'
  const setting = d.encounterSetting || 'neutral'
  const start = {
    unit: subject + ' comparece à unidade para ',
    home: subject + ' recebe atendimento no domicílio para ',
    bed: subject + ' recebe atendimento à beira do leito para ',
    neutral: 'Atendimento ' + 'ao paciente' + ' para ',
  }[setting as 'unit' | 'home' | 'bed' | 'neutral']
  if (!start) throw Error('Confira o local do atendimento.')
  if (setting === 'neutral' && reason.startsWith('consulta')) return subject + ' em ' + reason + '.'
  return start + reason + '.'
}
export function conductBlocks(groups: Record<string, string[]>) {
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
function renewalParts(d: ClinicalData) {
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
  if (d.renewDone === 'Sim' && d.medicalDone === 'Sim' && d.medicalRequested !== 'Não')
    medical.push(
      'Medicamentos renovados conforme orientação médica' +
        (d.renewedDetails ? ': ' + d.renewedDetails : ''),
    )
  if (d.renewDone === 'Não') medical.push('Não houve renovação de medicamentos')
  return { requests, medical }
}
function referralText(d: ClinicalData, performed = false) {
  const status = d.referralStatus
  const detail = d.referralDetails
  const labels: Record<string, string> = {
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
export function decorate(
  result: string,
  d: Pick<
    ClinicalData,
    'recordDate' | 'followStatus' | 'followDate' | 'followDetails' | 'recordProfessional'
  >,
) {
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
function complaintText(value: string, prefix = 'Refere ') {
  const text = String(value).trim()
  // Keep explicit attribution and negation. Never change the speaker.
  const explicit =
    /^(?:(?:(?:o|a)\s+)?(?:paciente|gestante|responsável|familiar|acompanhante|mãe|pai|cuidadora?|equipe)\s+)?(?:não\s+)?(?:refere|relata|informa|nega|descreve|menciona|queixa-se)(?=\s|[,:.!?]|$)/iu
  const phrase = explicit.test(text) ? text : prefix + text
  return /[!?…]$/.test(phrase) ? phrase.charAt(0).toUpperCase() + phrase.slice(1) : sentence(phrase)
}
function administrationDetail(label: 'dose' | 'via', value: string) {
  if (!value) return ''
  const hasLabel = value.split(/[\s:]/, 1)[0].toLowerCase() === label
  return ', ' + (hasLabel ? '' : label + ' ') + value
}

export function compose(d: ClinicalData, p: ClinicalKind) {
  const values = (k: Group) => d[k],
    has = (k: keyof ClinicalData) => String(d[k]).trim() !== ''
  const parts = []
  let states = values('state'),
    ev = values('evaluation')
  const complaints =
    has('complaint') ||
    states.includes('Queixa principal') ||
    ev.some((v) => ['Refere queixas', 'Apresenta queixa'].includes(v))
  const noComplaints = states.includes('Sem queixas no momento')
  states = states.filter((v) => !['Queixa principal', 'Sem queixas no momento'].includes(v))
  if (has('complaint')) parts.push(complaintText(d.complaint))
  else if (complaints) parts.push('Refere queixas no momento.')
  if (noComplaints) parts.push('Sem queixas no momento.')
  if (has('adherence'))
    parts.push('Adesão ao tratamento informada como ' + d.adherence.toLowerCase() + '.')
  if (states.includes('Sem alterações relevantes'))
    parts.push('Sem alterações relevantes registradas.')
  if (states.filter((v) => v !== 'Sem alterações relevantes').length)
    parts.push(
      sentence(
        'Apresenta-se ' +
          join(
            states
              .filter((v) => v !== 'Sem alterações relevantes')
              .map(
                (v) =>
                  (['Bom estado geral', 'Regular estado geral'].includes(v) ? 'em ' : '') +
                  v.toLowerCase(),
              ),
          ),
      ),
    )
  const vitals: [keyof ClinicalData, string, string][] = [
    ['pa', 'PA', 'mmHg'],
    ['fc', 'FC', 'bpm'],
    ['fr', 'FR', 'irpm'],
    ['spo', 'SpO₂', '%'],
    ['temp', 'temperatura', '°C'],
  ]
  const measure = (rows: [keyof ClinicalData, string, string][]) =>
    rows
      .filter(([k]) => has(k))
      .map(([k, l, u]) => l + ' ' + d[k] + (u ? (u === '%' || u === '/10' ? '' : ' ') + u : ''))
  const v = measure(vitals)
  if (v.length) parts.push(sentence('Sinais vitais: ' + v.join(', ')))
  const other = measure([
    ['hgt', 'HGT', 'mg/dL'],
    ['glic', 'glicemia', 'mg/dL'],
    ['a1c', 'HbA1c', '%'],
    ['weight', 'peso', 'kg'],
    ['bmi', 'IMC', ''],
    ['pain', 'dor', '/10'],
  ])
  if (other.length) parts.push(sentence(other.join(', ')))
  for (const { key, date, source, name, unit } of presentedFor(p)) {
    if (!d[key]) continue
    const when = d[date] ? ' de ' + d[date].split('-').reverse().join('/') : ''
    parts.push(source + when + ': ' + name + ' ' + d[key] + unit + '.')
  }
  ev = ev.filter((v) => !['Refere queixas', 'Apresenta queixa'].includes(v))
  if (states.includes('Bom estado geral')) ev = ev.filter((v) => v !== 'Estado geral preservado')
  if (states.includes('Sem alterações relevantes')) ev = ev.filter((v) => v !== 'Sem alterações')
  const preserved = ev.filter((v) =>
    ['Alimentação preservada', 'Hidratação preservada', 'Sono preservado'].includes(v),
  )
  if (preserved.length) {
    const terms = preserved.map((v) => v.split(' ')[0].toLowerCase())
    parts.push(
      sentence(
        join(terms) +
          ' ' +
          (terms.length === 1
            ? terms[0] === 'sono'
              ? 'preservado'
              : 'preservada'
            : terms.includes('sono')
              ? 'preservados'
              : 'preservadas'),
      ),
    )
    ev = ev.filter((v) => !preserved.includes(v))
  }
  if (ev.length) parts.push(sentence(join(ev.map((v) => v.toLowerCase()))))
  if (has('observations')) parts.push(sentence(d.observations))
  const performed = [],
    requests = [],
    medical = [],
    guidance = [],
    followup: string[] = [],
    record = []
  const acts = values('actions'),
    all = unique([...acts, ...values('returns')])
  if (acts.includes('Medicação administrada'))
    performed.push(
      'Medicação administrada' +
        (d.adminDrug ? ': ' + d.adminDrug : '') +
        administrationDetail('dose', d.adminDose) +
        administrationDetail('via', d.adminRoute) +
        (d.adminTime ? ', às ' + d.adminTime : '') +
        (d.adminNotes ? '. ' + d.adminNotes : ''),
    )
  if (d.adherenceBarriers)
    parts.push(sentence('Barreiras à adesão relatadas: ' + d.adherenceBarriers))
  if (acts.includes('Tratamento mantido conforme prescrição'))
    performed.push('Mantido tratamento conforme prescrição')
  if (['has', 'both'].includes(p)) {
    if (acts.includes('Registro de pressão arterial apresentado e revisado'))
      performed.push('Revisadas as medidas de pressão arterial apresentadas')
    if (acts.includes('Aferição de pressão arterial realizada'))
      performed.push('Realizada aferição de pressão arterial')
  }
  if (['dm', 'both'].includes(p)) {
    if (acts.includes('Registro de glicemias apresentado e revisado'))
      performed.push('Revisados os registros de glicemia apresentados')
    if (acts.includes('Glicemia capilar aferida'))
      performed.push('Realizada aferição de glicemia capilar')
    if (acts.includes('Avaliação dos pés realizada')) performed.push('Realizada avaliação dos pés')
  }
  const renewal = renewalParts(d)
  requests.push(...renewal.requests)
  medical.push(...renewal.medical)
  if (
    acts.includes('Necessidade de avaliação médica sinalizada') &&
    d.medicalRequested !== 'Sim' &&
    d.medicalDone !== 'Sim'
  )
    requests.push('Sinalizada necessidade de avaliação médica')
  const exams = unique([...values('exams'), ...(has('otherExams') ? [d.otherExams] : [])])
  if (exams.length) requests.push('Solicitados exames: ' + join(exams))
  else if (values('examFlag').length || acts.includes('Exames solicitados'))
    requests.push(
      values('examFlag').length ? 'Solicitados exames laboratoriais' : 'Solicitados exames',
    )
  const referral = referralText(d, all.includes('Encaminhamento realizado'))
  if (referral) (d.referralStatus === 'Planejado' ? followup : requests).push(referral)
  if (
    d.referralStatus &&
    d.referralStatus !== 'Realizado' &&
    all.includes('Encaminhamento realizado')
  )
    record.push('Encaminhamento também assinalado como realizado; situações divergentes a conferir')
  let guides = values('guides').map((v) => v.toLowerCase())
  const orient: Record<string, string> = {
    'Uso correto das medicações orientado': 'uso correto das medicações',
    'Uso regular das medicações orientado': 'uso regular das medicações',
    'Adesão ao tratamento reforçada': 'adesão ao tratamento',
    'Adesão ao tratamento orientada': 'adesão ao tratamento',
  }
  for (const x of acts) {
    if (orient[x]) guides.push(orient[x])
    else if (x.startsWith('Orientação sobre '))
      guides.push(x.slice('Orientação sobre '.length).toLowerCase())
  }
  guides = unique(guides)
  if (guides.includes('alimentação saudável')) guides = guides.filter((v) => v !== 'alimentação')
  if (guides.length) guidance.push('Realizadas orientações sobre ' + join(guides))
  else if (acts.includes('Orientações realizadas')) guidance.push('Realizadas orientações')
  if (all.includes('Reavaliação orientada')) guidance.push('Orientada reavaliação')
  if (d.followStatus !== 'Orientado' && all.includes('Retorno orientado'))
    guidance.push('Orientado retorno')
  if (all.includes('Acompanhamento mantido')) followup.push('Mantido acompanhamento com a equipe')
  if (has('carePlan')) followup.push('Plano pactuado: ' + d.carePlan)
  if (has('otherActions')) record.push(d.otherActions)
  const clinical = parts.join(' ')
  const blocks = conductBlocks({ performed, requests, medical, guidance, followup, record })
  if (!clinical && !blocks.length && !d.followStatus && !d.followDetails) return ''
  return decorate([opening(d, p), clinical, ...blocks].filter(Boolean).join('\n\n'), d)
}
