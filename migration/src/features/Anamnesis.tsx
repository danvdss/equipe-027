import { ChevronDown, MessageCircle } from 'lucide-react'
import type { Manual } from './ClinicalReview'

const basic = [
  'Queixa principal',
  'História atual',
  'Antecedentes',
  'Medicamentos em uso',
  'Alergias relatadas',
]
const follow = [
  'Adesão relatada ao tratamento',
  'Barreiras ao cuidado',
  'Autocuidado e hábitos',
  'Metas pactuadas com o paciente',
  'Encaminhamentos ou retorno efetivamente acordados',
]
const sources = {
  has: [
    [
      'Ministério da Saúde — Linha de Cuidado HAS',
      'https://linhasdecuidado.saude.gov.br/portal/hipertensao-arterial-sistemica/',
    ],
    [
      'Sociedade Brasileira de Cardiologia — Diretrizes',
      'https://www.portal.cardiol.br/diretrizes',
    ],
  ],
  dm: [
    [
      'Ministério da Saúde — Linha de Cuidado DM2',
      'https://linhasdecuidado.saude.gov.br/portal/diabetes-mellitus-tipo-2/',
    ],
    ['Sociedade Brasileira de Diabetes — Diretrizes', 'https://diretriz.diabetes.org.br/'],
  ],
  renal: [
    ['Sociedade Brasileira de Nefrologia', 'https://sbn.org.br/'],
    ['KDIGO — Guidelines', 'https://kdigo.org/guidelines/'],
  ],
}
type Props = {
  kind: string
  values: Record<string, string>
  update: (data: Record<string, string>) => void
  text: string
  manual: Manual | null
  insert: (data: Manual) => void
}
export default function Anamnesis({ kind, values, update, text, manual, insert }: Props) {
  const chronic = ['has', 'dm', 'both'].includes(kind)
  const lines = (chronic ? [...basic, ...follow] : basic)
    .flatMap((label) => (values[label]?.trim() ? [label + ': ' + values[label].trim()] : []))
    .join('\n')
  function field(label: string) {
    return (
      <label key={label}>
        {label}
        <textarea
          name={'anamnesis_' + label}
          data-field-label={`Anamnese · ${label}`}
          rows={2}
          value={values[label] ?? ''}
          onChange={(event) => update({ ...values, [label]: event.target.value })}
        />
      </label>
    )
  }
  const current = manual?.value ?? text
  return (
    <details className="qe-card anamnesis" data-sheet="Anamnese estruturada">
      <summary>
        <MessageCircle size={18} aria-hidden="true" />
        Anamnese estruturada
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <p>
        Registre apenas o que foi informado. Use o botão ao final para inserir o texto na evolução.
      </p>
      <div className="qe-stack">
        {basic.map(field)}
        {chronic && (
          <>
            <h3>Acompanhamento de condições crônicas</h3>
            {follow.map(field)}
            <details>
              <summary>Fontes para consulta profissional</summary>
              {[
                ...(kind !== 'dm' ? sources.has : []),
                ...(kind !== 'has' ? sources.dm : []),
                ...sources.renal,
              ].map(([label, url]) => (
                <p key={url}>
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    {label}
                  </a>
                </p>
              ))}
              <p>
                Consulte a versão vigente e o protocolo local. Os links não representam recomendação
                individual de tratamento.
              </p>
            </details>
          </>
        )}
        <div className="qe-actions">
          <button
            type="button"
            disabled={!lines || current.trimEnd().endsWith(lines)}
            onClick={() =>
              insert({
                source: manual?.source ?? text,
                value: [current, lines].filter(Boolean).join('\n\n'),
              })
            }
          >
            Inserir anamnese no editor
          </button>
        </div>
      </div>
    </details>
  )
}
