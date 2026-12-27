import { SectionNav, FormSection } from './SectionNav'
import LiveStrip from './LiveStrip'
import { useEdits } from './useEdits'
import Anamnesis from './Anamnesis'
import { FormTitle } from './FormTitle'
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
import { presentedFor } from '../domain/clinical/presented'
import { sentence } from '../domain/clinical/compose'
import ClinicalReview from './ClinicalReview'
import './quickexam.css'
import './clinical.css'

type Props = {
  module: Exclude<
    ActiveModule,
    { kind: 'lab' | 'renewal' | 'rx' | 'catalog' | 'ot' } | { specialty: true }
  >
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
  const { text: generated, partial, errors, conflicts } = review(kind, data)
  const text = generated || partial
  const edits = useEdits<{ value: string; source: string } | null>(null)
  const { current: manual, edit: setManual } = edits
  const [finding, setFinding] = useState('')
  const [context, setContext] = useState('')
  const [anamnesis, setAnamnesis] = useState<Record<string, string>>({})
  const draft =
    Object.values(anamnesis).some(Boolean) || isDirty || manual !== null || !!(finding || context)
  useEffect(() => onDraft(path, draft), [draft, path, onDraft])
  const editor = useRef<HTMLTextAreaElement>(null)
  const id = useId()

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
            inputMode={
              (key in measures && key !== 'pa') || key === 'reportGlucose' || key === 'reportA1c'
                ? 'decimal'
                : undefined
            }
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
              data-choice={option}
              data-group={key}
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
        if (
          (event.ctrlKey || event.metaKey) &&
          !event.altKey &&
          event.key === 'Enter' &&
          !event.nativeEvent.isComposing
        ) {
          event.preventDefault()
          editor.current?.focus()
        }
      }}
    >
      <FormTitle kind={kind} title={name} searchable />
      <p className="qe-caption">
        Rascunho temporário deste módulo. Sair ou recarregar apaga os dados. Ctrl + Enter abre a
        revisão.
      </p>

      <div className="qe-grid">
        <LiveStrip
          editor={editor}
          text={text}
          manual={manual}
          pending={Object.keys(errors).length > 0}
        />
        <form autoComplete="off" className="qe-stack" onSubmit={(e) => e.preventDefault()}>
          <SectionNav kind={kind} editor={editor} />
          <Anamnesis
            kind={kind}
            values={anamnesis}
            update={setAnamnesis}
            text={text}
            manual={manual}
            insert={(value) => {
              setManual(value)
              editor.current?.focus()
            }}
          />
          <FormSection title="Atendimento">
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
          </FormSection>
          <FormSection title={general ? 'Sinais vitais' : 'Avaliação rápida'}>
            <div className="clinical-measures">
              {measureKeys(kind).map((k) => (
                <div key={k}>{field(k, measures[k])}</div>
              ))}
            </div>
            {!general && (
              <>
                {field('adherence', 'Adesão ao tratamento')}
                {field('adherenceBarriers', 'Barreiras à adesão relatadas')}
              </>
            )}
          </FormSection>
          {!general && (
            <FormSection title="Registros apresentados">
              <p className="qe-caption">
                Use a data do registro, se disponível. Ações realizadas na consulta são marcadas à
                parte.
              </p>
              {presentedFor(kind).map(({ key, date, label, dateLabel }) => (
                <div key={key} className="qe-pair">
                  {field(key, label)}
                  {field(date, dateLabel, 'date')}
                </div>
              ))}
            </FormSection>
          )}
          {general && (
            <FormSection title="Avaliação">
              {chips('evaluation')}
              {field('observations', 'Observações adicionais', 'area')}
              <details>
                <summary>Preencher com roteiro</summary>
                <div className="qe-stack">
                  <p className="qe-caption">
                    O roteiro só entra na evolução ao acrescentar os dados às observações.
                  </p>
                  <label>
                    Achado registrado
                    <input value={finding} onChange={(e) => setFinding(e.target.value)} />
                  </label>
                  <label>
                    Fonte ou contexto
                    <input value={context} onChange={(e) => setContext(e.target.value)} />
                  </label>
                  <button
                    type="button"
                    disabled={!finding.trim() && !context.trim()}
                    onClick={() => {
                      const addition = [
                        finding.trim() && sentence('Achado: ' + finding.trim()),
                        context.trim() && sentence('Fonte / contexto: ' + context.trim()),
                      ]
                        .filter(Boolean)
                        .join(' ')
                      setValue(
                        'observations',
                        [data.observations, addition].filter(Boolean).join('\n'),
                        { shouldDirty: true },
                      )
                      setFinding('')
                      setContext('')
                    }}
                  >
                    Acrescentar às observações
                  </button>
                </div>
              </details>
            </FormSection>
          )}
          {general ? (
            generalActionGroups.map(([title, options], i) => (
              <FormSection key={title} title={title}>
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
              </FormSection>
            ))
          ) : (
            <>
              <FormSection title="Ações e avaliação no acompanhamento">
                {chips('actions')}
              </FormSection>
              <FormSection title="Orientações realizadas">{chips('guides')}</FormSection>
              <FormSection title="Exames solicitados">
                {chips('examFlag')}
                {chips('exams')}
                {field('otherExams', 'Outros exames solicitados')}
              </FormSection>
              <FormSection title="Retorno">{chips('returns')}</FormSection>
            </>
          )}
          <FormSection title="Avaliação médica, renovação e encaminhamento">
            <div className="qe-pair">
              {field('medicalRequested', 'Avaliação médica solicitada')}
              {field('medicalDone', 'Avaliação médica realizada')}
            </div>
            {field('renewDone', 'Renovação efetivada conforme orientação médica')}
            {data.renewDone === 'Sim' &&
              field('renewedDetails', 'Medicamentos renovados / orientação médica', 'area')}
            {field('referralStatus', 'Situação do encaminhamento')}
            {field('referralDetails', 'Detalhes do encaminhamento')}
          </FormSection>
          <FormSection title="Seguimento">
            <div className="qe-pair">
              {field('followStatus', 'Situação do retorno')}
              {field('followDate', 'Data do retorno', 'date')}
            </div>
            {field('followDetails', 'Detalhes do seguimento')}
            {field('carePlan', 'Plano pactuado', 'area')}
            {field('otherActions', 'Outras condutas', 'area')}
          </FormSection>
        </form>
        <ClinicalReview
          conflicts={conflicts}
          editor={editor}
          name={name}
          draft={draft}
          text={text}
          errors={errors}
          manual={manual}
          edits={edits}
          snapshot={() => {
            const saved = structuredClone(data)
            return () => {
              setAnamnesis(anamnesis)
              reset(saved, { keepDefaultValues: true })
              setFinding(finding)
              setContext(context)
            }
          }}
          clear={() => {
            setAnamnesis({})
            reset(blank())
            setFinding('')
            setContext('')
          }}
        />
      </div>
    </div>
  )
}
