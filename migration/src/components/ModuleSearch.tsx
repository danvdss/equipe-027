import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, Search, X, Star } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { findModules } from './modules'

export default function ModuleSearch({
  trigger,
  onFavorite,
  favorites,
  recent,
}: {
  onFavorite: (path: string) => void
  trigger: React.Ref<HTMLButtonElement>
  favorites: string[]
  recent: string[]
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const matches = findModules(query, favorites, recent)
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
        onClose={() => setQuery('')}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey)
            return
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
          aria-labelledby="search-title"
          autoComplete="off"
          placeholder="Nome ou sigla"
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
        <p role="status" className="search-status">
          {matches.length === 0
            ? 'Nenhum módulo encontrado.'
            : matches.length === 1
              ? '1 módulo encontrado'
              : matches.length + ' módulos encontrados'}
        </p>
        <ul>
          {matches.map(({ name, icon: Icon, path }) => (
            <li className="module-result" key={name}>
              {path ? (
                <>
                  <Link to={path} onClick={() => dialog.current?.close()}>
                    <Icon size={18} />
                    {name}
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
