import LiveMirror, { revealSelection } from './LiveMirror'
import { reviewText, markedRanges } from '../domain/reviewText'
import { useRef, useState, type RefObject } from 'react'
import Templates from './Templates'
import CopyReview from './CopyReview'
import type { useEdits } from './useEdits'
import { Undo2, Redo2, Maximize2, NotebookTabs } from 'lucide-react'
import './editor.css'

function transferSelection(
  source: HTMLTextAreaElement | null,
  destination: RefObject<HTMLTextAreaElement | null>,
) {
  if (!source) return
  const { selectionStart, selectionEnd, selectionDirection } = source
  requestAnimationFrame(() => {
    const field = destination.current
    if (!field?.getClientRects().length) return
    revealSelection(field, selectionStart, selectionEnd, selectionDirection)
  })
}

type Props = {
  scope: string
  editor: RefObject<HTMLTextAreaElement | null>
  value: string
  change: (v: string, composing: boolean) => void
  controls: ReturnType<typeof useEdits>['controls']
  placeholder: string
  terms?: string[]
  pending: boolean
}
export default function ReviewEditor({
  scope,
  editor,
  value,
  change,
  controls,
  placeholder,
  pending,
  terms,
}: Props) {
  const [highlight, toggle] = useState(true)
  const issues = reviewText(value)
  const ranges = markedRanges(value, issues, terms)
  const [models, show] = useState(false)
  const [expanded, expand] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const wide = useRef<HTMLTextAreaElement>(null)
  const target = expanded ? wide : editor
  function move(back: boolean) {
    controls.move(back)
    target.current?.focus()
  }
  const content = (
    <>
      <div className="qe-actions editor-bar">
        <button type="button" disabled={!controls.undo} title="Ctrl + Z" onClick={() => move(true)}>
          <Undo2 size={16} />
          Desfazer edição
        </button>
        <button
          type="button"
          disabled={!controls.redo}
          title="Ctrl + Y"
          onClick={() => move(false)}
        >
          <Redo2 size={16} />
          Refazer edição
        </button>
        <button type="button" onClick={() => show(true)}>
          <NotebookTabs size={16} />
          Modelos
        </button>
        <button
          type="button"
          onClick={() => {
            if (expanded) {
              dialog.current?.close()
              return
            }
            transferSelection(editor.current, wide)
            expand(true)
            dialog.current?.showModal()
          }}
        >
          <Maximize2 size={16} />
          {expanded ? 'Voltar ao formulário' : 'Expandir evolução'}
        </button>
      </div>
      <label>
        Evolução
        <span className="live-input">
          <textarea
            ref={target}
            autoComplete="off"
            spellCheck={false}
            rows={10}
            value={value}
            placeholder={placeholder}
            onChange={(e) => change(e.target.value, !!(e.nativeEvent as InputEvent).isComposing)}
            onCompositionEnd={controls.finish}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || (!e.ctrlKey && !e.metaKey) || e.altKey) return
              if (e.key === 'Enter') {
                e.preventDefault()
                e.stopPropagation()
                if (!e.repeat && !pending && !e.shiftKey)
                  e.currentTarget
                    .closest('dialog,section')
                    ?.querySelector<HTMLButtonElement>('[data-copy-review]')
                    ?.click()
                return
              }
              const k = e.key.toLowerCase()
              if (k === 'z' || k === 'y') {
                e.preventDefault()
                move(k === 'z' && !e.shiftKey)
              }
            }}
          />
          {ranges.length > 0 && highlight && (
            <LiveMirror target={target} value={value} ranges={ranges} />
          )}
        </span>
      </label>
      {ranges.length > 0 && (
        <aside className="review-alerts" aria-label="Conferência de texto">
          <p>
            {issues.length
              ? 'Possível incoerência no mesmo trecho. Confira o contexto.'
              : 'Confira os trechos destacados e as opções assinaladas na ficha.'}
          </p>
          <button type="button" onClick={() => toggle(!highlight)}>
            {highlight ? 'Texto sem realce' : 'Ativar realce'}
          </button>
          {issues.map(({ first, second, start, end }) => (
            <button
              key={start + '-' + end}
              type="button"
              onClick={() => {
                const el = target.current
                if (!el) return
                revealSelection(el, start, end)
              }}
            >
              {highlight ? (
                <>
                  <mark>{first}</mark> e <mark>{second}</mark>
                </>
              ) : (
                first + ' e ' + second
              )}
            </button>
          ))}
        </aside>
      )}
      {models && (
        <Templates
          scope={scope}
          append={(next) => change([value, next].filter(Boolean).join('\n\n'), false)}
          close={() => {
            show(false)
            requestAnimationFrame(() => target.current?.focus())
          }}
        />
      )}
    </>
  )
  return (
    <>
      {!expanded && content}
      <dialog
        className="module-dialog full-review"
        aria-label="Evolução do atendimento"
        ref={dialog}
        onClose={() => {
          transferSelection(wide.current, editor)
          expand(false)
          show(false)
        }}
      >
        {expanded && (
          <div className="qe-stack">
            {content}
            <CopyReview value={value} pending={pending} select={() => wide.current?.select()} />
          </div>
        )}
      </dialog>
      <label className="editor-width">
        Largura da evolução
        <input
          type="range"
          min={32}
          max={55}
          defaultValue={32}
          onChange={(e) =>
            e.currentTarget
              .closest<HTMLElement>('.qe-grid')
              ?.style.setProperty('--review-width', e.target.value + '%')
          }
        />
      </label>
    </>
  )
}
