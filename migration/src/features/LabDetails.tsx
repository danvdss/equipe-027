import { useLayoutEffect, useRef, useState, type ChangeEvent } from 'react'
import { ChevronDown, Trash2 } from 'lucide-react'
import {
  type DetailGroup as DetailGroupName,
  type Details,
  collectionIndexes,
  organisms,
  urineFields,
  composeDetails,
} from '../domain/details'
import './labdetails.css'

type LabProps = {
  fields: Details
  onChange: (next: Details) => void
  disabled: boolean
  generalDate: string
}
const groups: Record<DetailGroupName, { prefix: string; title: string }> = {
  EAS: { prefix: 'urine', title: 'Sumário de urina' },
  EPF: { prefix: 'epf', title: 'Parasitológico de fezes' },
}
const findings = ['Presente conforme laudo', 'Cistos', 'Trofozoítos', 'Cistos e trofozoítos']

function scopedPrefix(group: DetailGroupName, index: number) {
  return groups[group].prefix + (index === 0 ? '' : String(index + 1))
}

function belongsToCollection(key: string, prefix: string) {
  return key.startsWith(prefix) && !/^\d/.test(key.slice(prefix.length))
}

function collectionEntries(fields: Details, prefix: string) {
  return Object.entries(fields).filter(
    ([key]) => belongsToCollection(key, prefix) && key !== prefix + 'Added',
  )
}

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
  index,
  fields,
  onChange,
  disabled,
  generalDate,
  staged,
  autoOpen,
  onRemove,
}: LabProps & {
  group: DetailGroupName
  index: number
  staged?: boolean
  autoOpen?: boolean
  onRemove?: () => void
}) {
  const summary = useRef<HTMLElement>(null)
  const prefix = scopedPrefix(group, index)
  const title = groups[group].title
  const entries = collectionEntries(fields, prefix)
  const count = entries.filter(([, value]) => value.trim()).length
  const warning = validation({ ...Object.fromEntries(entries), date: generalDate })
  const id = 'detail-' + group + (index === 0 ? '' : '-' + (index + 1))
  const collectionLabel = index === 0 ? '' : ' · coleta ' + (index + 1)

  useLayoutEffect(() => {
    if ((staged || autoOpen) && summary.current) {
      summary.current.closest('details')?.setAttribute('open', '')
      summary.current.focus()
    }
  }, [staged, autoOpen])

  function clear() {
    if (
      disabled ||
      !count ||
      !window.confirm(
        staged
          ? 'Limpar os campos desta edição? O laudo anterior será mantido até a confirmação.'
          : 'Limpar os campos desta coleta de ' + group + '? Os demais exames serão mantidos.',
      )
    )
      return
    const next = { ...fields }
    for (const [key] of entries) delete next[key]
    onChange(next)
    summary.current?.focus()
  }

  function remove() {
    if (disabled || !onRemove) return
    if (
      count &&
      !window.confirm(
        'Remover os dados da coleta ' +
          (index + 1) +
          ' de ' +
          group +
          '? Os demais exames serão mantidos.',
      )
    )
      return
    onRemove()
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
    <details id={id} className="qe-detail" data-field-group={group + ' · Coleta ' + (index + 1)}>
      <summary ref={summary}>
        <span>
          <strong>
            {group} · {title}
            {collectionLabel}
          </strong>
          <span className="qe-caption">
            {count === 1 ? '1 campo preenchido' : count + ' campos preenchidos'}
            {warning && <span className="qe-review-flag"> · Conferir laudo</span>}
          </span>
        </span>
        <ChevronDown aria-hidden="true" size={20} />
      </summary>
      <fieldset disabled={disabled} aria-describedby={warning ? id + '-check' : undefined}>
        <legend className="sr-only">
          {title}
          {collectionLabel}
        </legend>
        {group === 'EAS' ? (
          <>
            <p className="qe-caption">
              Transcreva apenas os itens disponíveis, com os valores e as unidades do laboratório.
              Você pode digitar um valor diferente das sugestões.
            </p>
            <div className="qe-detail-grid">
              <label>
                Data da coleta da urina{collectionLabel} (se diferente)
                <input type="date" {...bind(prefix + 'Date')} />
              </label>
              <label>
                Método / amostra informados no laudo
                <input {...bind(prefix + 'Method')} />
              </label>
              {urineFields.map(([key, label, options]) => {
                const list = options.length
                  ? 'urine-options-' + key + (index === 0 ? '' : '-' + (index + 1))
                  : undefined
                return (
                  <label key={key}>
                    {label}
                    <input
                      {...bind(prefix + '_' + key)}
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
              <textarea rows={2} {...bind(prefix + 'Notes')} />
            </label>
          </>
        ) : (
          <>
            <p className="qe-caption">
              Transcreva os achados exatamente como constam no laudo. Campos vazios não entram no
              texto.
            </p>
            {select(prefix + 'Status', 'Resultado do EPF', [
              'Não encontrados na amostra examinada',
              'Achados presentes',
              'Inconclusivo',
            ])}
            <div className="qe-detail-grid">
              <label>
                Data da coleta do EPF{collectionLabel} (se diferente)
                <input type="date" {...bind(prefix + 'Date')} />
              </label>
              <label>
                Método informado no laudo
                <input {...bind(prefix + 'Method')} />
              </label>
              <label>
                Amostra(s) examinada(s)
                <input {...bind(prefix + 'Samples')} placeholder="Ex.: 1ª amostra ou 3 amostras" />
              </label>
            </div>
            <h3>Protozoários</h3>
            <p className="qe-caption">
              Selecione apenas os achados descritos. Mantenha a nomenclatura do laboratório,
              inclusive “E. histolytica/dispar” quando indicada.
            </p>
            <div className="qe-detail-grid">
              {organisms.map(([key, label]) => select(prefix + '_' + key, label, findings))}
            </div>
            <label>
              Outros organismos / helmintos / formas / quantidade
              <textarea rows={2} {...bind(prefix + 'Other')} />
            </label>
            <label>
              Observações do laudo
              <textarea rows={2} {...bind(prefix + 'Notes')} />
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
          {onRemove && (
            <button type="button" onClick={remove}>
              <Trash2 size={16} aria-hidden="true" />
              Remover coleta {index + 1}
            </button>
          )}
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
  function addCollection(group: DetailGroupName) {
    const indexes = collectionIndexes(props.fields, group)
    const index = indexes[indexes.length - 1] + 1
    const marker = scopedPrefix(group, index) + 'Added'
    props.onChange({ ...props.fields, [marker]: '1' })
  }

  function removeCollection(group: DetailGroupName, index: number) {
    const prefix = scopedPrefix(group, index)
    const next = { ...props.fields }
    for (const key of Object.keys(next)) {
      if (belongsToCollection(key, prefix)) delete next[key]
    }
    props.onChange(next)
    document.getElementById('add-' + group)?.focus()
  }

  function renderGroup(group: DetailGroupName) {
    return collectionIndexes(props.fields, group).map((index) => (
      <DetailGroup
        key={group + '-' + index}
        group={group}
        index={index}
        {...props}
        autoOpen={index > 0}
        onRemove={index === 0 ? undefined : () => removeCollection(group, index)}
      />
    ))
  }

  const warning = validation({ ...props.fields, date: props.generalDate })
  const collectionWarning =
    warning.includes('datas distintas') || warning.includes('data própria para a coleta adicional')
      ? warning
      : ''

  return (
    <section className="qe-card" data-sheet="Laudos detalhados">
      <h2>Laudos detalhados</h2>
      {collectionWarning && (
        <p className="qe-warning" role="alert">
          {collectionWarning}
        </p>
      )}
      {renderGroup('EAS')}
      <button
        id="add-EAS"
        type="button"
        disabled={props.disabled}
        onClick={() => addCollection('EAS')}
      >
        Adicionar outra coleta de EAS
      </button>
      {renderGroup('EPF')}
      <button
        id="add-EPF"
        type="button"
        disabled={props.disabled}
        onClick={() => addCollection('EPF')}
      >
        Adicionar outra coleta de EPF
      </button>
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
  group: DetailGroupName
  fields: Details
  onSave: (next: Details) => void
  onSkip: () => void
  onCancel: () => void
}) {
  const prefix = scopedPrefix(group, 0)
  const [draft, setDraft] = useState(fields)
  const current = Object.fromEntries(collectionEntries(draft, prefix))
  const existing = collectionEntries(fields, prefix).some(([, value]) => value.trim())
  const valid = !validation(current) && composeDetails(current).length > 0
  return (
    <>
      <p className="qe-caption">
        {existing
          ? 'Confira o laudo já registrado. Só a confirmação substitui os dados anteriores.'
          : 'Preencha o laudo ou pule esta etapa.'}{' '}
        Pular ou encerrar descarta as alterações desta etapa.
      </p>
      <DetailGroup
        staged
        group={group}
        index={0}
        fields={draft}
        onChange={setDraft}
        disabled={false}
        generalDate=""
      />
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
