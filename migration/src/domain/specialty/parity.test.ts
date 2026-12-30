// @vitest-environment node
import { motorReferences } from './engines/child'
import guidance from '../formGuidance.json'
import { runInNewContext } from 'node:vm'
import { it, expect } from 'vitest'
import { sources } from '../../../specialty-source.mjs'
import * as current from './engines'
import { sections, type Kind, type Values, exams, labFields, prefix } from './index'

type Engines = typeof current
const previous = runInNewContext(
  sources().rules + '\n;({Care,inspect,ChildCare,Cervical,Prenatal,DIU,Implante})',
) as Engines
const names = {
  child: 'ChildCare',
  prenatal: 'Prenatal',
  diu: 'DIU',
  implante: 'Implante',
  cervical: 'Cervical',
} as const
function snapshot(e: Engines, kind: Kind, input: Values) {
  const d = e.Care.normalize(input)
  const engine = e[names[kind]]
  const issues = e.inspect(d, kind)
  const warnings = e.Care.warningList(d, kind)
  const separate = kind === 'child' || kind === 'cervical'
  try {
    if (!separate) e.Care.validate(d, kind)
    const text = engine.compose(d)
    return { issues, warnings, text: text && !separate ? e.Care.decorate(text, d, kind) : text }
  } catch (error) {
    const err = error as { name: string; message: string; field?: string }
    if (err.name !== 'Error') throw error
    return { issues, warnings, error: err.message, field: err.field }
  }
}
// Os dois fluxos de contracepção acrescentam destino aos erros genéricos do legado.
// A mensagem, os alertas e os destinos já definidos continuam sendo comparados integralmente.
function expectParity(kind: Kind, input: Values, key: string) {
  const expected = snapshot(previous, kind, input)
  // A idade do caso combinado recebe somente a flexão textual no React.
  if (kind === 'child' && expected.text)
    expected.text = expected.text.replace(
      'Idade calculada: 12 mês(es) completos',
      'Idade calculada: 12 meses completos',
    )
  if ((kind === 'diu' || kind === 'implante') && expected.error && !expected.field) {
    if (kind === 'diu' && !input.mode) expected.field = 'mode'
    else if (key === 'requestStatus') expected.field = 'insertionDate'
    else if (key === 'pregnancyAssessment') expected.field = 'pregnancyBasis'
    else if (key !== 'mode') expected.field = key
  }
  expect(snapshot(current, kind, input), key).toEqual(expected)
}

for (const kind of Object.keys(names) as Kind[]) {
  it('compara textos, alertas e rejeições de cada opção em ' + kind, () => {
    const fields = sections(kind).flatMap((s) => s.fields)
    for (const f of fields) {
      const options = f.value
        ? [[f.value]]
        : (f.options?.map((o) => o[0]) ??
          (f.type === 'date'
            ? ['2026-12-20', '2026-02-30']
            : f.type === 'number'
              ? ['0', '1', '-1']
              : ['Texto fictício']))
      for (const value of options) {
        const d: Values = { [f.key]: value }
        expectParity(kind, d, f.key)
      }
    }
  })
}
it('compara visibilidade das decisões condicionais nos dois modos do DIU', () => {
  for (const mode of ['Inserção', 'Avaliação/solicitação'])
    for (const outcome of ['Não realizada', 'Inserção concluída', '']) {
      const d = { mode, outcome }
      for (const f of sections('diu').flatMap((s) => s.fields)) {
        const shown = (e: Engines) =>
          f.value ? e.DIU.guideActive(f.value, d) : e.DIU.visible(f.key, d)
        expect(shown(current), f.key).toBe(shown(previous))
      }
    }
})
it('compara a composição dos exames nos três trimestres', () => {
  for (const exam of exams)
    for (const trimester of ['1', '2', '3']) {
      const lab = { id: 1, kind: exam.kind, trimester }
      const d: Values = {
        [prefix(lab) + '_kind']: exam.kind,
        visitDate: '2026-12-20',
        igMethod: 'dum',
        dum: '2026-10-01',
      }
      for (const f of labFields(lab).fields)
        d[f.key] = f.options?.[0]?.[0] ?? (f.type === 'date' ? '2026-12-15' : '1')
      expect(snapshot(current, 'prenatal', d), exam.title).toEqual(
        snapshot(previous, 'prenatal', d),
      )
    }
})

const contexts: Record<Kind, Values> = {
  child: { pcBirth: '2025-12-01', pcWeight: '10', pcLength: '80' },
  prenatal: { igMethod: 'dum', dum: '2026-10-10', 'c:pnExams': ['1º trimestre'] },
  cervical: {
    cxType: 'DNA-HPV oncogênico',
    cxStatus: 'Realizada',
    cxMethod: 'Autocoleta recebida',
    cxDispatch: 'Encaminhada ao laboratório',
  },
  diu: { mode: 'Inserção', outcome: 'Não realizada', notCompletedReason: 'Exemplo' },
  implante: { requestReason: 'Solicitação inicial', age: '24' },
}

for (const kind of Object.keys(contexts) as Kind[]) {
  it('preserva dados combinados, datas e seleções repetidas em ' + kind, () => {
    const fields = sections(kind).flatMap((section) => section.fields)
    const context = { recordDate: '2026-12-20', visitDate: '2026-12-20', ...contexts[kind] }
    expect(snapshot(current, kind, context).text).toBeTruthy()
    for (const field of fields) {
      const choice = field.options?.find(([value]) => value)?.[0]
      const input: Values = {
        ...context,
        [field.key]: field.value
          ? [field.value, field.value]
          : (choice ??
            (field.type === 'date'
              ? '2026-12-18'
              : field.type === 'number'
                ? '2'
                : '  Registro de teste  ')),
      }
      expectParity(kind, input, field.key)
    }
  })
}

it('preserva os 32 registros motores com fonte e observações sem misturar referências na evolução', () => {
  const fields = sections('child').flatMap((s) => s.fields)
  const statuses = fields.filter((f) => f.key.startsWith('pcMotor_'))
  expect(statuses).toHaveLength(32)
  expect([...motorReferences.keys()].sort()).toEqual(statuses.map((f) => f.key).sort())
  const d: Values = {}
  for (const f of statuses) {
    const id = f.key.slice('pcMotor_'.length)
    const source = fields.find((s) => s.key === 'pcMotorSource_' + id)!
    const note = fields.find((s) => s.key === 'pcMotorNote_' + id)!
    expect(source.group).toEqual(f.group)
    expect(note.group).toEqual(f.group)
    d[f.key] = 'Não avaliado'
    d[source.key] = source.options![1][0]
    d[note.key] = 'Exemplo ' + id
  }
  const now = snapshot(current, 'child', d)
  expect(now).toEqual(snapshot(previous, 'child', d))
  expect(now.text?.match(/Exemplo /g)).toHaveLength(32)
  expect(now.text).not.toMatch(/Pediatrics|Futagi|Unicamp/)
})
it('mantém os textos de apoio vinculados às seções e referências externas em HTTPS', () => {
  for (const kind of Object.keys(names) as Kind[]) {
    const labels = sections(kind).map((s) => kind + '/' + s.title)
    const keys = Object.keys(guidance.notes).filter((key) => key.startsWith(kind + '/'))
    expect(keys.length).toBeGreaterThan(0)
    for (const k of keys) expect(labels).toContain(k)
  }
  const references = Object.values(guidance.refs).flat()
  expect(references.filter((item) => !item.url).map((item) => item.title)).toEqual([
    expect.stringMatching(/^FCM–Unicamp.*em revisão/),
  ])
  for (const item of references) if (item.url) expect(new URL(item.url).protocol).toBe('https:')
})
