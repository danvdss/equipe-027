export function paragraphs(text: string) {
  return text.split(/(\n[ \t]*\n(?:[ \t]*\n)*)/).filter((s, i) => i % 2 === 0 && s.trim())
}
// Keep the author's exact whitespace and paragraph order outside selected replacements.
export function mergeText(original: string, generated: string, targets: Record<number, string>) {
  const blocks = paragraphs(generated)
  const replacements = new Map<number, string>()
  const append: string[] = []
  const size = paragraphs(original).length
  for (const [index, target] of Object.entries(targets)) {
    if (!target) continue
    const value = blocks[Number(index)]
    if (!value) return { error: 'Confira o trecho selecionado.' }
    if (target === 'append') {
      append.push(value)
      continue
    }
    const n = Number(target)
    if (!Number.isInteger(n) || n < 0 || n >= size)
      return { error: 'Confira o parágrafo de destino.' }
    if (replacements.has(n)) return { error: 'Escolha apenas um trecho para cada parágrafo.' }
    replacements.set(n, value)
  }
  if (!replacements.size && !append.length) return { error: 'Escolha ao menos um destino.' }
  let index = 0
  const body = original
    .split(/(\n[ \t]*\n(?:[ \t]*\n)*)/)
    .map((s, i) => (i % 2 === 0 && s.trim() ? (replacements.get(index++) ?? s) : s))
    .join('')
  return { value: [body, ...append].filter(Boolean).join('\n\n') }
}
