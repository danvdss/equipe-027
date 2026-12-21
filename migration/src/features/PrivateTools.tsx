import { useEffect, useRef, useState } from 'react'
type Identity = () => Promise<{ userId: string } | null>
type Instance = {
  host?: HTMLElement
  unmount: (force: boolean) => boolean | void
  hasUnsavedChanges?: () => boolean
}
type Project = {
  mountProjetoTo: (node: HTMLElement, options: { verifyShellIdentity: Identity }) => Instance
}

export type PrivateAccess = { download: () => Promise<ArrayBuffer>; verify: Identity }
export default function PrivateTools({
  verify,
  download,
  active,
  close,
  report,
}: PrivateAccess & { active: boolean; close: () => void; report: (dirty: boolean) => void }) {
  const [confirmed, confirmAccess] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const current = useRef<Instance | null>(null)
  const [retry, again] = useState(0)
  const [state, set] = useState<'loading' | 'ready' | 'error'>('loading')
  useEffect(() => {
    const node = root.current!
    let entry: MutationObserver | undefined
    let live = true
    const check = async () => {
      if (!live) return null
      const id = await verify()
      return live ? id : null
    }
    async function start() {
      try {
        if (!__PROJECT_PATH__ || !(await check()) || !live) throw Error()
        const bytes = await download()
        if (!live || !node.isConnected) return
        const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (n) =>
          n.toString(16).padStart(2, '0'),
        ).join('')
        if (hash !== __PROJECT_HASH__ || !(await check()) || !live) throw Error()
        const url = URL.createObjectURL(new Blob([bytes], { type: 'text/javascript' }))
        let project: Project
        try {
          project = await import(/* @vite-ignore */ url)
        } finally {
          URL.revokeObjectURL(url)
        }
        if (!live || !node.isConnected) return
        if (!(await check()) || !live) throw Error()
        const instance = project.mountProjetoTo(node, { verifyShellIdentity: check })
        if (typeof instance?.unmount !== 'function') throw Error()
        current.current = instance
        // O cliente incorporado ainda apresenta uma capa antes da área de trabalho.
        // Avançar apenas uma vez. A própria ação do módulo revalida a identidade.
        const shadow = instance.host?.shadowRoot
        if (shadow) {
          // A aba da Equipe 027 fornece navegação, título e tema. Conservar os avisos da ficha.
          const skin = document.createElement('style')
          skin.textContent = `
          .embedded-shell .embedded-subnav, .embedded-shell #main > .page-heading {display:none}
          @media screen {
            :host([data-theme]) {
              color-scheme:inherit;font-family:inherit;
              --bg:var(--ui-card);--surface:var(--ui-field);--card:var(--ui-card);
              --text:var(--ui-text);--muted:var(--ui-muted);--border:var(--ui-line);
              --primary:var(--v-solid);--primary-strong:var(--ui-brand);
              --input:var(--ui-control);--tint:var(--ui-action);
              --danger:var(--ui-error);--warning:var(--ui-warning)
            }
            .embedded-shell #main {padding:clamp(.65rem,1.6vw,1.3rem)}
            .embedded-shell .session-preview-toolbar {flex-wrap:wrap}
          }
          @media screen and (min-width:861px) {
            .embedded-shell .session-editor-grid {grid-template-columns:minmax(0,1fr) minmax(0,32%)}
          }
          `
          shadow.append(skin)
          const enter = () => {
            if (!live) return
            const action = Array.from(
              shadow.querySelectorAll<HTMLButtonElement>('.embedded-shell.heritage-home button'),
            ).find((b) => b.textContent?.trim() === 'Entrar na plataforma')
            if (action) {
              entry?.disconnect()
              action.click()
            }
          }
          entry = new MutationObserver(enter)
          entry.observe(shadow, { childList: true, subtree: true })
          enter()
        }
        instance.host?.setAttribute('aria-label', 'Ferramentas de Terapia Ocupacional')
        set('ready')
      } catch {
        if (live) {
          node.replaceChildren()
          set('error')
        }
      }
    }
    void start()
    return () => {
      entry?.disconnect()
      live = false
      const instance = current.current
      current.current = null
      if (instance) queueMicrotask(() => instance.unmount(true))
    }
  }, [retry, verify, download])
  useEffect(() => {
    if (state !== 'ready') return
    let live = true
    let checking = false
    async function revalidate() {
      if (!live || checking || document.hidden) return
      checking = true
      const valid = await verify()
      checking = false
      if (!live) return
      if (valid) {
        confirmAccess(true)
        return
      }
      const instance = current.current
      current.current = null
      if (instance) instance.unmount(true)
      report(false)
      set('error')
    }
    // Ao sair da aba, sinalizar apenas a existência de alterações, sem ler a ficha.
    report(Boolean(current.current?.hasUnsavedChanges?.()))
    if (active) void revalidate()
    const timer = window.setInterval(revalidate, 60000)
    document.addEventListener('visibilitychange', revalidate)
    window.addEventListener('focus', revalidate)
    return () => {
      live = false
      clearInterval(timer)
      document.removeEventListener('visibilitychange', revalidate)
      window.removeEventListener('focus', revalidate)
    }
  }, [state, verify, active, report])
  const [previousActive, rememberActive] = useState(active)
  if (active !== previousActive) {
    rememberActive(active)
    confirmAccess(false)
  }
  function leave() {
    if (
      current.current?.hasUnsavedChanges?.() &&
      !window.confirm('Encerrar as ferramentas e descartar as alterações desta aba?')
    )
      return
    close()
  }
  return (
    <div className="private-tools">
      {(state === 'loading' || (state === 'ready' && !confirmed)) && (
        <p role="status">Verificando acesso às ferramentas…</p>
      )}
      {state === 'error' && (
        <div role="alert">
          <p>
            Não foi possível abrir ou manter as ferramentas. Confira a conexão e a permissão de
            acesso. A evolução rápida está disponível.
          </p>
          <button
            type="button"
            onClick={() => {
              confirmAccess(false)
              set('loading')
              again((n) => n + 1)
            }}
          >
            Tentar novamente
          </button>
        </div>
      )}
      <div ref={root} hidden={!active || !confirmed || state !== 'ready'} />
      {state === 'ready' && (
        <details className="tools-about">
          <summary>Sobre as ferramentas</summary>
          <p>
            Use os instrumentos e o editor de TO com a sessão da Equipe 027. Os rascunhos das duas
            abas são independentes. Copie o texto revisado antes de encerrar, iniciar outro
            atendimento ou recarregar a página.
          </p>
        </details>
      )}
      <button type="button" onClick={leave}>
        {state === 'loading' ? 'Cancelar abertura' : 'Encerrar ferramentas'}
      </button>
    </div>
  )
}
