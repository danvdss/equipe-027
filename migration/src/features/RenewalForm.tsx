import { Plus } from 'lucide-react'
import { FormGuidance, FormReferences } from './FormGuidance'
import { SectionNav, FormSection } from './SectionNav'
import { renewalDraft } from '../domain/liveDraft'
import LiveStrip from './LiveStrip'
import { useEdits } from './useEdits'
import Anamnesis from './Anamnesis'
import { FormTitle } from './FormTitle'
import { useEffect, useMemo, useRef, useState, useId, type ChangeEvent } from 'react'
import { FieldReview } from './FieldReview'
import {
  batchCandidates,
  blankRenewal,
  reviewRenewal,
  filled,
  transfer,
  medicine,
  drugNames,
  guides,
  outcomes,
  type Encounter,
  type Medicine,
  type Group,
} from '../domain/renewal'
import ClinicalReview, { type Manual } from './ClinicalReview'
import './quickexam.css'
import './clinical.css'

const lists = {
  name: drugNames,
  frequency: [
    'À noite',
    'Pela manhã',
    'À tarde',
    'Ao deitar',
    '1 vez ao dia',
    '2 vezes ao dia',
    '3 vezes ao dia',
    '4 vezes ao dia',
    'A cada 12 horas',
    'A cada 8 horas',
    'A cada 6 horas',
    'Conforme esquema descrito',
  ],
  route: ['Oral', 'Subcutânea', 'Inalatória', 'Tópica', 'Intramuscular'],
}
type Mode = 'text' | 'area' | 'date' | string[]
type Props = { path: string; onDraft: (path: string, active: boolean) => void }
function DrugShortcuts({
  group,
  choose,
  query,
  filter,
}: {
  group: Group
  choose: (drug: string) => void
  query: string
  filter: (text: string) => void
}) {
  const normalized = (name: string) =>
    name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
  const entries = query.trim()
    ? drugNames.filter((drug) => normalized(drug).includes(normalized(query)))
    : drugNames.slice(4)
  function option(drug: string) {
    return (
      <button type="button" key={drug} onClick={() => choose(drug)}>
        <Plus size={16} aria-hidden="true" />
        {drug}
      </button>
    )
  }
  return (
    <div
      className="drug-picker"
      role="group"
      aria-label={group === 'req' ? 'Atalhos para solicitação' : 'Atalhos para medicamentos em uso'}
    >
      <div className="drug-options">{drugNames.slice(0, 4).map(option)}</div>
      <details>
        <summary>Buscar outros medicamentos</summary>
        <div className="qe-stack">
          <label>
            Filtrar nomes
            <input
              type="search"
              placeholder="Digite parte do nome"
              value={query}
              onChange={(e) => filter(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.nativeEvent.isComposing ||
                  e.ctrlKey ||
                  e.metaKey ||
                  e.altKey ||
                  e.key !== 'Enter'
                )
                  return
                e.preventDefault()
                if (!e.repeat && entries.length === 1) choose(entries[0])
              }}
            />
          </label>
          <p className="qe-caption">
            Concentração e quantidade são campos diferentes. Nenhuma dose é sugerida. A lista não
            confirma estoque na unidade.
          </p>
          {entries.length ? (
            <div className="drug-options">{entries.map(option)}</div>
          ) : (
            <p role="status">
              Nenhum nome encontrado. Você pode preencher o medicamento manualmente.
            </p>
          )}
          <FormReferences kind="renewal" />
        </div>
      </details>
    </div>
  )
}
export default function RenewalForm({ path, onDraft }: Props) {
  const [data, set] = useState(blankRenewal)
  const [filters, setFilters] = useState({ req: '', muc: '' })
  const edits = useEdits<Manual | null>(null)
  const { current: manual, edit: setManual } = edits
  const [notice, message] = useState('')
  const [recoverable, setRecoverable] = useState(false)
  const { started, text: generated, errors } = useMemo(() => reviewRenewal(data), [data])
  const text =
    generated &&
    !errors.followStatus &&
    !Object.keys(errors).some((k) => /^(req|muc)_\d+_name$/.test(k))
      ? generated
      : started
        ? renewalDraft(data)
        : ''
  const batch = useMemo(() => batchCandidates(data), [data])
  const conflicts = useMemo(
    () =>
      data.medicalRequested === 'Sim' && data.medicalDone === 'Sim'
        ? []
        : data.req.flatMap((row, i) =>
            row.result.startsWith('Renovado')
              ? [
                  {
                    keys: ['req_' + (i + 1) + '_result', 'medicalRequested', 'medicalDone'],
                    message:
                      'Solicitação ' +
                      (i + 1) +
                      ' · confira a decisão e as etapas da avaliação médica.',
                  },
                ]
              : [],
          ),
    [data.medicalRequested, data.medicalDone, data.req],
  )
  const links = useMemo(() => {
    const issues = new Map<string, string>()
    for (const key of Object.keys(errors)) {
      const prefix = key.match(/^(req|muc)_\d+_/)?.[0]
      if (prefix && !issues.has(prefix)) issues.set(prefix, key)
    }
    return (['req', 'muc'] as const).flatMap((group) =>
      data[group].flatMap((row, i) => {
        if (!filled(row)) return []
        const prefix = group + '_' + (i + 1) + '_'
        const request = group === 'req'
        return [
          {
            field: issues.get(prefix) ?? prefix + (request ? 'result' : 'name'),
            label:
              (request ? 'Solicitação ' : 'MUC ') +
              (i + 1) +
              ' · ' +
              (row.name.trim() || 'Nome pendente'),
            detail: issues.has(prefix)
              ? 'Revisar campo'
              : request
                ? row.result.startsWith('Renovado') && conflicts.length
                  ? 'Conferir avaliação'
                  : row.result || 'Sem decisão'
                : 'Uso informado',
          },
        ]
      }),
    )
  }, [data, errors, conflicts])
  const [anamnesis, setAnamnesis] = useState<Record<string, string>>({})
  const draft = Object.values(anamnesis).some(Boolean) || started || manual !== null
  const editor = useRef<HTMLTextAreaElement>(null)
  const id = useId()
  useEffect(() => onDraft(path, draft || recoverable), [draft, recoverable, onDraft, path])
  function focus(group: Group, index: number, fromShortcut = false) {
    requestAnimationFrame(() => {
      const input = document.getElementById(id + group + '_' + (index + 1) + '_name')
      const parent = input?.closest('details')
      if (parent) parent.open = true
      input?.focus({ preventScroll: fromShortcut })
      // Ao sair da lista de atalhos, mostra qual linha recebeu o item.
      if (fromShortcut)
        input?.closest('fieldset')?.scrollIntoView?.({ block: 'start', behavior: 'instant' })
    })
  }
  function control(
    name: string,
    title: string,
    value: string,
    change: (v: string) => void,
    mode: Mode = 'text',
    list?: string,
  ) {
    const error = errors[name]
    const props = {
      name,
      id: id + name,
      value,
      onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        message('')
        change(e.target.value)
      },
      'aria-invalid': !!error,
      'aria-describedby': error ? id + name + '-error' : undefined,
    }
    return (
      <label>
        {title}
        {Array.isArray(mode) ? (
          <select {...props}>
            <option value="">Não informado</option>
            {mode.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        ) : mode === 'area' ? (
          <textarea {...props} rows={2} />
        ) : (
          <input
            {...props}
            type={mode}
            list={list ? id + list : undefined}
            inputMode={name.endsWith('_dose') ? 'decimal' : undefined}
          />
        )}
        {error && (
          <span className="clinical-error" id={id + name + '-error'}>
            {error}
          </span>
        )}
      </label>
    )
  }
  function field(k: keyof Encounter, title: string, mode?: Mode) {
    return control(k, title, data[k], (v) => set({ ...data, [k]: v }), mode)
  }
  function medications(group: Group) {
    const requested = group === 'req'
    const other = requested ? 'muc' : 'req'
    const rows = data[group]
    return (
      <FormSection title={requested ? 'Medicamentos solicitados' : 'MUC · Medicamentos em uso'}>
        <p className="qe-caption">
          {requested
            ? 'Registre o pedido e o resultado de cada item separadamente.'
            : 'Inclua só o uso informado. Copiar um medicamento não transfere a decisão médica.'}
        </p>
        {requested && <FormGuidance kind="renewal" title="meds" />}
        <DrugShortcuts
          group={group}
          query={filters[group]}
          filter={(query) => setFilters({ ...filters, [group]: query })}
          choose={(name) => {
            const empty = rows.findIndex((r) => !filled(r))
            const index = empty < 0 ? rows.length : empty
            const items = rows.slice()
            items[index] = { ...medicine(), name }
            set({ ...data, [group]: items })
            setFilters({ ...filters, [group]: '' })
            message('Nome adicionado. Confira os demais campos.')
            focus(group, index, true)
          }}
        />
        {rows.map((item, i) => {
          const prefix = group + '_' + (i + 1) + '_'
          function med(k: keyof Medicine, title: string, mode?: Mode) {
            return control(
              prefix + k,
              title,
              item[k],
              (v) =>
                set({ ...data, [group]: rows.map((r, n) => (n === i ? { ...r, [k]: v } : r)) }),
              mode,
              k in lists ? k : undefined,
            )
          }
          return (
            <fieldset key={prefix} className="renew-row qe-stack">
              <legend>
                {requested ? 'Solicitação' : 'MUC'} · {i + 1}
              </legend>
              {med('name', 'Medicamento / tipo de insulina')}
              {med('useType', 'Tipo de uso', ['Contínuo', 'Não contínuo'])}
              <div className="qe-pair">
                {med('strength', 'Concentração / apresentação')}
                {med('strengthUnit', 'Unidade da concentração', [
                  'mg',
                  'mcg',
                  'mg/mL',
                  'mcg/mL',
                  'UI/mL',
                  '%',
                  'g',
                ])}
                {med('dose', 'Quantidade')}
                {med('doseUnit', 'Unidade da quantidade', [
                  'mcg',
                  'mL',
                  'UI',
                  'comprimido(s)',
                  'cápsula(s)',
                  'gota(s)',
                  'dose(s)',
                ])}
                {med('frequency', 'Frequência')}
                {med('route', 'Via de administração')}
              </div>
              {med('schedule', 'Horários / esquema / observações')}
              {requested && (
                <>
                  {med('result', 'Resultado da solicitação', outcomes)}
                  {med('newRegimen', 'Nova prescrição / motivo / encaminhamento', 'area')}
                </>
              )}
              <div className="qe-actions">
                <button
                  type="button"
                  disabled={!item.name.trim()}
                  onClick={() => {
                    const result = transfer(item, data[other])
                    if (!result.duplicate) set({ ...data, [other]: result.rows })
                    message(
                      result.duplicate
                        ? 'O item já está na lista de destino.'
                        : 'Item copiado sem a decisão médica.',
                    )
                    focus(other, result.index)
                  }}
                >
                  {requested
                    ? 'Copiar para MUC e conferir'
                    : 'Solicitar renovação deste medicamento'}
                </button>
                <button
                  type="button"
                  aria-label={'Remover ' + (requested ? 'solicitação ' : 'MUC ') + (i + 1)}
                  onClick={() => {
                    if (
                      filled(item) &&
                      !window.confirm('Remover este item e os dados registrados nele?')
                    )
                      return
                    const next = rows.filter((_, j) => j !== i)
                    set({ ...data, [group]: next.length ? next : [medicine()] })
                    message('Item removido.')
                    focus(group, Math.max(0, Math.min(i, next.length - 1)))
                  }}
                >
                  Remover
                </button>
              </div>
            </fieldset>
          )
        })}
        <button
          type="button"
          onClick={() => {
            const empty = rows.findIndex((row) => !filled(row))
            if (empty < 0) set({ ...data, [group]: [...rows, medicine()] })
            focus(group, empty < 0 ? rows.length : empty)
          }}
        >
          {requested ? 'Adicionar solicitação' : 'Adicionar medicamento em uso'}
        </button>
      </FormSection>
    )
  }
  return (
    <div
      className="qe clinical"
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
      <FormTitle kind="renewal" title="Renovação de medicamentos" searchable />
      <p className="qe-caption">
        Rascunho temporário. A ficha registra a decisão informada e não emite receita. Sair ou
        recarregar apaga os dados.
      </p>

      <p className="sr-only" role="status">
        {notice}
      </p>
      {Object.entries(lists).map(([key, options]) => (
        <datalist key={key} id={id + key}>
          {options.map((v) => (
            <option key={v} value={v} />
          ))}
        </datalist>
      ))}
      <div className="qe-grid">
        <LiveStrip
          editor={editor}
          text={text}
          manual={manual}
          pending={Object.keys(errors).length > 0}
        />
        <form autoComplete="off" className="qe-stack" onSubmit={(e) => e.preventDefault()}>
          <SectionNav kind="renewal" editor={editor} />
          <FieldReview title={'Revisar medicamentos · ' + links.length} items={links} />
          <Anamnesis
            kind={'renewal'}
            values={anamnesis}
            update={setAnamnesis}
            text={text}
            manual={manual}
            insert={(value) => {
              setManual(value)
              editor.current?.focus()
            }}
          />
          {medications('req')}
          {medications('muc')}
          <FormSection title="Avaliação e decisão médica">
            <div className="qe-pair">
              {field('medicalRequested', 'Avaliação médica solicitada', ['Sim', 'Não'])}
              {field('medicalDone', 'Avaliação médica realizada', ['Sim', 'Não'])}
            </div>
            <p className="qe-caption">
              A marcação em lote inclui apenas pedidos completos, sem resultado nem anotação de
              decisão, após confirmar a solicitação e a avaliação médica.
            </p>
            <button
              type="button"
              disabled={!batch.length}
              onClick={() => {
                if (
                  !window.confirm(
                    'Confirmar renovação sem alteração para os itens abaixo, conforme decisão médica registrada?\n\n' +
                      batch.map((x) => x.label).join('\n'),
                  )
                )
                  return
                const selected = new Set(batch.map((x) => x.index))
                set({
                  ...data,
                  req: data.req.map((row, i) =>
                    selected.has(i) ? { ...row, result: 'Renovado sem alteração' } : row,
                  ),
                })
                message('Resultados registrados conforme confirmação.')
              }}
            >
              Marcar renovação sem alteração ({batch.length})
            </button>
            {field('renewDoctorTeam', 'Médico solicitado', [
              'Médico da equipe',
              'Médico de outra equipe por ausência do médico da equipe',
            ])}
            {field('renewPhysician', 'Médico responsável / registro')}
            {field('prescriptionDate', 'Data da prescrição renovada', 'date')}
            {field('renewAssessment', 'Registro da avaliação / conduta médica', 'area')}
          </FormSection>
          <FormSection title="Informações do atendimento">
            {field('recordDate', 'Data do atendimento', 'date')}
            {field('recordSetting', 'Local', [
              'Na unidade',
              'No domicílio',
              'À beira do leito',
              'Sem especificar o local',
            ])}
            {field('recordProfessional', 'Profissional responsável / registro')}
            {field('renewReason', 'Motivo da renovação / contexto')}
            {field('renewComplaints', 'Queixas relatadas')}
            {field('renewAllergies', 'Alergias informadas')}
            {field('renewSource', 'Fonte das informações', [
              'Relato do paciente',
              'Relato do acompanhante',
              'Receita apresentada',
              'Receita e relato conferidos',
            ])}
            {field('renewOther', 'Outras informações relevantes', 'area')}
          </FormSection>
          <FormSection title="Orientações e retorno">
            <div className="clinical-options">
              {guides.map((v) => (
                <button
                  key={v}
                  type="button"
                  name="renewGuide"
                  aria-pressed={data.guides.includes(v)}
                  onClick={() =>
                    set({
                      ...data,
                      guides: guides.filter((x) =>
                        x === v ? !data.guides.includes(v) : data.guides.includes(x),
                      ),
                    })
                  }
                >
                  {data.guides.includes(v) && '✓ '}
                  {v}
                </button>
              ))}
            </div>
            {field('renewGuidance', 'Outras orientações realizadas', 'area')}
            {field('renewCarePlan', 'Plano de acompanhamento pactuado', 'area')}
            {field('followStatus', 'Retorno', ['Orientado', 'Agendado'])}
            {field('followDate', 'Data do retorno', 'date')}
            {field('followDetails', 'Finalidade / horário / local')}
          </FormSection>
        </form>
        <ClinicalReview
          name="Renovação"
          conflicts={conflicts.length ? conflicts : undefined}
          onRecoveryChange={setRecoverable}
          editor={editor}
          draft={draft}
          text={text}
          errors={errors}
          manual={manual}
          edits={edits}
          snapshot={() => () => {
            setAnamnesis(anamnesis)
            setFilters(filters)
            set(data)
            message('Rascunho recuperado.')
          }}
          clear={() => {
            setAnamnesis({})
            setFilters({ req: '', muc: '' })
            set(blankRenewal())
            message('')
          }}
        />
      </div>
    </div>
  )
}
