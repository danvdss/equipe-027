import { partialSections } from '../liveDraft'
import { Care, ChildCare, Cervical, Prenatal, DIU, Implante, inspect } from './engines'
import schema from './schema.json'
const engines = {
  prenatal: Prenatal,
  child: ChildCare,
  diu: DIU,
  implante: Implante,
  cervical: Cervical,
}
export type Kind = keyof typeof engines
export type Issue = { message: string; keys: string[]; values: string[] }
export type Values = Record<string, string | string[]>
export type Field = {
  key: string
  title: string
  type: string
  group?: string
  value?: string
  options?: string[][]
  conditions?: (string | string[])[][]
}
export type Section = { title: string; fields: Field[] }
export const exams = schema.exams
export type Lab = { id: number; trimester: string; kind: string }
const select = (key: string, title: string, values: string[]): Field => ({
  key,
  title,
  type: 'select',
  options: values.map((v) => [v, v]),
})
const setting = select('recordSetting', 'Local do atendimento', [
  'Na unidade',
  'No domicílio',
  'À beira do leito',
  'Sem especificar o local',
])
const author = {
  key: 'recordProfessional',
  title: 'Profissional responsável / registro',
  type: 'text',
}
const yesNo = ['Sim', 'Não']
export function sections(kind: Kind): Section[] {
  const list: Section[] = schema[kind]
  const first = list[0]
  const extra =
    kind === 'prenatal'
      ? [author]
      : kind === 'diu'
        ? [setting, author]
        : kind === 'implante'
          ? [setting]
          : []
  const all = [{ ...first, fields: [...first.fields, ...extra] }, ...list.slice(1)]
  if (kind === 'implante')
    return all.map((section) => ({
      ...section,
      fields: section.fields.flatMap<Field>((field) => {
        if (field.key === 'returnDate') return [{ ...field, title: 'Data do retorno' }]
        if (field.key !== 'requestStatus') return [field]
        return [
          field,
          {
            key: 'insertionDate',
            title: 'Data da inserção agendada',
            type: 'date',
            conditions: [['requestStatus', ['Inserção agendada']]],
          },
        ]
      }),
    }))
  if (kind === 'prenatal')
    all.push({
      title: 'Avaliação médica e encaminhamento',
      fields: [
        select('medicalRequested', 'Avaliação médica solicitada', yesNo),
        select('medicalDone', 'Avaliação médica realizada', yesNo),
        select('renewDone', 'Renovação efetivada conforme orientação médica', yesNo),
        {
          key: 'renewedDetails',
          title: 'Medicamentos renovados / orientação médica',
          type: 'textarea',
          conditions: [['renewDone', ['Sim']]],
        },
        select('referralStatus', 'Situação do encaminhamento', [
          'Realizado',
          'Solicitado',
          'Planejado',
          'Não realizado',
        ]),
        { key: 'referralDetails', title: 'Destino e motivo do encaminhamento', type: 'textarea' },
      ],
    })
  return all
}
export function visible(kind: Kind, f: Field, d: Values) {
  if (
    f.conditions?.some(
      ([key, allowed]) =>
        !Array.isArray(allowed) || !allowed.includes(String(d[String(key)] ?? '')),
    )
  )
    return false
  if (kind === 'diu') return f.value ? DIU.guideActive(f.value, d) : DIU.visible(f.key, d)
  if (kind === 'cervical')
    return f.value ? Cervical.guideActive(f.value, d) : Cervical.active(f.key, d)
  if (kind === 'implante' && f.key === 'c:implantActions')
    return Implante.activeAction(f.value ?? '', String(d.requestStatus ?? ''))
  return true
}
export function prefix(lab: Lab) {
  return 'pnLab_' + lab.trimester + '_' + lab.id
}
export function labFields(lab: Lab) {
  const exam = exams.find((e) => e.kind === lab.kind)
  if (!exam) throw Error('Exame desconhecido')
  return {
    title: exam.title,
    fields: exam.fields.map((f) => ({ ...f, key: f.key.replace(/^record_/, prefix(lab) + '_') })),
  }
}
export function activeData(kind: Kind, values: Values, labs: Lab[]) {
  const data: Values = {}
  for (const f of sections(kind).flatMap((s) => s.fields)) {
    const value = values[f.key]
    if (!value || !visible(kind, f, values)) continue
    if (f.value) {
      if (Array.isArray(value) && value.includes(f.value))
        data[f.key] = [...((data[f.key] as string[]) ?? []), f.value]
    } else if (typeof value === 'string' && value.trim()) {
      data[f.key] = kind === 'diu' && f.type === 'number' ? value.replace(',', '.') : value
    }
  }
  if (kind === 'prenatal')
    for (const lab of labs) {
      const fields = labFields(lab).fields
      for (const { key } of fields)
        if (String(values[key] ?? '').trim()) {
          data[prefix(lab) + '_kind'] = lab.kind
          data[key] = values[key]
        }
    }
  return Care.normalize(data)
}
export function reviewSpecialty(kind: Kind, values: Values, labs: Lab[] = []) {
  const data = activeData(kind, values, labs)
  const errors: Record<string, string> = {}
  const warningTargets: Record<string, string> = {}
  const warnings: string[] = []
  let text = '',
    summary = ''
  const meaningful = Object.keys(data).some(
    (k) =>
      ![
        'mode',
        'igMethod',
        'visitDate',
        'recordDate',
        'recordSetting',
        'recordProfessional',
        'encounterSetting',
        'encounterReason',
      ].includes(k),
  )
  if (!meaningful)
    return { text, errors, warnings, warningTargets, summary, conflicts: [], partial: '' }
  const conflicts = inspect(data, kind)
  try {
    if (kind === 'prenatal') {
      const age = Prenatal.age(data)
      if (age) summary = age.weeks + ' sem · ' + age.days + ' dias · ' + age.method.toUpperCase()
    }
    if (kind === 'child') {
      const age = ChildCare.age(data),
        bmi = ChildCare.bmi(data)
      summary = [age && 'Idade calculada · ' + age, bmi && 'IMC · ' + bmi]
        .filter(Boolean)
        .join(' / ')
    }
    for (const issue of conflicts) warnings.push(issue.message)
    for (const issue of Care.warningList(data, kind)) {
      warnings.push(issue.text)
      warningTargets[issue.text] = issue.key
    }
    if (kind === 'implante') {
      const date = (key: string) =>
        data[key] ? String(data[key]).split('-').reverse().join('/') : ''
      summary =
        'Solicitação: ' +
        (data.requestStatus || 'não informada') +
        (data.insertionDate ? ' em ' + date('insertionDate') : '') +
        ' · Consentimento: ' +
        (data.consent || 'não informado') +
        ' · Retorno: ' +
        ([data.contraceptiveReturnStatus, date('returnDate')].filter(Boolean).join(' · ') ||
          'não informado')
    }
    if (kind !== 'child' && kind !== 'cervical') Care.validate(data, kind)
    text = engines[kind].compose(data)
    if (text && kind !== 'child' && kind !== 'cervical') text = Care.decorate(text, data, kind)
  } catch (e) {
    if (!(e instanceof Error) || e instanceof TypeError || e instanceof ReferenceError) throw e
    const key = 'field' in e ? String(e.field) : '_form'
    errors[key] = e.message
  }
  let partial = ''
  if (!text && Object.keys(errors).length) {
    if (kind !== 'child' && kind !== 'cervical') {
      try {
        const body = engines[kind].compose(data, true)
        if (body) partial = Care.decorate(body, data, kind)
      } catch (e) {
        // Como no cliente original, erros de preenchimento ainda podem exigir a lista de campos.
        if (!(e instanceof Error) || e.name !== 'Error') throw e
      }
    }
    if (!partial)
      partial = partialSections(data, [
        ...sections(kind),
        ...labs.map((lab) => ({
          ...labFields(lab),
          title: lab.trimester + 'º trimestre · ' + labFields(lab).title,
        })),
      ])
  }
  return { text, errors, warnings, warningTargets, summary, conflicts, partial }
}
