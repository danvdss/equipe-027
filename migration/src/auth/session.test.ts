import { describe, expect, it, vi } from 'vitest'
import type { Gateway } from './contract'
import { sessionController, takeCallback } from './session'

const data = { username: 'exemplo', password: 'somente-teste', email: '', confirmation: '' }
function fixture() {
  let expire = () => {}
  const gateway: Gateway = {
    projectBytes: vi.fn(async () => new ArrayBuffer(1)),
    verifyIdentity: vi.fn(async () => 'usuario'),
    login: vi.fn(async () => 'usuario'),
    recover: vi.fn(async () => {}),
    accept: vi.fn(async () => {}),
    update: vi.fn(async () => {}),
    logout: vi.fn(async () => {}),
    subscribe(fn) {
      expire = fn
      return () => {}
    },
    dispose: vi.fn(),
  }
  const session = sessionController(async () => gateway)
  return { session, gateway, expire: () => expire() }
}
describe('ciclo de sessão', () => {
  it('após sair orienta a encerrar o acesso também nas outras abas', async () => {
    const { session } = fixture()
    await session.start(null)
    await session.submit(data)
    session.logout()
    await vi.waitFor(() => expect(session.state().busy).toBe(false))
    expect(session.state().notice).toMatch(/nesta aba.*outras abas/i)
  })

  it('descarta login tardio ao sair da página', async () => {
    const { session, gateway } = fixture()
    await session.start(null)
    const request = Promise.withResolvers<string>()
    gateway.login = () => request.promise
    const pending = session.submit(data)
    await Promise.resolve()
    session.leave()
    request.resolve('usuario')
    await pending
    expect(session.state().screen).toBe('login')
    expect(gateway.dispose).toHaveBeenCalledTimes(1)
  })
  it('não reabre a sessão se o provedor encerrar durante a troca de senha', async () => {
    const { session, gateway, expire } = fixture()
    const request = Promise.withResolvers<void>()
    gateway.update = () => request.promise
    await session.start({ access: 'exemplo', refresh: 'teste' })
    const pending = session.submit({ ...data, confirmation: data.password })
    await Promise.resolve()
    expire()
    request.resolve()
    await pending
    expect(session.state().screen).toBe('login')
    expect(gateway.logout).not.toHaveBeenCalled()
  })
  it('bloqueia entrada e ignora eventos da sessão em encerramento', async () => {
    const { session, gateway, expire } = fixture()
    const request = Promise.withResolvers<void>()
    gateway.logout = () => request.promise
    await session.start(null)
    await session.submit(data)
    session.logout()
    expire()
    await session.submit(data)
    expect(session.state()).toMatchObject({ screen: 'login', busy: true })
    expect(gateway.login).toHaveBeenCalledTimes(1)
    request.reject(Error('offline'))
    await Promise.resolve()
    expect(session.state().locked).toBe(true)
  })
  it('expiração do provedor fecha a área e descarta o cliente', async () => {
    const { session, gateway, expire } = fixture()
    await session.start(null)
    await session.submit(data)
    expect(session.state().screen).toBe('workspace')
    expire()
    expect(session.state().screen).toBe('login')
    expect(gateway.dispose).toHaveBeenCalledTimes(1)
  })
  it.each([
    '#type=recovery&access_token=a',
    '#type=invite&access_token=a&refresh_token=b&type=recovery',
    '#type=signin&access_token=a&refresh_token=b',
    '?code=teste',
    '#error=expired',
  ])('remove retorno inválido %s', (suffix) => {
    history.replaceState(null, '', '/equipe-027/' + suffix)
    expect(takeCallback()).toBe('invalid')
    expect(location.href).toBe(location.origin + '/equipe-027/')
  })
})
it('a ponte só devolve a identidade da sessão ativa e rejeita verificações tardias', async () => {
  const { session, gateway, expire } = fixture()
  await session.start(null)
  expect(await session.bridgeIdentity()).toBeNull()
  await session.submit(data)
  expect(await session.bridgeIdentity()).toEqual({ userId: 'usuario' })
  let done!: (id: string) => void
  vi.mocked(gateway.verifyIdentity).mockImplementationOnce(
    () =>
      new Promise<string>((resolve) => {
        done = resolve
      }),
  )
  const pending = session.bridgeIdentity()
  expire()
  done('usuario')
  expect(await pending).toBeNull()
  expect(await session.bridgeIdentity()).toBeNull()
})

it('bloqueia download antes do login e descarta bytes após expiração', async () => {
  const { session, gateway, expire } = fixture()
  await session.start(null)
  await expect(session.projectBytes()).rejects.toThrow()
  expect(gateway.projectBytes).not.toHaveBeenCalled()
  await session.submit(data)
  const file = Promise.withResolvers<ArrayBuffer>()
  gateway.projectBytes = () => file.promise
  const pending = session.projectBytes()
  expire()
  file.resolve(new ArrayBuffer(1))
  await expect(pending).rejects.toThrow()
})
