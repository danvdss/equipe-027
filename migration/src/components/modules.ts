import {
  Activity,
  Baby,
  Blocks,
  BookOpen,
  CalendarSync,
  ClipboardPen,
  Droplet,
  FilePenLine,
  HeartPulse,
  Microscope,
  ScanHeart,
  Syringe,
  TestTubes,
  Venus,
  type LucideIcon,
} from 'lucide-react'

export type Module = {
  name: string
  icon: LucideIcon
  keywords: string
  path?: string
}

export const laboratory = {
  name: 'Exames laboratoriais',
  icon: TestTubes,
  keywords:
    'QuickExam LAB laboratório resultados hemograma glicada EAS EPF ferritina vitaminas B12 transferrina',
  path: '/exames',
  description: 'Registre resultados por teclado e revise os laudos.',
  kind: 'lab',
} as const

export const activeModules = [
  {
    name: 'Evolução geral',
    icon: ClipboardPen,
    keywords: 'atendimento enfermagem sinais vitais anamnese curativo',
    path: '/geral',
    description: 'Organize o relato, os achados e as condutas.',
    kind: 'general',
  },
  laboratory,
  {
    name: 'Renovação',
    icon: CalendarSync,
    keywords: 'receitas medicamentos uso contínuo renovar MUC',
    path: '/renovacao',
    kind: 'renewal',
    description: 'Separe os pedidos, os medicamentos em uso e a decisão por item.',
  },
  {
    name: 'Hipertensão',
    icon: HeartPulse,
    keywords: 'HAS pressão arterial hipertenso',
    path: '/hipertensao',
    description: 'Acompanhamento da pressão arterial.',
    kind: 'has',
  },
  {
    name: 'Diabetes',
    icon: Droplet,
    keywords: 'DM glicemia diabético',
    path: '/diabetes',
    description: 'Acompanhamento da glicemia.',
    kind: 'dm',
  },
  {
    name: 'Hipertensão + Diabetes',
    icon: Activity,
    keywords: 'HAS DM acompanhamento conjunto',
    path: '/hipertensao-diabetes',
    description: 'Registro conjunto das duas condições.',
    kind: 'both',
  },
  {
    name: 'Pré-natal',
    icon: ScanHeart,
    keywords: 'gestação gestante cartão',
    path: '/pre-natal',
    kind: 'prenatal',
    specialty: true,
    description: 'Registre a datação, os exames por trimestre e o seguimento.',
  },
  {
    name: 'Puericultura',
    icon: Baby,
    keywords: 'infância pediatria crescimento curvas vacinação',
    path: '/puericultura',
    kind: 'child',
    specialty: true,
    description: 'Acompanhe crescimento, rotina e desenvolvimento.',
  },
  {
    name: 'DIU',
    icon: Venus,
    keywords: 'contracepção dispositivo intrauterino',
    path: '/diu',
    kind: 'diu',
    specialty: true,
    description: 'Documente a avaliação ou a inserção do dispositivo.',
  },
  {
    name: 'Implanon',
    icon: Syringe,
    keywords: 'implante contracepção subdérmico',
    path: '/implante',
    kind: 'implante',
    specialty: true,
    description: 'Registre a avaliação e a solicitação do implante.',
  },
  {
    name: 'Citopatológico / DNA-HPV',
    icon: Microscope,
    keywords: 'coleta papanicolau citologia',
    path: '/citopatologico',
    kind: 'cervical',
    specialty: true,
    description: 'Registre a coleta, a amostra e o retorno.',
  },
  {
    name: 'Receituário',
    icon: FilePenLine,
    keywords: 'receita prescrição impressão png vias',
    path: '/receituario',
    kind: 'rx',
    description: 'Preencha e confira as duas vias em uma folha A4.',
  },
  {
    name: 'Catálogo de controlados',
    icon: BookOpen,
    keywords: 'medicamentos substância anvisa adendo',
    path: '/controlados',
    kind: 'catalog',
    description: 'Busque substâncias, sinônimos e adendos por lista.',
  },
  {
    name: 'Terapia Ocupacional',
    icon: Blocks,
    keywords: 'TO ocupação atividade participação SOAP desempenho instrumento ausência',
    path: '/terapia-ocupacional',
    kind: 'ot',
    description: 'Registre atividades, desempenho, avaliações e plano.',
  },
] as const

export type ActiveModule = (typeof activeModules)[number]

export const modules: Module[] = [...activeModules]
const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[\s/+.-]+/g, ' ')
    .trim()

export function findModules(
  query: string,
  favorites: readonly string[] = [],
  recent: readonly string[] = [],
) {
  const term = normalize(query)
  const words = term.split(' ')
  function rank(module: Module) {
    const title = normalize(module.name)
    if (term && title === term) return 4
    if (term && title.startsWith(term)) return 3
    if (term && words.every((word) => title.includes(word))) return 2
    if (term && normalize(module.keywords).startsWith(term)) return 1
    return 0
  }
  function recency(module: Module) {
    const i = module.path ? recent.indexOf(module.path) : -1
    return i < 0 ? recent.length : i
  }
  return modules
    .filter(({ name, keywords }) => {
      const text = normalize(name + ' ' + keywords)
      return words.every((word) => text.includes(word))
    })
    .sort(
      (a, b) =>
        Number(!!b.path) - Number(!!a.path) ||
        rank(b) - rank(a) ||
        Number(favorites.includes(b.path ?? '')) - Number(favorites.includes(a.path ?? '')) ||
        recency(a) - recency(b),
    )
}
