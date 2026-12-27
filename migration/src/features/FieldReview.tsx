import { ArrowDownRight, ChevronDown } from 'lucide-react'
import { focusError } from './LiveIssues'

type Link = { field: string; label: string; detail: string }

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
