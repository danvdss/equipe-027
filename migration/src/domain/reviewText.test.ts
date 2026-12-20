import { it, expect } from 'vitest'
import { reviewText, markedRanges } from './reviewText'
it('localiza o trecho na linha correta inclusive na ordem inversa', () => {
  const text = 'Rascunho\nRefere dor, sem queixas.\nAfebril e febril.'
  expect(reviewText(text).map(({ start, end }) => text.slice(start, end))).toEqual([
    'Refere dor, sem queixas',
    'Afebril e febril',
  ])
})
it.each([
  'Afebril, nega estar febril',
  'Afebril ontem, febril hoje',
  'Afebril\nFebril',
  'Afebril',
  'Sem queixas, familiar refere dor',
  'Afebril 10:00, febril 13:30',
])('respeita negação, contexto e linhas separadas em %s', (text) =>
  expect(reviewText(text)).toEqual([]),
)
it('realça opções literais e mantém os índices das frases originais', () => {
  const value = 'Afebril e febril. Sem queixas no momento. G/P/A (1).'
  const issues = reviewText(value)
  const original = structuredClone(issues)
  const ranges = markedRanges(value, issues, [
    'febril',
    'sem queixas',
    'sem queixas no momento',
    'G/P/A (1)',
    '',
  ])
  expect(ranges.map((r) => value.slice(r.start, r.end))).toEqual([
    'Afebril',
    'febril',
    'Sem queixas no momento',
    'G/P/A (1)',
  ])
  expect(issues).toEqual(original)
  expect(markedRanges('Afebril', [], ['febril'])).toEqual([])
})
