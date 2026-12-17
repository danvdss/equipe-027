import { Component, type ReactNode } from 'react'

export function showFailure() {
  const alert = document.getElementById('failure')
  if (alert) alert.textContent = 'Uma ação falhou. Confira o conteúdo antes de continuar.'
}

export class ErrorBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main>
        <h1 role="alert">Não foi possível abrir a simulação.</h1>
        <p>Recarregar a página apaga os rascunhos desta simulação.</p>
        <button type="button" onClick={() => window.location.reload()}>
          Recarregar a página
        </button>
      </main>
    )
  }
}
