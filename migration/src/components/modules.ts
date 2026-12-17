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

type Module = {
  name: string
  icon: LucideIcon
  keywords: string
  path?: string
}

export const laboratory = {
  name: 'Exames laboratoriais',
  icon: TestTubes,
  keywords: 'QuickExam LAB resultados',
  path: '/exames',
}

export const legacyModules: Module[] = [
  { name: 'Evolução geral', icon: ClipboardPen, keywords: 'atendimento' },
  { name: 'Terapia Ocupacional', icon: Blocks, keywords: 'TO' },
  { name: 'Renovação', icon: CalendarSync, keywords: 'receitas' },
  { name: 'Hipertensão', icon: HeartPulse, keywords: 'HAS' },
  { name: 'Diabetes', icon: Droplet, keywords: 'DM' },
  { name: 'Hipertensão + Diabetes', icon: Activity, keywords: 'HAS DM' },
  { name: 'Pré-natal', icon: ScanHeart, keywords: 'gestação' },
  { name: 'Puericultura', icon: Baby, keywords: 'infância' },
  { name: 'Citopatológico / DNA-HPV', icon: Microscope, keywords: 'coleta' },
  { name: 'DIU', icon: Venus, keywords: 'contracepção' },
  { name: 'Implanon', icon: Syringe, keywords: 'implante contracepção' },
  { name: 'Receituário', icon: FilePenLine, keywords: 'receita' },
  { name: 'Catálogo de controlados', icon: BookOpen, keywords: 'medicamentos' },
]

const modules: Module[] = [laboratory, ...legacyModules]
const normalize = (value: string) =>
  value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

export function findModules(query: string) {
  const words = normalize(query).split(/\s+/)
  return modules.filter(({ name, keywords }) => {
    const text = normalize(name + ' ' + keywords)
    return words.every((word) => text.includes(word))
  })
}
