import {
  createContext,
  lazy,
  Suspense,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react'
import { HashRouter } from 'react-router-dom'
import Login from './Login'
import type { PrivateAccess } from '../features/PrivateTools'
import type { sessionController } from './session'

const Workspace = lazy(() => import('../App'))
type Controls = {
  templates: Map<string, { name: string; sections: string[] }[]>
  modelOwner: string
  tools?: PrivateAccess
  dark: boolean
  onTheme: () => void
  logout: () => void
  offline: boolean
}
const Context = createContext<Controls | null>(null)

export function useAccess() {
  const value = useContext(Context)
  if (!value) throw Error('Área protegida')
  return value
}
export function AuthProvider({ session }: { session: ReturnType<typeof sessionController> }) {
  const { screen, ...feedback } = useSyncExternalStore(session.subscribe, session.state)
  const [dark, setDark] = useState(true)
  const [offline, setOffline] = useState(!navigator.onLine)
  const onTheme = () => setDark((d) => !d)
  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine)
    window.addEventListener('online', sync)
    window.addEventListener('offline', sync)
    return () => {
      window.removeEventListener('online', sync)
      window.removeEventListener('offline', sync)
    }
  }, [])
  if (screen !== 'workspace')
    return (
      <Login
        {...feedback}
        mode={screen}
        offline={offline}
        dark={dark}
        onTheme={onTheme}
        onSubmit={session.submit}
        onDemo={session.demo}
        onSecondary={session.secondary}
      />
    )
  return <ProtectedWorkspace dark={dark} onTheme={onTheme} session={session} offline={offline} />
}
function ProtectedWorkspace({
  dark,
  onTheme,
  session,
  offline,
}: {
  dark: boolean
  onTheme: () => void
  session: ReturnType<typeof sessionController>
  offline: boolean
}) {
  const [templates] = useState(() => new Map<string, { name: string; sections: string[] }[]>())
  return (
    <Context.Provider
      value={{
        dark,
        onTheme,
        templates,
        modelOwner: session.modelOwner(),
        logout: session.logout,
        offline,
        tools: __PROJECT_PATH__
          ? { download: session.projectBytes, verify: session.bridgeIdentity }
          : undefined,
      }}
    >
      <HashRouter>
        <Suspense fallback={<p role="status">Abrindo painel…</p>}>
          <Workspace />
        </Suspense>
      </HashRouter>
    </Context.Provider>
  )
}
