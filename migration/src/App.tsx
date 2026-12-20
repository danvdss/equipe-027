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
import { NavLink, Navigate, useLocation } from 'react-router-dom'
import logo from '../../equipe-027.svg'
import Dashboard from './components/Dashboard'
import ModuleSearch from './components/ModuleSearch'
import { activeModules, laboratory } from './components/modules'

const RenewalForm = lazy(() => import('./features/RenewalForm'))
const SpecialtyForm = lazy(() => import('./features/SpecialtyForm'))
const ClinicalForm = lazy(() => import('./features/ClinicalForm'))
const Occupational = lazy(() => import('./features/Occupational'))
const Prescription = lazy(() => import('./features/Prescription'))
const ControlledCatalog = lazy(() => import('./features/ControlledCatalog'))
const QuickExam = lazy(() => import('./features/QuickExam'))

export default function App() {
  const { pathname } = useLocation()
  const current = activeModules.find((m) => m.path === pathname)
  const [recent, setRecent] = useState<string[]>([])
  const [favorites, setFavorites] = useState<string[]>([])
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
  const [collapsed, setCollapsed] = useState(false)
  const main = useRef<HTMLElement>(null)
  const themeLabel = dark ? 'Usar tema claro' : 'Usar tema escuro'
  const toggleLabel = collapsed ? 'Expandir menu' : 'Recolher menu'

  useLayoutEffect(() => {
    document.title = (current?.name ?? 'Painel') + ' · Equipe 027'
    // O foco automático após o login pode deslocar o cabeçalho para fora da tela.
    main.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [current])

  if (!current && pathname !== '/') return <Navigate replace to="/" />
  return (
    <div className="viva" data-theme={dark ? 'dark' : 'light'} data-collapsed={collapsed}>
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
        <ModuleSearch recent={recent} favorites={favorites} />
        <nav aria-label="Módulos">
          <NavLink to="/" className="nav-action" aria-label="Painel" title="Painel">
            <LayoutGrid size={20} />
            <span>Painel</span>
          </NavLink>
          <NavLink to={laboratory.path} className="nav-action" aria-label="Exames" title="Exames">
            <laboratory.icon size={20} aria-hidden="true" />
            <span>Exames</span>
          </NavLink>
          {activeModules.map(({ kind, path, name, icon: Icon }) =>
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
      <main id="conteudo" tabIndex={-1} ref={main}>
        <p className="notice">
          <strong>{__DEMO__ ? 'Demonstração' : 'Homologação'}</strong> Use apenas dados fictícios.
        </p>
        {offline && !__DEMO__ && (
          <p role="status">Sem conexão. Não recarregue a página. O rascunho é temporário.</p>
        )}
        {!current && (
          <Dashboard
            drafts={drafts}
            recent={recent}
            favorites={favorites}
            onFavorite={(path) =>
              setFavorites((prev) =>
                prev.includes(path) ? prev.filter((x) => x !== path) : [...prev, path],
              )
            }
          />
        )}
        {activeModules
          .filter((m) => m === current || recent.includes(m.path))
          .map((m) => (
            <Activity key={m.path} mode={current === m ? 'visible' : 'hidden'}>
              <Suspense fallback={<p role="status">Carregando módulo…</p>}>
                {m.kind === 'ot' ? (
                  <Occupational path={m.path} onDraft={trackDraft} />
                ) : m.kind === 'rx' ? (
                  <Prescription onDraft={trackDraft} />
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
          ))}
      </main>
    </div>
  )
}
