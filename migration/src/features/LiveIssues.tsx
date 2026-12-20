import { useLayoutEffect, useRef, useState } from 'react'
import type { Conflict } from '../domain/liveDraft'

type Destination = { field: HTMLElement; label: string; choice?: string }
function reveal(field: HTMLElement) {
  for (let parent = field.parentElement; parent; parent = parent.parentElement) {
    if (parent instanceof HTMLDetailsElement) parent.open = true
  }
  field.focus({ preventScroll: true })
  field.scrollIntoView({ block: 'center' })
}
function destinations(root: Element, issue: Conflict) {
  const out: Destination[] = []
  for (const field of root.querySelectorAll<HTMLElement>(
    'input[name],textarea[name],select[name],button[data-choice]',
  )) {
    if (
      field.closest('[hidden],[inert],dialog,.clinical-review,[style*="display: none"]') ||
      field.matches(':disabled,[type=hidden]')
    )
      continue
    const key = field.dataset.group ?? field.getAttribute('name')
    if (!key || !issue.keys.includes(key)) continue
    const choice = field.dataset.choice
    if (
      choice &&
      (field.getAttribute('aria-pressed') !== 'true' ||
        (issue.values?.length && !issue.values.includes(choice)))
    )
      continue
    const label =
      choice ||
      field.dataset.fieldLabel ||
      field.closest('label')?.firstChild?.textContent?.trim() ||
      key
    out.push({ field, label, choice })
  }
  return out
}
export function focusError(source: HTMLElement, key: string) {
  if (key === 'otMode') {
    const field = source.closest('.qe')?.querySelector<HTMLElement>('[name=otMode]')
    if (field) reveal(field)
    return
  }
  const grid = source.closest('.qe-grid')
  if (!grid) return
  const first = destinations(grid, { message: '', keys: [key] })[0]
  if (first) reveal(first.field)
}
export default function LiveIssues({
  conflicts,
  shown,
}: {
  conflicts: Conflict[]
  shown?: string[]
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [items, setItems] = useState<{ message: string; fields: Destination[] }[]>([])
  const [undo, setUndo] = useState<Destination | null>(null)
  useLayoutEffect(() => {
    const grid = ref.current?.closest('.qe-grid')
    if (!grid) return
    const groups = conflicts
      .map((issue) => ({ message: issue.message, fields: destinations(grid, issue) }))
      .filter((g) => g.fields.length > 0)
    setItems(groups)
    const targets = groups.flatMap((g) => g.fields.map(({ field }) => field))
    targets.forEach((el) => el.classList.add('live-conflict'))
    return () => targets.forEach((el) => el.classList.remove('live-conflict'))
  }, [conflicts])
  return (
    <div ref={ref} className="live-links">
      {items.map(({ message, fields }, i) => (
        <div key={i} role="group" aria-label={message}>
          {!shown?.includes(message) && <p>{message}</p>}
          {fields.map((dest, j) => (
            <div className="qe-actions" key={j}>
              <button type="button" onClick={() => reveal(dest.field)}>
                Ir ao campo · {dest.label}
              </button>
              {dest.choice && (
                <button
                  type="button"
                  onClick={() => {
                    if (dest.field.getAttribute('aria-pressed') === 'true') {
                      dest.field.click()
                      setUndo(dest)
                    }
                  }}
                >
                  Desmarcar “{dest.label}”
                </button>
              )}
            </div>
          ))}
        </div>
      ))}
      {undo && undo.field.isConnected && undo.field.getAttribute('aria-pressed') === 'false' && (
        <button
          type="button"
          onClick={() => {
            if (undo.field.isConnected && undo.field.getAttribute('aria-pressed') === 'false')
              undo.field.click()
            setUndo(null)
          }}
        >
          Desfazer · {undo.label}
        </button>
      )}
    </div>
  )
}
