import { Activity, Suspense, lazy, useEffect, useRef, useState } from 'react'
import { useAccess } from './auth/AuthProvider'
import {
  LogOut,
  LayoutGrid,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  TestTubes,
} from 'lucide-react'
import { NavLink, Navigate, useLocation } from 'react-router-dom'
import logo from '../../equipe-027.svg'
import Dashboard from './components/Dashboard'
import ModuleSearch from './components/ModuleSearch'
import { laboratory } from './components/modules'

const QuickExam = lazy(() => import('./features/QuickExam'))

export default function App() {
  const { pathname } = useLocation()
  const isLab = pathname === laboratory.path
  const [visited, setVisited] = useState(isLab)
  if (isLab && !visited) setVisited(true)
  const { dark, onTheme, logout, offline } = useAccess()
  const [collapsed, setCollapsed] = useState(false)
  const main = useRef<HTMLElement>(null)
  const themeLabel = dark ? 'Usar tema claro' : 'Usar tema escuro'
  const toggleLabel = collapsed ? 'Expandir menu' : 'Recolher menu'

  useEffect(() => {
    document.title = (isLab ? laboratory.name : 'Painel') + ' · Equipe 027'
    main.current?.focus()
  }, [isLab])

  if (!isLab && pathname !== '/') return <Navigate replace to="/" />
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
        <ModuleSearch />
        <nav aria-label="Módulos">
          <NavLink to="/" className="nav-action" aria-label="Painel" title="Painel">
            <LayoutGrid size={20} />
            <span>Painel</span>
          </NavLink>
          <NavLink to={laboratory.path} className="nav-action" aria-label="Exames" title="Exames">
            <TestTubes size={20} />
            <span>Exames</span>
          </NavLink>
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
        {!isLab && <Dashboard />}
        {visited && (
          <Activity mode={isLab ? 'visible' : 'hidden'}>
            <Suspense fallback={<p role="status">Carregando exames…</p>}>
              <QuickExam />
            </Suspense>
          </Activity>
        )}
      </main>
    </div>
  )
}
