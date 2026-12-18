import { useLayoutEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { splitResult, type Exam, type ExamResult } from '../domain/exams'

interface FormProps {
  exam: Exam
  initial?: ExamResult
  raw?: string
  dates: string[]
  generalDate: string
  extra: boolean
  onSave: (item: ExamResult) => void
  onCancel: () => void
  onSkip?: () => void
}

export function ExamForm({
  exam,
  initial,
  raw,
  dates,
  generalDate,
  extra,
  onSave,
  onCancel,
  onSkip,
}: FormProps) {
  const inline = raw === undefined ? null : splitResult(exam, raw)
  const schema = z
    .object({
      value: z.string().trim().min(1, 'Informe o resultado.'),
      unit: z.string().trim(),
      date: z.union([z.literal(''), z.iso.date()]),
      note: z.string().trim(),
    })
    .superRefine(({ value, unit, date }, ctx) => {
      const typed = splitResult(exam, value)
      const error = (field: 'unit' | 'date', message: string) =>
        ctx.addIssue({ code: 'custom', path: [field], message })
      if (value && typed.structured && typed.value === value && unit)
        error('unit', 'Para texto livre, deixe a unidade vazia e inclua-a no resultado.')
      else if (typed.value !== value && typed.unit !== unit)
        error('unit', 'As unidades são diferentes. Confira o laudo.')
      else if (exam.unit === '%' && !unit && !typed.structured)
        error('unit', 'Informe a unidade do laudo.')
      const collection = date || (extra ? '' : generalDate)
      if (dates.includes(''))
        error('date', 'Cancele e informe a data da coleta anterior antes de adicionar outra.')
      else if (dates.length && (!collection || dates.includes(collection)))
        error('date', 'Informe datas distintas em todas as coletas deste exame.')
    })
  const {
    register,
    handleSubmit,
    setFocus,
    getValues,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema, undefined, { mode: 'sync' }),
    defaultValues: {
      value: inline?.value ?? initial?.value ?? '',
      unit: inline?.unit ?? initial?.unit ?? exam.unit,
      date: initial?.date ?? '',
      note: initial?.note ?? '',
    },
  })
  useLayoutEffect(() => {
    setFocus('value')
  }, [setFocus])
  return (
    <form
      className="qe-editor"
      autoComplete="off"
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return
        if (event.key === 'Enter' && onSkip && event.target instanceof HTMLInputElement) {
          const fields = getValues()
          if (
            !fields.value.trim() &&
            !fields.date &&
            !fields.note.trim() &&
            fields.unit === exam.unit
          ) {
            event.preventDefault()
            onSkip()
            return
          }
        }
      }}
      onSubmit={handleSubmit((fields) =>
        onSave({ ...fields, exam, value: splitResult(exam, fields.value).value }),
      )}
    >
      <h3 id="qe-current">{exam.title}</h3>
      {inline?.conflict && (
        <p className="qe-warning">
          A unidade informada difere do catálogo. Confira antes de confirmar.
        </p>
      )}
      <div className="qe-pair">
        <label>
          Resultado
          <input
            {...register('value')}
            aria-invalid={!!errors.value}
            aria-describedby={errors.value ? 'qe-current qe-value-error' : 'qe-current'}
          />
        </label>
        <label>
          Unidade do laudo
          <input
            {...register('unit')}
            aria-invalid={!!errors.unit}
            aria-describedby={errors.unit ? 'qe-unit-error' : undefined}
          />
        </label>
        <label>
          Data da coleta
          <input
            type="date"
            {...register('date')}
            aria-invalid={!!errors.date}
            aria-describedby={errors.date ? 'qe-date-error' : undefined}
          />
        </label>
        <label>
          Observação
          <input {...register('note')} />
        </label>
      </div>
      {Object.entries(errors).map(([field, error]) => (
        <p key={field} id={'qe-' + field + '-error'} role="alert">
          {error.message}
        </p>
      ))}
      <div className="qe-actions">
        <button className="qe-primary" type="submit">
          {initial ? 'Salvar alteração' : 'Adicionar resultado'}
        </button>
        {onSkip && (
          <button type="button" onClick={onSkip}>
            Pular
          </button>
        )}
        <button type="button" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  )
}
