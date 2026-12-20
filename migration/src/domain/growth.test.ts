// @vitest-environment node
import { it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { model, pointIssue, rows, types, type Indicator } from './growth'
const read = (file: string) => readFileSync(new URL('../../../' + file, import.meta.url), 'utf8')
const legacy = runInNewContext(
  read('growth-data.js') + '\n' + read('growth.js') + '\nGrowthCharts',
) as { model: typeof model; rows: typeof rows; pointIssue: typeof pointIssue }
const sample = {
  pcBirth: '2015-01-01',
  pcSex: 'Feminino',
  pcWeight: '10,24',
  pcLength: '80',
  pcHead: '42',
  pcMeasure: 'Comprimento deitado',
}
for (const pcSex of ['Masculino', 'Feminino']) {
  it.each([0, 730, 731, 1826, 1827, 3652, 3653])(
    'compara as quatro curvas com o legado para ' + pcSex + ' no dia %i',
    (days) => {
      const recordDate = new Date(Date.parse(sample.pcBirth) + days * 86400000)
        .toISOString()
        .slice(0, 10)
      const data = {
        ...sample,
        pcSex,
        recordDate,
        pcMeasure: days < 731 ? 'Comprimento deitado' : 'Estatura em pé',
      }
      const current = model(data),
        original = legacy.model(data)
      expect(current.days).toBe(days)
      expect(current.range).toEqual(original.range)
      expect(current.values).toEqual(original.values)
      expect(current.methodIssue).toBe(original.methodIssue)
      expect(current.values.bmi).toBeCloseTo(16)
      for (const k of Object.keys(types) as Indicator[]) {
        expect(rows(current, k)).toEqual(legacy.rows(original, k))
        expect(pointIssue(current, k)).toBe(legacy.pointIssue(original, k))
      }
    },
  )
}
it('não posiciona dados inválidos ou incompletos', () => {
  const d = { ...sample, recordDate: '2016-01-01' }
  for (const invalid of [
    { pcSex: '' },
    { pcBirth: '2015-02-30' },
    { recordDate: '2014-01-01' },
    { pcGestWeeks: '34' },
    { pcWeight: '-2' },
  ]) {
    expect(pointIssue(model({ ...d, ...invalid }), 'weight')).not.toBe('')
  }
  expect(pointIssue(model({ ...d, pcMeasure: '' }), 'bmi')).toContain('medição')
})
it('mantém todas as linhas das 18 tabelas sem carregar o script anterior no aplicativo', () => {
  const data = JSON.parse(read('migration/src/domain/growth-tables.json'))
  const original = runInNewContext(read('growth-data.js') + '\nGrowthReference')
  expect(Object.keys(data)).toHaveLength(18)
  expect(data).toEqual(JSON.parse(JSON.stringify(original)))
})
