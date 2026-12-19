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

test('pacote de homologação rejeita arquivos extras, links, credenciais e perdas', async () => {
  const {inspect} = await import('../migration/preview-package.mjs')
  const {cpSync, mkdtempSync, rmSync, writeFileSync, symlinkSync} = require('node:fs')
  const dir = mkdtempSync(resolve(require('node:os').tmpdir(),'demo-'))
  try {
    cpSync(resolve(__dirname,'../migration/dist'),dir,{recursive:true})
    const expected = inspect(dir)
    const extra = resolve(dir,'assets','extra-12345678.js')
    for(const file of ['.env','mock/index.html','assets/index.js.map']){
      require('node:fs').mkdirSync(require('node:path').dirname(resolve(dir,file)),{recursive:true})
      writeFileSync(resolve(dir,file),'x')
      assert.throws(()=>inspect(dir))
      rmSync(resolve(dir,file.split('/')[0]==='mock'?'mock':file),{recursive:true})
    }
    if(process.platform!=='win32'){
      symlinkSync(resolve(dir,'index.html'),extra)
      assert.throws(()=>inspect(dir))
      rmSync(extra)
    }
    writeFileSync(extra,'sb_secret_example')
    assert.throws(()=>inspect(dir))
    rmSync(extra)
    assert.deepEqual(inspect(dir),expected)
    const css=Object.keys(expected.files).find(f=>f.startsWith('assets/index-')&&f.endsWith('.css'))
    writeFileSync(resolve(dir,css),'body{}')
    assert.notDeepEqual(inspect(dir).files,expected.files)
    rmSync(resolve(dir,css))
    assert.throws(()=>inspect(dir))
  } finally {
    rmSync(dir,{recursive:true,force:true})
  }
})
