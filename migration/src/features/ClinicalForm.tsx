import { useEffect, useId, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import type { ActiveModule } from '../components/modules'
import {
  blank,
  choices,
  groupsFor,
  measureKeys,
  measures,
  review,
  type ClinicalData,
  type Group,
  type TextKey,
} from '../domain/clinical'
import { generalActionGroups } from '../domain/clinical/catalog'
import CopyReview from './CopyReview'
import './quickexam.css'
import './clinical.css'

type Props = {
  module: Exclude<ActiveModule, { kind: 'lab' }>
  onDraft: (path: string, active: boolean) => void
}
const labels: Record<string, string> = {
  neutral: 'Sem especificar o local',
  unit: 'Na unidade',
  home: 'No domicílio',
  bed: 'À beira do leito',
  renew: 'Solicitar renovação de medicamentos',
  results: 'Apresentar resultados de exames',
  request: 'Solicitar exames',
  complaint: 'Avaliação de queixas',
  followup: 'Consulta de retorno',
  custom: 'Outro motivo',
}
const consultations = {
  general: 'Consulta',
  has: 'Acompanhamento da hipertensão arterial',
  dm: 'Acompanhamento do diabetes',
  both: 'Acompanhamento da hipertensão arterial e do diabetes',
}

export default function ClinicalForm({ module: { kind, name, path }, onDraft }: Props) {
  const general = kind === 'general'
  const {
    register,
    watch,
    setValue,
    reset,
    formState: { isDirty },
  } = useForm<ClinicalData>({ defaultValues: blank() })
  const data = watch()
  const groups = groupsFor(kind)
  const { text, errors } = review(kind, data)
  const [manual, setManual] = useState<{ value: string; source: string } | null>(null)
  const draft = isDirty || manual !== null
  useEffect(() => onDraft(path, draft), [draft, path, onDraft])
  const editor = useRef<HTMLTextAreaElement>(null)
  const id = useId()
  const pending = Object.keys(errors).length > 0
  const stale = manual !== null && manual.source !== text
  function field(key: TextKey, title: string, type = 'text') {
    const props = {
      ...register(key),
      'aria-invalid': !!errors[key],
      'aria-describedby': errors[key] ? id + key : undefined,
    }
    return (
      <label>
        {title}
        {type === 'area' ? (
          <textarea rows={2} {...props} />
        ) : key in choices ? (
          <select {...props}>
            {key !== 'encounterSetting' && key !== 'encounterReason' && (
              <option value="">Não informado</option>
            )}
            {choices[key as keyof typeof choices].map((v) => (
              <option key={v} value={v}>
                {v === 'default' ? consultations[kind] : (labels[v] ?? v)}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={type}
            inputMode={key in measures && key !== 'pa' ? 'decimal' : undefined}
            {...props}
          />
        )}
        {errors[key] && (
          <span id={id + key} className="clinical-error">
            {errors[key]}
          </span>
        )}
      </label>
    )
  }
  function chips(key: Group, options = groups[key]) {
    return (
      <div className="clinical-options">
        {options.map((option) => {
          const selected = data[key].includes(option)
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                setValue(
                  key,
                  selected ? data[key].filter((item) => item !== option) : [...data[key], option],
                  { shouldDirty: true },
                )
              }
            >
              {selected && <span aria-hidden="true">✓</span>}
              {option}
            </button>
          )
        })}
      </div>
    )
  }
  return (
    <div
      className="qe clinical"
      onKeyDown={(event) => {
        if (event.ctrlKey && event.key === 'Enter' && !event.nativeEvent.isComposing) {
          event.preventDefault()
          editor.current?.focus()
        }
      }}
    >
      <h1>{name}</h1>
      <p className="qe-caption">
        Rascunho temporário deste módulo. Sair ou recarregar apaga os dados. Ctrl + Enter abre a
        revisão.
      </p>
      <div className="clinical-jump">
        <button type="button" onClick={() => editor.current?.focus()}>
          Ir à revisão
        </button>
      </div>
      <div className="qe-grid">
        <form autoComplete="off" className="qe-stack" onSubmit={(e) => e.preventDefault()}>
          <section className="qe-card">
            <h2>Atendimento</h2>
            <div className="qe-pair">
              {field('recordDate', 'Data do atendimento', 'date')}
              {field('encounterSetting', 'Local')}
            </div>
            {field('recordProfessional', 'Profissional responsável / registro')}
            {field('encounterReason', 'Motivo principal')}
            {data.encounterReason === 'custom' && field('encounterCustom', 'Descreva o motivo')}
            {field('complaint', general ? 'Queixa relatada' : 'Queixas', 'area')}
            {general && (
              <>
                <h3>Estado geral</h3>
                {chips('state')}
                {errors.state && <p role="alert">{errors.state}</p>}
              </>
            )}
          </section>
          <section className="qe-card">
            <h2>{general ? 'Sinais vitais' : 'Avaliação rápida'}</h2>
            <div className="clinical-measures">
              {measureKeys(kind).map((k) => (
                <div key={k}>{field(k, measures[k])}</div>
              ))}
            </div>
            {general ? (
              <>
                <h3>Avaliação</h3>
                {chips('evaluation')}
                {field('observations', 'Observações adicionais', 'area')}
              </>
            ) : (
              <>
                {field('adherence', 'Adesão ao tratamento')}
                {field('adherenceBarriers', 'Barreiras à adesão relatadas')}
              </>
            )}
          </section>
          {general ? (
            generalActionGroups.map(([title, options], i) => (
              <section key={title} className="qe-card">
                <h2>{title}</h2>
                {chips('actions', options)}
                {i === 0 && data.actions.includes('Medicação administrada') && (
                  <>
                    {field('adminDrug', 'Medicação administrada')}
                    <div className="qe-pair">
                      {field('adminDose', 'Dose e unidade')}
                      {field('adminRoute', 'Via')}
                    </div>
                    {field('adminTime', 'Horário', 'time')}
                    {field('adminNotes', 'Observações da administração')}
                  </>
                )}
              </section>
            ))
          ) : (
            <>
              <section className="qe-card">
                <h2>Ações e avaliação no acompanhamento</h2>
                {chips('actions')}
              </section>
              <section className="qe-card">
                <h2>Orientações realizadas</h2>
                {chips('guides')}
              </section>
              <section className="qe-card">
                <h2>Exames solicitados</h2>
                {chips('examFlag')}
                {chips('exams')}
                {field('otherExams', 'Outros exames solicitados')}
              </section>
              <section className="qe-card">
                <h2>Retorno</h2>
                {chips('returns')}
              </section>
            </>
          )}
          <section className="qe-card">
            <h2>Avaliação médica, renovação e encaminhamento</h2>
            <div className="qe-pair">
              {field('medicalRequested', 'Avaliação médica solicitada')}
              {field('medicalDone', 'Avaliação médica realizada')}
            </div>
            {field('renewDone', 'Renovação efetivada conforme orientação médica')}
            {data.renewDone === 'Sim' &&
              field('renewedDetails', 'Medicamentos renovados / orientação médica', 'area')}
            {field('referralStatus', 'Situação do encaminhamento')}
            {field('referralDetails', 'Detalhes do encaminhamento')}
          </section>
          <section className="qe-card">
            <h2>Seguimento</h2>
            <div className="qe-pair">
              {field('followStatus', 'Situação do retorno')}
              {field('followDate', 'Data do retorno', 'date')}
            </div>
            {field('followDetails', 'Detalhes do seguimento')}
            {field('carePlan', 'Plano pactuado', 'area')}
            {field('otherActions', 'Outras condutas', 'area')}
          </section>
        </form>
        <section className="qe-card clinical-review">
          <h2>Revisão</h2>
          {pending && (
            <div role="alert">
              <strong>Revise antes de copiar</strong>
              {Object.entries(errors).map(([key, error]) => (
                <button
                  key={key}
                  type="button"
                  onClick={(event) => {
                    const root = event.currentTarget.closest('.clinical')
                    root
                      ?.querySelector<HTMLElement>(
                        key === 'state' ? '.clinical-options button' : '[name="' + key + '"]',
                      )
                      ?.focus()
                  }}
                >
                  {error}
                </button>
              ))}
            </div>
          )}
          <label>
            Evolução
            <textarea
              autoComplete="off"
              spellCheck={false}
              rows={10}
              ref={editor}
              value={manual?.value ?? text}
              placeholder="Registre uma informação do atendimento para gerar o texto."
              onChange={(event) =>
                setManual({ value: event.target.value, source: manual?.source ?? text })
              }
            />
          </label>
          {manual && (
            <>
              <p className="qe-warning">
                {stale
                  ? 'O formulário mudou. Compare a edição com o texto gerado antes de copiar.'
                  : 'Edição manual preservada.'}
              </p>
              <details key={String(stale)} open={stale}>
                <summary>Texto gerado</summary>
                <p className="qe-preview">{text || 'Sem texto gerado.'}</p>
              </details>
              <div className="qe-actions">
                {stale && !pending && (
                  <button type="button" onClick={() => setManual({ ...manual, source: text })}>
                    Manter minha edição
                  </button>
                )}
                <button
                  type="button"
                  disabled={!text}
                  onClick={() => {
                    if (window.confirm('Substituir a edição manual pelo texto gerado?'))
                      setManual(null)
                  }}
                >
                  Usar texto gerado
                </button>
              </div>
            </>
          )}
          <CopyReview
            value={manual?.value ?? text}
            pending={pending || stale}
            select={() => {
              editor.current?.focus()
              editor.current?.select()
            }}
          />
          <button
            type="button"
            disabled={!draft}
            onClick={() => {
              if (
                window.confirm('Apagar o rascunho de ' + name + ' e a edição manual deste módulo?')
              ) {
                reset(blank())
                setManual(null)
              }
            }}
          >
            Limpar este rascunho
          </button>
        </section>
      </div>
    </div>
  )
}
