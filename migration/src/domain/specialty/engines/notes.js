import { sentence } from './format.js'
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
function opening(d, p) {
  const key = d.encounterReason || 'default'
  let reason =
    key === 'default'
      ? defaults[p]
      : key === 'custom'
        ? String(d.encounterCustom ?? '').trim()
        : reasons[key]
  if (!reason) throw Error('Informe o motivo do atendimento.')
  reason = reason.replace(/[.\s]+$/, '')
  if (!reason) throw Error('Informe o motivo do atendimento.')
  const subject = p === 'prenatal' ? 'Gestante' : 'Paciente'
  const setting = d.encounterSetting || 'neutral'
  const start = {
    unit: subject + ' comparece à unidade para ',
    home: subject + ' recebe atendimento no domicílio para ',
    bed: subject + ' recebe atendimento à beira do leito para ',
    neutral: 'Atendimento ' + (p === 'prenatal' ? 'à gestante' : 'ao paciente') + ' para ',
  }[setting]
  if (!start) throw Error('Confira o local do atendimento.')
  if (setting === 'neutral' && reason.startsWith('consulta')) return subject + ' em ' + reason + '.'
  return start + reason + '.'
}
function complaintText(value, prefix = 'Refere ') {
  const text = String(value).trim()
  // Keep explicit attribution and negation. Never change the speaker.
  const explicit =
    /^(?:(?:(?:o|a)\s+)?(?:paciente|gestante|responsável|familiar|acompanhante|mãe|pai|cuidadora?|equipe)\s+)?(?:não\s+)?(?:refere|relata|informa|nega|descreve|menciona|queixa-se)(?=\s|[,:.!?]|$)/iu
  const phrase = explicit.test(text) ? text : prefix + text
  return /[!?…]$/.test(phrase) ? phrase.charAt(0).toUpperCase() + phrase.slice(1) : sentence(phrase)
}

export const Notes = { opening, complaintText }
