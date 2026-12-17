import { useLayoutEffect, useRef, useState } from 'react'
import { Pencil, Trash2, Undo2 } from 'lucide-react'
import { catalog, composeLab, splitResult, type Exam, type ExamResult } from '../domain/exams'
import { ExamForm } from './ExamForm'
import { ExamSearch } from './ExamSearch'
import './quickexam.css'

type Edit = { exam: Exam; raw?: string; index?: number; duplicate?: boolean }

function collection(result: ExamResult, general: string) {
  return (result.date || general).split('-').reverse().join('/')
}

export default function QuickExam() {
  const [date, setDate] = useState('')
  const [items, setItems] = useState<ExamResult[]>([])
  const [previous, setPrevious] = useState<ExamResult[] | null>(null)
  const [manual, setManual] = useState<string | null>(null)
  const [showGenerated, setShowGenerated] = useState(false)
  const [editing, setEditing] = useState<Edit | null>(null)
  const [message, setMessage] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const review = useRef<HTMLTextAreaElement>(null)
  const duplicateButton = useRef<HTMLButtonElement>(null)
  const shouldReturn = useRef(false)
  const [confirmed, setConfirmed] = useState(false)
  const generated = composeLab(items, date, confirmed)
  const locked = editing !== null
  const matches = items.filter((item) => item.exam.key === editing?.exam.key)
  useLayoutEffect(() => {
    if (editing?.duplicate) duplicateButton.current?.focus()
    else if (!editing && shouldReturn.current) {
      input.current?.focus()
      shouldReturn.current = false
    }
  }, [editing])

  function close() {
    shouldReturn.current = true
    setEditing(null)
  }

  function update(next: ExamResult[], status: string) {
    setPrevious(items)
    if (!next.length) setConfirmed(false)
    setItems(next)
    setMessage(status)
    if (editing) close()
    else input.current?.focus()
  }

  function save(result: ExamResult) {
    const index = editing?.index
    if (index === undefined) update([...items, result], 'Resultado adicionado.')
    else
      update(
        items.map((item, i) => (i === index ? result : item)),
        'Resultado atualizado.',
      )
  }

  return (
    <div
      className="qe"
      onKeyDownCapture={(event) => {
        if (event.nativeEvent.isComposing) return
        if (event.key === 'Enter' && event.repeat) {
          event.preventDefault()
          event.stopPropagation()
          return
        }
        if (event.altKey && event.key.toLowerCase() === 'q' && !locked) {
          event.preventDefault()
          input.current?.focus()
        }
        if (event.ctrlKey && event.key === 'Enter') {
          event.preventDefault()
          event.stopPropagation()
          review.current?.focus()
        }
      }}
    >
      <h1>Exames laboratoriais</h1>
      <p className="qe-caption">
        Avaliação de exames · O rascunho é apagado ao recarregar a página.
      </p>
      <div className="qe-grid">
        <div className="qe-stack">
          <section className="qe-card">
            <h2>Entrada rápida</h2>
            <ExamSearch
              inputRef={input}
              disabled={locked}
              onChoose={(exam, raw) => {
                setMessage('')
                const duplicate = items.some((item) => item.exam.key === exam.key)
                if (raw && !duplicate) {
                  const typed = splitResult(exam, raw)
                  if (!typed.structured) {
                    save({ exam, value: typed.value, unit: typed.unit })
                    return
                  }
                }
                setEditing({ exam, raw, duplicate })
              }}
            />
            {editing?.duplicate ? (
              <div
                className="qe-editor"
                onKeyDown={(event) => {
                  if (event.key === 'Escape') close()
                }}
              >
                <p role="alert">
                  Exame já registrado. Escolha um registro para editar ou adicione outra coleta.
                </p>
                <div className="qe-actions">
                  {matches.map((item, i) => (
                    <button
                      key={i}
                      ref={i === 0 ? duplicateButton : undefined}
                      onClick={() =>
                        setEditing({
                          exam: item.exam,
                          index: items.indexOf(item),
                          raw: editing.raw,
                        })
                      }
                    >
                      Editar registro {collection(item, date)}
                    </button>
                  ))}
                  <button onClick={() => setEditing({ ...editing, duplicate: false })}>
                    Nova coleta
                  </button>
                  <button onClick={close}>Cancelar</button>
                </div>
              </div>
            ) : editing ? (
              <ExamForm
                exam={editing.exam}
                raw={editing.raw}
                initial={editing.index === undefined ? undefined : items[editing.index]}
                dates={items
                  .filter((item, i) => i !== editing.index && item.exam.key === editing.exam.key)
                  .map((item) => item.date || date)}
                generalDate={date}
                extra={
                  editing.index === undefined
                    ? matches.length > 0
                    : items.findIndex((item) => item.exam.key === editing.exam.key) !==
                      editing.index
                }
                onSave={save}
                onCancel={close}
              />
            ) : (
              <p className="qe-caption">
                {catalog.length} exames individuais · Alt + Q para buscar · Ctrl + Enter para
                revisar
              </p>
            )}
          </section>
          <section className="qe-card">
            <div className="qe-actions">
              <h2>Resultados ({items.length})</h2>
              {previous && (
                <button
                  disabled={locked}
                  onClick={() => {
                    if (!previous.length) setConfirmed(false)
                    setItems(previous)
                    setPrevious(null)
                    setMessage('Alteração desfeita.')
                    input.current?.focus()
                  }}
                >
                  <Undo2 size={16} aria-hidden="true" />
                  Desfazer
                </button>
              )}
            </div>
            <p role="status" className="sr-only">
              {message}
            </p>
            {!items.length && (
              <p className="qe-caption">Os resultados confirmados aparecerão aqui.</p>
            )}
            <ul>
              {items.map((item, index) => {
                const stamp = collection(item, date)
                const label = item.exam.title + (stamp ? ' · ' + stamp : '')
                return (
                  <li key={index} className="qe-row">
                    <div>
                      <strong>{label}</strong>
                      <p>
                        {item.value} {item.unit}
                      </p>
                      {item.note && <p className="qe-caption">{item.note}</p>}
                    </div>
                    <div className="qe-actions">
                      <button
                        aria-label={'Editar ' + label}
                        disabled={locked}
                        onClick={() => setEditing({ exam: item.exam, index })}
                      >
                        <Pencil size={17} aria-hidden="true" />
                      </button>
                      <button
                        aria-label={'Remover ' + label}
                        disabled={locked}
                        onClick={() =>
                          update(
                            items.filter((_, i) => i !== index),
                            'Resultado removido.',
                          )
                        }
                      >
                        <Trash2 size={17} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
        <section className="qe-card">
          <h2>Revisão</h2>
          <label>
            Data geral da coleta
            <input
              type="date"
              disabled={locked}
              value={date}
              onChange={(event) => {
                const next = event.target.value
                if (
                  items.some(
                    (item) =>
                      !item.date &&
                      items.some(
                        (other) =>
                          item !== other &&
                          item.exam.key === other.exam.key &&
                          (!next || next === other.date),
                      ),
                  )
                ) {
                  window.alert('A data geral deve diferenciar as coletas do mesmo exame.')
                  return
                }
                setDate(next)
                setPrevious(null)
              }}
            />
          </label>
          <label className="qe-confirm">
            <input
              type="checkbox"
              checked={confirmed}
              disabled={!items.length}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
            Paciente solicitou avaliação dos exames
          </label>
          <label>
            Evolução
            <textarea
              ref={review}
              autoComplete="off"
              spellCheck={false}
              rows={8}
              placeholder="Confirme um resultado para gerar o texto."
              value={manual ?? generated}
              onChange={(event) => setManual(event.target.value)}
            />
          </label>
          {manual !== null && (
            <>
              <p className="qe-warning">
                Edição manual preservada. Alterações dos resultados não atualizam este texto.
              </p>
              <div className="qe-actions">
                <button
                  aria-expanded={showGenerated}
                  onClick={() => setShowGenerated(!showGenerated)}
                >
                  {showGenerated ? 'Ocultar texto gerado' : 'Ver texto gerado'}
                </button>
                <button
                  onClick={() => {
                    if (window.confirm('Substituir a edição manual pelo texto gerado?')) {
                      setManual(null)
                      setShowGenerated(false)
                    }
                  }}
                >
                  Usar texto gerado
                </button>
              </div>
              {showGenerated && (
                <p className="qe-preview">{generated || 'Nenhum resultado registrado.'}</p>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
