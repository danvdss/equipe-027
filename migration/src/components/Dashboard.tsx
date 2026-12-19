import { useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown, Clock3, FilePenLine, LayoutGrid, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { activeModules, legacyModules } from './modules'

import './dashboard.css'

const filters = [
  { key: 'all', label: 'Todos', icon: LayoutGrid },
  { key: 'drafts', label: 'Rascunhos', icon: FilePenLine },
  { key: 'favorites', label: 'Favoritos', icon: Star },
  { key: 'recent', label: 'Recentes', icon: Clock3 },
] as const
type Filter = (typeof filters)[number]['key']

const hints = {
  drafts: 'Os módulos com rascunhos aparecem aqui enquanto a sessão estiver aberta.',
  favorites: 'Use a estrela de um módulo para adicioná-lo aos favoritos desta sessão.',
  recent: 'Abra um módulo para encontrá-lo aqui durante esta sessão.',
  all: '',
}

type Props = {
  drafts: readonly string[]
  favorites: readonly string[]
  onFavorite: (path: string) => void
  recent: readonly string[]
}

export default function Dashboard({ drafts, favorites, recent, onFavorite }: Props) {
  const [filter, setFilter] = useState<Filter>('all')
  const favoriteFilter = useRef<HTMLButtonElement>(null)
  const groups = {
    all: activeModules,
    drafts: activeModules.filter((m) => drafts.includes(m.path)),
    favorites: activeModules.filter((m) => favorites.includes(m.path)),
    recent: activeModules
      .filter((m) => recent.includes(m.path))
      .sort((a, b) => recent.indexOf(a.path) - recent.indexOf(b.path)),
  }
  const visible = groups[filter]
  return (
    <div className="dashboard">
      <h1>Painel de módulos</h1>
      <div className="dash-filters" role="group" aria-label="Filtrar módulos">
        {filters.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            ref={key === 'favorites' ? favoriteFilter : undefined}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
          >
            <Icon size={17} aria-hidden="true" />
            {label}
            <span>{groups[key].length}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">
        {visible.length === 1 ? '1 módulo' : visible.length + ' módulos'} em{' '}
        {filters.find((item) => item.key === filter)?.label}
      </p>
      {visible.length === 0 && (
        <div className="dash-empty">
          <p>{hints[filter]}</p>
          <button type="button" onClick={() => setFilter('all')}>
            Ver todos os módulos
          </button>
        </div>
      )}
      <ul className="dash-cards" data-count={visible.length}>
        {visible.map(({ name, path, description, kind, icon: Icon }, index) => {
          const favorite = favorites.includes(path)
          const draft = drafts.includes(path)
          return (
            <li key={path} className="dash-card" data-art={kind}>
              <div className="dash-body">
                <span className="dash-icon">
                  <Icon size={31} aria-hidden="true" />
                </span>
                <div>
                  <h2>
                    <Link to={path} aria-describedby={'dash-info-' + index}>
                      {name}
                    </Link>
                  </h2>
                  <p id={'dash-info-' + index}>
                    {description}
                    {draft && <span className="sr-only"> Rascunho nesta sessão.</span>}
                  </p>
                </div>
                <span className="dash-open" aria-hidden="true">
                  {draft ? 'Retomar rascunho' : 'Abrir módulo'} <ArrowUpRight size={18} />
                </span>
              </div>
              <button
                className="dash-favorite"
                type="button"
                aria-label={'Favorito · ' + name}
                aria-pressed={favorite}
                title={favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                onClick={() => {
                  if (filter === 'favorites') favoriteFilter.current?.focus()
                  onFavorite(path)
                }}
              >
                <Star size={20} aria-hidden="true" fill={favorite ? 'currentColor' : 'none'} />
              </button>
            </li>
          )
        })}
      </ul>
      <details className="dash-legacy">
        <summary>
          Disponíveis apenas na versão atual ({legacyModules.length})
          <ChevronDown size={19} aria-hidden="true" />
        </summary>
        <ul className="legacy-list">
          {legacyModules.map(({ name, icon: Icon }) => (
            <li key={name}>
              <Icon size={21} aria-hidden="true" />
              {name}
            </li>
          ))}
        </ul>
      </details>
    </div>
  )
}
