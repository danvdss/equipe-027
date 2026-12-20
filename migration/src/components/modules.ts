import { createLucideIcon, type LucideIcon } from 'lucide-react'

// Traçados originais da Equipe 027. O mesmo componente atende o painel, a busca e o menu.
const symbol = (name: string, d: string) => createLucideIcon(name, [['path', { d, key: name }]])
const TestTubes = symbol('EquipeLab', 'M9 3h6 M10 3v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3 M7 15h10')
const ClipboardPen = symbol('EquipeGeneral', 'M9 5H5v16h14V5h-4 M9 3h6v4H9z M8 12h8 M8 16h5')
const CalendarSync = symbol(
  'EquipeRenewal',
  'M4 8a8 8 0 0113-3l3 3 M20 3v5h-5 M20 16a8 8 0 01-13 3l-3-3 M4 21v-5h5',
)
const HeartPulse = symbol('EquipeHas', 'M3 12h4l3-7 4 14 3-7h4')
const Droplet = symbol('EquipeDm', 'M12 3s-7 8-7 12a7 7 0 0014 0c0-4-7-12-7-12z')
const Activity = symbol('EquipeBoth', 'M5 7h14v14H5z M9 7V3h6v4 M8 14h8 M12 10v8')
const ScanHeart = symbol('EquipePrenatal', 'M12 21S3 15 3 9a5 5 0 019-3 5 5 0 019 3c0 6-9 12-9 12z')
const Baby = symbol('EquipeChild', 'M3 21h18 M6 17V8 M3 10l3-4 3 4 M16 17V4h5v13z M16 8h2 M16 12h2')
const Venus = symbol('EquipeDiu', 'M5 5h14 M12 5v13 M9 21c0-3 3-3 3-3s3 0 3 3')
const Syringe = symbol('EquipeImplante', 'M7 17L17 7 M5 19l2-2 M17 7l2-2 M4 16l4 4 M16 4l4 4')
const Microscope = symbol(
  'EquipeCervical',
  'M4 20h16 M9 20v-4 M7 11l5-6 4 4-5 6z M13 5l2-2 M14 17a5 5 0 0 0 5-5 M5 20h8',
)
const FilePenLine = symbol('EquipeRx', 'M6 21V3h6a5 5 0 010 10H6 M11 13l8 8 M19 13l-8 8')
const BookOpen = symbol('EquipeCatalog', 'M4 4h16v16H4z M8 9h8 M12 6v6 M8 16h8')
const Blocks = symbol('EquipeOt', 'M3 20C3 7 9 4 21 3c0 14-7 19-16 15M4 19l10-9')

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
