import { useRef, useState, type RefObject } from 'react'
import { ChevronDown, FilePenLine } from 'lucide-react'
import './live.css'

export default function LiveStrip({
  text,
  manual,
  pending,
  editor,
}: {
  text: string
  manual: boolean
  pending: boolean
  editor: RefObject<HTMLTextAreaElement | null>
}) {
  const [open, setOpen] = useState(false)
  const last = useRef('')
  // Siga o trecho modificado, inclusive quando um parágrafo anterior é atualizado.
  function position(el: HTMLParagraphElement | null) {
    if (!el || !open || !text || !el.firstChild || last.current === text) return
    let i = 0
    while (i < text.length && text[i] === last.current[i]) i++
    const range = document.createRange()
    range.setStart(el.firstChild, Math.max(0, i - 1))
    range.collapse(true)
    const point = range.getBoundingClientRect()
    if (point.height)
      el.scrollTop += point.top - el.getBoundingClientRect().top - el.clientHeight / 3
    last.current = text
  }
  return (
    <div className="live-strip" data-open={open}>
      <div>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          <ChevronDown size={16} aria-hidden="true" /> Evolução em tempo real
        </button>
        <button
          type="button"
          aria-label="Abrir editor da evolução"
          onClick={() => {
            setOpen(false)
            editor.current?.focus({ preventScroll: true })
            editor.current?.scrollIntoView({ block: 'center' })
          }}
        >
          <FilePenLine size={17} aria-hidden="true" />
        </button>
      </div>
      {open && (
        <div className="live-body">
          <small>
            {pending
              ? 'Prévia parcial · confira os campos'
              : manual
                ? 'Texto gerado · edição manual preservada'
                : 'Automático'}
          </small>
          <p tabIndex={0} ref={position}>
            {text || 'Aguardando preenchimento.'}
          </p>
        </div>
      )}
    </div>
  )
}
