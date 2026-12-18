import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from './auth/AuthProvider'
import { sessionController, takeCallback } from './auth/session'
import { flushSync } from 'react-dom'
import { ErrorBoundary, showFailure } from '@/app/ErrorBoundary'
import './styles.css'

window.addEventListener('error', showFailure)
window.addEventListener('unhandledrejection', showFailure)

const root = document.getElementById('root')
if (!root) throw new Error('Área principal indisponível.')

const session = sessionController(
  __DEMO__
    ? null
    : async () => {
        const config = __AUTH_CONFIG__
        if (!config || location.origin + location.pathname !== config.redirect)
          throw Error('origem')
        const { createGateway } = await import('./auth/supabase')
        return createGateway(config)
      },
)
void session.start(takeCallback())
window.addEventListener('pagehide', () => flushSync(() => session.leave()))
window.addEventListener('pageshow', (event) => {
  if (event.persisted) session.leave()
})

createRoot(root, {
  onUncaughtError: showFailure,
  // O limite apresenta uma mensagem neutra sem registrar conteúdo da tela.
  onCaughtError: () => undefined,
}).render(
  <StrictMode>
    <ErrorBoundary>
      <AuthProvider session={session} />
    </ErrorBoundary>
  </StrictMode>,
)
