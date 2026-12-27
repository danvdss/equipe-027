import { useState } from 'react'
import { ChevronDown, Layers } from 'lucide-react'
import { catalog, type Exam, type ExamResult } from '../domain/exams'
import {
  initialRange,
  definitions,
  compareRange,
  type Panel,
  type Range,
  type Supplement,
} from '../domain/labPanel'
import './labPanel.css'

const categories = [...new Set(catalog.map((e) => e.group))]
const groups = categories.map((name) => ({
  name,
  exams: catalog.filter((exam) => exam.group === name),
}))

function LabCategory({
  name,
  exams,
  recorded,
  renderExam,
}: {
  name: string
  exams: Exam[]
  recorded: Set<string>
  renderExam: (exam: Exam) => React.ReactNode
}) {
  const [expanded, setExpanded] = useState(false)
  const count = exams.filter((exam) => recorded.has(exam.key)).length
  return (
    <details className="lab-category" onToggle={(event) => setExpanded(event.currentTarget.open)}>
      <summary>
        <span>{name}</span>
        <small data-filled={count > 0}>
          <span className="sr-only">Exames preenchidos </span>
          {count}/{exams.length}
        </small>
        <ChevronDown size={17} aria-hidden="true" />
      </summary>
      {expanded && (
        <div className="lab-columns">
          {exams.map((exam) => (
            <div key={exam.key}>{renderExam(exam)}</div>
          ))}
        </div>
      )}
    </details>
  )
}
const filters = {
  all: 'Todas',
  filled: 'Com resultado',
  alerts: 'Fora da faixa',
  within: 'Dentro da faixa',
  unchecked: 'Sem comparação',
  empty: 'Sem resultado',
}
const normalize = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

type Props = {
  panel: Panel
  change: (p: Panel) => void
  items: ExamResult[]
  setItems: (items: ExamResult[]) => void
  edit: (exam: Exam, index?: number) => void
  insert: (text: string) => void
  locked: boolean
}

export default function LabPanel({ panel, change, items, setItems, edit, insert, locked }: Props) {
  const [comparisonOpen, setComparisonOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('filled')
  const [category, setCategory] = useState('')
  const [limit, setLimit] = useState(8)
  const [status, setStatus] = useState('')
  const recorded = new Set(items.map(({ exam }) => exam.key))
  const rows = (comparisonOpen ? catalog : []).map((exam) => {
    const index = items.findIndex((item) => item.exam.key === exam.key)
    const first = items[index]
    const range = panel.ranges[exam.key] ?? initialRange(exam.key)
    const comparison = compareRange(panel, exam.key, first?.value ?? '', first?.unit ?? '')
    return { exam, index, first, range, comparison }
  })
  const visible = rows.filter(
    ({ exam, comparison }) =>
      (!category || exam.group === category) &&
      (filter === 'all' ||
        filter === comparison.state ||
        (filter === 'filled' && comparison.state !== 'empty')) &&
      normalize(exam.title + ' ' + exam.key + ' ' + exam.group).includes(normalize(query)),
  )
  function result(exam: Exam, index: number, first?: ExamResult) {
    const repeated = items.some((item, i) => i !== index && item.exam.key === exam.key)
    return repeated ? (
      <button type="button" onClick={() => edit(exam, index)}>
        Editar primeira coleta · {first?.value}
      </button>
    ) : (
      <label>
        {exam.key} · {exam.title === exam.key ? 'Resultado' : exam.title}
        <input
          autoComplete="off"
          aria-label={exam.key + ' · ' + exam.title}
          value={first?.value ?? ''}
          onChange={(e) => {
            const value = e.target.value
            const next = items.slice()
            if (!value.trim()) {
              if (
                first &&
                (first.note || first.date) &&
                !window.confirm('Remover também a data e a observação desta coleta?')
              )
                return
              if (first) next.splice(index, 1)
            } else if (first) next[index] = { ...first, value }
            else next.push({ exam, value, unit: exam.unit === '%' ? '%' : '' })
            setItems(next)
          }}
        />
      </label>
    )
  }
  function setRange(key: string, range: Range) {
    change({ ...panel, ranges: { ...panel.ranges, [key]: range } })
  }
  function patchReport(index: number, patch: Partial<Supplement>) {
    change({
      ...panel,
      reports: panel.reports.map((r, i) => (i === index ? { ...r, ...patch } : r)),
    })
  }
  return (
    <div className="qe-stack lab-legacy">
      <details open data-sheet="Preenchimento por categorias" className="qe-card lab-categories">
        <summary>
          <Layers size={19} aria-hidden="true" />
          <span>Preenchimento por categorias</span>
          <ChevronDown size={19} aria-hidden="true" />
        </summary>
        <fieldset disabled={locked} className="qe-stack">
          <legend className="sr-only">Resultados por categoria</legend>
          <div>
            {groups.map((group) => (
              <LabCategory
                key={group.name}
                {...group}
                recorded={recorded}
                renderExam={(exam) => {
                  const index = items.findIndex((item) => item.exam.key === exam.key)
                  return result(exam, index, items[index])
                }}
              />
            ))}
          </div>
          <h3>Outros exames</h3>
          <label>
            Sigla/nome
            <input
              autoComplete="off"
              value={panel.extra}
              onChange={(e) => change({ ...panel, extra: e.target.value })}
            />
          </label>
          <button
            type="button"
            disabled={!panel.extra.trim()}
            onClick={() => {
              const name = panel.extra.trim()
              const exam = [...catalog, ...items.map((item) => item.exam)].find((e) =>
                [e.key, e.title].some((x) => normalize(x) === normalize(name)),
              ) ?? { key: name, title: name, group: 'Outros exames', unit: '' }
              edit(exam)
            }}
          >
            + Adicionar exame
          </button>
        </fieldset>
      </details>
      <details
        data-sheet="Painel de exames"
        onToggle={(e) => setComparisonOpen(e.currentTarget.open)}
        className="qe-card"
      >
        <summary>Painel de exames</summary>
        {comparisonOpen && (
          <fieldset disabled={locked} className="qe-stack">
            <legend className="sr-only">Comparação com o laudo</legend>
            <p className="qe-caption">
              Compare a primeira coleta com o laudo. Os limites iniciais são ilustrativos. Confirme
              a unidade e a faixa aplicável antes de usar o gráfico.
            </p>
            <label className="qe-confirm">
              <input
                type="checkbox"
                checked={panel.units}
                onChange={(e) => change({ ...panel, units: e.target.checked })}
              />
              Conferi as unidades dos resultados com o laudo
            </label>
            <label className="qe-confirm">
              <input
                type="checkbox"
                checked={panel.fasting}
                onChange={(e) => change({ ...panel, fasting: e.target.checked })}
              />
              Jejum confirmado para a glicemia de jejum
            </label>
            <label>
              Buscar por nome ou sigla
              <input
                type="search"
                autoComplete="off"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setLimit(8)
                }}
              />
            </label>
            <div className="lab-columns">
              <label>
                Situação
                <select
                  value={filter}
                  onChange={(e) => {
                    setFilter(e.target.value)
                    setLimit(8)
                  }}
                >
                  {Object.entries(filters).map(([key, title]) => (
                    <option value={key} key={key}>
                      {title}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Categoria
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value)
                    setLimit(8)
                  }}
                >
                  <option value="">Todas as categorias</option>
                  {categories.map((group) => (
                    <option key={group}>{group}</option>
                  ))}
                </select>
              </label>
            </div>
            <p role="status">
              {visible.length
                ? Math.min(limit, visible.length) + ' de ' + visible.length + ' exames exibidos'
                : 'Nenhum exame corresponde à busca. Selecione Todas para ver o catálogo.'}
            </p>
            {visible.slice(0, limit).map(({ exam, index, first, range, comparison }) => {
              const ref = definitions[exam.key]
              function field(key: 'low' | 'high' | 'unit' | 'context' | 'source', label: string) {
                return (
                  <label>
                    {label}
                    <input
                      autoComplete="off"
                      inputMode={key === 'low' || key === 'high' ? 'decimal' : 'text'}
                      value={range[key]}
                      onChange={(e) =>
                        setRange(exam.key, { ...range, [key]: e.target.value, confirmed: false })
                      }
                    />
                  </label>
                )
              }
              return (
                <article key={exam.key} className="qe-stack lab-range" aria-label={exam.title}>
                  <small>{exam.group}</small>
                  <div className="lab-columns">
                    {result(exam, index, first)}
                    {field('unit', 'Unidade do laudo')}
                    {field('low', 'Mínimo do laudo')}
                    {field('high', 'Máximo do laudo')}
                  </div>
                  <details>
                    <summary>Fonte e condições de aplicação</summary>
                    {ref && (
                      <>
                        <a href={ref.url} rel="noopener noreferrer" target="_blank">
                          {ref.source}
                        </a>
                        <p>{ref.note}</p>
                      </>
                    )}
                    {field('source', 'Origem da faixa no laudo (opcional)')}
                    {field('context', 'Contexto do laudo (opcional)')}
                  </details>
                  {!comparison.valid && (
                    <p>Informe a unidade e dois limites numéricos com mínimo menor que o máximo.</p>
                  )}
                  <label className="qe-confirm">
                    <input
                      type="checkbox"
                      disabled={!comparison.valid}
                      checked={range.confirmed && comparison.valid}
                      onChange={(e) =>
                        setRange(exam.key, { ...range, confirmed: e.target.checked })
                      }
                    />
                    Faixa conferida com o laudo
                  </label>
                  <strong data-state={comparison.state}>{comparison.message}</strong>
                  {comparison.position !== null && (
                    <div aria-hidden="true" className="lab-scale">
                      <i style={{ left: comparison.position + '%' }} />
                    </div>
                  )}
                  <button type="button" onClick={() => setRange(exam.key, initialRange(exam.key))}>
                    Restaurar faixa inicial
                  </button>
                </article>
              )
            })}
            {visible.length > limit && (
              <button type="button" onClick={() => setLimit(limit + 8)}>
                Mostrar mais exames
              </button>
            )}
            <h3>Exames complementares</h3>
            <p>Os achados só entram na evolução quando inseridos.</p>
            {panel.reports.map((row, i) => (
              <div key={i} className="qe-stack lab-range">
                <div className="lab-columns">
                  <label>
                    Exame
                    <select
                      value={row.kind}
                      onChange={(e) => patchReport(i, { kind: e.target.value })}
                    >
                      {[
                        'USG',
                        'ECG',
                        'Ecocardiograma',
                        'Radiografia',
                        'Tomografia',
                        'Ressonância',
                        'Outro',
                      ].map((k) => (
                        <option key={k}>{k}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Data do exame complementar
                    <input
                      type="date"
                      value={row.date}
                      onChange={(e) => patchReport(i, { date: e.target.value })}
                    />
                  </label>
                </div>
                <label>
                  Achados do laudo
                  <textarea
                    autoComplete="off"
                    value={row.report}
                    onChange={(e) => patchReport(i, { report: e.target.value })}
                  />
                </label>
                <div className="qe-actions">
                  <button
                    type="button"
                    onClick={() => {
                      change({ ...panel, reports: panel.reports.filter((_, j) => j !== i) })
                      setStatus(
                        'Exame removido do painel. O texto já inserido permanece no editor.',
                      )
                    }}
                  >
                    Remover exame complementar
                  </button>
                  <button
                    type="button"
                    disabled={!row.report.trim()}
                    onClick={() => {
                      insert(
                        row.kind +
                          (row.date ? ' (' + row.date.split('-').reverse().join('/') + ')' : '') +
                          ': ' +
                          row.report.trim(),
                      )
                      setStatus('Achados inseridos no editor.')
                    }}
                  >
                    Inserir no editor
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                change({
                  ...panel,
                  reports: [...panel.reports, { kind: 'USG', date: '', report: '' }],
                })
              }
            >
              + Adicionar exame complementar
            </button>
            <p role="status">{status}</p>
          </fieldset>
        )}
      </details>
    </div>
  )
}
