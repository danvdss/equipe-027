import { useId, useState, type Ref, type KeyboardEvent } from 'react'
import { Search } from 'lucide-react'
import { parseExam, type Exam } from '../domain/exams'

import { ExamShortcuts } from './ExamShortcuts'

interface SearchProps {
  namesOnly?: boolean
  currentExam?: Exam
  usage: Record<string, number>
  recent: string[]
  onSequence: (title: string, exams: Exam[]) => void
  inputRef: Ref<HTMLInputElement>
  disabled: boolean
  onChoose: (exam: Exam, raw?: string) => void
}

export function ExamSearch({
  namesOnly,
  currentExam,
  inputRef,
  disabled,
  onChoose,
  usage,
  recent,
  onSequence,
}: SearchProps) {
  const id = useId()
  const [query, setQuery] = useState('')
  const [visible, setVisible] = useState(false)
  const [cursor, setCursor] = useState<number | null>(null)
  const { hits, value, ambiguous } = parseExam(query, usage)
  const active = cursor ?? (ambiguous ? -1 : 0)
  const open = visible && !disabled && hits.length > 0
  const [warning, setWarning] = useState('')
  function choose(index: number) {
    const exam = hits[index]
    if (!exam) return
    if (namesOnly && value !== undefined) {
      setWarning('Use apenas o nome do exame. Registre valores em Avaliação.')
      setVisible(false)
      return
    }
    if (exam.key === 'Hemograma' && value !== undefined) {
      setVisible(false)
      setWarning('Escolha Hemograma completo e informe cada componente.')
      return
    }
    setWarning('')
    onChoose(exam, value)
    setVisible(false)
    setQuery('')
    setCursor(null)
  }
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.ctrlKey || event.metaKey) return
    if (event.key === 'Escape') {
      event.preventDefault()
      setVisible(false)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (open) choose(active)
      else setVisible(true)
    } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && hits.length) {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      const index =
        !open || active === -1
          ? step === 1
            ? 0
            : hits.length - 1
          : (active + step + hits.length) % hits.length
      setVisible(true)
      setCursor(index)
      requestAnimationFrame(() =>
        document.getElementById(id + '-' + index)?.scrollIntoView?.({ block: 'nearest' }),
      )
    }
  }
  return (
    <div className="qe-search">
      <label htmlFor={id + '-search'}>Buscar exame</label>
      <div className="qe-field">
        <Search size={19} aria-hidden="true" />
        <input
          id={id + '-search'}
          role="combobox"
          aria-autocomplete="list"
          aria-controls={id}
          aria-expanded={open}
          aria-activedescendant={open && active >= 0 ? id + '-' + active : undefined}
          ref={inputRef}
          placeholder={namesOnly ? 'Ex. glicada' : 'Ex. glicada ou glicada 7,2'}
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          value={query}
          onChange={(event) => {
            setWarning('')
            setQuery(event.target.value)
            setVisible(true)
            setCursor(null)
          }}
          onFocus={() => setVisible(true)}
          onBlur={() => setVisible(false)}
          onKeyDown={onKeyDown}
        />
      </div>
      <div role="status" className="qe-caption">
        {visible && query.trim() && !disabled
          ? !hits.length
            ? 'Nenhum exame encontrado. Tente outra sigla ou nome.'
            : ambiguous && active < 0
              ? 'Escolha um exame com as setas.'
              : hits.length === 1
                ? '1 exame encontrado.'
                : hits.length + ' exames encontrados.'
          : 'Use as setas para escolher, Enter para confirmar e Esc para cancelar.'}
      </div>
      <ul id={id} role="listbox" aria-label="Exames encontrados" hidden={!open}>
        {hits.map((exam, index) => (
          <li
            id={id + '-' + index}
            key={exam.key}
            role="option"
            aria-selected={active === index}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(index)}
          >
            <strong>
              {exam.title}
              {exam.title !== exam.key && ' · ' + exam.key}
            </strong>
            <span>{value || exam.group}</span>
          </li>
        ))}
      </ul>
      {warning && <p role="alert">{warning}</p>}
      {!namesOnly && (
        <ExamShortcuts
          active={currentExam ?? hits[active]}
          disabled={disabled}
          usage={usage}
          recent={recent}
          onChoose={onChoose}
          onSequence={onSequence}
        />
      )}
    </div>
  )
}
