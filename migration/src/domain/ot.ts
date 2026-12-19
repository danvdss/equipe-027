import { compose, issues, warnings } from 'virtual:occupational'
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
export const sections: { title: string; fields: Field[] }[] = schema
export const absence = 'Ausência ou atendimento não realizado'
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
  for (const issue of issues(data)) errors[issue.keys[0]] = issue.message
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
  let text = compose(data)
  if (notes) {
    if (data.otFormat === 'SOAP') {
      if (/(^|\n)O: /.test(text))
        text = text.replace(/(^|\n)O: /, (_, start) => start + 'O: ' + notes + '\n')
      else {
        const idx = text.search(/\n\n(?:A: |P: |Profissional: |Atendimento em )/)
        const at = idx < 0 ? text.length : idx
        text = [text.slice(0, at), 'O: ' + notes, text.slice(at).trim()]
          .filter(Boolean)
          .join('\n\n')
      }
    } else text = [text, notes].filter(Boolean).join('\n\n')
  }
  return { text, errors, warnings: text ? warnings(data) : [] }
}
