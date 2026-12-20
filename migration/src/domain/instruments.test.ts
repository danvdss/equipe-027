import { expect, it } from 'vitest'
import { scoreQuestionnaire, instruments } from './instruments'
import { sections } from './ot'
const sample = {
  permissionVerified: true,
  version: 'teste',
  items: ['a', 'b'].map((id) => ({
    id,
    options: [
      { value: 0, points: 0 },
      { value: 1, points: 2 },
    ],
  })),
}
it('cobre todas as opções da ficha, sem incorporar itens licenciados', () => {
  const options = sections.flatMap((s) => s.fields).find((f) => f.key === 'otTest_1_name')?.options
  expect(
    options
      ?.map(([value]) => value)
      .filter(Boolean)
      .sort(),
  ).toEqual(Object.keys(instruments).sort())
})
it('não pontua sem permissão e versão nem com itens repetidos', () => {
  for (const spec of [
    null,
    { ...sample, permissionVerified: false },
    { ...sample, version: ' ' },
    { ...sample, items: [sample.items[0], sample.items[0]] },
  ])
    expect(scoreQuestionnaire(spec, { a: 1, b: 1 })).toEqual({ state: 'unavailable', score: null })
})
it('preserva zero e só soma respostas completas e válidas', () => {
  expect(scoreQuestionnaire(sample, { a: 0 })).toMatchObject({
    state: 'partial',
    missing: ['b'],
    score: null,
  })
  expect(scoreQuestionnaire(sample, { a: 0, b: 9 })).toMatchObject({
    state: 'invalid',
    invalid: ['b'],
    score: null,
  })
  expect(scoreQuestionnaire(sample, { a: 0, b: 1 })).toMatchObject({
    state: 'complete',
    answered: 2,
    score: 2,
  })
})
