import { useLayoutEffect, useRef, useState } from 'react'
import { useAccess } from '../auth/AuthProvider'

type Model = { name: string; sections: string[] }
const initial = {
  name: 'Modelo inicial',
  sections: ['Demanda', 'Observações', 'Conduta', 'Seguimento'],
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
  const { modelOwner } = useAccess()
  const key = JSON.stringify(['equipe027.ui.templates.v2', modelOwner, scope])
  const [models, setModels] = useState(() => read(key))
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
  function choose(i: number, create = false) {
    const next = models[i] ?? initial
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
        Somente o nome e os títulos ficam neste navegador. Não inclua dados do atendimento nesses
        campos.
      </p>
      <label>
        Modelo
        <select value={index} onChange={(e) => choose(Number(e.target.value))}>
          <option value={-1}>Modelo inicial</option>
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
