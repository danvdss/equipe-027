const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { createRequire } = require('node:module')
const legacyRequire = createRequire(path.resolve(__dirname, '../package.json'))
const { JSDOM } = legacyRequire('jsdom')

// Exercita o DOM legado com dados fictícios, sem serviços ou scripts externos.
async function laboratory(t) {
  const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
  const dom = new JSDOM(read('index.html'), {
    url: 'https://example.test/',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  })
  const w = dom.window
  t.after(() => w.close())
  w.scrollTo = () => {}
  w.HTMLElement.prototype.scrollIntoView = () => {}
  const run = (source) => vm.runInContext(source, dom.getInternalVMContext())
  for (const file of [
    'care',
    'workflow',
    'notes',
    'prenatal',
    'implante',
    'diu',
    'lab-details',
    'shortcuts',
    'renewal',
    'app',
    'quickexam-search',
    'quickexam',
    'enhancements',
  ])
    run(read(file + '.js'))
  run("logged=true;render();navigate('lab')")
  const find = (selector) => w.document.querySelector(selector)
  const fill = (el, value) => {
    el.value = value
    el.dispatchEvent(new w.Event('input', { bubbles: true }))
  }
  const mode = (value) => {
    const field = find('[name="labMode"]')
    fill(field, value)
    field.dispatchEvent(new w.Event('change', { bubbles: true }))
  }
  mode('avaliacao')
  await new Promise((resolve) => setImmediate(resolve))
  const search = find('#qe-search')
  assert.ok(search)
  const press = (el, key, props = {}) =>
    el.dispatchEvent(
      new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...props }),
    )
  const body = () => run("composeBody(Flow.data(),'lab',true)")
  return { find, fill, mode, press, body, search, doc: w.document }
}
test('QuickExam legado mantém foco, valor decimal, unidade e separação das modalidades', async (t) => {
  const { find, fill, mode, press, body, search, doc } = await laboratory(t)
  fill(search, 'glicada')
  press(search, 'Enter', { isComposing: true })
  assert.equal(find('#qe-entry').hidden, true)
  press(search, 'Enter')
  const result = find('#qe-entry input')
  assert.ok(doc.activeElement === result)
  fill(result, '7,2')
  press(result, 'Enter')
  assert.ok(doc.activeElement === search)
  assert.equal(body().split('\n').at(-1), 'LAB (data não informada): HbA1c 7,2%.')
  mode('solicitacao')
  assert.doesNotMatch(body(), /HbA1c|7,2/)
})
test('QuickExam legado bloqueia a substituição silenciosa e ignora repetição de Enter', async (t) => {
  const { find, fill, press, body, search } = await laboratory(t)
  fill(search, 'glicada 7,2')
  press(search, 'Enter', { repeat: true })
  assert.equal(find('#qe-records').childElementCount, 0)
  press(search, 'Enter')
  const original = body()
  assert.match(original, /HbA1c 7,2%/)
  fill(search, 'glicada 8,1')
  press(search, 'Enter')
  assert.match(find('#quickexam [role=status]').textContent, /já registrado/)
  assert.equal(body(), original)
})

test('QuickExam legado define o texto de referência dos dez resultados fictícios', async (t) => {
  const baseline = require('./e2e/quickexam.json')
  const { fill, press, search, doc, find, body } = await laboratory(t)
  for (const { alias, value } of baseline.cases) {
    fill(search, alias)
    press(search, 'Enter')
    const result = find('#qe-entry input')
    assert.ok(result && doc.activeElement === result, alias)
    fill(result, value)
    press(result, 'Enter')
    assert.ok(doc.activeElement === search, alias)
  }
  assert.equal(body(), baseline.expected)
})
