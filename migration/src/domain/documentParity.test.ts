// @vitest-environment node
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { it, expect } from 'vitest'
import { data, TYPE, recipeFor, exceptionFor, type Entry } from './controlled'
import { fields } from './sheet'

const read = (file: string) =>
  readFileSync(new URL('../../../' + file, import.meta.url), 'utf8').replaceAll('\r\n', '\n')

it('compara a classificação e os adendos de cada registro com a referência anterior', () => {
  const old = read('controlados.js')
  const part = (a: string, b: string) => old.slice(old.indexOf(a), old.indexOf(b, old.indexOf(a)))
  const ref = runInNewContext(
    [
      part('const TYPE =', 'const $ ='),
      part('const normalize =', 'const div ='),
      part('const exceptionFor =', 'function buildLegend'),
      ';({TYPE,recipeFor,exceptionFor})',
    ].join('\n'),
  ) as { TYPE: typeof TYPE; recipeFor: (e: Entry) => string; exceptionFor: (e: Entry) => string }
  expect(TYPE).toEqual(ref.TYPE)
  expect(data.registros).toHaveLength(783)
  for (const entry of data.registros) {
    expect(recipeFor(entry)).toBe(ref.recipeFor(entry))
    expect(exceptionFor(entry)).toBe(ref.exceptionFor(entry))
  }
})

it('mantém a imagem e as coordenadas originais das duas vias', () => {
  const source = read('receituario.html')
  const png = source.match(/id="bg" src="data:image\/png;base64,([\w+/=]+)"/)?.[1]
  expect(readFileSync(new URL('./sheet.png', import.meta.url)).toString('base64')).toBe(png)
  const coordinates = source.match(/const fields = (\{[^;]+\});/)?.[1]
  expect(fields).toEqual(runInNewContext('(' + coordinates + ')'))
})
