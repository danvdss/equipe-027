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
  'Não está afebril, está febril.',
  'Afebril e não está febril.',
  'Não estava febril, estava afebril.',
  'Sem queixas, não se apresenta como queixa principal.',
  'Sem queixas no momento. Mãe refere dor.',
  'Pai refere dor. Sem queixas no momento.',
  'Conforme o prontuário, febril. Afebril.',
  'Às 8h, febril. Às 15h30, afebril.',
  'Febril pela manhã, afebril à tarde.',
  'Febril na última consulta, agora afebril.',
  'Afebril. Febril ontem.',
  'Às 8h, febril e às 14h, afebril.',
])('respeita negação, contexto e linhas separadas em %s', (text) =>
  expect(reviewText(text)).toEqual([]),
)
it.each([
  ['Observações importantes. Febril e afebril.', 'Febril e afebril'],
  ['Sem queixas. Não refere dor. Refere dor.', 'Sem queixas. Não refere dor. Refere dor'],
  ['Não está febril. Afebril e febril.', 'Afebril e febril'],
  ['Mãe relata um episódio.\nFebril e afebril.', 'Febril e afebril'],
  ['Mãe acompanhou. Febril e afebril.', 'Febril e afebril'],
  ['Às 8h, febril e afebril.', 'febril e afebril'],
  ['Agora febril e afebril.', 'febril e afebril'],
  ['Ontem afebril. Hoje febril e afebril.', 'febril e afebril'],
  ['Às 8h, febril. Às 12h, afebril e febril.', 'afebril e febril'],
  ['Mãe refere dor. Sem queixas, refere dor.', 'Sem queixas, refere dor'],
  ['Ontem afebril. Hoje afebril e febril.', 'afebril e febril'],
  ['Ontem febril. Afebril hoje. Agora febril e afebril.', 'febril e afebril'],
  ['Febril e afebril. Laudo apresentado.', 'Febril e afebril'],
  ['Sem queixas no momento, mãe refere dor. Febril e afebril.', 'Febril e afebril'],
])('destaca as afirmações na ordem escrita em %s', (text, passage) => {
  const issues = reviewText(text)
  expect(issues).toHaveLength(1)
  const { start, end, first, second, ranges } = issues[0]
  expect(text.slice(start, end)).toBe(passage)
  expect(ranges.map((range) => text.slice(range.start, range.end))).toEqual([first, second])
  expect(ranges[0].start).toBeLessThan(ranges[1].start)
})
it('ordena os avisos pela posição no documento mesmo na mesma linha', () => {
  const text = 'Febril e afebril. Sem queixas. Refere dor.'
  expect(reviewText(text).map(({ start, end }) => text.slice(start, end))).toEqual([
    'Febril e afebril',
    'Sem queixas. Refere dor',
  ])
})
it('aponta a passagem atual sem incluir o relato anterior no início da seleção', () => {
  const text = 'Ontem febril. Hoje afebril e febril.'
  const issues = reviewText(text)
  expect(issues.map(({ start }) => start)).toEqual([text.indexOf('afebril')])
})
it('limita o realce ao par mais próximo em um texto longo com termos repetidos', () => {
  const prefix = 'Às 8h, febril. Afebril. '.repeat(500) + 'Hoje febril. ' + 'Febril. '.repeat(120)
  const text = prefix + 'Febril e afebril.'
  expect(reviewText(text).map(({ start }) => start)).toEqual([prefix.length])
})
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
