// Aviso textual por linha. Não interpretar o conteúdo nem modificar a evolução.
const context =
  /(?:^|[^\p{L}])(?:ontem|anterior(?:es)?|antes|após|depois|durante|hoje|agora|manhã|tarde|noite|última consulta|familiar(?:es)?|responsável|acompanhante|mãe|pai|cuidadora?|documento|laudo|prontuário|relatad[oa]s?|observad[oa]s?)(?!\p{L})|\d{1,2}(?:[/:-]\d{1,2}|h(?:\d{2})?\b)/iu
const pairs = [
  [
    /\bsem queixas\b(?: no momento)?/gi,
    /\b(?:refere|apresenta) (?:como queixa principal|queixas?|dor)\b[^;,.!?\n]*/gi,
  ],
  [/\bafebril\b/gi, /\bfebril\b/gi],
] as const
const negated = /\b(?:não|nega|negou|sem)\s+(?:(?:se|está|estava|estar|ser|é)\s+)?$/i

function* affirmations(line: string, pattern: RegExp) {
  for (const match of line.matchAll(pattern)) {
    if (!negated.test(line.slice(Math.max(0, match.index - 40), match.index))) yield match
  }
}

// Se o primeiro par se refere a momentos distintos, ainda pode haver um conflito mais adiante.
function conflict(line: string, a: RegExp, b: RegExp) {
  const left = affirmations(line, a)
  const right = affirmations(line, b)
  let x = left.next().value
  let y = right.next().value
  while (x && y) {
    const [first, second] = x.index < y.index ? [x, y] : [y, x]
    const next = (first === x ? left : right).next().value
    // Com termos repetidos, comparar apenas vizinhos e limitar a seleção ao trecho atual.
    if ((!next || next.index > second.index) && !differsInContext(line, first.index, second.index))
      return [first, second]
    if (x === first) x = next
    else y = next
  }
}

// Um marcador comum às duas afirmações não comprova mudança de tempo ou de fonte.
function differsInContext(line: string, start: number, next: number) {
  const between = line.slice(start, next)
  if (context.test(between)) return true
  const boundary = /[;.!?]/
  if (!boundary.test(between)) return false
  let from = start
  while (from > 0 && !boundary.test(line[from - 1])) from--
  const before = line.slice(from, start)
  const after = line.slice(next).split(boundary, 1)[0]
  return context.test(before) || context.test(after)
}

export function reviewText(value: string) {
  const issues: {
    first: string
    second: string
    ranges: { start: number; end: number }[]
    start: number
    end: number
  }[] = []
  for (const part of value.matchAll(/[^\n]+/g)) {
    const line = part[0]
    for (const [a, b] of pairs) {
      const pair = conflict(line, a, b)
      if (!pair) continue
      const [first, second] = pair
      issues.push({
        ranges: [first, second].map((m) => ({
          start: part.index + m.index,
          end: part.index + m.index + m[0].length,
        })),
        first: first[0],
        second: second[0],
        start: part.index + first.index,
        end: part.index + Math.max(first.index + first[0].length, second.index + second[0].length),
      })
    }
  }
  return issues.sort((a, b) => a.start - b.start)
}

export type TextRange = { start: number; end: number }
// As opções dos formulários são literais. Uma frase maior prevalece sobre termos sobrepostos.
export function markedRanges(
  text: string,
  issues: ReturnType<typeof reviewText>,
  terms: readonly string[] = [],
) {
  const ranges = issues.flatMap((issue) => issue.ranges)
  const sorted = [...new Set(terms.map((s) => s.trim()).filter(Boolean))].sort(
    (a, b) => b.length - a.length,
  )
  if (sorted.length) {
    const pattern = new RegExp(
      sorted.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'),
      'gi',
    )
    for (const match of text.matchAll(pattern)) {
      const start = match.index,
        end = start + match[0].length
      if (/[\p{L}\p{N}]/u.test(text[start - 1] ?? '') || /[\p{L}\p{N}]/u.test(text[end] ?? ''))
        continue
      ranges.push({ start, end })
    }
  }
  const result: TextRange[] = []
  for (const range of ranges.sort((a, b) => a.start - b.start || b.end - a.end)) {
    const last = result.at(-1)
    if (last && range.start < last.end) last.end = Math.max(last.end, range.end)
    else result.push({ ...range })
  }
  return result
}
