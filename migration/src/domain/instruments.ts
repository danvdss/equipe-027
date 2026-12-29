// Catálogo reproduzido do cliente anterior. Nenhum item de questionário é incorporado.
export const instruments: Record<string, [string, string]> = {
  'M-CHAT-R/F': [
    'Rastreio do desenvolvimento · M-CHAT-R/F',
    'https://www.mchatscreen.com/mchat-rf/',
  ],
  COPM: ['Prioridades, desempenho e satisfação ocupacional', 'https://www.thecopm.ca/about/'],
  Katz: [
    'Atividades básicas de vida diária · Classificação externa A a G ou Outro',
    'https://bvsms.saude.gov.br/bvs/publicacoes/envelhecimento_saude_pessoa_idosa_n19.pdf',
  ],
  'Lawton e Brody': [
    'Lawton e Brody · Freitas e Miranda · Total de 9 a 27 pontos',
    'https://bvsms.saude.gov.br/bvs/publicacoes/envelhecimento_saude_pessoa_idosa_n19.pdf',
  ],
  'PEDI-CAT': [
    'Desempenho funcional pediátrico · Pearson (EUA)',
    'https://www.pearsonassessments.com/store/usd/p/100002037.html',
  ],
  'Perfil Sensorial 2': [
    'Edição brasileira · Pearson Clinical Brasil, 2017 · Referência internacional em inglês',
    'https://www.pearsonassessments.com/en-us/Store/Professional-Assessments/Motor-Sensory/Sensory-Profile-2/p/100000822',
  ],
  MoCA: [
    'Rastreio cognitivo · MoCA Cognition',
    'https://www.mocacognition.com/moca-tools/moca-paper-tests',
  ],
  Outro: ['Instrumento ou método informado', ''],
}
export const katzClasses = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'Outro']
export const totals: Record<string, Record<string, [number, number]>> = {
  'Lawton e Brody': { 'Freitas e Miranda': [9, 27] },
  MoCA: { '30 pontos': [0, 30], '22 pontos': [0, 22], '15 pontos': [0, 15] },
}
type Question = { id: string; options: { value: string | number; points: number }[] }
type Spec = { permissionVerified: boolean; version: string; items: Question[] }
export function scoreQuestionnaire(
  spec: Spec | null,
  answers: Record<string, string | number | null>,
) {
  if (
    !spec?.permissionVerified ||
    !spec.version.trim() ||
    !Array.isArray(spec.items) ||
    !spec.items.length ||
    new Set(spec.items.map((i) => i.id)).size !== spec.items.length
  )
    return { state: 'unavailable', score: null }
  let total = 0,
    answered = 0
  const missing: string[] = [],
    invalid: string[] = []
  for (const item of spec.items) {
    const answer = answers[item.id]
    if (answer == null || answer === '') {
      missing.push(item.id)
      continue
    }
    const option = item.options.find((x) => x.value === answer)
    if (!option || !Number.isFinite(option.points)) {
      invalid.push(item.id)
      continue
    }
    answered++
    total += option.points
  }
  return {
    state: invalid.length ? 'invalid' : missing.length ? 'partial' : 'complete',
    answered,
    required: spec.items.length,
    missing,
    invalid,
    score: missing.length || invalid.length ? null : total,
  }
}
