import TeamLinks from '../components/TeamLinks'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { CornerDownLeft, ArrowRight, CircleX, Search, X } from 'lucide-react'
import { plates } from '../components/Plates'
import { type ActiveModule } from '../components/modules'
import './formTitle.css'

import { indexLabel, searchFields } from './fieldSearch'
type Destination = ReturnType<typeof indexLabel> & {
  label: string
  group: string
  target: HTMLElement
}

// Apenas rótulos estáticos. Nunca indexar conteúdo digitado, opções ou texto de revisão.
function destinations(root: Element) {
  const entries: Destination[] = []
  const radioGroups = new Set<string>()
  for (const target of root.querySelectorAll<HTMLElement>(
    'input[name],select[name],textarea[name],button[name][aria-pressed]',
  )) {
    if (
      target.closest('[hidden],[inert],dialog,.clinical-review,[style*="display: none"]') ||
      target.matches(':disabled,[type=hidden]')
    )
      continue
    if (target instanceof HTMLInputElement && target.type === 'radio') {
      if (radioGroups.has(target.name)) continue
      radioGroups.add(target.name)
    }
    const labelElement = target.closest('label') ?? target
    const label =
      target.dataset.fieldLabel ??
      Array.from(labelElement.childNodes)
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent)
        .join(' ')
        .trim()
    if (!label) continue
    const container = target.closest('fieldset,details,.qe-card')
    const title = container?.querySelector(
      ':scope > legend,:scope > summary span,:scope > summary,:scope > h2',
    )
    const group =
      container?.getAttribute('data-field-group') ??
      title?.querySelector('span')?.textContent ??
      title?.textContent ??
      ''
    entries.push({ label, group, ...indexLabel(label, group), target })
  }
  return entries
}
export function FormTitle({
  kind,
  title,
  searchable = false,
}: {
  kind: ActiveModule['kind']
  title: string
  searchable?: boolean
}) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const modal = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [entries, setEntries] = useState<Destination[]>([])
  const [query, setQuery] = useState('')
  const matches = searchFields(entries, query)
  useLayoutEffect(() => {
    if (!searchable) return
    function locate(event: KeyboardEvent) {
      if (
        !event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.isComposing ||
        event.repeat ||
        event.defaultPrevented ||
        event.key.toLowerCase() !== 'l' ||
        document.querySelector('dialog[open]')
      )
        return
      event.preventDefault()
      trigger.current?.click()
    }
    document.addEventListener('keydown', locate)
    return () => document.removeEventListener('keydown', locate)
  }, [searchable])
  function showFirstMatch() {
    modal.current?.querySelector('ul')?.scrollTo(0, 0)
  }
  function updateQuery(value: string) {
    setQuery(value)
    showFirstMatch()
  }
  function choose(entry: Destination) {
    modal.current?.close()
    const el =
      entry.target.closest('.motor-options')?.querySelector<HTMLElement>('input:checked') ??
      entry.target
    for (
      let node = el.parentElement;
      node && !node.classList.contains('qe');
      node = node.parentElement
    ) {
      if (node instanceof HTMLDetailsElement) node.open = true
    }
    el.focus({ preventScroll: true })
    el.scrollIntoView({ block: 'center', behavior: 'instant' })
  }
  return (
    <div className="form-toolbar">
      <div className="form-heading">
        <h1>
          <span className="v-badge" aria-hidden="true">
            {plates[kind]}
          </span>
          {title}
        </h1>
        {searchable && (
          <>
            <button
              ref={trigger}
              className="field-trigger"
              title="Localizar campo (Alt + L)"
              aria-keyshortcuts="Alt+l"
              type="button"
              aria-label="Localizar campo"
              aria-haspopup="dialog"
              onClick={(e) => {
                const root = e.currentTarget.closest('.qe')
                if (!root) return
                setEntries(destinations(root))
                setQuery('')
                modal.current?.showModal()
                input.current?.focus()
              }}
            >
              <Search size={18} aria-hidden="true" />
              <span>Localizar campo</span>
              <kbd aria-hidden="true">Alt + L</kbd>
            </button>
            <dialog
              ref={modal}
              aria-labelledby={id}
              className="field-finder"
              onClose={() => {
                setEntries([])
                setQuery('')
              }}
              onKeyDown={(e) => {
                e.stopPropagation()
                if (e.nativeEvent.isComposing) return
                if (e.ctrlKey || e.metaKey || e.shiftKey) return
                if (e.altKey) {
                  if (e.key.toLowerCase() === 'l') {
                    e.preventDefault()
                    input.current?.focus()
                    input.current?.select()
                    showFirstMatch()
                  }
                  return
                }
                if (e.key === 'Escape') {
                  e.preventDefault()
                  modal.current?.close()
                  return
                }
                const edge = e.key === 'Home' || e.key === 'End'
                if (!edge && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
                const list = Array.from(
                  e.currentTarget.querySelectorAll<HTMLButtonElement>('li button'),
                )
                if (!list.length) return
                const index = list.findIndex((b) => b === document.activeElement)
                if (edge && index < 0) return
                e.preventDefault()
                if (edge) {
                  list[e.key === 'Home' ? 0 : list.length - 1].focus()
                  return
                }
                if (index === 0 && e.key === 'ArrowUp') input.current?.focus()
                else
                  list[
                    e.key === 'ArrowDown'
                      ? (index + 1) % list.length
                      : index < 0
                        ? list.length - 1
                        : index - 1
                  ].focus()
              }}
            >
              <header>
                <h2 id={id}>Localizar campo</h2>
                <button
                  type="button"
                  aria-label="Fechar busca de campos"
                  onClick={() => modal.current?.close()}
                >
                  <X aria-hidden="true" size={18} />
                </button>
              </header>
              <div className="finder-query">
                <input
                  type="search"
                  enterKeyHint="go"
                  spellCheck={false}
                  ref={input}
                  autoComplete="off"
                  aria-describedby={id + '-status ' + id + '-help'}
                  aria-keyshortcuts="Alt+l"
                  aria-label="Nome do campo ou seção"
                  placeholder="Nome do campo ou seção"
                  value={query}
                  onFocus={showFirstMatch}
                  onChange={(e) => updateQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                      e.stopPropagation()
                      if (!matches.length || e.repeat) return
                      e.preventDefault()
                      choose(matches[0])
                    }
                  }}
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Limpar busca de campos"
                    onClick={() => {
                      updateQuery('')
                      input.current?.focus({ preventScroll: true })
                    }}
                  >
                    <CircleX size={20} aria-hidden="true" />
                  </button>
                )}
              </div>
              <p role="status" id={id + '-status'}>
                {matches.length === 0
                  ? 'Nenhum campo encontrado.'
                  : matches.length === 1
                    ? '1 campo encontrado'
                    : matches.length + ' campos encontrados'}
              </p>
              <p id={id + '-help'} className="sr-only">
                Use as setas para percorrer os campos. Nos resultados, Home e End levam ao primeiro
                e ao último. Alt + L seleciona a busca. Escape volta à ficha.
              </p>
              <ul aria-label="Resultados da busca">
                {matches.map((entry, index) => (
                  <li key={index}>
                    <button type="button" onClick={() => choose(entry)}>
                      <span>
                        {entry.label}
                        {entry.group && <small>{entry.group}</small>}
                      </span>
                      {index === 0 && (
                        <kbd aria-hidden="true">
                          <CornerDownLeft size={14} />
                          Enter
                        </kbd>
                      )}
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </dialog>
          </>
        )}
      </div>
      <TeamLinks />
    </div>
  )
}
