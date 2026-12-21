import { useLayoutEffect, useRef, useState } from 'react'
import { useAccess } from '../auth/AuthProvider'

type Model = { name: string; sections: string[] }
const initial = {
  name: 'Modelo inicial',
  sections: ['Demanda', 'Observações', 'Conduta', 'Seguimento'],
}
// Somente títulos. A evolução recebe exclusivamente as respostas confirmadas.
const outlines: Record<string, Model> = {
  'Terapia Ocupacional': {
    name: 'Desempenho ocupacional',
    sections: [
      'Ocupação e contexto',
      'Objetivo da sessão',
      'Atividade realizada',
      'Apoio oferecido',
      'Resposta observada',
      'Próximo passo',
    ],
  },
  ausência: {
    name: 'Registro de ausência',
    sections: [
      'Ocorrência informada',
      'Fonte da informação',
      'Contato realizado',
      'Providência prevista',
    ],
  },
  'Avaliação de exames': {
    name: 'Leitura do laudo',
    sections: [
      'Origem e data da coleta',
      'Resultados transcritos',
      'Avaliação registrada',
      'Conduta realizada',
      'Acompanhamento previsto',
    ],
  },
  'Solicitação de exames': {
    name: 'Pedido de exames',
    sections: [
      'Motivo registrado',
      'Exames solicitados',
      'Orientações prestadas',
      'Retorno previsto',
    ],
  },
  Renovação: {
    name: 'Revisão da solicitação',
    sections: [
      'Uso informado',
      'Pedido de renovação',
      'Decisão por medicamento',
      'Pendências',
      'Retorno',
    ],
  },
  Puericultura: {
    name: 'Desenvolvimento e rotina',
    sections: [
      'Relato do responsável',
      'Atividade observada',
      'Condições e apoio',
      'Orientações à família',
      'Seguimento',
    ],
  },
  'Pré-natal': {
    name: 'Acompanhamento gestacional',
    sections: [
      'Relato da gestante',
      'Referência de datação',
      'Achados da consulta',
      'Resultados apresentados',
      'Exames solicitados',
      'Próximo contato',
    ],
  },
  DIU: {
    name: 'Decisão e procedimento',
    sections: [
      'Demanda',
      'Decisão registrada',
      'Situação do procedimento',
      'Intercorrências registradas',
      'Plano de acompanhamento',
    ],
  },
  Implanon: {
    name: 'Avaliação do pedido',
    sections: [
      'Demanda',
      'Orientações prestadas',
      'Decisão registrada',
      'Situação da solicitação',
      'Seguimento',
    ],
  },
  'Citopatológico / DNA-HPV': {
    name: 'Coleta e acompanhamento',
    sections: [
      'Finalidade',
      'Situação da coleta',
      'Destino da amostra',
      'Plano para acesso ao resultado',
    ],
  },
}
const chronic = {
  name: 'Acompanhamento longitudinal',
  sections: [
    'Relato e rotina',
    'Medidas apresentadas',
    'Medidas aferidas',
    'Barreiras relatadas',
    'Ações realizadas',
    'Plano pactuado',
  ],
}
const narrative = {
  name: 'Narrativa por fonte',
  sections: [
    'Relato e fonte',
    'Observação profissional',
    'Ações realizadas',
    'Resposta observada',
    'Plano de acompanhamento',
  ],
}
const soap = { name: 'SOAP', sections: ['Subjetivo', 'Objetivo', 'Avaliação', 'Plano'] }
function suggestions(scope: string): Model[] {
  const specific =
    outlines[scope] ??
    (['Hipertensão', 'Diabetes', 'Hipertensão + Diabetes'].includes(scope) ? chronic : narrative)
  if (scope === 'ausência') return [specific]
  return specific === narrative ? [specific, soap] : [specific, narrative, soap]
}

function read(key: string): Model[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (Array.isArray(raw))
      return raw
        .filter(
          (m) =>
            m &&
            typeof m.name === 'string' &&
            Array.isArray(m.sections) &&
            m.sections.every((s: unknown) => typeof s === 'string'),
        )
        .map(({ name, sections }) => ({ name, sections }))
  } catch {
    return []
  }
  return []
}
export default function Templates({
  scope,
  append,
  close,
}: {
  scope: string
  append: (text: string) => void
  close: () => void
}) {
  const { modelOwner, templates } = useAccess()
  const key = JSON.stringify(['equipe027.ui.templates.v2', modelOwner, scope])
  const [models, setModels] = useState(() => (__DEMO__ ? read(key) : (templates.get(scope) ?? [])))
  const [index, select] = useState(-1)
  const [name, rename] = useState(initial.name)
  const [titles, setTitles] = useState(initial.sections.join('\n'))
  const [entries, fill] = useState<Record<string, string>>({})
  const [status, say] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLInputElement>(null)
  const sections = [
    ...new Set(
      titles
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ]
  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  const options = suggestions(scope)
  const currentModel = index < -1 ? options[-index - 2] : (models[index] ?? initial)
  function choose(i: number, create = false) {
    const next = i < -1 ? options[-i - 2] : (models[i] ?? initial)
    if (
      (Object.values(entries).some((v) => v.trim()) ||
        name !== currentModel.name ||
        titles !== currentModel.sections.join('\n')) &&
      !window.confirm('Trocar o modelo e descartar as alterações ainda não inseridas?')
    )
      return
    select(i)
    rename(create ? '' : next.name)
    setTitles(next.sections.join('\n'))
    fill({})
    say('')
    if (create) title.current?.focus()
  }
  function save(copy = false, restore = false) {
    const heading = name.trim()
    const labels = restore ? initial.sections : sections
    if (!heading || !labels.length) {
      say('Informe o nome e ao menos uma seção.')
      return
    }
    const model = { name: heading + (copy ? ' (cópia)' : ''), sections: labels }
    const list = [...models]
    const i = copy || index < 0 ? list.length : index
    list[i] = model
    setModels(list)
    select(i)
    rename(model.name)
    setTitles(labels.join('\n'))
    if (!__DEMO__) {
      templates.set(scope, list)
      say('Modelo salvo até o fim desta sessão.')
      return
    }
    try {
      localStorage.setItem(key, JSON.stringify(list))
      say('Modelo salvo neste navegador.')
    } catch {
      say('Armazenamento indisponível. Use o modelo nesta janela.')
    }
  }
  return (
    <dialog
      ref={dialog}
      className="module-dialog editor-models"
      aria-label={'Modelos de ' + scope}
      onClose={(e) => {
        if (!e.currentTarget.open) close()
      }}
    >
      <header className="qe-actions">
        <h2>Modelos de {scope}</h2>
        <button type="button" onClick={close}>
          Fechar
        </button>
      </header>
      <p>
        {__DEMO__
          ? 'Somente o nome e os títulos ficam neste navegador.'
          : 'Os modelos ficam disponíveis até sair ou recarregar a página.'}{' '}
        Não inclua dados do atendimento no nome ou nos títulos.
      </p>
      <label>
        Modelo
        <select value={index} onChange={(e) => choose(Number(e.target.value))}>
          <option value={-1}>Modelo inicial</option>
          {options.map((m, i) => (
            <option key={m.name} value={-i - 2}>
              {m.name}
            </option>
          ))}
          {models.map((m, i) => (
            <option key={i} value={i}>
              {m.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Nome do modelo
        <input
          ref={title}
          autoComplete="off"
          value={name}
          onChange={(e) => rename(e.target.value)}
        />
      </label>
      <label>
        Seções do modelo (um título por linha)
        <textarea
          rows={4}
          autoComplete="off"
          value={titles}
          onChange={(e) => setTitles(e.target.value)}
        />
      </label>
      <div className="qe-actions">
        <button type="button" onClick={() => save()}>
          Salvar modelo
        </button>
        <button type="button" onClick={() => save(true)}>
          Duplicar
        </button>
        <button type="button" onClick={() => choose(-1, true)}>
          Criar modelo
        </button>
        <button type="button" onClick={() => save(false, true)}>
          Restaurar seções iniciais
        </button>
      </div>
      <p role="status">{status}</p>
      {sections.map((s) => (
        <label key={s}>
          {s} (opcional)
          <textarea
            rows={2}
            autoComplete="off"
            spellCheck={false}
            value={Object.hasOwn(entries, s) ? entries[s] : ''}
            onChange={(e) => fill({ ...entries, [s]: e.target.value })}
          />
        </label>
      ))}
      <button
        type="button"
        className="qe-primary"
        onClick={() => {
          const lines = sections.flatMap((s) =>
            Object.hasOwn(entries, s) && entries[s].trim() ? [s + ': ' + entries[s].trim()] : [],
          )
          if (!lines.length) {
            say('Preencha ao menos uma seção para inserir.')
            return
          }
          append(lines.join('\n\n'))
          close()
        }}
      >
        Acrescentar seções preenchidas
      </button>
    </dialog>
  )
}
