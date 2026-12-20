import { type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Field, Values } from '../domain/specialty'
import { motorReferences } from '../domain/specialty/engines/child'
import guidance from '../domain/formGuidance.json'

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
  const rows = fields.filter((f) => f.key.startsWith('pcMotor_'))
  const done = rows.filter((f) => values[f.key]).length
  const windows = group.startsWith('Janelas')
  return (
    <details className="motor-panel">
      <summary>
        <span>{group}</span>
        <small>
          {done}/{rows.length}
        </small>
        <ChevronDown size={17} aria-hidden="true" />
      </summary>
      <div className="qe-stack">
        {windows && <p className="qe-caption">{guidance.windows[0]}</p>}
        {group.startsWith('Reflexos') && <p className="qe-caption">{guidance.reflex}</p>}
        {rows.map(({ key, title, options }) => {
          const id = key.slice('pcMotor_'.length)
          const label = title.split(' · ')[0]
          const extras = fields.filter(
            (f) => f.key === 'pcMotorSource_' + id || f.key === 'pcMotorNote_' + id,
          )
          const checked = values[key]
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
