import { useState, type ReactElement } from 'react'
import { sentence } from '../domain/clinical/compose'
// Roteiros do notes.js. As respostas ficam fora dos dados enviados ao motor.
const slots: Record<string, [string, string][]> = {
  otIntervention: [
    ['Atividade realizada', 'Atividade'],
    ['Contexto e materiais', 'Contexto'],
    ['Estratégia ou ajuda oferecida', 'Estratégia / ajuda'],
  ],
  otResponse: [
    ['Tarefa observada', 'Tarefa'],
    ['Resposta observada', 'Resposta'],
    ['Ajuda necessária', 'Ajuda'],
  ],
  physicalOther: [
    ['Região ou item examinado', 'Item examinado'],
    ['Achados observados', 'Achados'],
  ],
  cxFindings: [
    ['Estrutura examinada', 'Estrutura'],
    ['Achados observados', 'Achados'],
  ],
  pcDevObserved: [
    ['Atividade observada', 'Atividade'],
    ['Desempenho observado', 'Desempenho'],
    ['Contexto e apoio', 'Contexto / apoio'],
  ],
  complicationDetails: [
    ['Intercorrência observada', 'Intercorrência'],
    ['Medidas efetivamente adotadas', 'Medidas adotadas'],
  ],
}
export function useWritingAid() {
  const [drafts, setDrafts] = useState<Record<string, string[]>>({})
  function wrap(
    key: string,
    current: string,
    change: (value: string) => void,
    field: ReactElement,
  ) {
    const fields = slots[key]
    if (!fields) return field
    const values = drafts[key] ?? []
    const text = fields
      .flatMap(([, label], i) =>
        values[i]?.trim() ? [sentence(label + ': ' + values[i].trim())] : [],
      )
      .join(' ')
    return (
      <div className="wide-field writing-aid" key={key}>
        {field}
        <details>
          <summary>Preencher com roteiro</summary>
          <div className="qe-stack">
            <p className="qe-caption">
              Acrescente somente o que foi registrado. A evolução só recebe o roteiro após a
              confirmação.
            </p>
            {fields.map(([label], i) => (
              <label key={label}>
                {label}
                <input
                  autoComplete="off"
                  value={values[i] ?? ''}
                  onChange={(event) => {
                    const updated = values.slice()
                    updated[i] = event.target.value
                    setDrafts({ ...drafts, [key]: updated })
                  }}
                />
              </label>
            ))}
            <button
              type="button"
              disabled={!text}
              onClick={(event) => {
                change([current.trim(), text].filter(Boolean).join('\n'))
                setDrafts({ ...drafts, [key]: [] })
                const panel = event.currentTarget.closest('details')!
                panel.open = false
                panel.parentElement?.querySelector<HTMLElement>('[name]')?.focus()
              }}
            >
              Acrescentar ao campo
            </button>
          </div>
        </details>
      </div>
    )
  }
  return {
    dirty: Object.values(drafts).some((rows) => rows.some(Boolean)),
    wrap,
    clear: () => setDrafts({}),
    restore: () => setDrafts(drafts),
  }
}
