import edition from '../../../controlados-dados.json'
export type Entry = { n: string; l: string; s?: string; i: number }
type Edition = {
  registros: Entry[]
  norma: string
  total: number
  publicacao: string
  fonte: string
  paginaAnvisa: string
  adendos: Record<string, string>
  contagens: Record<string, number>
}
export const TYPE: Record<string, { title: string; subtitle: string; legend: string }> =
  Object.freeze({
    a: {
      title: 'Notificação A · amarela',
      subtitle: 'Regra geral das listas A1, A2 e A3',
      legend: 'Notificação de Receita A',
    },
    b: {
      title: 'Notificação B · azul',
      subtitle: 'Regra geral da lista B1',
      legend: 'Notificação de Receita B',
    },
    b2: {
      title: 'Notificação B2 · azul',
      subtitle: 'Regra geral da lista B2',
      legend: 'Notificação de Receita B2',
    },
    rce: {
      title: 'Controle Especial · 2 vias',
      subtitle: 'Receita de Controle Especial (branca)',
      legend: 'Receita de Controle Especial',
    },
    especial: {
      title: 'Notificação Especial',
      subtitle: 'Regras específicas das listas C2 e C3',
      legend: 'Notificação de Receita Especial',
    },
    simples: {
      title: 'Receita sem retenção',
      subtitle: 'D1 ou adendo específico de outra lista',
      legend: 'Receita médica sem retenção',
    },
    controle: {
      title: 'Controle químico / MJSP',
      subtitle: 'Controle de insumos químicos, não receita médica',
      legend: 'Controle do Ministério da Justiça',
    },
    proscrito: {
      title: 'Uso proscrito no Brasil',
      subtitle: 'Não corresponde a receita de dispensação',
      legend: 'Substâncias de uso proscrito',
    },
  })

const GROUPS: Record<string, string> = {
  A1: 'a',
  A2: 'a',
  A3: 'a',
  B1: 'b',
  B2: 'b2',
  C1: 'rce',
  C2: 'especial',
  C3: 'especial',
  C5: 'rce',
  D1: 'simples',
  D2: 'controle',
  E: 'proscrito',
  F1: 'proscrito',
  F2: 'proscrito',
  F3: 'proscrito',
  F4: 'proscrito',
}
export const RECIPE_OVERRIDES: Readonly<Record<string, string>> = Object.freeze({
  'B1|fenobarbital': 'rce',
  'B1|metilfenobarbital (prominal)': 'rce',
  'B1|barbital': 'rce',
  'B1|barbexaclona': 'rce',
  'B1|perampanel': 'rce',
  'B1|carisoprodol': 'simples',
  'C1|loperamida': 'simples',
})
const EXCEPTIONS: Record<string, string> = {
  'A1|difenoxilato':
    'Adendo 2 (A1): determinadas preparações com até 2,5 mg por unidade e associação específica com atropina utilizam Receita de Controle Especial em duas vias.',
  'A1|opio':
    'Adendo 3 (A1): certas preparações com até 5 mg de morfina anidra por mL utilizam Receita de Controle Especial em duas vias.',
  'A1|oxicodona':
    'Adendo 5 (A1): comprimidos de liberação controlada com até 40 mg por unidade ficam sujeitos a Receita de Controle Especial em duas vias.',
  'A1|buprenorfina':
    'Adendo 8 (A1): determinadas apresentações transdérmicas em matriz adesiva usam Receita de Controle Especial em duas vias.',
  'A2|acetildiidrocodeina':
    'Adendo 2 (A2): certas apresentações com limites de dose e concentração usam Receita de Controle Especial em duas vias.',
  'A2|codeina':
    'Adendo 2 (A2): certas apresentações com limites de dose e concentração usam Receita de Controle Especial em duas vias.',
  'A2|diidrocodeina':
    'Adendo 2 (A2): certas apresentações com limites de dose e concentração usam Receita de Controle Especial em duas vias.',
  'A2|etilmorfina':
    'Adendo 2 (A2): certas apresentações com limites de dose e concentração usam Receita de Controle Especial em duas vias.',
  'A2|folcodina':
    'Adendo 2 (A2): certas apresentações com limites de dose e concentração usam Receita de Controle Especial em duas vias.',
  'A2|nicodicodina':
    'Adendo 2 (A2): certas apresentações com limites de dose e concentração usam Receita de Controle Especial em duas vias.',
  'A2|norcodeina':
    'Adendo 2 (A2): certas apresentações com limites de dose e concentração usam Receita de Controle Especial em duas vias.',
  'A2|tramadol':
    'Adendo 3 (A2): determinadas preparações com até 100 mg por unidade posológica usam Receita de Controle Especial em duas vias.',
  'A2|dextropropoxifeno':
    'Adendo 4 (A2): certas preparações dentro dos limites de dose e concentração usam Receita de Controle Especial em duas vias.',
  'A2|nalbufina':
    'Adendo 5 (A2): preparações com até 10 mg de cloridrato de nalbufina por unidade usam Receita de Controle Especial em duas vias.',
  'A2|propiram':
    'Adendo 6 (A2): preparações com até 100 mg por unidade e associação com metilcelulose podem utilizar Receita de Controle Especial em duas vias.',
  'A3|dronabinol':
    'Adendo 6 (A3): a regra para dronabinol limita-se à substância sintética em condições específicas. Há regras próprias para produtos de Cannabis.',
  'B1|fenobarbital':
    'Adendo 2 (B1): medicamentos contendo fenobarbital ficam sujeitos à Receita de Controle Especial em duas vias.',
  'B1|metilfenobarbital (prominal)':
    'Adendo 2 (B1): medicamentos contendo metilfenobarbital ficam sujeitos à Receita de Controle Especial em duas vias.',
  'B1|barbital':
    'Adendo 2 (B1): medicamentos contendo barbital ficam sujeitos à Receita de Controle Especial em duas vias.',
  'B1|barbexaclona':
    'Adendo 2 (B1): medicamentos contendo barbexaclona ficam sujeitos à Receita de Controle Especial em duas vias.',
  'B1|perampanel':
    'Adendo 9 (B1): medicamentos contendo perampanel ficam sujeitos à Receita de Controle Especial em duas vias.',
  'B1|carisoprodol':
    'Adendo 16 (B1): medicamentos contendo carisoprodol são vendidos sob prescrição SEM retenção da receita.',
  'B1|cetamina':
    'Adendo 14 (B1): dispensação e uso de medicamentos contendo cetamina são permitidos somente em estabelecimentos de saúde.',
  'B1|escetamina':
    'Adendos 14 e 15 (B1): dispensação e uso apenas em estabelecimentos de saúde, com monitoramento quando aplicável.',
  'C1|loperamida':
    'Adendo 2 (C1): medicamentos à base de loperamida são vendidos sob prescrição SEM retenção da receita.',
  'C1|misoprostol':
    'Adendo 4 (C1): compra e uso permitidos somente em estabelecimentos hospitalares cadastrados para esse fim.',
  'C1|tetracaina':
    'Adendo 5 (C1): o receituário varia conforme a apresentação e a via de uso (odontológico, otorrinolaringológico e oftalmológico).',
  'C1|benzidamina':
    'Adendo 7 (C1): determinadas formas farmacêuticas são excluídas dos controles desta Portaria.',
  'C1|canabidiol (cbd)':
    'Adendo 13 (C1): controle nominal referente ao canabidiol sintético, em condições especificadas. Produtos de Cannabis têm regras próprias.',
  'E|cannabis sativa l.':
    'Adendos 13–17 (E): há exceções específicas para determinados vegetais, produtos regularizados, medicamentos e atividades autorizadas.',
}
const GENERAL_ALERTS: Record<string, string> = {
  C2: 'Adendo 2 (C2): apresentações medicamentosas de uso tópico seguem prescrição sem retenção de receita.',
  C5: 'Adendo 2 (C5): apresentações medicamentosas de uso tópico seguem prescrição sem retenção de receita.',
  C3: 'Adendo 4 (C3): lenalidomida e pomalidomida têm requisitos próprios de controle e dispensação.',
  F2: 'Além dos nomes indexados, a lista F2 inclui classes estruturais de canabinoides, catinonas sintéticas e feniletilaminas.',
}
export const normalize = (value: string) =>
  String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
export const exceptionFor = (record: Entry) => {
  const key = record.l + '|' + normalize(record.n)
  return EXCEPTIONS[key] || GENERAL_ALERTS[record.l] || ''
}
export const recipeFor = (record: Entry) =>
  RECIPE_OVERRIDES[record.l + '|' + normalize(record.n)] || GROUPS[record.l] || 'controle'
export function matchesEdition(value: unknown): value is Edition {
  const data = value as Partial<Edition>
  if (
    data?.norma !== 'RDC Anvisa nº 1.036, de 9 de julho de 2026' ||
    data.publicacao !== '13/07/2026' ||
    data.paginaAnvisa !==
      'https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/controlados/lista-substancias' ||
    typeof data.fonte !== 'string' ||
    !data.fonte.startsWith(
      'https://anvisalegis-empresa.datalegis.net/action/ActionDatalegis.php?',
    ) ||
    !Array.isArray(data.registros) ||
    data.total !== 783 ||
    data.registros.length !== data.total
  )
    return false
  const counts: Record<string, number> = {
    A1: 94,
    A2: 13,
    A3: 14,
    B1: 95,
    B2: 8,
    C1: 213,
    C2: 5,
    C3: 3,
    C5: 31,
    D1: 35,
    D2: 13,
    E: 9,
    F1: 56,
    F2: 186,
    F3: 1,
    F4: 7,
  }
  if (Object.keys(data.contagens || {}).length !== Object.keys(counts).length) return false
  for (const [list, count] of Object.entries(counts)) {
    if (
      data.contagens?.[list] !== count ||
      typeof data.adendos?.[list] !== 'string' ||
      !data.adendos[list].trim()
    )
      return false
  }
  for (const row of data.registros) {
    if (
      typeof row?.n !== 'string' ||
      !row.n.trim() ||
      typeof row.l !== 'string' ||
      !Object.hasOwn(counts, row.l) ||
      --counts[row.l] < 0
    )
      return false
  }
  return true
}

if (!matchesEdition(edition)) throw Error('Confira a edição do catálogo.')
export const data: Edition = edition
