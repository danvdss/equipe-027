import { ArrowDownRight, ChevronDown } from 'lucide-react'
import { focusError } from './LiveIssues'
import type { Section, Values } from '../domain/specialty'

type Link = { field: string; label: string; detail: string }

const reviewTitles = {
  diu: 'Revisar DIU',
  implante: 'Revisar solicitação',
  cervical: 'Revisar coleta e laudo',
}

export function SpecialtyLinks({
  kind,
  view,
  values,
}: {
  kind: keyof typeof reviewTitles
  view: Section[]
  values: Values
}) {
  const labels: Record<string, string> = {
    mode: 'Tipo de registro',
    choice: 'Decisão',
    decision: 'Decisão',
    consent: 'Consentimento',
    plan: 'Planejamento',
    scheduledDate: 'Data programada',
    outcome: 'Resultado do atendimento',
    requestStatus: 'Solicitação',
    insertionDate: 'Data da inserção agendada',
    contraceptiveReturnStatus: 'Retorno',
    returnDate: 'Data do retorno',
    cxType: 'Exame',
    cxConsent: 'Concordância',
    cxStatus: 'Coleta',
    cxMethod: 'Forma de coleta',
    cxCytoTechnique: 'Técnica',
    cxDispatch: 'Envio da amostra',
    cxDispatchDate: 'Data de envio',
    cxLab: 'Destino',
    cxResultState: 'Laudo',
    cxReturnDate: 'Retorno',
  }
  const items = view
    .flatMap((section) => section.fields)
    .filter(({ key }) => labels[key])
    .map(({ key, type }) => {
      const value = String(values[key] ?? '')
      return {
        field: key,
        label: labels[key],
        detail: (type === 'date' ? value.split('-').reverse().join('/') : value) || 'Sem registro',
      }
    })
  return <FieldReview title={reviewTitles[kind]} items={items} />
}

export function FieldReview({ title, items }: { title: string; items: Link[] }) {
  if (!items.length) return null
  return (
    <details className="field-review">
      <summary>
        {title}
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <div>
        {items.map(({ field, label, detail }) => (
          <button type="button" key={field} onClick={(e) => focusError(e.currentTarget, field)}>
            <span>
              <strong>{label}</strong>
              {detail}
            </span>
            <ArrowDownRight size={16} aria-hidden="true" />
          </button>
        ))}
      </div>
    </details>
  )
}
