// Confere exclusivamente a demonstração pública, inclusive após descompactar.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, writeFileSync, lstatSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { pathToFileURL } from 'node:url'

export function inspect(dir) {
  const files = {}
  let compressed = 0
  const required = ['index.html', 'LICENSES.md', 'MANROPE-OFL.txt', 'TAILWIND-LICENSE.txt']
  function visit(folder) {
    const root = join(dir, folder)
    assert.ok(lstatSync(root).isDirectory())
    for (const item of readdirSync(root, { withFileTypes: true })) {
      const path = folder + item.name
      if (path === 'assets' && item.isDirectory()) {
        visit('assets/')
        continue
      }
      assert.ok(
        item.isFile() &&
          (required.includes(path) || /^assets\/[\w.-]+-[\w-]{8}\.(js|css|woff2|svg)$/.test(path)),
        'Arquivo inesperado ' + path,
      )
      const bytes = readFileSync(join(dir, path))
      assert.ok(bytes.length > 0)
      if (!path.endsWith('.woff2')) {
        const body = bytes.toString()
        assert.ok(
          !/supabase\.co|service_role|ot-embedded\/|projeto-to-embedded|mountProjetoTo|Abrir Projeto-TO|sourceMappingURL=|sb_publishable_|sb_secret_|eyJ[\w-]+\.eyJ[\w-]+\./i.test(
            body,
          ),
          path,
        )
      }
      files[path] = createHash('sha256').update(bytes).digest('hex')
      compressed += gzipSync(bytes).length
    }
  }
  visit('')
  for (const path of required) assert.ok(files[path], path)
  const html = readFileSync(join(dir, 'index.html'), 'utf8')
  assert.match(html, /Equipe 027 · Simulação/)
  assert.match(html, /noindex,nofollow/)
  const refs = Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g), (m) => m[1])
  assert.ok(refs.some((ref) => ref.endsWith('.js')) && refs.some((ref) => ref.endsWith('.css')))
  for (const ref of refs) assert.ok(ref.startsWith('./assets/') && files[ref.slice(2)], ref)
  return { files, compressed }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , mode, dir = 'dist', manifest = 'test-results/preview.json'] = process.argv
  const { files, compressed } = inspect(dir)
  if (mode === 'create') {
    assert.ok(compressed <= 512 * 1024, 'Revisar aumento do pacote acima de 512 KiB gzip')
    mkdirSync(dirname(manifest), { recursive: true })
    writeFileSync(manifest, JSON.stringify(files, null, 2) + '\n')
  } else {
    assert.equal(mode, 'verify')
    assert.deepEqual(files, JSON.parse(readFileSync(manifest, 'utf8')))
  }
  console.log(Object.keys(files).length, 'arquivos verificados,', compressed, 'bytes gzip')
}
