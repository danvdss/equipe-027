import { createClient, type Session } from '@supabase/supabase-js'
import type { Gateway } from './contract'

type Config = { url: string; key: string; redirect: string }

function failure(status?: number) {
  return new Error(status === 429 ? 'rate' : 'auth')
}

// Cada instância representa uma única tela de acesso ou sessão em memória.
export function createGateway({ url, key, redirect }: Config): Gateway {
  const lifetime = new AbortController()
  const listeners = new Set<() => void>()
  let identity: string | undefined
  let deadline: ReturnType<typeof setTimeout> | undefined
  let ending = false

  function active() {
    if (lifetime.signal.aborted) throw failure()
  }

  const request: typeof fetch = async (input, options = {}) => {
    const signals = [lifetime.signal, AbortSignal.timeout(15_000)]
    if (options.signal) signals.push(options.signal)
    try {
      return await fetch(input, {
        ...options,
        signal: AbortSignal.any(signals),
        cache: 'no-store',
        redirect: 'error',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      })
    } catch {
      // O SDK registra algumas exceções de rede. Não encaminhar a exceção original.
      return Response.json({ message: 'unavailable' }, { status: 503 })
    }
  }
  const { auth } = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      debug: false,
      storageKey: 'e027-' + crypto.randomUUID(),
    },
    global: { fetch: request },
  })

  function expire() {
    if (ending || !identity || lifetime.signal.aborted) return
    const callbacks = [...listeners]
    dispose()
    for (const fn of callbacks) fn()
  }

  function watch(session: Session) {
    clearTimeout(deadline)
    const remaining = (session.expires_at ?? 0) * 1000 - Date.now()
    if (!Number.isFinite(remaining) || remaining <= 0 || session.user.id !== identity) {
      expire()
      return
    }
    deadline = setTimeout(expire, remaining)
  }

  const {
    data: { subscription },
  } = auth.onAuthStateChange((event, session) => {
    if (ending || !identity || lifetime.signal.aborted) return
    if (event === 'SIGNED_OUT' || !session) expire()
    else watch(session)
  })

  function dispose() {
    if (lifetime.signal.aborted) return
    lifetime.abort()
    clearTimeout(deadline)
    identity = undefined
    subscription.unsubscribe()
    listeners.clear()
    // dispose encerra a renovação automática e remove listeners de visibilidade.
    void auth.dispose().catch(() => undefined)
  }

  async function run<T>(operation: () => Promise<T>): Promise<T> {
    active()
    try {
      const result = await operation()
      active()
      return result
    } catch (err) {
      if (err instanceof Error && err.message === 'rate') throw failure(429)
      throw failure()
    }
  }

  async function verify(expected: string, confirmed: boolean, project = false) {
    active()
    const { data, error } = await auth.getUser()
    active()
    if (
      error ||
      !data.user?.id ||
      data.user.id !== expected ||
      (confirmed && !data.user.email_confirmed_at) ||
      (project &&
        (data.user.app_metadata?.projeto_to !== true ||
          data.user.role !== 'authenticated' ||
          data.user.is_anonymous))
    )
      throw failure(error?.status)
    return data.user.id
  }

  async function establish(access: string, refresh: string, confirmed: boolean) {
    active()
    if (
      identity ||
      !access ||
      !refresh ||
      typeof access !== 'string' ||
      typeof refresh !== 'string'
    ) {
      throw failure()
    }
    const { data, error } = await auth.setSession({ access_token: access, refresh_token: refresh })
    active()
    if (error || !data.session) throw failure(error?.status)
    try {
      const id = await verify(data.session.user.id, confirmed)
      active()
      identity = id
      watch(data.session)
      active()
      return id
    } catch (err) {
      if (!lifetime.signal.aborted) {
        const result = await auth.signOut({ scope: 'local' })
        if (result.error) dispose()
      }
      throw err
    }
  }

  return {
    async projectBytes() {
      active()
      const expected = identity
      if (!__PROJECT_PATH__ || !expected || ending) throw failure()
      const endpoint = new URL(__PROJECT_PATH__, redirect)
      if (endpoint.origin !== location.origin) throw failure()
      const { data, error } = await auth.getSession()
      active()
      if (
        ending ||
        identity !== expected ||
        error ||
        data.session?.user.id !== expected ||
        !data.session.access_token
      )
        throw failure()
      const result = await request(endpoint, {
        method: 'POST',
        mode: 'same-origin',
        headers: { Authorization: 'Bearer ' + data.session.access_token },
      })
      if (
        !result.ok ||
        result.headers.get('content-type')?.split(';')[0] !== 'application/octet-stream'
      )
        throw failure()
      const bytes = await result.arrayBuffer()
      active()
      if (ending || identity !== expected || bytes.byteLength > 2000000) throw failure()
      return bytes
    },
    async verifyIdentity() {
      const expected = identity
      if (!expected || ending) throw failure()
      const id = await verify(expected, true, true)
      if (ending || identity !== id) throw failure()
      return id
    },
    login: (username, password) =>
      run(async () => {
        const response = await request(new URL('/functions/v1/username-login', url), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: key },
          body: JSON.stringify({ username: username.trim(), password }),
        })
        if (!response.ok) throw failure(response.status)
        const tokens = await response.json()
        return establish(tokens.access_token, tokens.refresh_token, true)
      }),
    recover: (email) =>
      run(async () => {
        const { error } = await auth.resetPasswordForEmail(email.trim(), { redirectTo: redirect })
        if (error) throw failure(error.status)
      }),
    accept: (access, refresh) =>
      run(async () => {
        await establish(access, refresh, false)
      }),
    update: (password) =>
      run(async () => {
        if (!identity) throw failure()
        const current = await verify(identity, false)
        active()
        const { data, error } = await auth.updateUser({ password })
        if (error || data.user?.id !== current) throw failure(error?.status)
      }),
    logout: () =>
      run(async () => {
        ending = true
        clearTimeout(deadline)
        try {
          const { error } = await auth.signOut({ scope: 'local' })
          if (error) throw failure(error.status)
        } finally {
          identity = undefined
          ending = false
        }
      }),
    subscribe(fn) {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
    dispose,
  }
}
