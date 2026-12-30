import { FormGuidance } from './FormGuidance'
import { SectionNav } from './SectionNav'
import Anamnesis from './Anamnesis'
import { instruments as catalog, totals, katzClasses } from '../domain/instruments'
import { instrumentStatus } from '../domain/otRules'
import { focusError } from './LiveIssues'
import { useWritingAid } from './WritingAid'
import LiveStrip from './LiveStrip'
import { useEdits } from './useEdits'
import { SectionTitle } from './SectionTitle'
import { FormTitle } from './FormTitle'
import { useAccess } from '../auth/AuthProvider'
import PrivateTools from './PrivateTools'
import { FilePenLine, LayoutGrid } from 'lucide-react'
import { Activity, useId, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  absence,
  active,
  observations,
  reviewOT,
  sections,
  type Field,
  type Values,
} from '../domain/ot'
import ClinicalReview, { type Manual } from './ClinicalReview'
import './quickexam.css'
import './clinical.css'
import './specialty.css'
import './documents.css'
import './occupational.css'

type Props = { active: boolean; path: string; onDraft: (path: string, dirty: boolean) => void }
export default function Occupational({ path, onDraft, active }: Props) {
  const { tools } = useAccess()
  const id = useId()
  const tabs = useRef<HTMLDivElement>(null)
  const [toolDraft, reportToolDraft] = useState(false)
  const [opened, open] = useState(false)
  const [selected, select] = useState(0)
  const privateTab = selected === 1
  function switchTo(index: number) {
    if (index === 1) open(true)
    select(index)
    tabs.current?.querySelectorAll('button')[index]?.focus()
  }
  const [mode, choose] = useState('')
  const [session, track] = useState(false)
  const [missed, trackAbsence] = useState(false)
  const absent = mode === absence
  useEffect(
    () => onDraft(path, session || missed || toolDraft),
    [path, onDraft, session, missed, toolDraft],
  )
  return (
    <section hidden={!active} className="qe docs clinical specialty">
      <FormTitle kind="ot" title="Terapia Ocupacional" searchable={active && !privateTab} />
      {__PROJECT_PATH__ && tools && (
        <div className="ot-tabs" role="tablist" aria-label="Terapia Ocupacional" ref={tabs}>
          {['Evolução rápida', 'Ferramentas de TO'].map((label, i) => (
            <button
              type="button"
              key={label}
              role="tab"
              id={id + 'tab' + i}
              aria-selected={selected === i}
              aria-controls={id + 'panel' + i}
              tabIndex={selected === i ? 0 : -1}
              onClick={() => switchTo(i)}
              onKeyDown={(e) => {
                if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
                e.preventDefault()
                switchTo(e.key === 'Home' ? 0 : e.key === 'End' ? 1 : 1 - i)
              }}
            >
              {i === 0 ? (
                <FilePenLine aria-hidden="true" size={18} />
              ) : (
                <LayoutGrid aria-hidden="true" size={18} />
              )}
              {label}
            </button>
          ))}
        </div>
      )}
      <div
        hidden={privateTab}
        role={tools ? 'tabpanel' : undefined}
        id={id + 'panel0'}
        aria-labelledby={tools ? id + 'tab0' : undefined}
      >
        <Activity mode={active && !privateTab ? 'visible' : 'hidden'}>
          <p>Evolução rápida · Registre apenas o que foi informado ou observado.</p>
          <label>
            Modalidade
            <select name="otMode" value={mode} onChange={(e) => choose(e.target.value)}>
              <option value="">Não informada</option>
              {sections[0].fields
                .find((f) => f.key === 'otMode')
                ?.options?.map(([key, title]) => (
                  <option key={key} value={key}>
                    {title}
                  </option>
                ))}
            </select>
          </label>
          <Activity mode={absent ? 'hidden' : 'visible'}>
            <Encounter mode={absent ? '' : mode} report={track} choose={choose} />
          </Activity>
          <Activity mode={absent ? 'visible' : 'hidden'}>
            <Encounter mode={absence} report={trackAbsence} />
          </Activity>
        </Activity>
      </div>
      {__PROJECT_PATH__ && tools && (
        <div
          hidden={!privateTab}
          role="tabpanel"
          id={id + 'panel1'}
          aria-labelledby={id + 'tab1'}
          tabIndex={0}
        >
          {opened && (
            <PrivateTools
              {...tools}
              report={reportToolDraft}
              active={active && privateTab}
              close={() => {
                reportToolDraft(false)
                open(false)
                switchTo(0)
              }}
            />
          )}
        </div>
      )}
    </section>
  )
}
type Rows = { id: number; results: number[] }
function Encounter({
  mode,
  report,
  choose,
}: {
  mode: string
  choose?: (mode: string) => void
  report: (dirty: boolean) => void
}) {
  const [anamnesis, setAnamnesis] = useState<Record<string, string>>({})
  const [data, set] = useState<Values>({})
  const [tasks, setTasks] = useState([1])
  const [tests, setTests] = useState<Rows[]>([])
  const aid = useWritingAid()
  const edits = useEdits<Manual | null>(null)
  const { current: manual } = edits
  const next = useRef(2)
  const rows = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef('')
  function showField(name: string) {
    const target = rows.current?.querySelector<HTMLElement>('[name="' + name + '"]')
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'center', behavior: 'instant' })
  }
  useLayoutEffect(() => {
    if (!pendingFocus.current) return
    showField(pendingFocus.current)
    pendingFocus.current = ''
  }, [tasks, tests])
  const editor = useRef<HTMLTextAreaElement>(null)
  const absent = mode === absence
  const values = { ...data, otMode: mode }
  const { text, errors, warnings, conflicts } = reviewOT(values)
  function warningLabel(key: string, message: string) {
    const index = tests.findIndex(({ id }) => key.startsWith('otTest_' + id + '_'))
    return index < 0 ? message : 'Instrumento ' + (index + 1) + ' · ' + message
  }
  const draft =
    aid.dirty ||
    Object.values(anamnesis).some(Boolean) ||
    !!(manual || tests.length || tasks.length > 1 || Object.values(data).some((v) => v.length))
  useEffect(() => report(draft), [draft, report])
  function field(f: Field) {
    const { key, value } = f
    let { title, type, options } = f
    const instrument = key.match(/^(otTest_\d+_)(.*)$/)
    if (instrument) {
      const [, prefix, part] = instrument
      const name = String(data[prefix + 'name'] ?? '')
      const versions = totals[name]
      if (part === 'name')
        options = options?.map(([id, label]) => [
          id,
          id === 'Lawton e Brody' ? label + ' · Freitas e Miranda' : label,
        ])
      if (part === 'version' && versions) {
        type = 'select'
        title = name === 'MoCA' ? 'Versão · máximo indicado no relatório' : 'Versão / edição'
        options = Object.keys(versions).map((v) => [v, v])
      }
      if (/^r\d+_type$/.test(part)) {
        if (name === 'Katz') options = options?.filter(([id]) => id !== 'Percentil')
        if (versions)
          options = [
            ['Bruto', 'Total bruto'],
            ['Subdomínio', 'Subdomínio'],
            ...(options ?? []).filter(([id]) => id !== 'Bruto'),
          ]
      }
      if (
        name === 'Katz' &&
        /^r\d+_value$/.test(part) &&
        data[key.replace(/value$/, 'type')] === 'Classificação do relatório'
      ) {
        type = 'select'
        title = 'Classificação de Katz no relatório'
        options = katzClasses.map((v) => [v, v])
      }
    }
    if (!active(key, values) || key === 'otMode') return null
    const raw = data[key] ?? ''
    function change(v: string | string[]) {
      const d = { ...data, [key]: v }
      const p = key.match(/^(otTest_\d+_)(.*)$/)
      if (p) {
        const [, prefix, part] = p
        if (
          part === 'name' &&
          raw &&
          raw !== v &&
          Object.keys(data).some((k) => k.startsWith(prefix) && k !== key && data[k].length)
        ) {
          if (
            !window.confirm(
              'Trocar o instrumento e apagar os resultados e demais dados deste instrumento?',
            )
          )
            return
          for (const k of Object.keys(d)) if (k.startsWith(prefix) && k !== key) delete d[k]
        }
        if (
          ['initial', 'algorithm', 'version', 'age', 'date', 'status', 'conditions'].includes(
            part,
          ) &&
          d[prefix + 'name'] === 'M-CHAT-R/F' &&
          ['follow', 'followState', 'followDate'].some((k) => d[prefix + k])
        ) {
          d[prefix + 'followState'] = 'Revisão necessária'
          delete d[prefix + 'follow']
          delete d[prefix + 'followDate']
        }
      }
      set(d)
    }
    if (value) {
      const selected = Array.isArray(raw) ? raw : []
      const yes = selected.includes(value)
      return (
        <button
          key={key + value}
          name={key}
          data-choice={value}
          className="specialty-option"
          type="button"
          aria-pressed={yes}
          onClick={() => change(yes ? selected.filter((x) => x !== value) : [...selected, value])}
        >
          {yes && <span aria-hidden="true">✓ </span>}
          {title}
        </button>
      )
    }
    const props = {
      name: key,
      value: String(raw),
      autoComplete: 'off',
      'aria-invalid': !!errors[key],
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
      ) => change(e.target.value),
    }
    return aid.wrap(
      key,
      String(raw),
      change,
      <label key={key}>
        {title}
        {type === 'select' ? (
          <select {...props}>
            <option value="">Não informado</option>
            {options?.map(([k, t]) => (
              <option key={k} value={k}>
                {t}
              </option>
            ))}
          </select>
        ) : type === 'textarea' ? (
          <textarea rows={2} {...props} />
        ) : (
          <input
            type={type === 'number' ? 'text' : type}
            inputMode={type === 'number' ? 'decimal' : undefined}
            {...props}
          />
        )}
      </label>,
    )
  }
  function remove(prefix: string, focus: string, done: () => void) {
    const keys = Object.keys(data).filter((k) => k.replace(/^c:/, '').startsWith(prefix))
    if (keys.some((k) => data[k].length) && !window.confirm('Remover este registro e seus dados?'))
      return
    const d = { ...data }
    for (const key of keys) delete d[key]
    pendingFocus.current = focus
    set(d)
    done()
  }
  function group(fields: Field[]) {
    const names = [...new Set(fields.map((f) => f.group).filter(Boolean))]
    return (
      <>
        {fields.filter((f) => !f.group).map(field)}
        {names.map((name) => (
          <details key={name}>
            <summary>{name}</summary>
            <div className="qe-stack">{fields.filter((f) => f.group === name).map(field)}</div>
          </details>
        ))}
      </>
    )
  }
  function instruments(fields: Field[]) {
    return (
      <>
        <p>
          Informe a origem, a edição e o idioma usados na avaliação. Registre apenas resultados
          obtidos com acesso autorizado. O rastreio não estabelece diagnóstico.
        </p>
        {tests.length > 1 && (
          <nav className="ot-index" aria-label="Instrumentos desta sessão">
            {tests.map(({ id }, i) => (
              <button type="button" key={id} onClick={() => showField('otTest_' + id + '_name')}>
                {i + 1} · {data['otTest_' + id + '_name'] || 'Escolher instrumento'}
              </button>
            ))}
          </nav>
        )}
        {tests.map(({ id, results }, i) => {
          const prefix = 'otTest_' + id + '_'
          const adjacent = tests[i + 1] ?? tests[i - 1]
          const entry = catalog[String(data[prefix + 'name'] ?? '')]
          const status = instrumentStatus(values, id)
          const all = fields.map((f) => ({ ...f, key: f.key.replace('otTest_1_', prefix) }))
          const update = (list: number[]) =>
            setTests(tests.map((t) => (t.id === id ? { id, results: list } : t)))
          return (
            <fieldset className="qe-stack renew-row ot-instrument" key={id}>
              <legend>Instrumento {i + 1}</legend>
              {group(all.filter((f) => !f.key.includes('_r1_')))}
              {entry && (
                <div className="specialty-summary ot-source">
                  <div>
                    <strong>{entry[0]}</strong>
                    <p>
                      {entry[1]
                        ? 'A referência serve para consulta. Confira a edição e as condições de uso antes da aplicação.'
                        : 'Identifique o método e a fonte do resultado.'}
                    </p>
                  </div>
                  {entry[1] && (
                    <a href={entry[1]} target="_blank" rel="noopener noreferrer">
                      Consultar fonte de {data[prefix + 'name']} (nova aba)
                    </a>
                  )}
                  {status?.text && (
                    <p role="status">
                      {status.text} Registre a avaliação profissional no campo de interpretação.
                    </p>
                  )}
                </div>
              )}
              {results.map((n, j) => (
                <fieldset className="qe-stack ot-result" key={n}>
                  <legend>Resultado {j + 1}</legend>
                  <div className="ot-values">
                    {all
                      .filter((f) => f.key.includes('_r1_'))
                      .map((f) => field({ ...f, key: f.key.replace('_r1_', '_r' + n + '_') }))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const neighbor = results[j + 1] ?? results[j - 1]
                      remove(
                        prefix + 'r' + n + '_',
                        neighbor ? prefix + 'r' + neighbor + '_domain' : prefix + 'add',
                        () => update(results.filter((x) => x !== n)),
                      )
                    }}
                  >
                    Remover resultado {j + 1}
                  </button>
                </fieldset>
              ))}
              <div className="qe-actions">
                <button
                  type="button"
                  name={prefix + 'add'}
                  onClick={() => {
                    const row = next.current++
                    pendingFocus.current = prefix + 'r' + row + '_domain'
                    update([...results, row])
                  }}
                >
                  Adicionar resultado
                </button>
                <button
                  type="button"
                  onClick={() =>
                    remove(
                      prefix,
                      adjacent ? 'otTest_' + adjacent.id + '_name' : 'addInstrument',
                      () => setTests(tests.filter((t) => t.id !== id)),
                    )
                  }
                >
                  Remover instrumento {i + 1}
                </button>
              </div>
            </fieldset>
          )
        })}
        <button
          type="button"
          name="addInstrument"
          onClick={() => {
            const id = next.current++
            pendingFocus.current = 'otTest_' + id + '_name'
            setTests([...tests, { id, results: [1] }])
          }}
        >
          Adicionar instrumento
        </button>
      </>
    )
  }
  return (
    <div
      className="qe-grid clinical"
      onKeyDown={(e) => {
        if (
          (e.ctrlKey || e.metaKey) &&
          !e.altKey &&
          e.key === 'Enter' &&
          !e.nativeEvent.isComposing
        ) {
          e.preventDefault()
          editor.current?.focus()
        }
      }}
    >
      <LiveStrip
        editor={editor}
        text={text}
        manual={manual}
        pending={Object.keys(errors).length > 0}
      />
      <div className="qe-stack" ref={rows}>
        {!absent && (
          <Anamnesis
            kind="ot"
            values={anamnesis}
            update={setAnamnesis}
            text={text}
            manual={manual}
            insert={(value) => {
              edits.edit(value)
              editor.current?.focus()
            }}
          />
        )}
        <SectionNav kind="ot" editor={editor} />
        {sections.map(({ title, fields }, i) => {
          if (i !== 0 && absent !== (i === 1)) return null
          const keys = new Set(fields.map((f) => f.key))
          const count = Object.entries(values).reduce((n, [key, v]) => {
            const original = key
              .replace(/^(c:)?(otTask|otTest)_\d+_/, '$1$2_1_')
              .replace(/_r\d+_/, '_r1_')
            return active(key, values) && keys.has(original)
              ? n + (Array.isArray(v) ? v.length : Number(!!v.trim()))
              : n
          }, 0)
          const task = fields.some((f) => f.key.includes('otTask_'))
          return (
            <details
              className="qe-card specialty-panel"
              key={title}
              data-sheet={title}
              data-ot-panel={i}
              open={
                i <= 2 ||
                (title === 'Perfil ocupacional ampliado' &&
                  ['Avaliação inicial', 'Reavaliação'].includes(mode))
              }
            >
              <SectionTitle title={title} count={count} />
              <div className="qe-stack">
                <FormGuidance kind="occupational" title={title} />
                {task ? (
                  <>
                    {field(fields[0])}
                    {tasks.map((id, index) => (
                      <fieldset className="qe-stack renew-row" key={id}>
                        <legend>Tarefa {index + 1}</legend>
                        {fields
                          .slice(1)
                          .map((f) =>
                            field({ ...f, key: f.key.replace('otTask_1_', 'otTask_' + id + '_') }),
                          )}
                        <button
                          type="button"
                          onClick={() => {
                            const neighbor = tasks[index + 1] ?? tasks[index - 1]
                            remove(
                              'otTask_' + id + '_',
                              neighbor ? 'otTask_' + neighbor + '_task' : 'addTask',
                              () => setTasks(tasks.filter((x) => x !== id)),
                            )
                          }}
                        >
                          Remover tarefa {index + 1}
                        </button>
                      </fieldset>
                    ))}
                    <button
                      type="button"
                      name="addTask"
                      onClick={() => {
                        const id = next.current++
                        pendingFocus.current = 'otTask_' + id + '_task'
                        setTasks([...tasks, id])
                      }}
                    >
                      Adicionar tarefa
                    </button>
                  </>
                ) : fields[0].key.startsWith('otTest_') ? (
                  instruments(fields)
                ) : (
                  group(fields)
                )}
              </div>
            </details>
          )
        })}
        {!absent && (
          <details
            className="qe-card specialty-panel"
            data-sheet="Sinais antes e depois"
            data-ot-panel="observations"
          >
            <SectionTitle
              title="Sinais antes e depois"
              count={observations.filter((f) => String(data[f.key] ?? '').trim()).length}
            />
            <div className="qe-stack">{observations.map(field)}</div>
          </details>
        )}
      </div>
      <div className="specialty-output qe-stack">
        {warnings.length > 0 && (
          <details className="qe-card">
            <summary>Pontos para conferir ({warnings.length})</summary>
            {warnings.map((w) => (
              <p key={w.key}>
                <button type="button" onClick={(e) => focusError(e.currentTarget, w.key)}>
                  {warningLabel(w.key, w.text)}
                </button>
              </p>
            ))}
          </details>
        )}
        <button
          type="button"
          disabled={
            !(manual?.value ?? text).trim() ||
            !!Object.keys(errors).length ||
            !!(manual && manual.source !== text)
          }
          onClick={() => {
            const w = window.open('', '_blank')
            if (!w) {
              window.alert('Permita a janela de impressão para abrir a evolução.')
              return
            }
            w.opener = null
            const doc = w.document
            doc.title = __DEMO__
              ? 'Terapia Ocupacional • Simulação'
              : 'Evolução de Terapia Ocupacional'
            const style = doc.createElement('style')
            style.textContent =
              '@page{size:A4;margin:20mm} body{font:12pt/1.5 sans-serif;overflow-wrap:anywhere}p{white-space:pre-wrap} h1{font-size:16pt}'
            doc.head.append(style)
            const title = doc.createElement('h1')
            title.textContent = __DEMO__
              ? 'Terapia Ocupacional · Simulação sem validade'
              : 'Evolução de Terapia Ocupacional'
            const note = doc.createElement('p')
            note.textContent = manual?.value ?? text
            doc.body.append(title, note)
            w.onafterprint = () => w.close()
            w.print()
          }}
        >
          {__DEMO__ ? 'Imprimir evolução simulada' : 'Imprimir evolução'}
        </button>
        <ClinicalReview
          conflicts={conflicts}
          warnings={warnings.map((w) => w.text)}
          editor={editor}
          name={absent ? 'ausência' : 'Terapia Ocupacional'}
          draft={draft}
          text={text}
          errors={errors}
          manual={manual}
          edits={edits}
          snapshot={() => () => {
            aid.restore()
            setAnamnesis(anamnesis)
            choose?.(mode)
            set(data)
            setTasks(tasks)
            setTests(tests)
          }}
          clear={() => {
            aid.clear()
            setAnamnesis({})
            choose?.('')
            set({})
            setTasks([1])
            setTests([])
          }}
        />
      </div>
    </div>
  )
}
