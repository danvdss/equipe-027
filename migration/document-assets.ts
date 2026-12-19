import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'

export function documentAssets(): Plugin {
  const ids = ['virtual:rx-template', 'virtual:controlled']
  return {
    name: 'equipe-document-assets',
    resolveId(id) {
      if (ids.includes(id)) return '\0' + id
    },
    load(id) {
      if (!id.startsWith('\0') || !ids.includes(id.slice(1))) return
      const read = (name: string) => {
        const path = fileURLToPath(new URL('../' + name, import.meta.url))
        this.addWatchFile(path)
        return readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
      }
      if (id.endsWith('rx-template')) {
        const html = read('receituario.html')
        const image = html.match(/id="bg" src="(data:image\/png;base64,[\w+/=]+)"/)?.[1]
        const fields = html.match(/const fields = (\{[^;]+\});/)?.[1]
        if (!image || !fields) throw Error('Confira o modelo do receituário')
        return 'export const background=' + JSON.stringify(image) + ';export const fields=' + fields
      }
      const js = read('controlados.js')
      const slice = (start: string, end: string) => {
        const a = js.indexOf(start),
          b = js.indexOf(end, a + 1)
        if (a < 0 || b < 0) throw Error('Revisar catálogo de controlados em ' + start)
        return js.slice(a, b)
      }
      return [
        slice('const TYPE =', 'const $ ='),
        slice('const normalize =', 'const div ='),
        slice('const exceptionFor =', 'function buildLegend'),
        slice('function matchesEdition', '\n  }') + '\n  }',
        'const data=' + JSON.stringify(JSON.parse(read('controlados-dados.json'))) + ';',
        'if(!matchesEdition(data))throw Error("Confira a edição do catálogo.");',
        'export {data,TYPE,normalize,recipeFor,exceptionFor,RECIPE_OVERRIDES,matchesEdition}',
      ].join('\n')
    },
  }
}
