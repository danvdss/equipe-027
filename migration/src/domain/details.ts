export type Details = Record<string, string>

export const organisms = [
  ['giardia', 'Giardia duodenalis (G. lamblia)'],
  ['histolytica', 'Entamoeba histolytica/dispar'],
  ['coli', 'Entamoeba coli'],
  ['nana', 'Endolimax nana'],
  ['iodamoeba', 'Iodamoeba bütschlii'],
  ['blastocystis', 'Blastocystis spp.'],
] as const
export const urineFields = [
  ['color', 'Cor', ['Amarelo-claro', 'Amarelo', 'Amarelo-escuro']],
  ['appearance', 'Aspecto', ['Límpido', 'Ligeiramente turvo', 'Turvo']],
  ['density', 'Densidade', []],
  ['ph', 'pH', []],
  ['protein', 'Proteínas', ['Ausente', 'Traços', '+', '++', '+++']],
  ['glucose', 'Glicose', ['Ausente', 'Traços', '+', '++', '+++']],
  ['ketones', 'Corpos cetônicos', ['Ausente', 'Traços', '+', '++', '+++']],
  ['blood', 'Sangue / hemoglobina', ['Ausente', 'Traços', '+', '++', '+++']],
  ['nitrite', 'Nitrito', ['Negativo', 'Positivo']],
  ['esterase', 'Esterase leucocitária', ['Negativa', 'Traços', '+', '++', '+++']],
  ['bilirubin', 'Bilirrubina', ['Ausente', 'Presente']],
  ['urobilinogen', 'Urobilinogênio', []],
  ['leukocytes', 'Leucócitos / piócitos (valor e unidade)', []],
  ['rbc', 'Hemácias (valor e unidade)', []],
  ['epithelial', 'Células epiteliais', ['Raras', 'Algumas', 'Numerosas']],
  ['bacteria', 'Bactérias', ['Ausentes', 'Raras', 'Algumas', 'Numerosas']],
  ['mucus', 'Muco', ['Ausente', 'Presente']],
  ['crystals', 'Cristais (tipo e quantidade)', []],
  ['casts', 'Cilindros (tipo e quantidade)', []],
  ['yeast', 'Leveduras', ['Ausentes', 'Presentes']],
] as const

export type DetailGroup = 'EAS' | 'EPF'

const detailPrefixes: Record<DetailGroup, string> = { EAS: 'urine', EPF: 'epf' }

function collectionPrefix(group: DetailGroup, index: number) {
  const base = detailPrefixes[group]
  return base + (index === 0 ? '' : String(index + 1))
}

function belongsToCollection(key: string, prefix: string) {
  return key.startsWith(prefix) && !/^\d/.test(key.slice(prefix.length))
}

export function collectionIndexes(fields: Details, group: DetailGroup): number[] {
  const base = detailPrefixes[group]
  const indexes = new Set<number>([0])
  const matcher = new RegExp('^' + base + '(\\d+)(?=[A-Z_]|$)')
  for (const key of Object.keys(fields)) {
    const ordinal = Number(key.match(matcher)?.[1])
    if (Number.isSafeInteger(ordinal) && ordinal >= 2) indexes.add(ordinal - 1)
  }
  return [...indexes].sort((a, b) => a - b)
}

function hasCollectionData(fields: Details, prefix: string) {
  return Object.entries(fields).some(
    ([key, value]) =>
      belongsToCollection(key, prefix) && key !== prefix + 'Added' && !!value?.trim(),
  )
}

function validateCollectionDates(fields: Details, group: DetailGroup) {
  const seen = new Set<string>()
  for (const index of collectionIndexes(fields, group)) {
    const prefix = collectionPrefix(group, index)
    if (!hasCollectionData(fields, prefix)) continue
    const ownDate = fields[prefix + 'Date']?.trim() ?? ''
    if (index > 0)
      if (!ownDate)
        throw new Error('Informe uma data própria para a coleta adicional de ' + group + '.')
    const date = ownDate || fields.date?.trim() || ''
    if (date && seen.has(date))
      throw new Error('Informe datas distintas para as coletas de ' + group + '.')
    if (date) seen.add(date)
  }
}

// Transcrição literal dos campos do laudo. O trim serve apenas para testar presença.
export function composeDetails(fields: Details, partial = false): string[] {
  const has = (key: string) => !!fields[key]?.trim()
  const result: string[] = []

  if (!partial) {
    validateCollectionDates(fields, 'EPF')
    validateCollectionDates(fields, 'EAS')
  }

  function append(
    label: 'EPF' | 'EAS',
    values: string[],
    date: string,
    metadata: string[],
    missing: string,
  ) {
    if (!values.length) {
      if (!has(date) && !metadata.length) return
      if (!partial) throw new Error(missing)
    }
    if (fields[date] && fields[date] !== fields.date)
      metadata.unshift('coleta ' + fields[date].split('-').reverse().join('/'))
    const suffix = metadata.length ? ' (' + metadata.join('; ') + ')' : ''
    result.push(label + suffix + ': ' + values.join('; '))
  }

  for (const index of collectionIndexes(fields, 'EPF')) {
    const prefix = collectionPrefix('EPF', index)
    const found = organisms.filter(([key]) => has(prefix + '_' + key))
    const hasFindings = found.length > 0 || has(prefix + 'Other')

    if (!partial) {
      if (fields[prefix + 'Status'] === 'Não encontrados na amostra examinada' && hasFindings)
        throw new Error('O EPF registra resultado negativo e achados presentes. Confira o laudo.')
      if (fields[prefix + 'Status'] === 'Achados presentes' && !hasFindings)
        throw new Error('Descreva ao menos um achado presente no EPF.')
    }

    const epf: string[] = []
    if (has(prefix + 'Status')) epf.push(fields[prefix + 'Status'])
    for (const [key, name] of found) epf.push(name + ': ' + fields[prefix + '_' + key])
    if (has(prefix + 'Other')) epf.push('Outros achados: ' + fields[prefix + 'Other'])
    if (has(prefix + 'Notes')) epf.push('Observações: ' + fields[prefix + 'Notes'])
    const meta: string[] = []
    if (has(prefix + 'Method')) meta.push('método: ' + fields[prefix + 'Method'])
    if (has(prefix + 'Samples')) meta.push('amostra(s): ' + fields[prefix + 'Samples'])
    append('EPF', epf, prefix + 'Date', meta, 'Preencha o resultado ou algum achado do EPF.')
  }

  for (const index of collectionIndexes(fields, 'EAS')) {
    const prefix = collectionPrefix('EAS', index)
    const urine = urineFields
      .filter(([key]) => has(prefix + '_' + key))
      .map(
        ([key, label]) =>
          label.replace(' (valor e unidade)', '') + ': ' + fields[prefix + '_' + key],
      )
    if (has(prefix + 'Notes')) urine.push('Observações: ' + fields[prefix + 'Notes'])
    append(
      'EAS',
      urine,
      prefix + 'Date',
      has(prefix + 'Method') ? [fields[prefix + 'Method']] : [],
      'Preencha ao menos um resultado do sumário de urina.',
    )
  }
  return result
}
