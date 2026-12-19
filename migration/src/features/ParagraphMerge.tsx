import { useId, useRef, useState } from 'react'
import { mergeText, paragraphs } from '../domain/merge'
export default function ParagraphMerge({
  original,
  generated,
  onApply,
}: {
  original: string
  generated: string
  onApply: (text: string) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  const [snapshot, setSnapshot] = useState({ original: '', generated: '' })
  const [targets, setTargets] = useState<Record<number, string>>({})
  const changed = snapshot.original !== original || snapshot.generated !== generated
  const result = mergeText(snapshot.original, snapshot.generated, targets)
  const current = paragraphs(snapshot.original)
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setSnapshot({ original, generated })
          setTargets({})
          dialog.current?.showModal()
        }}
      >
        Atualizar trechos
      </button>
      <dialog
        ref={dialog}
        className="merge-dialog"
        aria-labelledby={id}
        onClose={() => {
          setSnapshot({ original: '', generated: '' })
          setTargets({})
        }}
      >
        <div className="qe-stack">
          <h2 id={id}>Atualizar trechos da evolução</h2>
          <p>
            Escolha quais trechos do formulário deseja incorporar à sua edição. Revise o resultado
            antes de aplicar.
          </p>
          <details>
            <summary>Conferir parágrafos atuais</summary>
            {current.map((v, i) => (
              <p className="qe-preview" key={i}>
                {i + 1}. {v}
              </p>
            ))}
          </details>
          {paragraphs(snapshot.generated).map((block, i) => (
            <div key={i}>
              <p id={id + '-' + i} className="qe-preview">
                {block}
              </p>
              <label>
                Destino do trecho {i + 1}
                <select
                  aria-describedby={id + '-' + i}
                  value={targets[i] ?? ''}
                  onChange={(e) => setTargets({ ...targets, [i]: e.target.value })}
                >
                  <option value="">Não aplicar</option>
                  <option value="append">Acrescentar ao final</option>
                  {current.map((_, n) => (
                    <option key={n} value={n}>
                      Substituir parágrafo {n + 1}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ))}
          {changed ? (
            <p role="alert">O texto mudou. Reabra a comparação.</p>
          ) : result.error ? (
            <p role="status">{result.error}</p>
          ) : (
            <>
              <h3>Resultado da edição</h3>
              <p className="qe-preview">{result.value}</p>
            </>
          )}
          <div className="qe-actions">
            <button type="button" onClick={() => dialog.current?.close()}>
              Cancelar
            </button>
            <button
              type="button"
              className="qe-primary"
              disabled={changed || !result.value}
              onClick={() => {
                if (!changed && result.value) {
                  dialog.current?.close()
                  onApply(result.value)
                }
              }}
            >
              Aplicar trechos
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
