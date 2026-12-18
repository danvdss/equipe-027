import { catalog, type Exam } from './catalog'

const aliases: Record<string, string[]> = {
  HbA1c: ['glicada', 'a1c'],
  Cr: ['creat'],
  TG: ['trig', 'triglicerides'],
  T4L: ['t4 livre'],
  TGO: ['ast', 'tgo/ast'],
  TGP: ['alt', 'tgp/alt'],
  'Vitamina D (25-OH)': ['vitamina d', '25 oh vitamina d'],
  EAS: ['urina tipo 1', 'urina rotina'],
  EPF: ['parasitologico'],
  Hemograma: ['hemograma completo'],
  Folato: ['acido folico'],
}
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
function near(a: string, b: string): boolean {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false
  if (a.length > b.length) return near(b, a)
  if (a.length === b.length) {
    const mismatch = [...a].findIndex((letter, i) => letter !== b[i])
    if (
      mismatch >= 0 &&
      a[mismatch] === b[mismatch + 1] &&
      a[mismatch + 1] === b[mismatch] &&
      a.slice(mismatch + 2) === b.slice(mismatch + 2)
    )
      return true
  }
  let i = 0,
    j = 0,
    differences = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++
      j++
      continue
    }
    if (++differences > 1) return false
    if (a.length === b.length) i++
    j++
  }
  return differences + b.length - j + a.length - i <= 1
}
function index(entries: readonly Exam[]) {
  return entries.map((entry) => {
    const terms = [entry.title, entry.key, ...(aliases[entry.key] || [])].map(normalize)
    return {
      exam: entry,
      terms,
      words: terms.flatMap((term) => term.split(/[^\p{L}\p{N}]+/u)).filter(Boolean),
      category: normalize(entry.group),
    }
  })
}
// O atalho inicia uma sequência e nunca representa um resultado individual.
export const searchableExams: readonly Exam[] = [
  ...catalog,
  { key: 'EAS', title: 'Sumário de urina', group: 'Urina', unit: '' },
  { key: 'EPF', title: 'Parasitológico de fezes', group: 'Fezes', unit: '' },
  { key: 'Hemograma', title: 'Hemograma completo', group: 'Hematologia', unit: '' },
]
const entries = index([...searchableExams])
type Usage = Readonly<Record<string, number>>
interface Hit {
  entry: Exam
  rank: number
}
function search(query: string, usage: Usage): Hit[] {
  const q = normalize(query)
  if (!q) return []
  const hits: Hit[] = []
  for (const entry of entries) {
    const { terms, words, category } = entry
    let rank
    if (q === terms[0]) rank = 0
    else if (terms.includes(q)) rank = 1
    else if (terms.some((t) => t.startsWith(q)) || words.some((w) => w.startsWith(q))) rank = 2
    else if (q.length > 2 && terms.some((t) => t.includes(q))) rank = 3
    else if (q.length > 2 && category.includes(q)) rank = 4
    else if (words.some((w) => near(q, w))) rank = 5
    else continue
    hits.push({ entry: entry.exam, rank })
  }
  return hits.sort(
    (a, b) =>
      a.rank - b.rank ||
      (usage[b.entry.key] || 0) - (usage[a.entry.key] || 0) ||
      a.entry.title.localeCompare(b.entry.title, 'pt-BR'),
  )
}
export function searchExams(query: string, usage: Usage = {}): Exam[] {
  return search(query, usage).map((hit) => hit.entry)
}

interface Parsed {
  hits: Exam[]
  ambiguous: boolean
  value?: string
}
function candidates(matches: Hit[]): Parsed {
  return {
    hits: matches.map((hit) => hit.entry),
    ambiguous: matches.length > 1 && matches[0]?.rank === matches[1]?.rank,
  }
}

export function parseExam(query: string, usage: Usage = {}): Parsed {
  const text = query.trim()
  const direct = search(text, usage)
  if (direct.some((hit) => hit.rank < 2)) return candidates(direct)
  // Preferir o nome exato mais longo, preservando números no nome do exame.
  for (const space of [...text.matchAll(/\s+/g)].reverse()) {
    const head = text.slice(0, space.index)
    const hits = search(head, usage).filter((hit) => hit.rank < 2)
    if (!hits.length) continue
    if (direct.some((hit) => hit.rank <= 2)) break
    return { ...candidates(hits), value: text.slice(space.index + space[0].length) }
  }
  return candidates(direct)
}

export function splitResult(exam: Exam, text: string) {
  const match = text.match(
    /^([<>≤≥]=?\s*)?([+-]?\d+(?:[.,]\d+)?)(?:\s*(%|[\p{L}µμ/][\p{L}\dµμ/%^.²³,-]*))?$/u,
  )
  if (!match) return { value: text, unit: '', structured: true, conflict: false }
  const unit = match[3] || exam.unit
  const conflict = Boolean(exam.unit && unit !== exam.unit)
  return { value: (match[1] || '') + match[2], unit, structured: conflict, conflict }
}
