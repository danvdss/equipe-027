import { BookOpen, ArrowUpRight, Info } from 'lucide-react'
import guidance from '../domain/formGuidance.json'
const notes: Record<string, string[]> = guidance.notes
export function FormGuidance({ kind, title }: { kind: string; title: string }) {
  const lines = notes[kind + '/' + title]
  if (!lines) return null
  return (
    <div className="form-hint">
      <Info aria-hidden="true" size={17} />
      <div>
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </div>
  )
}
export function FormReferences({ kind }: { kind: keyof typeof guidance.refs }) {
  const limits: Partial<Record<typeof kind, string>> = guidance.limits
  return (
    <details className="form-refs">
      <summary>
        <BookOpen size={18} aria-hidden="true" />
        {kind === 'child'
          ? 'Referências científicas e limites'
          : kind === 'renewal'
            ? 'Lista municipal de medicamentos'
            : 'Referências do formulário'}
      </summary>
      <div className="qe-stack">
        {limits[kind] && <p>{limits[kind]}</p>}
        <ul>
          {guidance.refs[kind].map(({ title, url }) => (
            <li key={title}>
              {url ? (
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {title}
                  <ArrowUpRight size={16} aria-hidden="true" />
                  <span className="sr-only"> (nova aba)</span>
                </a>
              ) : (
                title
              )}
            </li>
          ))}
        </ul>
      </div>
    </details>
  )
}
