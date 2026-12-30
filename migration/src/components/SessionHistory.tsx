import { createContext, useLayoutEffect, useRef, useState } from 'react'
import { Copy, X } from 'lucide-react'
export type Entry = { type: string; text: string; time: string }
export const SaveReview = createContext<((text: string) => void) | null>(null)

export function SessionHistory({
  onClose,
  entries,
  clear,
}: {
  onClose: () => void
  entries: Entry[]
  clear: () => void
}) {
  const [feedback, setFeedback] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const request = useRef(0)
  useLayoutEffect(() => {
    dialog.current?.showModal()
  }, [])

  async function copy(text: string, index: number) {
    const id = ++request.current
    const current = () => request.current === id && dialog.current?.open
    setFeedback('Copiando…')
    try {
      await navigator.clipboard.writeText(text)
      if (current()) setFeedback('Texto ' + (index + 1) + ' copiado.')
    } catch {
      if (!current()) return
      const paragraph = document.getElementById('history-text-' + index)
      if (paragraph) window.getSelection()?.selectAllChildren(paragraph)
      setFeedback('Copie manualmente o texto selecionado.')
    }
  }

  return (
    <dialog
      ref={dialog}
      className="module-dialog session-history"
      aria-labelledby="history-label"
      onClose={onClose}
    >
      <header>
        <h2 id="history-label">Histórico da sessão</h2>
        <form method="dialog">
          <button ref={close} className="icon-button" aria-label="Fechar histórico">
            <X aria-hidden="true" />
          </button>
        </form>
      </header>
      {entries.length === 0 ? (
        <p role="status">
          Nenhum texto nesta sessão. Use “Salvar no histórico” ao revisar uma evolução.
        </p>
      ) : (
        <>
          <div className="history-actions">
            <div>
              <span>
                {entries.length === 1 ? '1 texto' : entries.length + ' textos'} · Só nesta aba
              </span>
              <p role="status">{feedback}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Limpar todos os textos do histórico desta sessão?')) {
                  request.current++
                  setFeedback('')
                  clear()
                  close.current?.focus()
                }
              }}
            >
              Limpar histórico
            </button>
          </div>
          <section aria-label="Textos salvos" tabIndex={0}>
            {entries.map((entry, i) => (
              <article key={i}>
                <header>
                  <h3>
                    {i + 1}. {entry.type} <time>{entry.time}</time>
                  </h3>
                  <button
                    type="button"
                    aria-label={'Copiar texto ' + (i + 1) + ' de ' + entry.type}
                    onClick={() => copy(entry.text, i)}
                  >
                    <Copy aria-hidden="true" size={16} />
                    Copiar
                  </button>
                </header>
                <p id={'history-text-' + i}>{entry.text}</p>
              </article>
            ))}
          </section>
        </>
      )}
    </dialog>
  )
}
