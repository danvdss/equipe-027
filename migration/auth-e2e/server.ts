import { expect, test as base } from '@playwright/test'

const backend = 'https://equipe027-test.supabase.co'
export const frontend = 'http://127.0.0.1:4174/'
const user = {
  id: 'ac9f4318-61e3-41c4-a733-157b496a074a',
  email: 'pessoa@example.invalid',
  aud: 'authenticated',
  role: 'authenticated',
  email_confirmed_at: '2026-01-01T00:00:00Z',
}

// Credenciais fictícias. Nenhuma assinatura ou chave de serviço.
function tokens(lifetime = 3600, id = user.id) {
  const now = Math.floor(Date.now() / 1000)
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
  return {
    access_token: [
      encode({ alg: 'HS256', typ: 'JWT' }),
      encode({ sub: id, aud: user.aud, iat: now - 60, exp: now + lifetime }),
      'dGVzdGU',
    ].join('.'),
    refresh_token: 'refresh-ficticio',
    token_type: 'bearer',
    expires_in: String(lifetime),
  }
}

export function callback(type: 'invite' | 'recovery') {
  return './#' + new URLSearchParams({ ...tokens(), type })
}
type Server = {
  calls: string[]
  loginStatus: number
  logoutStatus: number
  confirmed: boolean
  projectAllowed: boolean
  holdLogin?: Promise<void>
  lifetime: number
  redirect?: string | null
}

export const test = base.extend<{ server: Server }>({
  server: [
    async ({ context }, use) => {
      const server: Server = {
        calls: [],
        loginStatus: 200,
        logoutStatus: 204,
        confirmed: true,
        projectAllowed: true,
        lifetime: 3600,
      }
      const unexpected: string[] = []
      let id = user.id
      await context.routeWebSocket('**/*', (socket) => {
        unexpected.push('WebSocket')
        void socket.close()
      })
      await context.route('**/*', async (route) => {
        const req = route.request()
        const url = new URL(req.url())
        if (url.origin === new URL(frontend).origin && req.method() === 'GET')
          return route.continue()
        if (url.origin !== backend) {
          unexpected.push(url.origin)
          return route.abort()
        }
        const headers = {
          'access-control-allow-origin': new URL(frontend).origin,
          'access-control-allow-methods': 'GET, POST, PUT, OPTIONS',
          'access-control-allow-headers': req.headers()['access-control-request-headers'] || '*',
        }
        if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
        const call = req.method() + ' ' + url.pathname
        server.calls.push(call)
        const reply = (json: object, status = 200) => route.fulfill({ json, status, headers })
        switch (call) {
          case 'POST /functions/v1/username-login':
            await server.holdLogin
            if (server.loginStatus !== 200)
              return reply({ message: 'detalhe interno fictício' }, server.loginStatus)
            expect(req.postDataJSON().password).toBe('senha-ficticia')
            id =
              req.postDataJSON().username === 'segundo'
                ? 'ac9f4318-61e3-41c4-a733-157b496a074b'
                : user.id
            return reply(tokens(server.lifetime, id))
          case 'GET /auth/v1/user':
            return reply({
              ...user,
              app_metadata: { projeto_to: server.projectAllowed },
              id,
              email_confirmed_at: server.confirmed ? user.email_confirmed_at : null,
            })
          case 'PUT /auth/v1/user':
            expect(req.postDataJSON().password).toBe('nova-senha-ficticia')
            return reply(user)
          case 'POST /auth/v1/recover':
            server.redirect = url.searchParams.get('redirect_to')
            expect(req.postDataJSON().email).toBe(user.email)
            return reply({})
          case 'POST /auth/v1/token':
            expect(url.searchParams.get('grant_type')).toBe('refresh_token')
            expect(req.postDataJSON().refresh_token).toBe('refresh-ficticio')
            return reply({ ...tokens(), expires_in: 3600, user })
          case 'POST /auth/v1/logout':
            return server.logoutStatus === 204
              ? route.fulfill({ status: 204, headers })
              : reply({ message: 'indisponível' }, server.logoutStatus)
          default:
            unexpected.push(call)
            return route.abort()
        }
      })
      await use(server)
      expect(unexpected).toEqual([])
    },
    { auto: true },
  ],
})
