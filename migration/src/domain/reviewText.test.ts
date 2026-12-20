import { it, expect } from 'vitest'
import { reviewText } from './reviewText'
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
