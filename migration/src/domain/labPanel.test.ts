import { it, expect } from 'vitest'
import { blankPanel, initialRange, compareRange, hasPanel } from './labPanel'

it('só compara após conferências da unidade, faixa e jejum', () => {
  const p = blankPanel()
  expect(hasPanel(p)).toBe(false)
  const key = 'Glic'
  p.ranges[key] = { ...initialRange(key), unit: 'mg/dL', low: '1', high: '2' }
  const check = (v: string, u = 'mg/dL') => compareRange(p, key, v, u)
  expect(check('1').position).toBeNull()
  p.units = true
  expect(check('1').position).toBeNull()
  p.ranges[key].confirmed = true
  expect(check('1').message).toContain('Jejum')
  p.fasting = true
  expect(check('1').state).toBe('within')
  expect(check('2').state).toBe('within')
  expect(check('1,5').position).toBe(50)
  expect(check('0').message).toBe('Abaixo da faixa')
  expect(check('3').state).toBe('alerts')
  expect(check('3', 'outra').position).toBeNull()
  for (const v of ['>3', '3%', 'não informado', '']) expect(check(v).position).toBeNull()
  p.ranges[key].low = '2'
  expect(check('1').valid).toBe(false)
})
