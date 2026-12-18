import { loadEnv } from 'vite'

// A escolha do provedor ocorre na compilação, nunca por parâmetro da página.
export function accessConfig(mode: string) {
  if (mode === 'mock')
    return {
      url: 'https://equipe027-test.supabase.co',
      key: 'sb_publishable_somente_para_interceptacao_local',
      redirect: 'http://127.0.0.1:4174/',
    }
  if (mode !== 'connected') return null
  const env = loadEnv(mode, process.cwd(), 'E027_PUBLIC_')
  const url = env.E027_PUBLIC_SUPABASE_URL
  const key = env.E027_PUBLIC_SUPABASE_KEY
  const redirect = env.E027_PUBLIC_REDIRECT_URL
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) || !/^sb_publishable_[\w-]{16,}$/.test(key))
    throw Error('Informe a URL HTTPS do projeto e uma chave publicável.')
  const target = new URL(redirect)
  if (
    target.href !== target.origin + target.pathname ||
    (target.protocol !== 'https:' &&
      !(target.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(target.hostname)))
  )
    throw Error('O retorno deve ser uma página HTTPS ou local sem parâmetros.')
  return { url, key, redirect: target.href }
}
