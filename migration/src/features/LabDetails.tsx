import { useLayoutEffect, useState, useRef, type ChangeEvent } from 'react'
import { ChevronDown, Trash2 } from 'lucide-react'
import { type Details, organisms, urineFields, composeDetails } from '../domain/details'
import './labdetails.css'

type LabProps = {
  fields: Details
  onChange: (next: Details) => void
  disabled: boolean
}
const groups = {
  EAS: { prefix: 'urine', title: 'Sumário de urina' },
  EPF: { prefix: 'epf', title: 'Parasitológico de fezes' },
}
const findings = ['Presente conforme laudo', 'Cistos', 'Trofozoítos', 'Cistos e trofozoítos']

function validation(values: Details) {
  try {
    composeDetails(values)
    return ''
  } catch (error) {
    return error instanceof Error ? error.message : 'Confira o preenchimento do laudo.'
  }
}

function DetailGroup({
  group,
  fields,
  onChange,
  disabled,
  staged,
}: LabProps & { group: keyof typeof groups; staged?: boolean }) {
  const summary = useRef<HTMLElement>(null)
  const { prefix, title } = groups[group]
  const entries = Object.entries(fields).filter(([key]) => key.startsWith(prefix))
  const count = entries.filter(([, value]) => value.trim()).length
  const warning = validation(Object.fromEntries(entries))
  const id = 'detail-' + group

  useLayoutEffect(() => {
    if (staged && summary.current) {
      summary.current.closest('details')?.setAttribute('open', '')
      summary.current.focus()
    }
  }, [staged])

  function clear() {
    if (
      disabled ||
      !count ||
      !window.confirm(
        staged
          ? 'Limpar os campos desta edição? O laudo anterior será mantido até a confirmação.'
          : 'Limpar todos os campos de ' + group + '? Os demais exames serão mantidos.',
      )
    )
      return
    const next = { ...fields }
    for (const [key] of entries) delete next[key]
    onChange(next)
    summary.current?.focus()
  }

  function bind(name: string) {
    return {
      name,
      value: fields[name] ?? '',
      autoComplete: 'off',
      onChange: (
        event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
      ) => {
        if (!disabled) onChange({ ...fields, [name]: event.currentTarget.value })
      },
    }
  }

  function select(name: string, label: string, options: string[]) {
    return (
      <label key={name}>
        {label}
        <select {...bind(name)}>
          <option value="">Não informado</option>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
    )
  }

  return (
    <details id={id} className="qe-detail">
      <summary ref={summary}>
        <span>
          <strong>
            {group} · {title}
          </strong>
          <span className="qe-caption">
            {count === 1 ? '1 campo preenchido' : count + ' campos preenchidos'}
            {warning && <span className="qe-review-flag"> · Conferir laudo</span>}
          </span>
        </span>
        <ChevronDown aria-hidden="true" size={20} />
      </summary>
      <fieldset disabled={disabled} aria-describedby={warning ? id + '-check' : undefined}>
        <legend className="sr-only">{title}</legend>
        {group === 'EAS' ? (
          <>
            <p className="qe-caption">
              Transcreva apenas os itens disponíveis, com os valores e as unidades do laboratório.
              Você pode digitar um valor diferente das sugestões.
            </p>
            <div className="qe-detail-grid">
              <label>
                Data da coleta da urina (se diferente)
                <input type="date" {...bind('urineDate')} />
              </label>
              <label>
                Método / amostra informados no laudo
                <input {...bind('urineMethod')} />
              </label>
              {urineFields.map(([key, label, options]) => {
                const list = options.length ? 'urine-options-' + key : undefined
                return (
                  <label key={key}>
                    {label}
                    <input
                      {...bind('urine_' + key)}
                      list={list}
                      inputMode={['density', 'ph'].includes(key) ? 'decimal' : undefined}
                      placeholder={
                        ['leukocytes', 'rbc'].includes(key)
                          ? 'Ex.: 5–10/campo ou 10.000/mL'
                          : 'Conforme laudo'
                      }
                    />
                    {list && (
                      <datalist id={list}>
                        {options.map((option) => (
                          <option key={option} value={option} />
                        ))}
                      </datalist>
                    )}
                  </label>
                )
              })}
            </div>
            <label>
              Outros achados / observações do sumário
              <textarea rows={2} {...bind('urineNotes')} />
            </label>
          </>
        ) : (
          <>
            <p className="qe-caption">
              Transcreva os achados exatamente como constam no laudo. Campos vazios não entram no
              texto.
            </p>
            {select('epfStatus', 'Resultado do EPF', [
              'Não encontrados na amostra examinada',
              'Achados presentes',
              'Inconclusivo',
            ])}
            <div className="qe-detail-grid">
              <label>
                Data da coleta do EPF (se diferente)
                <input type="date" {...bind('epfDate')} />
              </label>
              <label>
                Método informado no laudo
                <input {...bind('epfMethod')} />
              </label>
              <label>
                Amostra(s) examinada(s)
                <input {...bind('epfSamples')} placeholder="Ex.: 1ª amostra ou 3 amostras" />
              </label>
            </div>
            <h3>Protozoários</h3>
            <p className="qe-caption">
              Selecione apenas os achados descritos. Mantenha a nomenclatura do laboratório,
              inclusive “E. histolytica/dispar” quando indicada.
            </p>
            <div className="qe-detail-grid">
              {organisms.map(([key, label]) => select('epf_' + key, label, findings))}
            </div>
            <label>
              Outros organismos / helmintos / formas / quantidade
              <textarea rows={2} {...bind('epfOther')} />
            </label>
            <label>
              Observações do laudo
              <textarea rows={2} {...bind('epfNotes')} />
            </label>
          </>
        )}
        {warning && (
          <p id={id + '-check'} role="alert">
            {warning}
          </p>
        )}
        <div className="qe-actions">
          <button type="button" disabled={!count} onClick={clear}>
            <Trash2 size={16} aria-hidden="true" />
            Limpar {group}
          </button>
          <button
            type="button"
            onClick={() => {
              const element = summary.current
              if (!element) return
              element.closest('details')?.removeAttribute('open')
              element.focus()
            }}
          >
            Recolher {group}
          </button>
        </div>
      </fieldset>
    </details>
  )
}

export default function LabDetails(props: LabProps) {
  return (
    <section className="qe-card">
      <h2>Laudos detalhados</h2>
      <DetailGroup group="EAS" {...props} />
      <DetailGroup group="EPF" {...props} />
    </section>
  )
}

// O conjunto trabalha sobre uma cópia. Pular ou encerrar descarta apenas a etapa atual.
export function ReportStep({
  group,
  fields,
  onSave,
  onSkip,
  onCancel,
}: {
  group: keyof typeof groups
  fields: Details
  onSave: (next: Details) => void
  onSkip: () => void
  onCancel: () => void
}) {
  const prefix = groups[group].prefix
  const [draft, setDraft] = useState(fields)
  const current = Object.fromEntries(
    Object.entries(draft).filter(([key]) => key.startsWith(prefix)),
  )
  const existing = Object.entries(fields).some(
    ([key, value]) => key.startsWith(prefix) && value.trim(),
  )
  const valid = !validation(current) && composeDetails(current).length > 0
  return (
    <>
      <p className="qe-caption">
        {existing
          ? 'Confira o laudo já registrado. Só a confirmação substitui os dados anteriores.'
          : 'Preencha o laudo ou pule esta etapa.'}{' '}
        Pular ou encerrar descarta as alterações desta etapa.
      </p>
      <DetailGroup staged group={group} fields={draft} onChange={setDraft} disabled={false} />
      <div className="qe-actions">
        <button disabled={!valid} onClick={() => onSave(draft)}>
          Confirmar {group}
        </button>
        <button onClick={onSkip}>Pular {group}</button>
        <button onClick={onCancel}>Encerrar sequência</button>
      </div>
    </>
  )
}
