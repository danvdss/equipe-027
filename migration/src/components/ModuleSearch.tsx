import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, Search, X, Star, FilePenLine, Check } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { findModules } from './modules'

export default function ModuleSearch({
  drafts,
  trigger,
  onFavorite,
  favorites,
  recent,
}: {
  drafts: readonly string[]
  onFavorite: (path: string) => void
  trigger: React.Ref<HTMLButtonElement>
  favorites: string[]
  recent: string[]
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [draftsOnly, setDraftsOnly] = useState(false)
  const filtered = draftsOnly && drafts.length > 0
  const matches = findModules(query, favorites, recent).filter(
    (m) => !filtered || (m.path && drafts.includes(m.path)),
  )
  const results = useRef<HTMLUListElement>(null)
  useLayoutEffect(() => {
    if (results.current) results.current.scrollTop = 0
  }, [query, filtered])
  const navigate = useNavigate()

  function move(direction: number) {
    const links = Array.from(dialog.current?.querySelectorAll('a') ?? [])
    const index = links.findIndex((a) => a.closest('li')?.contains(document.activeElement))
    const next = index === -1 && direction < 0 ? links.at(-1) : links[index + direction]
    if (next) next.focus()
    else input.current?.focus()
  }
  function openSearch() {
    dialog.current?.showModal()
    input.current?.focus()
    if (results.current) results.current.scrollTop = 0
  }

  useLayoutEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (
        event.isComposing ||
        event.defaultPrevented ||
        event.altKey ||
        document.querySelector('dialog[open]')
      )
        return
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        openSearch()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <button
        type="button"
        ref={trigger}
        className="nav-action search-trigger"
        title="Buscar módulos"
        aria-label="Buscar módulos"
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+k Meta+k"
        onClick={openSearch}
      >
        <Search size={20} />
        <span>Buscar módulos</span>
        <kbd aria-hidden="true" />
      </button>
      <dialog
        className="module-dialog"
        ref={dialog}
        aria-labelledby="search-title"
        onClose={() => {
          setQuery('')
          setDraftsOnly(false)
        }}
        onKeyDown={(event) => {
          if (
            event.nativeEvent.isComposing ||
            event.altKey ||
            event.defaultPrevented ||
            event.shiftKey
          )
            return
          if (event.ctrlKey || event.metaKey) {
            if (event.key.toLowerCase() === 'k') {
              event.preventDefault()
              input.current?.focus()
              input.current?.select()
              if (results.current) results.current.scrollTop = 0
            }
            return
          }
          if (
            results.current?.contains(event.target as Node) &&
            (event.key === 'Home' || event.key === 'End')
          ) {
            event.preventDefault()
            const links = results.current.querySelectorAll('a')
            links[event.key === 'Home' ? 0 : links.length - 1]?.focus()
            return
          }
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            move(event.key === 'ArrowDown' ? 1 : -1)
          }
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="search-title">Buscar módulos</h2>
          <button
            type="button"
            className="icon-button"
            aria-label="Fechar"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <input
          type="search"
          ref={input}
          aria-keyshortcuts="Control+k Meta+k"
          aria-describedby="module-keyboard-help"
          aria-labelledby="search-title"
          autoComplete="off"
          placeholder="Nome ou sigla"
          onFocus={() => {
            if (results.current) results.current.scrollTop = 0
          }}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            if (event.key === 'Escape') {
              event.preventDefault()
              dialog.current?.close()
            }
            const first = matches[0]?.path
            if (event.key === 'Enter' && first) {
              event.preventDefault()
              dialog.current?.close()
              navigate(first)
            }
          }}
        />
        <div className="module-summary">
          <p role="status" className="search-status">
            {matches.length === 0
              ? filtered
                ? 'Nenhum rascunho encontrado.'
                : 'Nenhum módulo encontrado.'
              : matches.length === 1
                ? filtered
                  ? '1 rascunho'
                  : '1 módulo encontrado'
                : matches.length + (filtered ? ' rascunhos' : ' módulos encontrados')}
          </p>
          {drafts.length > 0 && (
            <button type="button" aria-pressed={filtered} onClick={() => setDraftsOnly(!filtered)}>
              {filtered ? <Check size={16} aria-hidden /> : <FilePenLine size={16} aria-hidden />}
              Rascunhos ({drafts.length})
            </button>
          )}
        </div>
        {!matches.length && (
          <div className="module-summary">
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setDraftsOnly(false)
                input.current?.focus()
              }}
            >
              Limpar busca e ver todos
            </button>
          </div>
        )}
        <p id="module-keyboard-help" className="sr-only">
          Use as setas para percorrer os módulos. Nos resultados, Home e End levam ao primeiro e ao
          último. Ctrl + K seleciona a busca.
        </p>
        <ul ref={results}>
          {matches.map(({ name, icon: Icon, path }) => (
            <li className="module-result" key={name}>
              {path ? (
                <>
                  <Link
                    to={path}
                    aria-description={drafts.includes(path) ? 'Rascunho nesta sessão' : undefined}
                    onClick={() => dialog.current?.close()}
                  >
                    <Icon size={18} />
                    <span>
                      {name}
                      {drafts.includes(path) && <small aria-hidden="true">Rascunho</small>}
                    </span>
                    <ArrowRight size={18} />
                  </Link>
                  <button
                    type="button"
                    aria-label={'Favoritar ' + name}
                    aria-pressed={favorites.includes(path)}
                    onClick={(e) => {
                      const target = e.currentTarget
                      onFavorite(path)
                      requestAnimationFrame(() => {
                        if (dialog.current?.open && target.isConnected) {
                          target.focus({ preventScroll: true })
                          target.scrollIntoView({ block: 'nearest' })
                        }
                      })
                    }}
                  >
                    <Star
                      aria-hidden="true"
                      size={18}
                      fill={favorites.includes(path) ? 'currentColor' : 'none'}
                    />
                  </button>
                </>
              ) : (
                <div>
                  <Icon size={18} />
                  {name}
                  <small>Somente na versão atual</small>
                </div>
              )}
            </li>
          ))}
        </ul>
      </dialog>
    </>
  )
}
