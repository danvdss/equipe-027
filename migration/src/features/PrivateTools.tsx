import { useEffect, useRef, useState } from 'react'
type Identity = () => Promise<{ userId: string } | null>
type Instance = { unmount: (force: boolean) => boolean | void; hasUnsavedChanges?: () => boolean }
type Project = {
  mountProjetoTo: (node: HTMLElement, options: { verifyShellIdentity: Identity }) => Instance
}
let attempts = 0
export default function PrivateTools({ verify, close }: { verify: Identity; close: () => void }) {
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
    let live = true
    const check = async () => {
      if (!live) return null
      const id = await verify()
      return live ? id : null
    }
    async function start() {
      try {
        if (!__PROJECT_PATH__ || !(await check()) || !live) throw Error()
        const url = new URL(__PROJECT_PATH__, location.href)
        if (url.origin !== location.origin) throw Error()
        if (attempts) url.searchParams.set('retry', String(attempts))
        const project: Project = await import(/* @vite-ignore */ url.href)
        if (!live || !node.isConnected) return
        if (!(await check()) || !live) throw Error()
        const instance = project.mountProjetoTo(node, { verifyShellIdentity: check })
        if (typeof instance?.unmount !== 'function') throw Error()
        current.current = instance
        set('ready')
      } catch {
        if (live) {
          attempts++
          node.replaceChildren()
          set('error')
        }
      }
    }
    void start()
    return () => {
      live = false
      const instance = current.current
      current.current = null
      if (instance) queueMicrotask(() => instance.unmount(true))
    }
  }, [retry, verify])
  function leave() {
    if (
      current.current?.hasUnsavedChanges?.() &&
      !window.confirm('Fechar o Projeto-TO e descartar as alterações desta ferramenta?')
    )
      return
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
          <p>Não foi possível abrir o Projeto-TO. A evolução rápida está disponível.</p>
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
