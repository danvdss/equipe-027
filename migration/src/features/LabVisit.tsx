import { SectionNav } from './SectionNav'
import LiveStrip from './LiveStrip'
import { useEdits } from './useEdits'
import { useEffect, useRef, useState } from 'react'
import {
  blankVisit,
  composeVisit,
  visitErrors,
  guides,
  locations,
  started,
  type Visit,
} from '../domain/labVisit'
import ClinicalReview, { type Manual } from './ClinicalReview'
import { ExamSearch } from './ExamSearch'
import './clinical.css'

export function VisitFields({
  mode,
  visit: v,
  change,
  confirmed,
}: {
  mode: 'request' | 'evaluation'
  visit: Visit
  change: (next: Visit) => void
  confirmed: boolean
}) {
  return (
    <div className="qe-stack">
      {confirmed && (
        <>
          <label>
            Local do atendimento
            <select
              name="v_location"
              value={v.location}
              onChange={(e) => change({ ...v, location: e.target.value })}
            >
              <option value="">Não informado</option>
              {Object.keys(locations).map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <label>
            Motivo do atendimento
            <select
              name="v_reason"
              value={v.reason}
              onChange={(e) => change({ ...v, reason: e.target.value })}
            >
              <option value="">Não informado</option>
              <option>Rotina</option>
              <option>Outro motivo</option>
            </select>
          </label>
          {v.reason === 'Outro motivo' && (
            <label>
              Descreva o motivo
              <input
                autoComplete="off"
                name="v_other"
                aria-invalid={!v.other.trim()}
                value={v.other}
                onChange={(e) => change({ ...v, other: e.target.value })}
              />
            </label>
          )}
        </>
      )}
      <label>
        Solicitação de avaliação médica
        <select
          name="v_referral"
          value={v.referral}
          onChange={(e) => change({ ...v, referral: e.target.value })}
        >
          <option value="">Não informado</option>
          <option>Solicitada</option>
          <option>Não solicitada</option>
        </select>
      </label>
      <fieldset className="qe-stack">
        <legend>Orientações realizadas</legend>
        {[...guides[mode], ...guides.common].map((g) => (
          <label key={g} className="qe-confirm">
            <input
              type="checkbox"
              name="labGuide"
              checked={v.guides.includes(g)}
              onChange={(e) =>
                change({
                  ...v,
                  guides: e.target.checked ? [...v.guides, g] : v.guides.filter((x) => x !== g),
                })
              }
            />
            {g}
          </label>
        ))}
      </fieldset>
      <label>
        Outras condutas realizadas
        <textarea
          rows={2}
          autoComplete="off"
          name="v_conduct"
          value={v.conduct}
          onChange={(e) => change({ ...v, conduct: e.target.value })}
        />
      </label>
    </div>
  )
}
const blank = () => ({ visit: blankVisit(), confirmed: false, mentioned: '', ordered: '' })
export function RequestForm({ report }: { report: (dirty: boolean) => void }) {
  const [form, set] = useState(blank)
  const [target, choose] = useState<'mentioned' | 'ordered'>('mentioned')
  const edits = useEdits<Manual | null>(null)
  const { current: manual } = edits
  const [notice, notify] = useState('')
  const [version, bump] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const editor = useRef<HTMLTextAreaElement>(null)
  const errors = visitErrors(form.visit, form.confirmed)
  const text = composeVisit({ mode: 'request', ...form }, form.visit, form.confirmed)
  const draft = !!(
    manual ||
    form.mentioned.trim() ||
    form.ordered.trim() ||
    form.confirmed ||
    started(form.visit)
  )
  useEffect(() => report(draft), [draft, report])
  function reset() {
    notify('')
    bump((n) => n + 1)
  }
  return (
    <div
      className="qe-grid clinical"
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing) return
        if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key === 'Enter') {
          e.preventDefault()
          editor.current?.focus()
        }
        if (e.altKey && e.key.toLowerCase() === 'q') {
          e.preventDefault()
          input.current?.focus()
        }
      }}
    >
      <LiveStrip editor={editor} text={text} manual={manual} pending={!!errors.v_other} />
      <div className="qe-stack">
        <SectionNav kind="request" editor={editor} />
        <section className="qe-card" data-sheet="Pedido de exames">
          <h2>Pedido de exames</h2>
          <label className="qe-confirm">
            <input
              type="checkbox"
              name="requestConfirmed"
              checked={form.confirmed}
              onChange={(e) => set({ ...form, confirmed: e.target.checked })}
            />
            Paciente solicitou exames
          </label>
          <label>
            Adicionar exame à lista
            <select
              value={target}
              onChange={(e) => {
                choose(e.target.value === 'ordered' ? 'ordered' : 'mentioned')
                reset()
                requestAnimationFrame(() => input.current?.focus())
              }}
            >
              <option value="mentioned">Mencionados pelo paciente</option>
              <option value="ordered">Solicitados pelo profissional</option>
            </select>
          </label>
          <ExamSearch
            key={version}
            namesOnly
            inputRef={input}
            usage={{}}
            recent={[]}
            disabled={false}
            onSequence={() => {}}
            onChoose={(exam) => {
              const list = form[target].split(/[,;\n]/).map((x) => x.trim().toLowerCase())
              if (list.includes(exam.title.toLowerCase())) notify('Exame já incluído nesta lista.')
              else {
                set({
                  ...form,
                  [target]: [form[target].trim(), exam.title].filter(Boolean).join(', '),
                })
                notify(
                  exam.title +
                    ' entrou na lista de exames ' +
                    (target === 'ordered' ? 'solicitados.' : 'mencionados.'),
                )
              }
              requestAnimationFrame(() => input.current?.focus())
            }}
          />
          <p role="status">{notice}</p>
          <label>
            Exames mencionados pelo paciente
            <textarea
              autoComplete="off"
              rows={3}
              name="form_mentioned"
              value={form.mentioned}
              onChange={(e) => set({ ...form, mentioned: e.target.value })}
            />
          </label>
          <label>
            Exames efetivamente solicitados pelo profissional
            <textarea
              autoComplete="off"
              rows={3}
              name="form_ordered"
              value={form.ordered}
              onChange={(e) => set({ ...form, ordered: e.target.value })}
            />
          </label>
        </section>
        <section className="qe-card" data-sheet="Contexto e condutas">
          <h2>Contexto e condutas</h2>
          <VisitFields
            mode="request"
            visit={form.visit}
            confirmed={form.confirmed}
            change={(visit) => set({ ...form, visit })}
          />
        </section>
      </div>
      <ClinicalReview
        editor={editor}
        name="Solicitação de exames"
        draft={draft}
        text={text}
        errors={errors}
        manual={manual}
        edits={edits}
        snapshot={() => () => {
          reset()
          set(form)
          choose(target)
        }}
        clear={() => {
          reset()
          set(blank())
          choose('mentioned')
        }}
      />
    </div>
  )
}
