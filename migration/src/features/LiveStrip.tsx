import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { ChevronDown, FilePenLine, CircleAlert, PencilLine, Activity } from 'lucide-react'
import type { Manual } from './ClinicalReview'
import './live.css'

function Preview({ value, empty }: { value: string; empty: string }) {
  const box = useRef<HTMLParagraphElement>(null)
  const last = useRef('')
  useLayoutEffect(() => {
    const el = box.current
    const previous = last.current
    last.current = value
    if (!el || !value || !el.firstChild) return
    let i = 0
    while (i < value.length && value[i] === previous[i]) i++
    const range = document.createRange()
    range.setStart(el.firstChild, Math.min(i, Math.max(0, value.length - 1)))
    range.collapse(true)
    const point = range.getBoundingClientRect()
    const bounds = el.getBoundingClientRect()
    if (point.height && (point.top < bounds.top || point.bottom > bounds.bottom))
      el.scrollTop += point.top - bounds.top - el.clientHeight / 3
  }, [value])
  return (
    <p ref={box} tabIndex={0}>
      {value || empty}
    </p>
  )
}

export default function LiveStrip({
  text,
  manual,
  pending,
  editor,
}: {
  text: string
  manual: Manual | null
  pending: boolean
  editor: RefObject<HTMLTextAreaElement | null>
}) {
  const [open, setOpen] = useState(false)
  const [showManual, choose] = useState(false)
  const strip = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const bar = strip.current
    const grid = bar?.closest<HTMLElement>('.qe-grid')
    if (!bar || !grid) return
    let frame = 0
    const revealField = ({ target }: FocusEvent) => {
      cancelAnimationFrame(frame)
      if (!(target instanceof HTMLElement) || bar.contains(target) || target.closest('dialog'))
        return
      // O navegador pode considerar visível um campo encoberto pela prévia fixa.
      frame = requestAnimationFrame(() => {
        if (target !== document.activeElement || !target.getClientRects().length) return
        const top = target.getBoundingClientRect().top
        const bottom = bar.getBoundingClientRect().bottom
        if (top < bottom + 4) window.scrollBy({ top: top - bottom - 40, behavior: 'instant' })
      })
    }
    grid.addEventListener('focusin', revealField)
    return () => {
      cancelAnimationFrame(frame)
      grid.removeEventListener('focusin', revealField)
    }
  }, [])
  const stale = manual !== null && manual.source !== text
  const editing = manual !== null && showManual
  const Icon = pending || stale ? CircleAlert : manual ? PencilLine : Activity
  const status = pending
    ? 'Prévia parcial · confira os campos'
    : stale
      ? 'Formulário alterado · edição preservada'
      : manual
        ? 'Edição manual preservada'
        : 'Automático'
  return (
    <div ref={strip} className="live-strip" data-open={open} data-attention={pending || stale}>
      <div>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            choose(false)
            setOpen(!open)
          }}
        >
          <ChevronDown size={16} aria-hidden="true" /> Evolução em tempo real
        </button>
        <button
          type="button"
          aria-label="Abrir editor da evolução"
          onClick={() => {
            setOpen(false)
            const target = editor.current
            target?.focus({ preventScroll: true })
            target?.scrollIntoView({ block: 'center' })
          }}
        >
          <FilePenLine size={17} aria-hidden="true" />
        </button>
      </div>
      {open && (
        <div className="live-body">
          <small role="status">
            <Icon size={15} aria-hidden="true" />
            {status}
          </small>
          {manual && (
            <div className="live-switch" role="group" aria-label="Versão da evolução">
              <button type="button" aria-pressed={!editing} onClick={() => choose(false)}>
                Texto gerado
              </button>
              <button type="button" aria-pressed={editing} onClick={() => choose(true)}>
                Minha edição
              </button>
            </div>
          )}
          <Preview
            key={editing ? 'manual' : 'auto'}
            value={editing ? manual.value : text}
            empty={editing ? 'Edição vazia.' : 'Aguardando preenchimento.'}
          />
        </div>
      )}
    </div>
  )
}
