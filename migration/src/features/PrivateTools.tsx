import { useEffect, useRef, useState } from 'react'
import { FileCheck2, ListChecks } from 'lucide-react'

function jumpToSection(shadow: ShadowRoot, review: boolean) {
  const switches = shadow.querySelectorAll<HTMLButtonElement>('.session-mobile-switch button')
  const toggle = switches[review ? 1 : 0]
  if (toggle?.offsetWidth && toggle.getAttribute('aria-pressed') === 'false') toggle.click()
  requestAnimationFrame(() => {
    const heading = review
      ? shadow.querySelector<HTMLElement>('.session-preview-toolbar h2')
      : Array.from(shadow.querySelectorAll<HTMLElement>('.session-panel > h2')).find(
          (h) => h.textContent?.trim() === 'Instrumentos de avaliação',
        )
    if (!heading?.offsetWidth) return
    heading.tabIndex = -1
    heading.focus({ preventScroll: true })
    heading.scrollIntoView({ block: 'start', behavior: 'instant' })
  })
}

function focusNewRow(event: Event) {
  if (!(event.target instanceof Element)) return
  const button = event.target.closest('button')
  const panel = button?.closest('.session-panel')
  if (!panel || !/Adicionar (instrumento|atividade)/i.test(button?.textContent ?? '')) return
  const rows = panel.getElementsByClassName('session-repeat')
  const count = rows.length
  requestAnimationFrame(() => {
    if (rows.length <= count) return
    const field = rows[count].querySelector<HTMLElement>('select,input,textarea')
    if (!field?.offsetWidth) return
    field.focus({ preventScroll: true })
    field.scrollIntoView({ block: 'center', behavior: 'instant' })
  })
}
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
  const [editor, setEditor] = useState<ShadowRoot | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const current = useRef<Instance | null>(null)
  const [retry, again] = useState(0)
  const [state, set] = useState<'loading' | 'ready' | 'error'>('loading')
  useEffect(() => {
    const node = root.current!
    let entry: MutationObserver | undefined
    const listeners = new AbortController()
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
          shadow.addEventListener('click', focusNewRow, { capture: true, signal: listeners.signal })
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
            .embedded-shell h2 {scroll-margin-top:6rem}
          }
          @media screen and (min-width:861px) {
            .embedded-shell .session-editor-grid {grid-template-columns:minmax(0,1fr) minmax(0,32%)}
            .embedded-shell .session-preview {position:sticky;top:4.5rem;align-self:start;max-height:calc(100dvh - 5.5rem);overflow:auto}
          }
          `
          shadow.append(skin)
          let entered = false
          const enter = () => {
            if (!live) return
            if (shadow.querySelector('.session-editor-grid')) {
              entry?.disconnect()
              setEditor(shadow)
              return
            }
            if (entered) return
            const action = Array.from(
              shadow.querySelectorAll<HTMLButtonElement>('.embedded-shell.heritage-home button'),
            ).find((b) => b.textContent?.trim() === 'Entrar na plataforma')
            if (action) {
              entered = true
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
      listeners.abort()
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
      setEditor(null)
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
    <div className="private-tools" data-active={active && confirmed && state === 'ready'}>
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
      {active && confirmed && state === 'ready' && editor && (
        <nav className="tools-jumps" aria-label="Atalhos das ferramentas de TO">
          <button
            type="button"
            aria-label="Ir aos instrumentos"
            onClick={() => jumpToSection(editor, false)}
          >
            <ListChecks size={18} aria-hidden />
            Instrumentos
          </button>
          <button type="button" onClick={() => jumpToSection(editor, true)}>
            <FileCheck2 size={18} aria-hidden />
            Revisar evolução
          </button>
        </nav>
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
