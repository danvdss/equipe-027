import {
  Activity,
  Baby,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  FileText,
  FlaskConical,
  HeartPulse,
  MessageCircle,
  Pill,
  ScanLine,
  ShieldCheck,
  Syringe,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

const themes: [RegExp, LucideIcon][] = [
  [/exames por trimestre|amostra|triagens|protege|rastreamento/i, FlaskConical],
  [/exame|sinais|após o procedimento/i, HeartPulse],
  [/vacina|inserção|implante/i, Syringe],
  [/medicamento/i, Pill],
  [/gesta|nascimento|obstétric/i, Baby],
  [/crescimento|motor|desempenho/i, Activity],
  [/próxima|retorno|acompanhamento/i, CalendarDays],
  [/relato|orienta|queixa|motivo/i, MessageCircle],
  [/instrumento/i, ScanLine],
  [/conduta|decisão|planejamento/i, ClipboardList],
  [/contracep|antecedentes/i, ShieldCheck],
  [/identificação|atendimento/i, UserRound],
]
export function SectionTitle({ title, count = 0 }: { title: string; count?: number }) {
  const Icon = themes.find(([term]) => term.test(title))?.[1] ?? FileText
  return (
    <summary className="form-section-title">
      <Icon size={20} aria-hidden="true" />
      <span>{title}</span>
      {count > 0 && (
        <small>
          <span className="sr-only">Itens preenchidos </span>
          {count}
        </small>
      )}
      <ChevronDown size={19} className="fold" aria-hidden="true" />
    </summary>
  )
}
