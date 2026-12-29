import TeamLinks from './TeamLinks'
import About from './About'
import { useEffect, useRef, useState } from 'react'
import { Plus, Search, ArrowUpRight, Clock3, FilePenLine, LayoutGrid, Star } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { activeModules } from './modules'

import { plates, WorkspaceArt } from './Plates'
import './dashboard.css'
import './vivaHome.css'
const ordered = (Object.keys(plates) as (keyof typeof plates)[]).map((kind) =>
  activeModules.find((item) => item.kind === kind)!,
)
const categories = {
  care: ['Atendimento', 'general', 'ot', 'renewal'],
  documents: ['Exames e documentos', 'lab', 'rx', 'catalog'],
  women: ['Saúde da mulher', 'prenatal', 'cervical', 'diu', 'implante'],
  children: ['Infância', 'child'],
  chronic: ['Condições crônicas', 'has', 'dm', 'both'],
} as const
type Category = keyof typeof categories
const shortcuts = [
  ['Evolução geral', 'Atendimento'],
  ['Exames', 'Busca rápida'],
  ['Receituário', 'Impressão e PNG'],
  ['Terapia Ocupacional', 'Evolução e instrumentos'],
]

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
  search: () => void
  drafts: readonly string[]
  favorites: readonly string[]
  onFavorite: (path: string) => void
  recent: readonly string[]
}

export default function Dashboard({ search, drafts, favorites, recent, onFavorite }: Props) {
  const navigate = useNavigate()
  const grid = useRef<HTMLUListElement>(null)
  const [category, setCategory] = useState<Category | null>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const favoriteFilter = useRef<HTMLButtonElement>(null)
  const groups = {
    all: ordered,
    drafts: activeModules.filter((m) => drafts.includes(m.path)),
    favorites: activeModules.filter((m) => favorites.includes(m.path)),
    recent: activeModules
      .filter((m) => recent.includes(m.path))
      .sort((a, b) => recent.indexOf(a.path) - recent.indexOf(b.path)),
  }
  const visible = category
    ? ordered.filter((item) => categories[category].some((kind) => kind === item.kind))
    : groups[filter]
  useEffect(() => {
    if (
      !grid.current ||
      !window.IntersectionObserver ||
      !matchMedia(
        '(hover:none) and (prefers-reduced-motion:no-preference) and (forced-colors:none)',
      ).matches
    )
      return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.intersectionRatio >= 0.55) {
            observer.unobserve(entry.target)
            entry.target.classList.add('v-seen')
          }
      },
      { threshold: 0.55 },
    )
    for (const el of grid.current.children) observer.observe(el)
    return () => observer.disconnect()
  }, [category, filter])

  return (
    <div className="dashboard">
      <div className="project-intro">
        <div className="v-kicker">TCR em desenvolvimento</div>
        <About />
      </div>
      <section className="v-hero" aria-label="Área de trabalho">
        <div>
          <h1>
            <span className="sr-only">Painel de módulos · </span>Seu próximo
            <br />
            <strong>atendimento.</strong>
          </h1>
          <p>Registre a evolução, consulte exames e prepare documentos para revisão.</p>
          <div className="v-actions">
            <button type="button" className="v-go" onClick={() => navigate(ordered[0].path)}>
              <Plus aria-hidden="true" />
              Criar evolução
            </button>
            <button type="button" aria-haspopup="dialog" onClick={search}>
              <Search aria-hidden="true" />
              Buscar módulo <kbd>Ctrl K</kbd>
            </button>
          </div>
        </div>
        <WorkspaceArt />
      </section>
      <nav className="v-fast" aria-label="Acesso rápido">
        {[ordered[0], ordered[1], ordered[3], ordered[2]].map(({ path, icon: Icon, kind }, i) => (
          <button
            type="button"
            key={kind}
            data-nav={kind === 'ot' ? 'occupational' : kind}
            onClick={() => navigate(path)}
          >
            <em>
              <Icon aria-hidden="true" />
            </em>
            <span>
              {shortcuts[i][0]}
              <small>{shortcuts[i][1]}</small>
            </span>
            <ArrowUpRight aria-hidden="true" />
          </button>
        ))}
      </nav>
      <div className="dashboard-support">
        <section className="saved-modules" aria-label="Seus favoritos">
          <header>
            <h2>Seus favoritos</h2>
            <button type="button" onClick={search} aria-haspopup="dialog">
              <Star size={16} aria-hidden="true" />
              Organizar
            </button>
          </header>
          {favorites.length ? (
            <div>
              {favorites.map((path) => {
                const item = activeModules.find((m) => m.path === path)
                return item ? (
                  <button key={path} type="button" onClick={() => navigate(path)}>
                    <item.icon size={18} aria-hidden="true" />
                    {item.name}
                  </button>
                ) : null
              })}
            </div>
          ) : (
            <p>Marque a estrela de um módulo para encontrá-lo aqui durante esta sessão.</p>
          )}
        </section>
      </div>
      <div className="dash-title" tabIndex={-1}>
        <h2>Módulos de atendimento</h2>
        <small>
          {visible.length} {visible.length === 1 ? 'módulo' : 'módulos'}
        </small>
      </div>
      <div className="dash-filters" role="group" aria-label="Filtrar módulos">
        {filters.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            data-filter-key={key}
            ref={key === 'favorites' ? favoriteFilter : undefined}
            type="button"
            aria-pressed={!category && filter === key}
            onClick={() => {
              setCategory(null)
              setFilter(key)
            }}
          >
            <Icon size={17} aria-hidden="true" />
            {label}
            <span>{groups[key].length}</span>
          </button>
        ))}
        {(Object.keys(categories) as Category[]).map((key) => (
          <button
            type="button"
            key={key}
            aria-pressed={category === key}
            onClick={() => {
              setFilter('all')
              setCategory(key)
            }}
          >
            {categories[key][0]}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">
        {visible.length === 1 ? '1 módulo' : visible.length + ' módulos'} em{' '}
        {category ? categories[category][0] : filters.find((item) => item.key === filter)?.label}
      </p>
      {visible.length === 0 && (
        <div className="dash-empty">
          <p>{hints[filter]}</p>
          <button type="button" onClick={() => setFilter('all')}>
            Ver todos os módulos
          </button>
        </div>
      )}
      <ul ref={grid} key={category ?? filter} className="dash-cards" data-filter={filter}>
        {visible.map(({ name, path, description, kind }, index) => {
          const favorite = favorites.includes(path)
          const draft = drafts.includes(path)
          return (
            <li key={path} className="dash-card" data-art={kind} data-draft={draft}>
              <div className="dash-body">
                <span
                  aria-hidden="true"
                  className="tile-art"
                  onAnimationEnd={(e) => e.currentTarget.closest('li')?.classList.remove('v-seen')}
                >
                  {plates[kind]}
                </span>
                <div className="dash-copy">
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
                  {draft && (
                    <span>
                      <FilePenLine size={15} />
                      Retomar rascunho
                    </span>
                  )}{' '}
                  <ArrowUpRight size={19} />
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
      <TeamLinks home />
    </div>
  )
}
