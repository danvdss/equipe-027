// Select only the documentary functions shared with the legacy app. Fail closed on changed boundaries.
import { readFileSync } from 'node:fs'
const read = (file) =>
  readFileSync(new URL('../' + file + '.js', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
function part(text, start, end) {
  const a = text.indexOf(start),
    b = text.indexOf(end, a + start.length)
  if (a < 0 || b < 0) throw Error('Revisar integração do legado: ' + start + ' / ' + end)
  return text.slice(a, b)
}
export function sources() {
  const app = read('app'),
    pn = read('prenatal'),
    notes = read('notes'),
    care = read('care'),
    diu = read('diu'),
    implant = read('implante')
  const common =
    part(app, 'function parseRecordDate', '/* Cervical') +
    part(app, 'const unique =', 'function toast(')
  const ot = part(app, 'const Occupational =', '  // Versioned engine:')
  const occupational =
    part(app, 'const unique =', 'function toast(') +
    part(ot, 'const modalities=', 'const input=') +
    part(ot, 'const date=', 'function taskRow(') +
    part(app, 'function mchat(', '  // Versioned engine:')
  const child = part(app, 'const ChildCare =', 'return {form,mount,compose,issues,age,bmi};')
  const cervical = part(app, 'const Cervical =', 'return {form,compose,issues,mount};')
  const ui =
    common +
    part(app, 'const esc =', 'const unique =') +
    part(app, 'function chips(', 'function outputPanel(') +
    '\nconst drafts={};function outputPanel(){return ""}\n' +
    notes +
    pn +
    diu +
    implant +
    child +
    'return {form}})();\n' +
    cervical +
    'return {form}})();'
  const rules = [
    common,
    part(read('workflow'), 'function inspect(d, p)', "if(p==='renewal')").replace(
      "p==='occupational'?Occupational.issues(d):",
      '',
    ) + 'return issues}',
    part(care, 'const Care =', 'function textState(').replace(
      'if (p === "occupational") return Occupational.warnings(d);',
      '',
    ) +
      part(care, 'function conductBlocks', 'const references =') +
      'return {normalize,validate,decorate,warningList:warnings,locationOpening,conductBlocks,error,referralText,renewalParts}})();',
    part(notes, 'const Narrative =', 'function fallback') + 'return {field}})();',
    part(notes, 'const Notes =', 'function form(') +
      part(notes, 'function opening', 'function mount()') +
      part(notes, 'function complaintText', 'function compose') +
      'return {opening,complaintText}})();',
    part(pn, 'const PrenatalExams', 'function field(') +
      part(pn, 'function compose(d)', 'function mount(') +
      'return {compose,issues}})();',
    part(pn, 'const Prenatal =', 'function select(') +
      part(pn, 'function compose(d, partial', 'return { form, mount') +
      'return {age,compose}})();',
    part(diu, 'const DIU =', 'function control(') +
      part(diu, 'function validate(raw)', 'return { form, mount') +
      'return {compose,visible:(key,d)=>{const g=groups.find(([,fs])=>fs.some(x=>x.key===key));return !g||((!g[2]||g[2](d))&&active(fields.find(x=>x.key===key),d))},guideActive}})();',
    part(implant, 'const Implante =', 'const input =') +
      part(implant, 'function activeAction', 'function mount(') +
      part(implant, 'function validate(d)', 'return { form, mount') +
      'return {compose,activeAction}})();',
    part(child, 'const ChildCare =', 'const input=') +
      part(child, 'const num=', 'function motorRow(') +
      part(child, 'function motorText', 'function form(') +
      part(child, 'function issues', 'function mount(') +
      'return {compose,issues,age,bmi}})();',
    part(cervical, 'const Cervical =', 'function field(') +
      part(cervical, 'function guideActive', 'function form(') +
      part(cervical, 'function compose(d)', 'function mount(') +
      'return {compose,issues,active,guideActive}})();',
  ].join('\n')
  if (/\b(document|window|eval|localStorage|sessionStorage)\b/.test(rules))
    throw Error('O adaptador deve permanecer independente da interface.')
  return {
    ui:
      ui +
      '\n' +
      part(ot, 'const Occupational =', 'function mchat(') +
      'return {form,testRow}})();',
    rules,
    occupational,
  }
}
export function specialtyPlugin() {
  const id = 'virtual:equipe-specialty'
  return {
    name: 'equipe-specialty',
    resolveId(name) {
      if (name === id || name === 'virtual:occupational') return '\0' + name
    },
    load(name) {
      if (name === '\0virtual:occupational') {
        const code = sources().occupational
        if (/\b(document|window|eval|localStorage|sessionStorage)\b/.test(code))
          throw Error('Adaptador de TO inválido')
        return code + '\nexport {compose,issues,warnings}'
      }
      if (name !== '\0' + id) return
      return (
        sources().rules +
        '\nexport {inspect,Care,ChildCare,Cervical,Prenatal,PrenatalExams,DIU,Implante}'
      )
    },
  }
}
