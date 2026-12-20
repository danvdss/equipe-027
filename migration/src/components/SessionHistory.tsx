import { createContext, useState, type Ref } from 'react'
import { X } from 'lucide-react'
export type Entry = { type: string; text: string; time: string }
export const SaveReview = createContext<((text: string) => void) | null>(null)

export function SessionHistory({
  dialog,
  entries,
  clear,
}: {
  dialog: Ref<HTMLDialogElement>
  entries: Entry[]
  clear: () => void
}) {
  const [feedback, setFeedback] = useState('')
  return (
    <dialog
      ref={dialog}
      className="module-dialog session-history"
      aria-labelledby="history-label"
      onClose={() => setFeedback('')}
    >
      <header>
        <h2 id="history-label">Histórico da sessão</h2>
        <form method="dialog">
          <button className="icon-button" aria-label="Fechar histórico">
            <X aria-hidden="true" />
          </button>
        </form>
      </header>
      <p>
        {entries.length
          ? entries.length + ' texto(s) · apagados ao encerrar a sessão'
          : 'Nenhum texto nesta sessão'}
      </p>
      {entries.length > 0 && (
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Limpar todos os textos do histórico desta sessão?')) {
              clear()
              setFeedback('')
            }
          }}
        >
          Limpar histórico
        </button>
      )}
      <p role="status">{feedback}</p>
      {entries.map((entry, i) => (
        <article key={i}>
          <h3>
            {entry.type} · {entry.time}
          </h3>
          <p>{entry.text}</p>
          <button
            type="button"
            onClick={async (e) => {
              const text = e.currentTarget.previousElementSibling
              try {
                await navigator.clipboard.writeText(entry.text)
                setFeedback('Texto copiado.')
              } catch {
                if (text) window.getSelection()?.selectAllChildren(text)
                setFeedback('Copie manualmente o texto selecionado.')
              }
            }}
          >
            Copiar
          </button>
        </article>
      ))}
    </dialog>
  )
}
