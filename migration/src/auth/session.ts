import type { Gateway, LoginValues, Mode } from './contract'

type Access = Mode | 'workspace'
type State = { screen: Access; busy: boolean; locked: boolean; notice: string }
type Callback = { access: string; refresh: string } | 'invalid' | null

// Executar antes de criar o roteador. Nunca enviar o fragmento para o painel.
export function takeCallback(): Callback {
  const params = new URLSearchParams(location.hash.slice(1))
  const query = new URLSearchParams(location.search)
  const type = params.get('type')
  const access = params.get('access_token')
  const refresh = params.get('refresh_token')
  const invalid =
    ['error', 'error_code', 'code', 'error_description'].some(
      (k) => params.has(k) || query.has(k),
    ) ||
    query.has('access_token') ||
    query.has('refresh_token')
  if (location.search || location.hash)
    history.replaceState(null, '', location.href.split(/[?#]/)[0])
  if (invalid) return 'invalid'
  if (!type && !access && !refresh) return null
  if (
    !access ||
    !refresh ||
    !['invite', 'recovery'].includes(type ?? '') ||
    ['access_token', 'refresh_token', 'type'].some((k) => params.getAll(k).length !== 1)
  )
    return 'invalid'
  return { access, refresh }
}

export function sessionController(factory: (() => Promise<Gateway>) | null) {
  const listeners = new Set<() => void>()
  let current: State = { screen: 'login', busy: false, locked: false, notice: '' }
  let client: Gateway | undefined
  let serial = 0
  const invalid = 'Não foi possível validar o acesso. Solicite um novo link.'
  function show(screen: Access, notice = '', busy = false, locked = false) {
    current = { screen, notice, busy, locked }
    listeners.forEach((fn) => fn())
  }
  function discard() {
    serial++
    const previous = client
    client = undefined
    previous?.dispose()
  }
  function end(notice: string, locked = false) {
    discard()
    if (location.hash || location.search)
      history.replaceState(null, '', location.href.split(/[?#]/)[0])
    document.title = 'Equipe 027 · Acesso'
    show('login', notice, false, locked)
  }
  async function open() {
    if (!factory) throw Error('offline')
    const ticket = ++serial
    const source = await factory()
    if (ticket !== serial) {
      source.dispose()
      return
    }
    client = source
    source.subscribe(() => {
      if (client === source) end('Sua sessão foi encerrada. Entre novamente.')
    })
    return source
  }
  async function start(callback: Callback) {
    if (!factory) return
    if (callback === 'invalid') return end(invalid)
    show('login', 'Carregando acesso…', true)
    const startup = open()
    const ticket = serial
    try {
      const source = await startup
      if (!source) return
      if (callback) await source.accept(callback.access, callback.refresh)
      if (ticket === serial) show(callback ? 'password' : 'login')
    } catch {
      if (ticket === serial)
        end(
          callback ? invalid : 'Não foi possível iniciar o acesso. Recarregue a página.',
          !callback,
        )
    }
  }
  async function signOut(message = '') {
    const source = client
    const ticket = ++serial
    client = undefined
    show('login', 'Encerrando sessão…', true)
    try {
      await source?.logout()
      if (ticket === serial) end(message)
    } catch {
      if (ticket === serial)
        end(
          'Os dados foram apagados, mas a saída no servidor não foi confirmada. Por segurança, feche esta aba.',
          true,
        )
    } finally {
      source?.dispose()
    }
  }
  function available() {
    return !current.busy && !current.locked
  }
  async function submit(values: LoginValues) {
    if (!available() || !factory || current.screen === 'workspace' || !navigator.onLine) return
    const { screen } = current
    if (screen === 'login' && (!values.username.trim() || !values.password))
      return show(screen, 'Informe usuário e senha.')
    if (
      screen === 'password' &&
      (values.password.length < 12 || values.password !== values.confirmation)
    )
      return show(screen, 'Confira a nova senha e a confirmação.')
    show(screen, '', true)
    const acquiring = client ? Promise.resolve(client) : open()
    const ticket = serial
    try {
      const source = await acquiring
      if (!source || ticket !== serial) return
      if (screen === 'login') {
        const id = await source.login(values.username, values.password)
        if (!id) throw Error('auth')
        if (ticket === serial) {
          show('workspace')
        }
      } else if (screen === 'recovery') {
        await source.recover(values.email)
        if (ticket === serial)
          show(screen, 'Se houver uma conta autorizada, você receberá um link por e-mail.')
      } else {
        await source.update(values.password)
        if (ticket === serial) await signOut('Senha salva. Entre com sua nova senha.')
      }
    } catch (error) {
      if (ticket !== serial) return
      if (screen === 'login') discard()
      show(
        screen,
        error instanceof Error && error.message === 'rate'
          ? 'Muitas tentativas. Aguarde alguns minutos e tente novamente.'
          : screen === 'login'
            ? 'Não foi possível entrar. Confira o usuário, a senha e a conexão.'
            : screen === 'recovery'
              ? 'Não foi possível enviar o link. Tente novamente mais tarde.'
              : 'Não foi possível salvar a senha. Confira os requisitos ou solicite um novo link.',
      )
    }
  }
  return {
    start,
    submit,
    async projectBytes() {
      const source = client
      const ticket = serial
      if (!source || current.screen !== 'workspace') throw Error('Sessão indisponível')
      const data = await source.projectBytes()
      if (ticket !== serial || client !== source || current.screen !== 'workspace')
        throw Error('Sessão encerrada')
      return data
    },
    async bridgeIdentity() {
      const source = client
      const ticket = serial
      if (!source || current.screen !== 'workspace') return null
      try {
        const userId = await source.verifyIdentity()
        return userId && ticket === serial && client === source && current.screen === 'workspace'
          ? { userId }
          : null
      } catch {
        return null
      }
    },
    state: () => current,
    subscribe(fn: () => void) {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
    demo: factory
      ? undefined
      : () => {
          if (available()) show('workspace')
        },
    secondary() {
      if (!available()) return
      if (current.screen === 'password') void signOut()
      else if (current.screen !== 'workspace')
        show(current.screen === 'login' ? 'recovery' : 'login')
    },
    logout() {
      if (current.screen === 'workspace')
        void signOut(
          factory
            ? 'Sessão encerrada nesta aba. Se abriu o Equipe 027 em outras abas, saia da conta em cada uma.'
            : 'Demonstração encerrada nesta aba.',
        )
    },
    leave() {
      end('Sessão encerrada ao sair da página.')
    },
  }
}
