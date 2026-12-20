import ReviewEditor from './ReviewEditor'
import type { useEdits } from './useEdits'
import { FileCheck2, RotateCcw, Trash2 } from 'lucide-react'
import { useState, type RefObject } from 'react'
import CopyReview from './CopyReview'
import ParagraphMerge from './ParagraphMerge'
export type Manual = { value: string; source: string }
type Props = {
  editor: RefObject<HTMLTextAreaElement | null>
  name: string
  draft: boolean
  text: string
  errors: Partial<Record<string, string>>
  manual: Manual | null
  edits: ReturnType<typeof useEdits<Manual | null>>
  snapshot: () => () => void
  clear: () => void
}
export default function ClinicalReview({
  editor,
  name,
  draft,
  text,
  errors,
  manual,
  edits,
  clear,
  snapshot,
}: Props) {
  const setManual = edits.edit
  const [recovery, save] = useState<{ restore: () => void; manual: Manual | null } | null>(null)
  const [previous, setPrevious] = useState<Manual | null>(null)
  const pending = Object.keys(errors).length > 0
  const stale = manual !== null && manual.source !== text
  return (
    <section className="qe-card clinical-review">
      <header className="review-header">
        <FileCheck2 size={21} aria-hidden="true" />
        <h2>Revisão</h2>
        {draft && (
          <span data-attention={pending || stale}>
            {pending
              ? 'Conferir campos'
              : stale
                ? 'Ver alterações'
                : manual
                  ? 'Edição manual'
                  : 'Rascunho'}
          </span>
        )}
      </header>
      {pending && (
        <div role="alert">
          <strong>Revise antes de copiar</strong>
          {Object.entries(errors).map(([key, error]) =>
            key === '_form' ? (
              <p key={key}>{error}</p>
            ) : (
              <button
                key={key}
                type="button"
                onClick={(event) => {
                  const root = event.currentTarget.closest('.clinical')
                  const target = root?.querySelector<HTMLElement>(
                    key === 'state' ? '.clinical-options button' : '[name="' + key + '"]',
                  )
                  for (let n = target?.parentElement; n && n !== root; n = n.parentElement)
                    if (n instanceof HTMLDetailsElement) n.open = true
                  target?.focus()
                }}
              >
                {error}
              </button>
            ),
          )}
        </div>
      )}
      <ReviewEditor
        scope={name}
        editor={editor}
        controls={edits.controls}
        value={manual?.value ?? text}
        change={(value, composing) => {
          setPrevious(null)
          setManual({ value, source: manual?.source ?? text }, composing)
        }}
        placeholder="Registre uma informação do atendimento para gerar o texto."
        pending={pending || stale}
      />
      {manual && (
        <>
          <p className="qe-warning">
            {stale
              ? 'O formulário mudou. Compare a edição com o texto gerado antes de copiar.'
              : 'Edição manual preservada.'}
          </p>
          <details key={String(stale)} open={stale}>
            <summary>Texto gerado</summary>
            <p className="qe-preview">{text || 'Sem texto gerado.'}</p>
          </details>
          <div className="qe-actions">
            {text && !pending && (
              <ParagraphMerge
                original={manual.value}
                generated={text}
                onApply={(value) => {
                  setPrevious(manual)
                  setManual({ value, source: text })
                  editor.current?.focus()
                }}
              />
            )}
            {stale && !pending && (
              <button type="button" onClick={() => setManual({ ...manual, source: text })}>
                Manter minha edição
              </button>
            )}
            <button
              type="button"
              disabled={!text || pending}
              onClick={() => {
                if (window.confirm('Substituir a edição manual pelo texto gerado?')) {
                  setPrevious(manual)
                  setManual(null)
                }
              }}
            >
              Usar texto gerado
            </button>
          </div>
        </>
      )}
      {previous && (
        <button
          type="button"
          onClick={() => {
            setManual(previous)
            setPrevious(null)
            editor.current?.focus()
          }}
        >
          Desfazer substituição
        </button>
      )}
      <CopyReview
        value={manual?.value ?? text}
        pending={pending || stale}
        select={() => {
          editor.current?.focus()
          editor.current?.select()
        }}
      />
      <button
        type="button"
        disabled={!draft}
        onClick={() => {
          if (window.confirm('Apagar o rascunho de ' + name + ' e a edição manual deste módulo?')) {
            save({ restore: snapshot(), manual })
            clear()
            setPrevious(null)
            edits.reset(null)
          }
        }}
      >
        <Trash2 size={17} aria-hidden="true" />
        Limpar este rascunho
      </button>
      {recovery && (
        <div className="qe-stack">
          <p>A última limpeza pode ser desfeita nesta sessão.</p>
          <div className="qe-actions">
            <button
              type="button"
              onClick={() => {
                if (
                  draft &&
                  !window.confirm('Substituir o preenchimento atual pelo rascunho anterior?')
                )
                  return
                recovery.restore()
                edits.reset(recovery.manual)
                setPrevious(null)
                save(null)
              }}
            >
              <RotateCcw size={17} aria-hidden="true" />
              Recuperar rascunho
            </button>
            <button type="button" onClick={() => save(null)}>
              Descartar recuperação
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
