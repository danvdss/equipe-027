import { SectionNav } from './SectionNav'
import ParagraphMerge from './ParagraphMerge'
import LiveStrip from './LiveStrip'
import ReviewEditor from './ReviewEditor'
import { useEdits } from './useEdits'
import LabPanel from './LabPanel'
import { blankPanel, hasPanel } from '../domain/labPanel'
import { FormTitle } from './FormTitle'
import { focusError } from './LiveIssues'
import { RequestForm, VisitFields } from './LabVisit'
import { blankVisit, composeVisit, started, visitErrors } from '../domain/labVisit'
import { Activity, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Pencil, Trash2, Undo2 } from 'lucide-react'
import { catalog, composeLab, splitResult, type Exam, type ExamResult } from '../domain/exams'
import { ExamForm } from './ExamForm'
import { ExamSearch } from './ExamSearch'
import { useExamUsage } from './useExamUsage'
import './quickexam.css'
import CopyReview from './CopyReview'
import LabDetails, { ReportStep } from './LabDetails'
import { type Details, composeDetails } from '../domain/details'

type Sequence = { title: string; exams: Exam[]; step: number }
type Edit = { exam: Exam; raw?: string; index?: number; duplicate?: boolean; sequence?: Sequence }
const bloodCount = catalog.filter((exam) => exam.group === 'Hemograma')

function collection(result: ExamResult, general: string) {
  return (result.date || general).split('-').reverse().join('/')
}

export default function QuickExam({
  onDraft,
}: {
  onDraft?: (path: string, active: boolean) => void
}) {
  const [mode, switchMode] = useState<'initial' | 'evaluation' | 'request'>('initial')
  const request = mode === 'request'
  const [evaluationDirty, trackEvaluation] = useState(false)
  const [requestDirty, trackRequest] = useState(false)
  useEffect(
    () => onDraft?.('/exames', evaluationDirty || requestDirty),
    [onDraft, evaluationDirty, requestDirty],
  )
  return (
    <div className="qe clinical">
      <FormTitle searchable kind="lab" title="Exames laboratoriais" />
      <p className="qe-caption">
        As duas fichas mantêm rascunhos separados até recarregar a página.
      </p>
      <div className="qe-actions" role="group" aria-label="Tipo de atendimento">
        <button
          aria-pressed={!request}
          className={!request ? 'qe-primary' : ''}
          onClick={() => {
            if (request) switchMode('evaluation')
          }}
        >
          Avaliação de exames
        </button>
        <button
          aria-pressed={request}
          className={request ? 'qe-primary' : ''}
          onClick={() => switchMode('request')}
        >
          Solicitação de exames
        </button>
      </div>
      {mode !== 'initial' && (
        <Activity mode={request ? 'visible' : 'hidden'}>
          <RequestForm report={trackRequest} />
        </Activity>
      )}
      <Activity mode={!request ? 'visible' : 'hidden'}>
        <Evaluation reportDraft={trackEvaluation} />
      </Activity>
    </div>
  )
}
function Evaluation({ reportDraft }: { reportDraft: (dirty: boolean) => void }) {
  const [panel, setPanel] = useState(blankPanel)
  const [inserted, setInserted] = useState(false)
  const [panelVersion, setPanelVersion] = useState(0)
  const [visit, setVisit] = useState(blankVisit)
  const [findings, setFindings] = useState('')
  const { usage, recent, track } = useExamUsage()
  const [recover, saveRecovery] = useState<{ restore: () => void } | null>(null)
  const [date, setDate] = useState('')
  const [items, setItems] = useState<ExamResult[]>([])
  const [previous, setPrevious] = useState<{
    items: ExamResult[]
    restoreConfirmation: boolean
  } | null>(null)
  const edits = useEdits<{ value: string; source: string } | null>(null)
  const { current: revision, edit } = edits
  const manual = revision?.value ?? null
  const [showGenerated, setShowGenerated] = useState(false)
  const [editing, setEditing] = useState<Edit | null>(null)
  const [message, setMessage] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const review = useRef<HTMLTextAreaElement>(null)
  const duplicateButton = useRef<HTMLButtonElement>(null)
  const shouldReturn = useRef(false)
  const [confirmed, setConfirmed] = useState(false)
  const [fields, setFields] = useState<Details>({})
  const reports = composeDetails({ ...fields, date }, true)
  const lab = composeLab(items, date, false, reports)
  const generated = composeVisit({ mode: 'evaluation', lab, findings }, visit, confirmed)
  const stale = revision !== null && revision.source !== generated
  function setManual(value: string | null, composing = false) {
    edit(value === null ? null : { value, source: revision?.source ?? generated }, composing)
  }
  function changeDetails(next: Details) {
    setFields(next)
    if (!items.length && !composeDetails(next, true).length) setConfirmed(false)
  }
  function openReport(group: string, raw?: string) {
    const panel = document.getElementById('detail-' + group) as HTMLDetailsElement | null
    if (!panel) return
    panel.open = true
    const key = group === 'EAS' ? 'urineNotes' : 'epfNotes'
    if (
      raw &&
      (!fields[key]?.trim() ||
        window.confirm('Substituir a observação existente pelo texto digitado?'))
    ) {
      changeDetails({ ...fields, [key]: raw })
    }
    panel.querySelector<HTMLElement>('[name="' + key + '"]')?.focus()
  }
  let reportError = ''
  try {
    composeDetails({ ...fields, date })
  } catch (err) {
    reportError = err instanceof Error ? err.message : 'Confira os laudos.'
  }
  const locked = editing !== null
  const reasonIssue = visitErrors(visit, confirmed).v_other
  const missingResult = !lab && !findings.trim() && !(inserted && manual?.trim())
  const incomplete = !!(reasonIssue || reportError || locked || !date || missingResult)
  const partial = incomplete && !!(generated || manual || locked || reportError || reasonIssue)
  const draft = !!(
    hasPanel(panel) ||
    started(visit) ||
    findings.trim() ||
    date ||
    items.length ||
    manual?.trim() ||
    Object.values(fields).some((x) => x.trim()) ||
    locked
  )
  useEffect(() => reportDraft(draft), [draft, reportDraft])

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

  function openStep(sequence: Sequence, records: ExamResult[]) {
    const exam = sequence.exams[sequence.step]
    if (!exam) {
      close()
      return
    }
    setEditing({ exam, sequence, duplicate: records.some((item) => item.exam.key === exam.key) })
  }

  function startSequence(title: string, entries: Exam[]) {
    const exams = [
      ...new Set(entries.flatMap((exam) => (exam.key === 'Hemograma' ? bloodCount : [exam]))),
    ]
    setMessage('')
    openStep({ title, exams, step: 0 }, items)
  }

  const sequence = editing?.sequence
  const report =
    editing?.exam.key === 'EAS' || editing?.exam.key === 'EPF' ? editing.exam.key : null
  const skip =
    sequence && sequence.step + 1 < sequence.exams.length
      ? () => openStep({ ...sequence, step: sequence.step + 1 }, items)
      : undefined

  function update(next: ExamResult[], status: string) {
    setPrevious({ items, restoreConfirmation: confirmed && !next.length && !reports.length })
    if (!next.length && !reports.length) setConfirmed(false)
    setItems(next)
    setMessage(status)
    if (sequence) openStep({ ...sequence, step: sequence.step + 1 }, next)
    else if (editing) close()
    else input.current?.focus()
  }

  function save(result: ExamResult) {
    if (catalog.includes(result.exam)) track(result.exam.key)
    if (
      panel.extra.trim() &&
      [result.exam.title, result.exam.key].some(
        (x) => x.toLowerCase() === panel.extra.trim().toLowerCase(),
      )
    )
      setPanel({ ...panel, extra: '' })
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
        if (
          event.nativeEvent.isComposing ||
          (event.target instanceof HTMLElement && event.target.closest('.live-input,dialog'))
        )
          return
        if (event.key === 'Enter' && event.repeat) {
          event.preventDefault()
          event.stopPropagation()
          return
        }
        if (event.altKey && event.key.toLowerCase() === 'q' && !locked) {
          event.preventDefault()
          input.current?.focus()
        }
        if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key === 'Enter') {
          event.preventDefault()
          event.stopPropagation()
          review.current?.focus()
        }
      }}
    >
      <div className="qe-grid">
        <LiveStrip editor={review} text={generated} manual={revision} pending={partial} />
        <div className="qe-stack">
          <SectionNav structure={report ? 'editing' : 'list'} kind="lab" editor={review} />
          <section
            data-sheet="Entrada rápida"
            className="qe-card"
            onKeyDown={(event) => {
              if (locked && event.key === 'Escape' && !event.nativeEvent.isComposing) {
                event.preventDefault()
                close()
              }
            }}
          >
            <h2>Entrada rápida</h2>
            <ExamSearch
              inputRef={input}
              currentExam={editing?.exam}
              usage={usage}
              recent={recent}
              onSequence={startSequence}
              disabled={locked}
              onChoose={(exam, raw) => {
                setMessage('')
                if (exam.key === 'EAS' || exam.key === 'EPF') return openReport(exam.key, raw)
                if (exam.key === 'Hemograma') {
                  if (raw === undefined) startSequence(exam.title, [exam])
                  return
                }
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
            {sequence && (
              <p role="status" className="qe-caption">
                {sequence.title} · {sequence.step + 1} de {sequence.exams.length} ·{' '}
                {editing?.exam.title}. {!report && skip && 'Enter em branco pula o exame. '}Esc
                encerra a sequência e preserva os resultados já registrados.
              </p>
            )}
            {report && sequence ? (
              <ReportStep
                key={report}
                group={report}
                fields={fields}
                onCancel={close}
                onSkip={skip ?? close}
                onSave={(next) => {
                  changeDetails(next)
                  track(report)
                  setMessage('Laudo de ' + report + ' confirmado.')
                  if (skip) skip()
                  else close()
                }}
              />
            ) : editing?.duplicate ? (
              <div className="qe-editor">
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
                          sequence,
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
                  {skip && <button onClick={skip}>Pular</button>}
                  <button onClick={close}>Cancelar</button>
                </div>
              </div>
            ) : editing ? (
              <ExamForm
                key={editing.exam.key}
                onSkip={skip}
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
          <LabPanel
            key={panelVersion}
            panel={panel}
            change={setPanel}
            items={items}
            locked={locked}
            review={() => review.current?.focus()}
            edit={(exam, index) => {
              setEditing({
                exam,
                index,
                duplicate: index === undefined && items.some((item) => item.exam.key === exam.key),
              })
            }}
            insert={(text) => {
              const current = manual ?? generated
              if (current.split('\n').includes(text)) return
              setInserted(true)
              setManual([current, text].filter(Boolean).join('\n'))
              review.current?.focus()
            }}
            setItems={(next) => {
              setPrevious({
                items,
                restoreConfirmation: confirmed && !next.length && !reports.length,
              })
              setItems(next)
              if (!next.length && !reports.length) setConfirmed(false)
            }}
          />
          {!report && (
            <LabDetails
              disabled={locked}
              fields={fields}
              onChange={changeDetails}
              generalDate={date}
            />
          )}
          <section className="qe-card" data-sheet="Resultados">
            <div className="qe-actions">
              <h2>Resultados ({items.length})</h2>
              {previous && (
                <button
                  disabled={locked}
                  onClick={() => {
                    if (!previous.items.length && !reports.length) setConfirmed(false)
                    else if (previous.restoreConfirmation && !reports.length) setConfirmed(true)
                    setItems(previous.items)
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
        <section className="qe-card exam-review">
          <header className="review-header">
            <h2>Registro dos exames</h2>
            <span role="status" data-attention={stale || partial}>
              {partial
                ? 'Texto parcial'
                : stale
                  ? 'Ver alterações'
                  : manual !== null
                    ? 'Edição manual'
                    : 'Automático'}
            </span>
          </header>
          {reasonIssue && (
            <button
              type="button"
              className="qe-warning"
              onClick={(e) => focusError(e.currentTarget, 'v_other')}
            >
              {reasonIssue}
            </button>
          )}
          {missingResult && generated && !reportError && !locked && (
            <p className="qe-caption">
              Registre um resultado ou um achado do laudo para concluir a avaliação.
            </p>
          )}
          {reportError && (
            <p className="qe-warning" role="status">
              Rascunho pendente. {reportError}
            </p>
          )}
          {generated && !date && (
            <p className="qe-caption">Informe a data geral antes de finalizar a avaliação.</p>
          )}
          <label>
            Data geral da coleta
            <input
              type="date"
              name="collectionDate"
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
              name="evaluationConfirmed"
              checked={confirmed}
              disabled={!items.length && !reports.length}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
            Paciente solicitou avaliação dos exames
          </label>
          <details data-sheet="Achados, contexto e condutas">
            <summary>Achados, contexto e condutas</summary>
            <div className="qe-stack">
              <label>
                Achados documentados no laudo
                <textarea
                  rows={2}
                  name="findings"
                  value={findings}
                  autoComplete="off"
                  onChange={(e) => setFindings(e.target.value)}
                />
              </label>
              <VisitFields
                mode="evaluation"
                visit={visit}
                confirmed={confirmed}
                change={setVisit}
              />
            </div>
          </details>
          <ReviewEditor
            scope="Avaliação de exames"
            editor={review}
            controls={edits.controls}
            value={manual ?? generated}
            change={setManual}
            placeholder="Confirme um resultado para gerar o texto."
            pending={stale || incomplete}
          />
          <CopyReview
            value={manual ?? generated}
            pending={stale || incomplete}
            select={() => {
              review.current?.focus()
              review.current?.select()
            }}
          />
          {manual !== null && (
            <>
              <p className="qe-warning">
                Edição manual preservada. Alterações dos resultados não atualizam este texto.
                {stale && (
                  <span role="alert">
                    {' '}
                    Os dados mudaram. Confira o texto gerado antes de copiar.{' '}
                    <button type="button" onClick={() => edit({ ...revision, source: generated })}>
                      Manter minha edição
                    </button>
                  </span>
                )}
              </p>
              <div className="qe-actions">
                {generated && !locked && !reportError && (
                  <ParagraphMerge
                    original={manual}
                    generated={generated}
                    onApply={(value) => {
                      edit({ value, source: generated })
                      review.current?.focus()
                    }}
                  />
                )}
                <button
                  aria-expanded={showGenerated}
                  onClick={() => setShowGenerated(!showGenerated)}
                >
                  {showGenerated ? 'Ocultar texto gerado' : 'Ver texto gerado'}
                </button>
                <button
                  onClick={() => {
                    if (window.confirm('Substituir a edição manual pelo texto gerado?')) {
                      setInserted(false)
                      setManual(null)
                      setShowGenerated(false)
                    }
                  }}
                >
                  Retomar automático
                </button>
              </div>
              {showGenerated && (
                <p className="qe-preview">{generated || 'Nenhum resultado registrado.'}</p>
              )}
            </>
          )}
          <div className="qe-actions">
            <button
              disabled={locked || !draft}
              onClick={() => {
                if (
                  !window.confirm(
                    'Limpar os resultados, laudos e texto de exames? A última limpeza pode ser desfeita nesta sessão.',
                  )
                )
                  return
                saveRecovery({
                  restore: () => {
                    setInserted(inserted)
                    setPanel(panel)
                    setVisit(visit)
                    setFindings(findings)
                    setDate(date)
                    setItems(items)
                    edits.reset(revision)
                    setFields(fields)
                    setConfirmed(confirmed)
                    setPrevious(previous)
                    setShowGenerated(showGenerated)
                  },
                })
                setInserted(false)
                setPanel(blankPanel())
                setPanelVersion((v) => v + 1)
                setVisit(blankVisit())
                setFindings('')
                setDate('')
                setItems([])
                edits.reset(null)
                setFields({})
                setConfirmed(false)
                setPrevious(null)
                setShowGenerated(false)
                setMessage('')
              }}
            >
              Limpar rascunho de exames
            </button>
            {recover && (
              <>
                <button
                  disabled={locked}
                  onClick={() => {
                    if (
                      draft &&
                      !window.confirm('Substituir os exames atuais pelo rascunho anterior?')
                    )
                      return
                    recover.restore()
                    saveRecovery(null)
                    setMessage('Rascunho de exames recuperado.')
                  }}
                >
                  Recuperar rascunho
                </button>
                <button onClick={() => saveRecovery(null)}>Descartar recuperação</button>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
