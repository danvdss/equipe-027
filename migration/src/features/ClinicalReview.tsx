import { focusError, default as LiveIssues } from './LiveIssues'
import type { Conflict } from '../domain/liveDraft'
import ReviewEditor from './ReviewEditor'
import type { useEdits } from './useEdits'
import { FileCheck2, RotateCcw, Trash2 } from 'lucide-react'
import { useState, type RefObject } from 'react'
import CopyReview from './CopyReview'
import ParagraphMerge from './ParagraphMerge'
export type Manual = { value: string; source: string }
type Props = {
  conflicts?: Conflict[]
  warnings?: string[]
  editor: RefObject<HTMLTextAreaElement | null>
  name: string
  draft: boolean
  text: string
  errors: Partial<Record<string, string>>
  manual: Manual | null
  edits: ReturnType<typeof useEdits<Manual | null>>
  snapshot: () => () => void
  onRecoveryChange?: (available: boolean) => void
  clear: () => void
}
export default function ClinicalReview({
  editor,
  name,
  draft,
  conflicts,
  warnings,
  text,
  errors,
  manual,
  edits,
  clear,
  snapshot,
  onRecoveryChange,
}: Props) {
  const setManual = edits.edit
  const [recovery, setRecovery] = useState<{ restore: () => void; manual: Manual | null } | null>(
    null,
  )
  function save(next: typeof recovery) {
    setRecovery(next)
    onRecoveryChange?.(!!next)
  }
  const [previous, setPrevious] = useState<Manual | null>(null)
  const pending = Object.keys(errors).length > 0
  const stale = manual !== null && manual.source !== text
  return (
    <section className="qe-card clinical-review">
      <header className="review-header">
        <FileCheck2 size={21} aria-hidden="true" />
        <h2>Evolução em tempo real</h2>
        <span role="status" data-attention={pending || stale}>
          {pending
            ? 'Texto parcial'
            : stale
              ? 'Ver alterações'
              : manual
                ? 'Edição manual'
                : 'Automático'}
        </span>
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
                onClick={(event) => focusError(event.currentTarget, key)}
              >
                {error}
              </button>
            ),
          )}
        </div>
      )}
      {conflicts && draft && <LiveIssues shown={warnings} conflicts={conflicts} />}
      <ReviewEditor
        scope={name}
        terms={manual ? undefined : conflicts?.flatMap((c) => c.values ?? [])}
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
              onClick={() => {
                if (window.confirm('Substituir a edição manual pelo texto gerado?')) {
                  setPrevious(manual)
                  setManual(null)
                }
              }}
            >
              Retomar automático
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
