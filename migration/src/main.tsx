import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { ErrorBoundary, showFailure } from '@/app/ErrorBoundary'
import './styles.css'

window.addEventListener('error', showFailure)
window.addEventListener('unhandledrejection', showFailure)

const root = document.getElementById('root')
if (!root) throw new Error('Área principal indisponível.')

createRoot(root, {
  onUncaughtError: showFailure,
  // O limite apresenta uma mensagem neutra sem registrar conteúdo da tela.
  onCaughtError: () => undefined,
}).render(
  <StrictMode>
    <ErrorBoundary>
      <HashRouter>
        <App />
      </HashRouter>
    </ErrorBoundary>
  </StrictMode>,
)
