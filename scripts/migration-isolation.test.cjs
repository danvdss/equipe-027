const {test} = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync, readdirSync} = require('node:fs')
const {resolve} = require('node:path')
const read = name => readFileSync(resolve(__dirname, '..', name), 'utf8')

test('Pages mantém a lista explícita e restringe artefato e publicação à main', () => {
  const workflow = read('.github/workflows/quality.yml')
  assert.doesNotMatch(workflow, /migration\/|\bcp\s+(?:-\S+\s+)?(?:\.|\*)\s/)
  const guard = "if: github.event_name != 'pull_request' && github.ref == 'refs/heads/main'"
  assert.ok(workflow.split('upload-pages-artifact@')[1].split('with:')[0].includes(guard))
  assert.ok(workflow.split('\n  deploy:')[1].split('needs:')[0].includes(guard))
  assert.match(workflow, /path: public\s/)
  assert.doesNotMatch(read('.github/workflows/migration.yml'), /deploy-pages|upload-pages-artifact|pages: write|secrets\./)
})

test('prévia compilada não inclui mapas, módulo restrito ou conexões de produção', () => {
  const dir = resolve(__dirname, '../migration/dist')
  const files = readdirSync(dir, {recursive:true,withFileTypes:true}).filter(file => file.isFile())
  assert.ok(files.some(file => file.name === 'index.html'))
  for (const file of files) {
    assert.doesNotMatch(file.name, /\.map$|\.env|ot-embedded|projeto-to|supabase/i)
    if (!/\.(js|css|html)$/.test(file.name)) continue
    const body = readFileSync(resolve(file.parentPath, file.name), 'utf8')
    assert.ok(!/supabase\.co|service_role|ot-embedded\/|projeto-to-embedded|mountProjetoTo|Abrir Projeto-TO|sourceMappingURL=/.test(body),file.name)
    if (file.name === 'index.html') assert.doesNotMatch(body, /(?:src|href)="\//)
  }
})
