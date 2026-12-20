// Cadastro ilustrativo transcrito de enhancements.js. A comparação exige confirmação do laudo.
type Reference = {
  label: string
  unit: string
  low: number
  high: number
  source: string
  url: string
  note: string
}
export const definitions: Record<string, Reference> = {
  Glic: {
    label: 'Glicemia de jejum',
    unit: 'mg/dL',
    low: 70,
    high: 99,
    source: 'Sociedade Brasileira de Diabetes',
    url: 'https://diretriz.diabetes.org.br/',
    note: 'Confirme o jejum e confira os limites no laudo.',
  },
  HbA1c: {
    label: 'Hemoglobina glicada',
    unit: '%',
    low: 0,
    high: 5.6,
    source: 'Sociedade Brasileira de Diabetes',
    url: 'https://diretriz.diabetes.org.br/',
    note: 'Confira a faixa do laudo. Metas de tratamento são individualizadas.',
  },
  Na: {
    label: 'Sódio',
    unit: 'mmol/L',
    low: 135,
    high: 145,
    source: 'MedlinePlus',
    url: 'https://medlineplus.gov/lab-tests/sodium-blood-test/',
    note: 'Faixa inicial ilustrativa. Confira os limites do laboratório.',
  },
  K: {
    label: 'Potássio',
    unit: 'mmol/L',
    low: 3.5,
    high: 5.0,
    source: 'National Kidney Foundation',
    url: 'https://www.kidney.org/kidney-topics/potassium',
    note: 'Faixa inicial ilustrativa. Confira os limites do laboratório.',
  },
  Cr: {
    label: 'Creatinina',
    unit: 'mg/dL',
    low: 0.6,
    high: 1.3,
    source: 'Sociedade Brasileira de Nefrologia',
    url: 'https://sbn.org.br/',
    note: 'Limites dependem do metodo, sexo, idade e massa muscular. Transcreva o intervalo do laudo.',
  },
  'TFG/eTFG': {
    label: 'Taxa de filtração glomerular estimada',
    unit: 'mL/min/1,73m2',
    low: 60,
    high: 120,
    source: 'KDIGO',
    url: 'https://kdigo.org/guidelines/ckd-evaluation-and-management/',
    note: 'Interpretacao requer contexto clinico, idade, persistencia e albuminuria; nao diagnosticar DRC por resultado isolado.',
  },
  CT: {
    label: 'Colesterol total',
    unit: 'mg/dL',
    low: 0,
    high: 190,
    source: 'Sociedade Brasileira de Cardiologia',
    url: 'https://www.portal.cardiol.br/diretrizes',
    note: 'Alvos dependem de risco cardiovascular e condicao clinica; nao usar faixa universal.',
  },
  HDL: {
    label: 'Colesterol HDL',
    unit: 'mg/dL',
    low: 40,
    high: 100,
    source: 'Sociedade Brasileira de Cardiologia',
    url: 'https://www.portal.cardiol.br/diretrizes',
    note: 'Interpretar com perfil de risco e contexto clinico.',
  },
  LDL: {
    label: 'Colesterol LDL',
    unit: 'mg/dL',
    low: 0,
    high: 130,
    source: 'Sociedade Brasileira de Cardiologia',
    url: 'https://www.portal.cardiol.br/diretrizes',
    note: 'Metas individualizadas conforme estratificacao de risco; nao presumir meta.',
  },
  TG: {
    label: 'Triglicerídeos',
    unit: 'mg/dL',
    low: 0,
    high: 150,
    source: 'Sociedade Brasileira de Cardiologia',
    url: 'https://www.portal.cardiol.br/diretrizes',
    note: 'Jejum e contexto podem modificar interpretacao; confira o laudo.',
  },
  Hb: {
    label: 'Hemoglobina',
    unit: 'g/dL',
    low: 12,
    high: 17.5,
    source: 'Organizacao Mundial da Saude',
    url: 'https://www.who.int/',
    note: 'Intervalos dependem de idade, sexo, gestacao e outras condicoes; transcreva o laudo.',
  },
  Leuco: {
    label: 'Leucócitos',
    unit: '/mm3',
    low: 4000,
    high: 11000,
    source: 'MedlinePlus',
    url: 'https://medlineplus.gov/lab-tests/complete-blood-count-cbc/',
    note: 'Unidades e limites variam; confira o hemograma original.',
  },
  Plaq: {
    label: 'Plaquetas',
    unit: '/mm3',
    low: 150000,
    high: 450000,
    source: 'MedlinePlus',
    url: 'https://medlineplus.gov/lab-tests/complete-blood-count-cbc/',
    note: 'Unidades e limites variam; confira o hemograma original.',
  },
}
export function initialRange(key: string) {
  const ref = definitions[key]
  return {
    low: String(ref?.low ?? ''),
    high: String(ref?.high ?? ''),
    unit: ref?.unit ?? '',
    confirmed: false,
    source: '',
    context: '',
  }
}
export type Range = ReturnType<typeof initialRange>
export type Supplement = { kind: string; date: string; report: string }
export type Panel = {
  units: boolean
  fasting: boolean
  ranges: Record<string, Range>
  reports: Supplement[]
  extra: string
}
export const blankPanel = (): Panel => ({
  units: false,
  fasting: false,
  ranges: {},
  reports: [],
  extra: '',
})
export const hasPanel = (panel: Panel) =>
  !!(
    panel.units ||
    panel.fasting ||
    panel.extra ||
    panel.reports.length ||
    Object.keys(panel.ranges).length
  )
function number(text: string) {
  const value = text.trim().replace(',', '.')
  return /^-?\d+(\.\d+)?$/.test(value) && Number.isFinite(Number(value)) ? Number(value) : null
}
export function compareRange(panel: Panel, key: string, result: string, unit: string) {
  const range = panel.ranges[key] ?? initialRange(key)
  const low = number(range.low),
    high = number(range.high),
    value = number(result)
  const valid = !!range.unit.trim() && low !== null && high !== null && low < high
  const pending = (message: string) => ({
    valid,
    state: result.trim() ? 'unchecked' : 'empty',
    message,
    position: null,
  })
  if (!result.trim()) return pending('Aguardando resultado')
  if (unit.trim() && unit.trim() !== range.unit.trim())
    return pending('Unidade do resultado difere da unidade da faixa')
  if (!range.unit.trim() || !panel.units) return pending('Confira a unidade no laudo')
  if (!valid || !range.confirmed) return pending('Confira a faixa no laudo')
  if (key === 'Glic' && !panel.fasting) return pending('Jejum sem confirmação')
  if (value === null) return pending('Sem comparação numérica')
  const within = value >= low && value <= high
  return {
    valid,
    state: within ? 'within' : 'alerts',
    message: within ? 'Dentro da faixa' : value < low ? 'Abaixo da faixa' : 'Acima da faixa',
    position: Math.max(0, Math.min(100, 20 + (60 * (value - low)) / (high - low))),
  }
}
