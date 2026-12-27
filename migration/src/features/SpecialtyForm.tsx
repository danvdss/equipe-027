import { FormGuidance, FormReferences } from './FormGuidance'
import { MotorAssessment, MotorReview } from './MotorAssessment'
import { switchCervicalExam } from '../domain/specialty/engines/cervical'
import { SpecialtyLinks } from './FieldReview'
import { SectionNav } from './SectionNav'
import { focusError } from './LiveIssues'
import { useWritingAid } from './WritingAid'
import LiveStrip from './LiveStrip'
import { useEdits } from './useEdits'
import Anamnesis from './Anamnesis'
import { SectionTitle } from './SectionTitle'
import { FormTitle } from './FormTitle'
import { lazy, Suspense, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { ActiveModule } from '../components/modules'
import {
  exams,
  labFields,
  prefix,
  reviewSpecialty,
  sections,
  visible,
  type Field,
  type Lab,
  type Values,
} from '../domain/specialty'
import ClinicalReview, { type Manual } from './ClinicalReview'
import './quickexam.css'
import './clinical.css'
import './specialty.css'

const Growth = lazy(() => import('./Growth'))
type Props = {
  module: Extract<ActiveModule, { specialty: true }>
  onDraft: (path: string, active: boolean) => void
}
const help = {
  prenatal: 'Selecione a referência de datação e registre os exames no trimestre correspondente.',
  child:
    'Separe o relato do responsável das observações da consulta. Os marcos não classificam o desenvolvimento.',
  diu: 'Selecione a modalidade do atendimento. A ficha não determina elegibilidade.',
  implante: 'Registro de avaliação e solicitação do implante. Não atesta inserção.',
  cervical:
    'Ao trocar de exame, a história e os achados permanecem. Cada exame guarda sua coleta e seu retorno.',
}
const groupLabels: Record<string, string> = {
  'c:pnRenew': 'Medicamentos considerados para renovação',
  'c:pnUsing': 'Medicamentos em uso informado',
  'c:pnExams': 'Exames solicitados por trimestre',
  'c:pnGuides': 'Orientações realizadas',
  'c:pnProcedures': 'Procedimentos e ações',
  'c:implantGuides': 'Orientações realizadas',
  'c:implantActions': 'Ações registradas',
  'c:diuGuides': 'Orientações realizadas',
  'c:cxGuides': 'Orientações realizadas',
  'c:pcCare': 'Ações e acompanhamento',
}
function filled(field: Field, values: Values) {
  const v = values[field.key]
  return Array.isArray(v) ? !!field.value && v.includes(field.value) : !!v?.trim()
}
export default function SpecialtyForm({ module: { kind, path, name }, onDraft }: Props) {
  const id = useId()
  const [values, setValues] = useState<Values>({})
  const [otherCollections, setOtherCollections] = useState<Record<string, Values>>({})
  const [labs, setLabs] = useState<Lab[]>([])
  const [trimester, setTrimester] = useState('1')
  const [picker, setPicker] = useState('')
  const next = useRef(1)
  const aid = useWritingAid()
  const edits = useEdits<Manual | null>(null)
  const { current: manual, edit: setManual } = edits
  const editor = useRef<HTMLTextAreaElement>(null)
  const [anamnesis, setAnamnesis] = useState<Record<string, string>>({})
  const draft =
    aid.dirty ||
    Object.values(anamnesis).some(Boolean) ||
    !!labs.length ||
    manual !== null ||
    Object.values(otherCollections).some((data) =>
      Object.values(data).some((v) => (Array.isArray(v) ? v.length : v.trim())),
    ) ||
    Object.values(values).some((v) => (Array.isArray(v) ? v.length : v.trim()))
  useEffect(() => onDraft(path, draft), [draft, path, onDraft])
  const view = useMemo(
    () =>
      sections(kind)
        .map((s) => {
          const fields = s.fields.filter((f) => visible(kind, f, values))
          const title =
            kind === 'cervical' &&
            s.title === 'Amostra e procedimento' &&
            !fields.some((f) => f.key === 'cxDate')
              ? 'Intercorrências e acompanhamento'
              : s.title
          return { title, fields }
        })
        .filter((s) => s.fields.length || s.title === 'Resultados de exames por trimestre'),
    [kind, values],
  )
  const {
    errors,
    warnings,
    warningTargets,
    text: generated,
    summary,
    partial,
    conflicts,
  } = useMemo(() => reviewSpecialty(kind, values, labs), [kind, values, labs])
  const text = generated || partial
  const examType = kind === 'cervical' ? view[0].fields.find((f) => f.key === 'cxType') : undefined
  function control(f: Field) {
    const { key, title, type, value } = f
    const current = values[key] ?? ''
    const change = (v: string | string[]) => {
      if (kind === 'cervical' && key === 'cxType' && typeof v === 'string') {
        const next = switchCervicalExam(values, otherCollections, v)
        setOtherCollections(next.saved)
        setValues(next.values)
      } else setValues({ ...values, [key]: v })
    }
    if (type === 'checkbox' && value) {
      const selected = Array.isArray(current) ? current : []
      const checked = selected.includes(value)
      return (
        <button
          type="button"
          className="specialty-option"
          key={key + value}
          name={key}
          data-choice={value}
          aria-pressed={checked}
          onClick={() =>
            change(checked ? selected.filter((x) => x !== value) : [...selected, value])
          }
        >
          {checked && <span aria-hidden="true">✓</span>}
          {title}
        </button>
      )
    }
    const props = {
      name: key,
      value: String(current),
      'aria-invalid': !!errors[key],
      'aria-describedby': errors[key] ? id + '-error-' + key : undefined,
      onChange: (
        event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
      ) => change(event.target.value),
    }
    return aid.wrap(
      key,
      String(current),
      change,
      <label key={key} className={type === 'textarea' ? 'wide-field' : undefined}>
        {title}
        {type === 'select' ? (
          <select {...props}>
            <option value="">Não informado</option>
            {f.options?.map(([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </select>
        ) : type === 'textarea' ? (
          <textarea {...props} rows={2} />
        ) : (
          <input
            {...props}
            type={type === 'number' ? 'text' : type}
            inputMode={type === 'number' ? 'decimal' : undefined}
          />
        )}
        {errors[key] && (
          <span className="clinical-error" id={id + '-error-' + key}>
            {errors[key]}
          </span>
        )}
      </label>,
    )
  }
  function examList() {
    return (
      <div className="qe-stack">
        <div className="qe-pair">
          <label>
            Trimestre
            <select value={trimester} onChange={(e) => setTrimester(e.target.value)}>
              {[1, 2, 3].map((t) => (
                <option key={t} value={t}>
                  {t}º trimestre
                </option>
              ))}
            </select>
          </label>
          <label>
            Exame
            <select value={picker} onChange={(e) => setPicker(e.target.value)}>
              <option value="">Escolher exame</option>
              {exams.map((x) => (
                <option key={x.kind} value={x.kind}>
                  {x.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button
          type="button"
          disabled={!picker}
          onClick={() => {
            const lab = { id: next.current++, trimester, kind: picker }
            setLabs([...labs, lab])
            requestAnimationFrame(() =>
              document
                .getElementById(id + prefix(lab))
                ?.querySelector<HTMLElement>('input,select,textarea')
                ?.focus(),
            )
          }}
        >
          Adicionar exame
        </button>
        {labs.map((lab) => {
          const { title, fields } = labFields(lab)
          return (
            <fieldset id={id + prefix(lab)} key={lab.id} className="renew-row qe-stack">
              <legend>
                {lab.trimester}º trimestre · {title} · registro {lab.id}
              </legend>
              {fields.map(control)}
              <button
                type="button"
                onClick={() => {
                  if (
                    fields.some((f) => filled(f, values)) &&
                    !window.confirm('Excluir este registro de exame?')
                  )
                    return
                  const keep = { ...values }
                  for (const f of fields) delete keep[f.key]
                  setValues(keep)
                  setLabs(labs.filter((x) => x.id !== lab.id))
                }}
              >
                Remover exame {lab.id}
              </button>
            </fieldset>
          )
        })}
      </div>
    )
  }
  return (
    <div
      className="qe clinical specialty specialty-form"
      onKeyDown={(event) => {
        if (
          (event.ctrlKey || event.metaKey) &&
          !event.altKey &&
          event.key === 'Enter' &&
          !event.nativeEvent.isComposing
        ) {
          event.preventDefault()
          editor.current?.focus()
        }
      }}
    >
      <FormTitle kind={kind} title={name} searchable />
      <p className="qe-caption">{help[kind]} Rascunho apagado ao sair ou recarregar.</p>
      <div className="qe-grid">
        <LiveStrip
          editor={editor}
          text={text}
          manual={manual}
          pending={Object.keys(errors).length > 0}
        />
        <form className="qe-stack" autoComplete="off" onSubmit={(event) => event.preventDefault()}>
          {examType && control(examType)}
          <Anamnesis
            kind={kind}
            values={anamnesis}
            update={setAnamnesis}
            text={text}
            manual={manual}
            insert={(value) => {
              setManual(value)
              editor.current?.focus()
            }}
          />
          <SectionNav structure={view.map((s) => s.title).join('|')} kind={kind} editor={editor} />
          {(kind === 'diu' || kind === 'implante' || kind === 'cervical') && (
            <SpecialtyLinks kind={kind} view={view} values={values} />
          )}
          {view.map((section, i) => {
            const inputs =
              examType && i === 0 ? section.fields.filter((f) => f !== examType) : section.fields
            const groups = [...new Set(inputs.map((f) => f.group).filter(Boolean))]
            const count = inputs.length
              ? inputs.filter((f) => filled(f, values)).length
              : labs.length
            return (
              <details
                className="qe-card specialty-panel"
                data-sheet={section.title}
                id={id + 'section' + i}
                key={section.title}
                open={i === 0 || (kind === 'prenatal' && i === 1)}
              >
                <SectionTitle title={section.title} count={count} />
                <div className="qe-stack section-fields">
                  <FormGuidance kind={kind} title={section.title} />
                  {groups.length > 0 && <MotorReview fields={inputs} values={values} />}
                  {inputs
                    .filter((f) => !f.group)
                    .map((field, index, list) => {
                      if (!groupLabels[field.key]) return control(field)
                      if (list[index - 1]?.key === field.key) return null
                      return (
                        <fieldset className="qe-stack renew-row" key={field.key}>
                          <legend>{groupLabels[field.key]}</legend>
                          {list.filter((f) => f.key === field.key).map(control)}
                        </fieldset>
                      )
                    })}
                  {groups.map(
                    (group) =>
                      group && (
                        <MotorAssessment
                          key={group}
                          group={group}
                          fields={inputs.filter((f) => f.group === group)}
                          values={values}
                          control={control}
                          change={(key, v) => setValues({ ...values, [key]: v })}
                        />
                      ),
                  )}
                  {groups.length > 0 && <FormReferences kind="child" />}
                  {!inputs.length && examList()}
                  {kind === 'child' && inputs.some((f) => f.key === 'pcWeight') && (
                    <Suspense fallback={<p role="status">Preparando curvas…</p>}>
                      <Growth values={values} />
                    </Suspense>
                  )}
                </div>
              </details>
            )
          })}
          {kind !== 'child' && <FormReferences kind={kind} />}
        </form>
        <div className="specialty-output qe-stack">
          {summary && (
            <p className="specialty-summary" role="status">
              {summary}
            </p>
          )}
          {warnings.length > 0 && (
            <div className="qe-warning" role="status">
              <strong>Pontos para conferir</strong>
              {warnings.map((w, i) => (
                <p key={i}>
                  {warningTargets[w] ? (
                    <button
                      type="button"
                      onClick={(e) => focusError(e.currentTarget, warningTargets[w])}
                    >
                      {w}
                    </button>
                  ) : (
                    w
                  )}
                </p>
              ))}
            </div>
          )}
          <ClinicalReview
            conflicts={conflicts}
            warnings={warnings}
            editor={editor}
            name={name}
            draft={draft}
            text={text}
            manual={manual}
            errors={errors}
            edits={edits}
            snapshot={() => {
              const counter = next.current
              return () => {
                aid.restore()
                setAnamnesis(anamnesis)
                setValues(values)
                setOtherCollections(otherCollections)
                setLabs(labs)
                setPicker(picker)
                setTrimester(trimester)
                next.current = counter
              }
            }}
            clear={() => {
              aid.clear()
              setAnamnesis({})
              setValues({})
              setOtherCollections({})
              setLabs([])
              setPicker('')
              setTrimester('1')
              next.current = 1
            }}
          />
        </div>
      </div>
    </div>
  )
}
