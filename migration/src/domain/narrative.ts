import { catalog, type Exam } from './catalog'

export interface ExamResult {
  exam: Exam
  value: string
  unit: string
  date?: string
  note?: string
}

// Em app.js, composeBody preserva a prioridade dos grupos originais e
// acrescenta os grupos expandidos na ordem do catálogo.
const priority = [
  'Hemograma',
  'Função renal',
  'Glicemia',
  'Eletrólitos',
  'Função hepática',
  'Perfil lipídico',
  'Tireoide',
]
const order = new Map(
  [
    ...priority.flatMap((group) => catalog.filter((exam) => exam.group === group)),
    ...catalog.filter((exam) => !priority.includes(exam.group)),
  ].map((exam, index) => [exam.key, index]),
)

const dateBR = (iso: string) => iso.split('-').reverse().join('/')
const numeric = /^(?:[<>]=?|[≤≥])?\s*[+-]?\d+(?:[.,]\d+)?$/
const percentage = /^(?:[<>]=?|[≤≥])?\s*[+-]?\d+(?:[.,]\d+)?\s*%*$/

function format(result: ExamResult, extra: boolean) {
  const value = result.value.trim()
  const unit = extra || numeric.test(value) ? result.unit.trim() : ''
  if (unit === '%' || (!extra && !unit && result.exam.unit === '%'))
    return percentage.test(value) ? value.replace(/\s*%*$/, '') + '%' : value
  if (!unit || value.toLowerCase().endsWith(unit.toLowerCase())) return value
  return value + ' ' + unit
}

function describe(result: ExamResult, extra: boolean) {
  return [
    result.exam.key + ' ' + format(result, extra),
    result.date && 'coleta ' + dateBR(result.date),
    result.note && 'observação: ' + result.note,
  ]
    .filter(Boolean)
    .join(' · ')
}

// Rascunho da avaliação. A data geral precisa ser conferida antes de finalizar.
export function composeLab(
  results: readonly ExamResult[],
  date = '',
  confirmedRequest = false,
  details: readonly string[] = [],
): string {
  const first = new Map<string, ExamResult>()
  const extra: ExamResult[] = []
  for (const result of results) {
    if (!result.value.trim()) continue
    if (first.has(result.exam.key)) extra.push(result)
    else first.set(result.exam.key, result)
  }
  if (!first.size && !details.length) return ''
  const lines = [...first.values()]
    .sort((a, b) => (order.get(a.exam.key) ?? Infinity) - (order.get(b.exam.key) ?? Infinity))
    .map((result) => describe(result, false))
  lines.push(...extra.map((result) => describe(result, true)), ...details)
  return (
    (confirmedRequest ? 'Paciente recebe atendimento para solicitar avaliação de exames.\n' : '') +
    'LAB (' +
    (date ? dateBR(date) : 'data não informada') +
    '): ' +
    lines.join(' | ') +
    '.'
  )
}
