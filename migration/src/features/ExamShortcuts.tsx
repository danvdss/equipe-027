import { useState } from 'react'
import { Star, X } from 'lucide-react'
import { searchableExams } from '../domain/search'
import { type Exam } from '../domain/exams'

const byKey = new Map(searchableExams.map((exam) => [exam.key, exam]))
interface Props {
  active?: Exam
  disabled: boolean
  usage: Record<string, number>
  recent: string[]
  onChoose: (exam: Exam) => void
  onSequence: (title: string, exams: Exam[]) => void
}

export function ExamShortcuts({ active, disabled, usage, recent, onChoose, onSequence }: Props) {
  const [favorites, setFavorites] = useState<string[]>([])
  const [sets, setSets] = useState<{ name: string; keys: string[] }[]>([])
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const frequent = Object.keys(usage)
    .sort((a, b) => usage[b] - usage[a])
    .slice(0, 5)
  function toggle(key: string) {
    const marked = favorites.includes(key)
    setFavorites(marked ? favorites.filter((item) => item !== key) : [...favorites, key])
    setMessage(marked ? key + ' saiu dos favoritos.' : key + ' adicionado aos favoritos.')
  }
  function group(label: string, keys: string[], editable = false) {
    if (!keys.length) return null
    return (
      <div role="group" aria-label={label} className="qe-actions">
        <strong>{label}</strong>
        {keys.map((key) => {
          const exam = byKey.get(key)
          if (!exam) return null
          return (
            <span key={key} className="qe-chip">
              <button
                type="button"
                disabled={disabled}
                title={exam.title}
                onClick={() => onChoose(exam)}
              >
                {key}
              </button>
              {editable && (
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={'Desfavoritar ' + exam.title}
                  onClick={() => toggle(key)}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </span>
          )
        })}
      </div>
    )
  }
  function save() {
    const title = name.trim()
    if (!title) {
      setMessage('Informe o nome do conjunto.')
      return
    }
    if (sets.some((set) => set.name === title)) {
      setMessage('Já existe um conjunto com esse nome.')
      return
    }
    setSets([...sets, { name: title, keys: favorites }])
    setName('')
    setMessage('Conjunto salvo nesta sessão.')
  }
  return (
    <>
      {active && byKey.has(active.key) && (
        <button
          type="button"
          className="qe-bookmark"
          onMouseDown={(event) => event.preventDefault()}
          aria-pressed={favorites.includes(active.key)}
          onClick={() => toggle(active.key)}
        >
          <Star
            size={16}
            fill={favorites.includes(active.key) ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
          Favorito · {active.title}
        </button>
      )}
      <p className="qe-caption" role="status">
        {message}
      </p>
      <details className="qe-shortcuts" hidden={disabled}>
        <summary>Favoritos e atalhos da sessão ({favorites.length})</summary>
        <div className="qe-stack">
          <p className="qe-caption">
            Marque a estrela na busca ou durante a edição de um exame. Ao sair ou recarregar, os
            atalhos são apagados.
          </p>
          {group('Favoritos', favorites, true)}
          {group('Recentes', recent)}
          {group('Frequentes', frequent)}
          {!!favorites.length && (
            <form
              className="qe-stack"
              autoComplete="off"
              onSubmit={(event) => {
                event.preventDefault()
                save()
              }}
            >
              <label>
                Nome do conjunto de favoritos
                <input
                  disabled={disabled}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </label>
              <button disabled={disabled} type="submit">
                Salvar conjunto
              </button>
            </form>
          )}
          {sets.map((set) => (
            <div key={set.name} className="qe-actions qe-set">
              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  onSequence(
                    set.name,
                    set.keys.flatMap((key) => byKey.get(key) ?? []),
                  )
                }
              >
                Iniciar {set.name}
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  setSets(sets.filter((item) => item !== set))
                  setMessage('Conjunto excluído.')
                }}
              >
                Excluir {set.name}
              </button>
              <span className="qe-caption">{set.keys.join(' · ')}</span>
            </div>
          ))}
        </div>
      </details>
    </>
  )
}
