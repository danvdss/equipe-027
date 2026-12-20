// O mesmo projeto Supabase da Equipe 027 é a autoridade de identidade.
export async function deliverProject(req, res, { origin, url, key, bytes }, request = fetch) {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
  const deny = (status) => {
    res.statusCode = status
    res.end()
  }
  if (req.method !== 'POST') return deny(405)
  if (req.headers.origin !== origin) return deny(403)
  const authorization = req.headers.authorization
  if (!authorization || !/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(authorization)) return deny(401)
  try {
    const response = await request(url + '/auth/v1/user', {
      headers: { authorization, apikey: key },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) return deny([401, 403].includes(response.status) ? 401 : 503)
    const user = await response.json()
    if (
      !user?.id ||
      user.role !== 'authenticated' ||
      !user.email_confirmed_at ||
      user.is_anonymous ||
      user.aud !== 'authenticated'
    )
      return deny(403)
    res.setHeader('Content-Type', 'application/octet-stream')
    res.statusCode = 200
    res.end(bytes)
  } catch {
    return deny(503)
  }
}
