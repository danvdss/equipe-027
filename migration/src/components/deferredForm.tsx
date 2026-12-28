import { useEffect, useState, type ComponentType } from 'react'
import { RefreshCw, WifiOff } from 'lucide-react'
import { Link } from 'react-router-dom'

type Slot = { active: boolean; name: string; embedded?: boolean }

// Cada ficha controla a própria tentativa. Uma falha de download não desmonta as demais.
export function deferredForm<P extends object>(load: () => Promise<{ default: ComponentType<P> }>) {
  return function DeferredForm({ active, name, fields, embedded }: Slot & { fields: P }) {
    const [Form, show] = useState<ComponentType<P> | 'loading' | 'failed'>('loading')
    useEffect(() => {
      if (Form !== 'loading' || !active) return
      let live = true
      load().then(
        (module) => {
          if (live) show(() => module.default)
        },
        () => {
          if (live) show('failed')
        },
      )
      return () => {
        live = false
      }
    }, [Form, active])

    if (typeof Form !== 'string') return <Form {...fields} />
    if (!active) return null
    if (Form === 'loading') return <p role="status">Carregando {name}…</p>
    const Heading = embedded ? 'h2' : 'h1'
    return (
      <section className="module-failure">
        <WifiOff aria-hidden size={28} />
        <div role="alert">
          <Heading>Não foi possível abrir {name}.</Heading>
        </div>
        <p>
          Confira a conexão e tente novamente.{' '}
          {embedded
            ? 'Você pode continuar preenchendo a ficha.'
            : 'Você pode voltar às outras fichas sem recarregar a página.'}
        </p>
        <div>
          <button
            type="button"
            onClick={(event) => {
              const target = embedded
                ? event.currentTarget.closest('details')?.querySelector('summary')
                : event.currentTarget.closest('main')
              target?.focus({ preventScroll: true })
              show('loading')
            }}
          >
            <RefreshCw aria-hidden size={17} /> Tentar novamente
          </button>
          {!embedded && <Link to="/">Voltar ao painel</Link>}
        </div>
      </section>
    )
  }
}
