import GrowthReference from 'virtual:growth-tables'
type Input = Record<string, string | string[] | undefined>
export type Indicator = 'weight' | 'length' | 'bmi' | 'head'
export interface Measurements {
  days: number | null
  months: number | null
  sex: 'm' | 'f' | null
  range: [number, number]
  preterm: boolean
  reason: string
  methodIssue: string
  values: Record<Indicator, number | null>
}
// WHO Anthro 3.2.2, sections 3.2.1 / 3.2.3. Integer days are authoritative.
const DAYS_PER_MONTH = 30.4375,
  STANDING_FROM_DAY = 731
export const types: Record<Indicator, [string, string, string | null, string]> = {
  weight: ['Peso', 'kg', 'pcWeight', 'weight-for-age'],
  length: ['Comprimento / altura', 'cm', 'pcLength', 'length-height-for-age'],
  bmi: ['IMC', 'kg/m²', null, 'body-mass-index-for-age-bmi-for-age'],
  head: ['Perímetro cefálico', 'cm', 'pcHead', 'head-circumference-for-age'],
}
const number = (v: unknown) => {
  if (v == null || String(v).trim() === '') return null
  const n = Number(String(v).replace(',', '.'))
  return Number.isFinite(n) && n > 0 ? n : null
}
export const fmt = (n: number | null) =>
  n == null ? '—' : n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
function date(s: unknown) {
  if (typeof s !== 'string') return null
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return null
  const d = new Date(s + 'T00:00:00Z')
  return Number.isFinite(+d) && d.toISOString().slice(0, 10) === s ? d : null
}
export function model(d: Input): Measurements {
  const birth = date(d.pcBirth),
    visit = date(d.recordDate),
    days = birth && visit ? Math.round((+visit - +birth) / 86400000) : null
  const months = days != null && days >= 0 ? days / DAYS_PER_MONTH : null
  const sex = d.pcSex === 'Feminino' ? 'f' : d.pcSex === 'Masculino' ? 'm' : null
  const weight = number(d.pcWeight),
    length = number(d.pcLength),
    head = number(d.pcHead)
  const values = {
    weight,
    length,
    head,
    bmi: weight && length ? weight / (length / 100) ** 2 : null,
  }
  let reason = ''
  if (!sex) reason = 'Informe o sexo registrado para selecionar a referência.'
  else if (months == null)
    reason = 'Preencha datas válidas de nascimento e atendimento, nessa ordem.'
  else if (months > 120) reason = 'Este painel abrange peso, altura e IMC até 10 anos.'
  const weeks = number(d.pcGestWeeks)
  const preterm = weeks != null && weeks < 37 && days != null && days < STANDING_FROM_DAY
  const method = days != null && days < STANDING_FROM_DAY ? 'Comprimento deitado' : 'Estatura em pé'
  const methodIssue =
    d.pcMeasure === method
      ? ''
      : !d.pcMeasure
        ? 'Informe a forma de medição para posicionar comprimento/altura e IMC.'
        : `A referência desta idade utiliza ${method.toLowerCase()}. Confira a medição; nenhuma conversão foi aplicada.`
  const range: [number, number] = days != null && days >= STANDING_FROM_DAY ? [24, 60] : [0, 24]
  if (months != null && months > 60) range.splice(0, 2, 60, 120)
  return { sex, days, months, values, reason, preterm, methodIssue, range }
}
export function rows(m: Measurements, type: Indicator): number[][] {
  if (!m.sex || m.months == null || m.months > 120) return []
  const suffix = '_' + m.sex
  if (type === 'head') return GrowthReference['head' + suffix]
  if (m.range[0] === 0)
    return GrowthReference[
      (type === 'length' ? 'length' : type === 'bmi' ? 'bmi0' : 'weight') + suffix
    ].filter((r) => r[0] <= 24)
  if (m.range[0] === 24)
    return GrowthReference[
      (type === 'length' ? 'height' : type === 'bmi' ? 'bmi2' : 'weight') + suffix
    ].filter((r) => r[0] >= 24)
  const base = GrowthReference[
    (type === 'length' ? 'height' : type === 'bmi' ? 'bmi2' : 'weight') + suffix
  ].find((r) => r[0] === 60)
  if (!base) throw Error('Referência sem mês de transição')
  return [
    base,
    ...GrowthReference[
      (type === 'length' ? 'height5' : type === 'bmi' ? 'bmi5' : 'weight5') + suffix
    ],
  ]
}
export function pointIssue(m: Measurements, type: Indicator) {
  if (m.reason) return m.reason
  if (type === 'head' && m.months != null && m.months > 24)
    return 'Perímetro cefálico: curva de 0 a 24 meses neste painel, conforme a Caderneta.'
  if (m.preterm)
    return 'Prematuridade informada: este painel não aplica curvas de prematuros nem correção da idade. Confira a referência apropriada na Caderneta.'
  if ((type === 'length' || type === 'bmi') && m.methodIssue) return m.methodIssue
  if (m.values[type] == null)
    return type === 'bmi'
      ? 'Preencha peso e comprimento/altura para calcular o IMC.'
      : 'Preencha uma medida maior que zero.'
  return ''
}
