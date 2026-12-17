import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Search, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { findModules } from './modules'

export default function ModuleSearch() {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const matches = findModules(query)
  const navigate = useNavigate()

  function openSearch() {
    dialog.current?.showModal()
    input.current?.focus()
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.isComposing || event.defaultPrevented || event.altKey) return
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
            <li key={name}>
              {path ? (
                <Link to={path} onClick={() => dialog.current?.close()}>
                  <Icon size={18} />
                  {name}
                  <ArrowRight size={18} />
                </Link>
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
