import {
  Activity,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { useAccess } from './auth/AuthProvider'
import { LogOut, LayoutGrid, Moon, PanelLeftClose, PanelLeftOpen, Sun } from 'lucide-react'
import { NavLink, Navigate, useNavigate, useLocation } from 'react-router-dom'
import logo from '../../equipe-027.svg'
import { SaveReview, SessionHistory, type Entry } from './components/SessionHistory'
import { UserPlus, History, Star, Search } from 'lucide-react'
import Dashboard from './components/Dashboard'
import ModuleSearch from './components/ModuleSearch'
import { activeModules, laboratory } from './components/modules'
import { captureEdit, resumeEdit, type PrescriptionEdit } from './features/prescriptionEdit'

const RenewalForm = lazy(() => import('./features/RenewalForm'))
const SpecialtyForm = lazy(() => import('./features/SpecialtyForm'))
const ClinicalForm = lazy(() => import('./features/ClinicalForm'))
const Occupational = lazy(() => import('./features/Occupational'))
const Prescription = lazy(() => import('./features/Prescription'))
const ControlledCatalog = lazy(() => import('./features/ControlledCatalog'))
const QuickExam = lazy(() => import('./features/QuickExam'))

export default function App() {
  const navigate = useNavigate()
  const [encounter, setEncounter] = useState(0)
  function newEncounter() {
    if (
      !window.confirm(
        'Iniciar novo atendimento? Todos os rascunhos, textos, dados do receituário e histórico da sessão serão apagados. A área de transferência e os arquivos exportados não serão apagados.',
      )
    )
      return
    setEntries([])
    setDrafts([])
    setRecent([])
    setEncounter((n) => n + 1)
    navigate('/', { replace: true })
    window.scrollTo(0, 0)
  }
  const { pathname } = useLocation()
  const current = activeModules.find((m) => m.path === pathname)
  const [entries, setEntries] = useState<Entry[]>([])
  const historyDialog = useRef<HTMLDialogElement>(null)
  function remember(text: string) {
    if (!current || !text.trim()) return
    const entry = {
      text,
      type: current.name,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    }
    setEntries((list) => (list.some((item) => item.text === text) ? list : [entry, ...list]))
  }
  const [recent, setRecent] = useState<string[]>([])
  const [favorites, setFavorites] = useState<string[]>([])
  function toggleFavorite(path: string) {
    setFavorites((prev) => (prev.includes(path) ? prev.filter((x) => x !== path) : [...prev, path]))
  }
  const [drafts, setDrafts] = useState<string[]>([])
  const trackDraft = useCallback((path: string, active: boolean) => {
    setDrafts((prev) =>
      prev.includes(path) === active
        ? prev
        : active
          ? [...prev, path]
          : prev.filter((x) => x !== path),
    )
  }, [])
  useEffect(() => {
    if (current) setRecent((prev) => [current.path, ...prev.filter((x) => x !== current.path)])
  }, [current])
  const { dark, onTheme, logout, offline } = useAccess()
  const [collapsed, setCollapsed] = useState(true)
  const searchTrigger = useRef<HTMLButtonElement>(null)
  const main = useRef<HTMLElement>(null)
  const navigation = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    if (!current) return
    const nav = navigation.current!
    const reveal = () => {
      const item = nav.querySelector<HTMLElement>('[aria-current="page"]')
      if (!item || nav.scrollHeight <= nav.clientHeight) return
      const bounds = nav.getBoundingClientRect()
      const rect = item.getBoundingClientRect()
      if (rect.top < bounds.top || rect.bottom > bounds.bottom)
        nav.scrollTop += rect.top - bounds.top - (bounds.height - rect.height) / 2
    }
    reveal()
    const observer = new ResizeObserver(reveal)
    observer.observe(nav)
    return () => observer.disconnect()
  }, [current, collapsed])
  const edit = useRef<PrescriptionEdit | null>(null)
  function trackEdit(field: HTMLInputElement | null) {
    edit.current = field ? captureEdit(field, edit.current) : null
  }
  const themeLabel = dark ? 'Usar tema claro' : 'Usar tema escuro'
  const toggleLabel = collapsed ? 'Expandir menu' : 'Recolher menu'

  useLayoutEffect(() => {
    document.title = (current?.name ?? 'Painel') + ' · Equipe 027'
    const lastEdit = edit.current
    if (current?.kind !== 'catalog') edit.current = null
    if (current?.kind === 'rx' && lastEdit && resumeEdit(lastEdit)) return
    // O foco automático após o login pode deslocar o cabeçalho para fora da tela.
    main.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [current])

  if (!current && pathname !== '/') return <Navigate replace to="/" />
  return (
    <div
      className="viva"
      data-home={!current}
      data-theme={dark ? 'dark' : 'light'}
      data-collapsed={!!current && collapsed}
    >
      <a
        className="skip"
        href="#conteudo"
        onClick={(event) => {
          event.preventDefault()
          main.current?.focus()
        }}
      >
        Pular para o conteúdo
      </a>
      <header className="side">
        <div className="brand-row">
          <div className="brand">
            <img src={logo} width="36" height="36" alt="" />
            <span>
              Equipe <b>027</b>
            </span>
          </div>
          <button
            type="button"
            className="icon-button collapse-trigger"
            title={toggleLabel}
            aria-label={toggleLabel}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
          </button>
        </div>
        <button
          type="button"
          title="Novo atendimento"
          aria-label="Novo atendimento"
          className="nav-action new-encounter"
          onClick={newEncounter}
        >
          <UserPlus size={20} />
          <span>Novo atendimento</span>
        </button>
        <ModuleSearch
          onFavorite={toggleFavorite}
          trigger={searchTrigger}
          recent={recent}
          favorites={favorites}
        />
        <nav aria-label="Módulos" ref={navigation}>
          <NavLink
            onClick={() => {
              if (!current) window.scrollTo(0, 0)
            }}
            to="/"
            className="nav-action"
            aria-label={current ? 'Painel' : 'Início'}
            title="Painel"
          >
            <LayoutGrid size={20} />
            <span>{current ? 'Painel' : 'Início'}</span>
          </NavLink>
          <NavLink to={laboratory.path} className="nav-action" aria-label="Exames" title="Exames">
            <laboratory.icon size={20} aria-hidden="true" />
            <span>Exames</span>
          </NavLink>
          {!current && (
            <>
              <button
                className="nav-action home-all"
                type="button"
                onClick={() => {
                  const el = document.querySelector<HTMLElement>('.dash-title')
                  el?.focus()
                  el?.scrollIntoView()
                }}
              >
                Módulos
              </button>
              <button
                className="nav-action home-search"
                aria-label="Buscar módulos"
                type="button"
                onClick={() => searchTrigger.current?.click()}
              >
                <Search size={20} />
                Buscar
              </button>
              <button
                className="nav-action home-favorites"
                type="button"
                aria-label="Ver favoritos"
                onClick={() => {
                  const el = document.querySelector<HTMLButtonElement>(
                    '.dash-filters [data-filter-key=favorites]',
                  )
                  el?.click()
                  el?.focus()
                  el?.scrollIntoView({ block: 'center' })
                }}
              >
                <Star size={20} />
                Favoritos
              </button>
              <button
                className="nav-action home-history"
                type="button"
                onClick={() => historyDialog.current?.showModal()}
              >
                <History size={20} />
                Histórico
              </button>
            </>
          )}
          {current &&
            activeModules.map(({ kind, path, name, icon: Icon }) =>
              kind === 'lab' ? null : (
                <NavLink
                  key={path}
                  to={path}
                  className="nav-action clinical-link"
                  aria-label={name + ' · atalho'}
                  title={name}
                >
                  <Icon size={20} aria-hidden="true" />
                  <span>{name}</span>
                </NavLink>
              ),
            )}
        </nav>
        <button
          type="button"
          title={themeLabel}
          aria-label={themeLabel}
          className="nav-action theme-toggle"
          onClick={onTheme}
        >
          {dark ? <Sun size={20} /> : <Moon size={20} />}
          <span>{themeLabel}</span>
        </button>
        <button
          type="button"
          className="nav-action exit-session"
          aria-label="Sair"
          title="Sair"
          onClick={logout}
        >
          <LogOut size={20} />
          <span>Sair</span>
        </button>
      </header>
      <SessionHistory dialog={historyDialog} entries={entries} clear={() => setEntries([])} />
      <SaveReview value={remember}>
        <main key={encounter} id="conteudo" tabIndex={-1} ref={main}>
          <p className="notice">
            {__DEMO__ ? (
              <>
                <strong>Demonstração</strong> Use apenas dados fictícios.
              </>
            ) : (
              <>
                <strong>TCR - pesquisa em desenvolvimento</strong>
                <span>
                  Revise a evolução e registre no prontuário oficial. Antes de trocar de paciente,
                  use “Novo atendimento”.
                </span>
              </>
            )}
          </p>
          {offline && !__DEMO__ && (
            <p role="status">Sem conexão. Não recarregue a página. O rascunho é temporário.</p>
          )}
          {!current && (
            <Dashboard
              search={() => searchTrigger.current?.click()}
              drafts={drafts}
              recent={recent}
              favorites={favorites}
              onFavorite={toggleFavorite}
            />
          )}
          {activeModules
            .filter((m) => m === current || recent.includes(m.path))
            .map((m) =>
              m.kind === 'ot' ? (
                <Suspense
                  key={m.path}
                  fallback={current === m ? <p role="status">Carregando módulo…</p> : null}
                >
                  <Occupational active={current === m} path={m.path} onDraft={trackDraft} />
                </Suspense>
              ) : (
                <Activity key={m.path} mode={current === m ? 'visible' : 'hidden'}>
                  <Suspense fallback={<p role="status">Carregando módulo…</p>}>
                    {m.kind === 'rx' ? (
                      <Prescription onDraft={trackDraft} onEdit={trackEdit} />
                    ) : m.kind === 'catalog' ? (
                      <ControlledCatalog />
                    ) : m.kind === 'lab' ? (
                      <QuickExam onDraft={trackDraft} />
                    ) : m.kind === 'renewal' ? (
                      <RenewalForm path={m.path} onDraft={trackDraft} />
                    ) : 'specialty' in m ? (
                      <SpecialtyForm module={m} onDraft={trackDraft} />
                    ) : (
                      <ClinicalForm module={m} onDraft={trackDraft} />
                    )}
                  </Suspense>
                </Activity>
              ),
            )}
        </main>
      </SaveReview>
    </div>
  )
}
