import type { ClinicalKind } from './index'

// A ordem das opções acompanha o formulário original de app.js.
export const generalState = [
  'Bom estado geral',
  'Regular estado geral',
  'Sem alterações relevantes',
  'Consciente',
  'Orientado',
  'Comunicativo',
  'Deambulando',
  'Restrito ao leito',
  'Sem queixas no momento',
  'Queixa principal',
]
export const evaluation = [
  'Sem alterações',
  'Estado geral preservado',
  'Alimentação preservada',
  'Hidratação preservada',
  'Eliminações presentes',
  'Sono preservado',
  'Sem intercorrências',
  'Refere queixas',
  'Apresenta queixa',
]
export const generalActionGroups: [string, string[]][] = [
  ['Procedimentos e ações realizados', ['Medicação administrada']],
  ['Solicitações e encaminhamentos', ['Exames solicitados', 'Encaminhamento realizado']],
  [
    'Orientações realizadas',
    [
      'Orientações realizadas',
      'Orientação sobre o plano de cuidado pactuado',
      'Orientação sobre como acessar o serviço de referência',
      'Adesão ao tratamento orientada',
      'Orientação sobre alimentação',
      'Orientação sobre atividade física',
      'Orientação sobre uso correto das medicações',
      'Orientação sobre sinais de alerta',
    ],
  ],
  ['Planejamento e acompanhamento', ['Retorno orientado', 'Acompanhamento mantido']],
]
export const medsHas = [
  'Aferição de pressão arterial realizada',
  'Registro de pressão arterial apresentado e revisado',
  'Uso regular das medicações orientado',
  'Uso correto das medicações orientado',
  'Adesão ao tratamento reforçada',
  'Necessidade de avaliação médica sinalizada',
]
export const medsDm = [
  'Glicemia capilar aferida',
  'Avaliação dos pés realizada',
  'Registro de glicemias apresentado e revisado',
  'Uso correto das medicações orientado',
  'Adesão ao tratamento reforçada',
  'Tratamento mantido conforme prescrição',
  'Necessidade de avaliação médica sinalizada',
]
export const guideHas = [
  'Redução do consumo de sal',
  'Alimentação saudável',
  'Atividade física',
  'Controle da pressão arterial',
  'Técnica de aferição da pressão arterial em casa',
  'Registro das medidas de pressão para a próxima avaliação',
  'Acompanhamento regular',
  'Sinais de alerta',
  'Não interromper medicação sem orientação profissional',
]
export const guideDm = [
  'Alimentação saudável',
  'Controle glicêmico',
  'Atividade física',
  'Monitorização da glicemia',
  'Uso do glicosímetro e registro das medidas',
  'Dificuldades no uso dos insumos para monitorização',
  'Uso correto das medicações',
  'Cuidados com os pés',
  'Inspeção dos pés',
  'Hidratação da pele',
  'Sinais de hipoglicemia',
  'Sinais de hiperglicemia',
  'Acompanhamento regular',
  'Não interromper medicação sem orientação profissional',
]
export const examsHas = [
  'Hemograma',
  'Glicemia',
  'HbA1c',
  'Creatinina',
  'Ureia',
  'Perfil lipídico',
  'Sódio',
  'Potássio',
  'TGO',
  'TGP',
  'EAS',
]
export const examsDm = [
  'Glicemia',
  'HbA1c',
  'Hemograma',
  'Creatinina',
  'Ureia',
  'TFG/eTFG',
  'Perfil lipídico',
  'TGO',
  'TGP',
  'EAS',
]
export const returns = [
  'Retorno orientado',
  'Acompanhamento mantido',
  'Reavaliação orientada',
  'Encaminhamento realizado',
]

export function clinicalCatalog(kind: ClinicalKind) {
  if (kind === 'general')
    return { actions: generalActionGroups.flatMap(([, actions]) => actions), guides: [], exams: [] }
  function merge(has: readonly string[], dm: readonly string[]) {
    return [...new Set([...(kind === 'dm' ? [] : has), ...(kind === 'has' ? [] : dm)])]
  }
  return {
    actions: merge(medsHas, medsDm),
    guides: merge(guideHas, guideDm),
    exams: merge(examsHas, examsDm),
  }
}
