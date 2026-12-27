import { type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Field, Values } from '../domain/specialty'
import { motorReferences } from '../domain/specialty/engines/child'
import guidance from '../domain/formGuidance.json'
import { FieldReview } from './FieldReview'

function motorRows(fields: Field[], values: Values) {
  return fields
    .filter((f) => f.key.startsWith('pcMotor_'))
    .map(({ key, title, options }) => {
      const id = key.slice('pcMotor_'.length)
      const sourceKey = 'pcMotorSource_' + id
      const noteKey = 'pcMotorNote_' + id
      const state = String(values[key] ?? '')
      const source = String(values[sourceKey] ?? '')
      const noted = !!String(values[noteKey] ?? '').trim()
      return {
        key,
        title,
        options,
        label: title.split(' · ')[0],
        sourceKey,
        noteKey,
        state,
        source,
        noted,
        started: !!(state || source || noted),
      }
    })
}

export function MotorReview({ fields, values }: { fields: Field[]; values: Values }) {
  const rows = motorRows(fields, values).filter((row) => row.started)
  return (
    <FieldReview
      title={'Revisar marcos · ' + rows.length}
      items={rows.map(({ key, state, label, source, sourceKey, noted }) => ({
        field: state ? sourceKey : key,
        label,
        detail: [state || 'Sem situação', source || 'Sem fonte', noted && 'Com nota']
          .filter(Boolean)
          .join(' · '),
      }))}
    />
  )
}

export function MotorAssessment({
  group,
  fields,
  values,
  control,
  change,
}: {
  group: string
  fields: Field[]
  values: Values
  control: (f: Field) => ReactNode
  change: (key: string, value: string) => void
}) {
  const rows = motorRows(fields, values)
  const started = rows.filter((row) => row.started).length
  const windows = group.startsWith('Janelas')
  return (
    <details className="motor-panel">
      <summary>
        <span>{group}</span>
        <small title="Registros iniciados">
          {started}/{rows.length}
        </small>
        <ChevronDown size={17} aria-hidden="true" />
      </summary>
      <div className="qe-stack">
        {windows && <p className="qe-caption">{guidance.windows[0]}</p>}
        {group.startsWith('Reflexos') && <p className="qe-caption">{guidance.reflex}</p>}
        {rows.map(({ key, title, options, label, sourceKey, noteKey, state: checked }) => {
          const extras = fields.filter((f) => f.key === sourceKey || f.key === noteKey)
          return (
            <fieldset key={key} className="motor-item" data-field-group={group}>
              <legend>{label}</legend>
              <p className="qe-caption">{motorReferences.get(key)}</p>
              <div className="motor-options">
                {options?.map(([value, text]) => (
                  <label key={value}>
                    <input
                      type="radio"
                      name={key}
                      data-field-label={title}
                      checked={checked === value}
                      value={value}
                      onChange={() => change(key, value)}
                    />
                    {text}
                  </label>
                ))}
                {checked && (
                  <button
                    type="button"
                    className="motor-clear"
                    aria-label={'Limpar situação · ' + label}
                    onClick={() => change(key, '')}
                  >
                    Limpar
                  </button>
                )}
              </div>
              <details data-field-group={group}>
                <summary>
                  Fonte e observações{extras.some((f) => values[f.key]) ? ' · preenchido' : ''}
                </summary>
                <div className="qe-stack">{extras.map(control)}</div>
              </details>
            </fieldset>
          )
        })}
        {windows && <p className="qe-caption">{guidance.windows[1]}</p>}
      </div>
    </details>
  )
}
