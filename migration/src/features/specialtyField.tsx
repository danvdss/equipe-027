import type { Dispatch, SetStateAction } from 'react'
import type { Field, Values } from '../domain/specialty'
export type FieldState = {
  id: string
  values: Values
  errors: Record<string, string>
  setValues: Dispatch<SetStateAction<Values>>
}

// Comparar também os erros. Uma alteração em outra linha pode invalidar um campo deste grupo.
export function sameFields(fields: Field[], previous: FieldState, next: FieldState) {
  return (
    previous.id === next.id &&
    previous.setValues === next.setValues &&
    fields.every(
      ({ key }) =>
        previous.values[key] === next.values[key] && previous.errors[key] === next.errors[key],
    )
  )
}
export function scalarField(
  f: Field,
  current: string,
  change: (value: string) => void,
  errors: Record<string, string>,
  id: string,
) {
  const { key, title, type } = f
  const props = {
    name: key,
    value: String(current),
    'aria-invalid': !!errors[key],
    'aria-describedby': errors[key] ? id + '-error-' + key : undefined,
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
    ) => change(event.target.value),
  }
  return (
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
    </label>
  )
}
