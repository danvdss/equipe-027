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

// Transcrição literal dos campos do laudo. O trim serve apenas para testar presença.
export function composeDetails(fields: Details, partial = false): string[] {
  const has = (key: string) => !!fields[key]?.trim()
  const result: string[] = []
  const found = organisms.filter(([key]) => has('epf_' + key))
  const hasFindings = found.length > 0 || has('epfOther')

  if (!partial) {
    if (fields.epfStatus === 'Não encontrados na amostra examinada' && hasFindings)
      throw new Error('O EPF registra resultado negativo e achados presentes. Confira o laudo.')
    if (fields.epfStatus === 'Achados presentes' && !hasFindings)
      throw new Error('Descreva ao menos um achado presente no EPF.')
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

  const epf: string[] = []
  if (has('epfStatus')) epf.push(fields.epfStatus)
  for (const [key, name] of found) epf.push(name + ': ' + fields['epf_' + key])
  if (has('epfOther')) epf.push('Outros achados: ' + fields.epfOther)
  if (has('epfNotes')) epf.push('Observações: ' + fields.epfNotes)
  const meta: string[] = []
  if (has('epfMethod')) meta.push('método: ' + fields.epfMethod)
  if (has('epfSamples')) meta.push('amostra(s): ' + fields.epfSamples)
  append('EPF', epf, 'epfDate', meta, 'Preencha o resultado ou algum achado do EPF.')

  const urine = urineFields
    .filter(([key]) => has('urine_' + key))
    .map(([key, label]) => label.replace(' (valor e unidade)', '') + ': ' + fields['urine_' + key])
  if (has('urineNotes')) urine.push('Observações: ' + fields.urineNotes)
  append(
    'EAS',
    urine,
    'urineDate',
    has('urineMethod') ? [fields.urineMethod] : [],
    'Preencha ao menos um resultado do sumário de urina.',
  )
  return result
}
