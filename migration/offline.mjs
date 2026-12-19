import { build } from 'vite'
import { writeFile, mkdir } from 'node:fs/promises'
import { basename } from 'node:path'

const result = await build({
  mode: 'production',
  build: {
    write: false,
    assetsInlineLimit: 1_000_000,
    cssCodeSplit: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})
const output = [result].flat().flatMap((r) => r.output)
const asset = (name) => output.find((f) => basename(f.fileName) === name)?.source
const chunks = output.filter((f) => f.type === 'chunk')
const css = output.filter((f) => f.fileName.endsWith('.css'))
const notices = ['LICENSES.md', 'MANROPE-OFL.txt', 'TAILWIND-LICENSE.txt'].map(asset)
if (
  chunks.length !== 1 ||
  css.length !== 1 ||
  notices.some((n) => !n) ||
  /supabase\.co|sb_publishable_|sb_secret_|service_role|ot-embedded|projeto-to-embedded|mountProjetoTo|Abrir Projeto-TO|sourceMappingURL=/.test(
    chunks[0].code,
  )
)
  throw Error('Conteúdo inesperado no pacote offline.')
const html = asset('index.html')
  .replace(/<script .*?<\/script>/, '')
  .replace(/<link rel="stylesheet".*?>/, () => '<style>' + css[0].source + '</style>')
  .replace(
    '</body>',
    () =>
      '<template id="licenses">' +
      notices.join('\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
      '</template><script type="module">' +
      chunks[0].code.replaceAll('</script', '<\\/script') +
      '</script></body>',
  )
await mkdir('dist-offline', { recursive: true })
await writeFile('dist-offline/Equipe027-Crescimento.html', html)
