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

export default function PrivateTools({
  verify,
  close,
  download,
}: {
  download: () => Promise<ArrayBuffer>
  verify: Identity
  close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const current = useRef<Instance | null>(null)
  const [retry, again] = useState(0)
  const [state, set] = useState<'loading' | 'ready' | 'error'>('loading')
  useEffect(() => {
    const modal = dialog.current!
    modal.showModal()
    return () => modal.close()
  }, [])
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
      if (!live || valid) return
      const instance = current.current
      current.current = null
      if (instance) instance.unmount(true)
      set('error')
    }
    const timer = window.setInterval(revalidate, 60000)
    document.addEventListener('visibilitychange', revalidate)
    window.addEventListener('focus', revalidate)
    return () => {
      live = false
      clearInterval(timer)
      document.removeEventListener('visibilitychange', revalidate)
      window.removeEventListener('focus', revalidate)
    }
  }, [state, verify])
  function leave() {
    if (
      current.current?.hasUnsavedChanges?.() &&
      !window.confirm('Fechar o Projeto-TO e descartar as alterações desta ferramenta?')
    )
      return
    // Fechar antes da desmontagem permite que o navegador devolva o foco ao acionador.
    dialog.current?.close()
    close()
  }
  return (
    <dialog
      className="private-tools"
      ref={dialog}
      aria-label="Projeto-TO"
      onCancel={(e) => {
        e.preventDefault()
        leave()
      }}
    >
      <div className="private-bar">
        <strong>Projeto-TO</strong>
        <button onClick={leave}>Voltar à evolução rápida</button>
      </div>
      {state === 'loading' && <p role="status">Verificando acesso ao Projeto-TO…</p>}
      {state === 'error' && (
        <div role="alert">
          <p>
            Não foi possível abrir ou manter o Projeto-TO. Confira a conexão e a permissão de
            acesso. A evolução rápida está disponível.
          </p>
          <button
            onClick={() => {
              set('loading')
              again((n) => n + 1)
            }}
          >
            Tentar novamente
          </button>
        </div>
      )}
      <div ref={root} />
    </dialog>
  )
}
