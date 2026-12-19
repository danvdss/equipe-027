import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'

type Source = { table: string; months: [number, number]; sha256_extracted_rows: string }
export function growthAssets(): Plugin {
  const id = 'virtual:growth'
  return {
    name: 'growth-reference',
    resolveId(key) {
      if (key === id) return '\0' + id
    },
    load(key) {
      if (key !== '\0' + id) return
      const read = (name: string) => {
        const path = fileURLToPath(new URL('../' + name, import.meta.url))
        this.addWatchFile(path)
        return readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
      }
      const raw = read('growth-data.js').match(
        /const GrowthReference = Object\.freeze\((\{.*\})\);/,
      )
      if (!raw) throw Error('Referência de crescimento ausente')
      const tables: Record<string, number[][]> = JSON.parse(raw[1])
      const sources: Source[] = JSON.parse(read('growth-sources.json'))
      if (new Set(sources.map((s) => s.table)).size !== 18 || Object.keys(tables).length !== 18)
        throw Error('Confira o inventário de curvas')
      for (const s of sources) {
        const rows = tables[s.table]
        if (
          !rows ||
          rows.length !== s.months[1] - s.months[0] + 1 ||
          rows.some((r, i) => r.length !== 8 || r[0] !== s.months[0] + i) ||
          createHash('sha256').update(JSON.stringify(rows)).digest('hex') !==
            s.sha256_extracted_rows
        )
          throw Error('Divergência na referência ' + s.table)
      }
      const source = read('growth.js')
      const start = source.indexOf('const DAYS_PER_MONTH='),
        end = source.indexOf('function svg(')
      if (start < 0 || end <= start) throw Error('Revisar funções de crescimento')
      const rules = source.slice(start, end)
      if (/\b(document|window|eval|fetch)\b/.test(rules))
        throw Error('Modelo de crescimento deve ser local')
      return (
        'const GrowthReference=' +
        JSON.stringify(tables) +
        ';\n' +
        rules +
        '\nexport {model,rows,pointIssue,types,fmt}'
      )
    },
  }
}
