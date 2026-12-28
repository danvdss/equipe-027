import { memo, type Dispatch, type SetStateAction } from 'react'
import { ChevronDown, ArrowUp, Trash2, ChevronsDownUp } from 'lucide-react'
import { exams, prefix, type Field, type Lab } from '../domain/specialty'
import { indexLabel, searchFields } from './fieldSearch'
import { scalarField, sameFields, type FieldState } from './specialtyField'

const catalog = exams.map(({ kind, title }) => ({ kind, title, ...indexLabel(title, '') }))
export function ExamPicker({
  picker,
  choose,
  query,
  search,
}: {
  picker: string
  choose: (kind: string) => void
  query: string
  search: (value: string) => void
}) {
  const matches = searchFields(catalog, query)
  return (
    <>
      <label>
        Buscar exame por nome
        <input
          type="search"
          value={query}
          placeholder="Ex.: hemograma"
          onChange={(e) => {
            search(e.target.value)
            choose('')
          }}
        />
      </label>
      <label>
        Exame
        <select value={picker} onChange={(e) => choose(e.target.value)}>
          <option value="">Escolher exame</option>
          {matches.map((x) => (
            <option key={x.kind} value={x.kind}>
              {x.title}
            </option>
          ))}
        </select>
      </label>
      {query && (
        <p className="qe-caption" role="status">
          {!matches.length
            ? 'Nenhum exame encontrado.'
            : matches.length === 1
              ? '1 exame encontrado.'
              : matches.length + ' exames encontrados.'}
        </p>
      )}
    </>
  )
}

type Props = FieldState & {
  record: { lab: Lab; title: string; fields: Field[] }
  setLabs: Dispatch<SetStateAction<Lab[]>>
}

function focus(target: HTMLElement | null | undefined) {
  target?.focus({ preventScroll: true })
  target?.scrollIntoView({ block: 'center', behavior: 'instant' })
}

export const RecordNavigation = memo(function RecordNavigation({
  records,
  id,
}: {
  records: Props['record'][]
  id: string
}) {
  if (records.length < 2) return null
  function open(key: string) {
    const row = document.getElementById(id + key)
    if (!(row instanceof HTMLDetailsElement)) return
    row.open = true
    focus(row.querySelector('select'))
  }
  return (
    <div className="qe-stack prenatal-navigation">
      <label>
        Ir ao exame registrado
        <select value="" onChange={(event) => open(event.target.value)}>
          <option value="">Escolher registro</option>
          {['1', '2', '3'].map((t) => {
            const group = records.filter((r) => r.lab.trimester === t)
            return (
              group.length > 0 && (
                <optgroup key={t} label={t + 'º trimestre (' + group.length + ')'}>
                  {group.map(({ lab, title }) => (
                    <option key={lab.id} value={prefix(lab)}>
                      {lab.id} · {title}
                    </option>
                  ))}
                </optgroup>
              )
            )
          })}
        </select>
      </label>
      <button
        type="button"
        onClick={() => {
          for (const { lab } of records)
            document.getElementById(id + prefix(lab))?.removeAttribute('open')
        }}
      >
        <ChevronsDownUp size={16} aria-hidden />
        Recolher exames
      </button>
    </div>
  )
})

function RecordRow({ record, id, values, errors, setValues, setLabs }: Props) {
  const { lab, title, fields } = record
  const base = prefix(lab)
  const heading = lab.trimester + 'º trimestre · ' + title + ' · registro ' + lab.id
  const date = String(values[base + '_date'] ?? '')
    .split('-')
    .reverse()
    .join('/')
  const status = values[base + '_status'] || 'Situação não informada'
  const highlights = fields
    .filter(
      (f) =>
        !/_(status|date|report|source|kit|stage|method|name|note)$/.test(f.key) &&
        String(values[f.key] ?? '').trim(),
    )
    .slice(0, 2)
  function picker() {
    const add = document.getElementById(id + 'addLab')
    return add?.matches(':disabled')
      ? add.previousElementSibling?.querySelector<HTMLInputElement>('input[type=search]')
      : add
  }
  function remove(button: HTMLButtonElement) {
    if (
      fields.some((f) => String(values[f.key] ?? '').trim()) &&
      !window.confirm('Excluir este registro de exame?')
    )
      return
    const row = button.closest('details')!
    const target =
      row.nextElementSibling?.querySelector('summary') ??
      row.previousElementSibling?.querySelector('summary') ??
      picker()
    setValues((previous) => {
      const keep = { ...previous }
      for (const f of fields) delete keep[f.key]
      return keep
    })
    setLabs((previous) => previous.filter((x) => x.id !== lab.id))
    requestAnimationFrame(() => focus(target))
  }
  return (
    <details className="prenatal-record" open id={id + base}>
      <summary>
        <span>{heading}</span>
        <ChevronDown size={18} aria-hidden />
        <span className="prenatal-brief">
          {date || 'Sem data'} · {status}
          {highlights.map((f) => ' · ' + f.title + ': ' + values[f.key])}
        </span>
      </summary>
      <fieldset className="qe-stack">
        <legend className="sr-only">{heading}</legend>
        {fields.map((f) =>
          scalarField(
            f,
            String(values[f.key] ?? ''),
            (value) => setValues((previous) => ({ ...previous, [f.key]: value })),
            errors,
            id,
          ),
        )}
        <div>
          <button type="button" onClick={() => focus(picker())}>
            <ArrowUp size={16} aria-hidden />
            Voltar à inclusão
          </button>
          <button type="button" onClick={(e) => remove(e.currentTarget)}>
            <Trash2 size={16} aria-hidden />
            Remover exame {lab.id}
          </button>
        </div>
      </fieldset>
    </details>
  )
}

export const PrenatalRecord = memo(
  RecordRow,
  (prev, next) =>
    prev.record === next.record &&
    prev.setLabs === next.setLabs &&
    sameFields(next.record.fields, prev, next),
)
