// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { activeModules } from './modules'

test('a matriz e o mapa do roadmap cobrem cada módulo ativo uma única vez', () => {
  const roadmap = readFileSync(new URL('../../../ROADMAP.md', import.meta.url), 'utf8')
  const expected = activeModules.map(({ name }) => name).sort()
  for (const anchor of ['paridade', 'mapa']) {
    const section = roadmap.split('<a id="' + anchor + '"></a>')[1]
    const table = section.split(/\r?\n\r?\n/).find((block) => block.startsWith('|'))
    const rows = table?.trim().split(/\r?\n/).slice(2) ?? []
    expect(rows.map((row) => row.split('|')[1].trim()).sort(), anchor).toEqual(expected)
  }
})
