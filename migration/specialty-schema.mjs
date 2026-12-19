import { runInNewContext } from 'node:vm'
import { writeFileSync, readFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'
import { sources } from './specialty-source.mjs'
const ui = sources().ui.replace(
  'return {form,mount,compose,issues};',
  'return {form,mount,compose,issues,catalog,row};',
)
const { forms, exams, ot } = runInNewContext(
  ui +
    `\n({ot:Occupational.form().replace('<div id="ot-tests">','<div id="ot-tests">'+Occupational.testRow(1)),forms:{prenatal:Prenatal.form(),child:ChildCare.form(),diu:DIU.form(),implante:Implante.form(),cervical:Cervical.form()},exams:Object.entries(PrenatalExams.catalog).map(([kind,[title]])=>[kind,title,PrenatalExams.row("record",kind)])})`,
  {},
  { timeout: 4000 },
)
function controls(root) {
  const result = []
  for (const el of root.querySelectorAll('input[name],select[name],textarea[name]')) {
    if (el.type === 'hidden') continue
    const key = el.name
    const label = el.closest('label')?.cloneNode(true)
    label?.querySelectorAll('input,select,textarea').forEach((node) => node.remove())
    const title = label?.textContent.trim() || key
    const motor = el.closest('.motor-row')?.querySelector('legend')?.textContent
    const group = el.closest('.motor-age')?.querySelector('summary')?.textContent
    const hint = el.closest('.protege-block')?.querySelector('h3')?.textContent
    const conditions = []
    for (let x = el; x && x !== root; x = x.parentElement) {
      const a = x.dataset
      if (a.if) {
        const [k, v] = a.if.split(':')
        conditions.push([k, [v]])
      }
      if (a.ig) conditions.push(['igMethod', [a.ig]])
      if (a.implantIf) conditions.push([a.implantIf, a.values.split('|')])
      if (a.protegeDate)
        conditions.push([
          'protege' + a.protegeDate + 'Status',
          ['collected', 'pending', 'available'],
        ])
      if (a.protegeResults)
        conditions.push(['protege' + a.protegeResults + 'Status', ['available']])
      if (x.id === 'custom-reason') conditions.push(['encounterReason', ['custom']])
    }
    const type = el.type === 'select-one' ? 'select' : el.type
    if (type === 'radio') {
      const existing = result.find((x) => x.key === key)
      if (existing) {
        existing.options.push([el.value, title])
        continue
      }
    }
    result.push({
      key,
      title: [hint, motor, type === 'radio' ? 'Situação' : title].filter(Boolean).join(' · '),
      type: type === 'radio' ? 'select' : type,
      group,
      ...(conditions.length ? { conditions } : {}),
      ...(type === 'checkbox' ? { value: el.value } : {}),
      ...(el.options
        ? {
            options: [...el.options]
              .filter((o) => o.value)
              .map((o) => [o.value, o.textContent.trim()]),
          }
        : type === 'radio'
          ? { options: [[el.value, title]] }
          : {}),
    })
  }
  return result
}
const od = new JSDOM(ot)
const occupational = [...od.window.document.querySelectorAll('form section')].map((section) => ({
  title: section.querySelector('h2').textContent.trim(),
  fields: controls(section).map((f) => {
    const el = section.querySelector('[name="' + f.key + '"]')
    const group = el.closest('details')?.querySelector('summary')?.textContent
    return { ...f, group }
  }),
}))
od.window.close()
const schema = {}
for (const [kind, html] of Object.entries(forms)) {
  const dom = new JSDOM(html)
  const sections = [...dom.window.document.querySelectorAll('form section, form > details')].map(
    (section) => ({
      title: section.querySelector('h2,summary')?.textContent.trim(),
      fields: controls(section),
    }),
  )
  const list = sections.flatMap((x) => x.fields)
  const missed = [...dom.window.document.querySelectorAll('form [name]')].filter(
    (el) => !list.some((x) => x.key === el.name),
  )
  console.log(
    kind,
    sections.map((x) => x.title + ' ' + x.fields.length),
    missed.map((el) => el.name),
  )
  if (missed.length) throw Error('Há campos não mapeados.')
  schema[kind] = sections.filter(
    (s) => s.fields.length || s.title === 'Resultados de exames por trimestre',
  )
  dom.window.close()
}
schema.exams = exams.map(([kind, title, html]) => ({
  kind,
  title,
  fields: controls(JSDOM.fragment(html)),
}))
for (const [output, content] of [
  ['src/domain/specialty/schema.json', schema],
  ['src/domain/occupational.json', occupational],
]) {
  const payload = JSON.stringify(content) + '\n'
  if (process.argv.includes('--check')) {
    if (readFileSync(output, 'utf8') !== payload)
      throw Error('Atualize e confira o catálogo de fichas com node specialty-schema.mjs.')
  } else writeFileSync(output, payload)
}
