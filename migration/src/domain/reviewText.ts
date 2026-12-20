// Regras textuais de workflow.js. Não interpretar o conteúdo nem modificar a evolução.
const context =
  /(?:ontem|anterior|antes|após|depois|durante|hoje|familiar|responsável|acompanhante|documento|laudo|relatad[oa]|observad[oa])|\d{1,2}[/:-]\d{1,2}/i
const pairs = [
  [
    /\bsem queixas(?: no momento)?/i,
    /\b(?:refere|apresenta) (?:como queixa principal|queixas?|dor\b)[^;,.!?\n]*/i,
  ],
  [/\bafebril\b/i, /\bfebril\b/i],
] as const
const negated = /(?:não|nega|negou|sem)\s*(?:(?:estar|ser)\s*)?$/i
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
    if (context.test(line)) continue
    for (const [a, b] of pairs) {
      const left = a.exec(line),
        right = b.exec(line)
      if (!left || !right || negated.test(line.slice(Math.max(0, right.index - 15), right.index)))
        continue
      issues.push({
        ranges: [left, right].map((m) => ({
          start: part.index + m.index,
          end: part.index + m.index + m[0].length,
        })),
        first: left[0],
        second: right[0],
        start: part.index + Math.min(left.index, right.index),
        end: part.index + Math.max(left.index + left[0].length, right.index + right[0].length),
      })
    }
  }
  return issues
}
