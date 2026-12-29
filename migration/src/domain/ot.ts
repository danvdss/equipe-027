import { compose, issues, warnings, absence } from './otRules'
import schema from './occupational.json'
export type Values = Record<string, string | string[]>
export type Field = {
  key: string
  title: string
  type: string
  group?: string
  options?: string[][]
  value?: string
}
// A fonte gerada espelha o legado. A evolução rápida registra o documento externo.
export const sections: { title: string; fields: Field[] }[] = schema.map((section) => ({
  ...section,
  fields: section.fields.map((field) => {
    if (field.key === 'otTest_1_algorithm')
      return {
        ...field,
        title: 'Referência do documento externo',
        type: 'text',
        options: undefined,
      }
    if (field.key === 'otTest_1_followState')
      return {
        ...field,
        options: field.options?.map((option) =>
          option[0] === 'Dispensada conforme algoritmo'
            ? ['Dispensada no documento externo', 'Dispensada no documento externo']
            : option,
        ),
      }
    return field
  }),
}))
export { absence }
export const observations = ['Antes', 'Depois'].flatMap((stage, i) =>
  ['Sinais registrados', 'Condições de observação'].map((label, j) => ({
    key: 'stage' + i + j,
    title: label + ' · ' + stage.toLowerCase(),
    type: 'text',
  })),
)
export function active(key: string, d: Values) {
  if (key === 'otAbsentReason' || key === 'otAbsentPlan' || key === 'otContact')
    return d.otMode === absence
  if (d.otMode === absence)
    return ['otMode', 'otFormat', 'otProfessional', 'otCrefito', 'recordDate'].includes(key)
  if (key === 'otLocationOther') return d.otLocation === 'Outro'
  if (key === 'otSourceOther') return d.otSource === 'Outra fonte'
  const test = key.match(/^(otTest_\d+_)(.*)$/)
  if (test) {
    const [, prefix, part] = test
    if (part === 'other') return d[prefix + 'name'] === 'Outro'
    if (/^(algorithm|age|initial|follow.*)$/.test(part)) return d[prefix + 'name'] === 'M-CHAT-R/F'
  }
  return true
}
export function reviewOT(values: Values) {
  const data: Values = {}
  for (const [key, raw] of Object.entries(values)) {
    const value = typeof raw === 'string' ? raw.trim() : raw
    if (value.length && active(key, values)) data[key] = value
  }
  const errors: Record<string, string> = {}
  const conflicts = issues(data)
  for (const issue of conflicts) errors[issue.keys[0]] = issue.message
  for (const key of Object.keys(data)) {
    const prefix = key.match(/^otTest_\d+_/)?.[0]
    if (prefix && !data[prefix + 'name'])
      errors[prefix + 'name'] = 'Identifique o instrumento antes de copiar.'
    if (prefix && data[prefix + 'name'] === 'Outro' && !data[prefix + 'other'])
      errors[prefix + 'other'] = 'Informe o método utilizado.'
  }
  const notes = observations
    .filter((f) => data[f.key])
    .map((f) => f.title + ': ' + data[f.key])
    .join('\n')
  const text = compose(data, notes)
  return { text, errors, conflicts, warnings: text ? warnings(data) : [] }
}
