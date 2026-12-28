import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { ArrowDownRight, FilePenLine } from 'lucide-react'
import { SectionTitle } from './SectionTitle'
import './specialty.css'
import './sectionNav.css'

const chronic = [
  ['Avaliação rápida', 'Avaliação'],
  ['Exames solicitados', 'Exames'],
  ['Retorno', 'Retorno'],
]
const shortcuts: Record<string, string[][]> = {
  general: [
    ['Sinais vitais', 'Sinais vitais'],
    ['Avaliação', 'Avaliação'],
    ['Procedimentos e ações realizados', 'Ações'],
  ],
  has: chronic,
  dm: chronic,
  both: chronic,
  prenatal: [
    ['Idade gestacional', 'Gestação'],
    ['Exame físico', 'Exame físico'],
    ['Exames e Protege', 'Exames'],
  ],
  child: [
    ['Triagens neonatais', 'Triagens'],
    ['Crescimento', 'Crescimento'],
    ['Vacinação', 'Vacinas'],
  ],
  renewal: [
    ['Medicamentos solicitados', 'Solicitação'],
    ['MUC · Medicamentos em uso', 'MUC'],
    ['Avaliação e decisão médica', 'Avaliação'],
  ],
  cervical: [
    ['História e relato', 'História'],
    ['Decisão e exame realizado', 'Coleta'],
    ['Amostra e procedimento', 'Amostra'],
    ['Intercorrências e acompanhamento', 'Intercorrências'],
    ['Orientações e retorno', 'Retorno'],
  ],
  ot: [
    ['Atividade e desempenho', 'Atividade'],
    ['Intervenção realizada', 'Intervenção'],
    ['Perfil ocupacional ampliado', 'Perfil'],
    ['Avaliações e instrumentos', 'Instrumentos'],
  ],
  diu: [
    ['Exame ginecológico', 'Exame'],
    ['Registro da inserção', 'Inserção'],
    ['Orientações e retorno', 'Retorno'],
  ],
  implante: [
    ['Solicitação do implante', 'Solicitação'],
    ['História menstrual e obstétrica', 'História'],
    ['Conduta e cadastro da solicitação', 'Conduta'],
  ],
  lab: [
    ['Entrada rápida', 'Entrada'],
    ['Preenchimento por categorias', 'Categorias'],
    ['Laudos detalhados', 'Laudos'],
    ['Resultados', 'Resultados'],
  ],
  request: [
    ['Pedido de exames', 'Pedido'],
    ['Contexto e condutas', 'Condutas'],
  ],
}

export function FormSection({ title, children }: { title: string; children: ReactNode }) {
  const body = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(0)
  // Contar somente os controles montados, inclusive linhas repetidas e campos condicionais.
  useLayoutEffect(() => {
    const el = body.current!
    const total = Array.from(
      el.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
        'input[name],select[name],textarea[name]',
      ),
    ).filter(
      (f) =>
        !f.disabled && f.value.trim() && !['encounterSetting', 'encounterReason'].includes(f.name),
    ).length
    setCount(total + el.querySelectorAll('button[aria-pressed=true]').length)
  }, [children])
  return (
    <details open className="qe-card specialty-panel sheet-block" data-sheet={title}>
      <SectionTitle title={title} count={count} />
      <div ref={body} className="qe-stack">
        {children}
      </div>
    </details>
  )
}

function panels(container: HTMLElement) {
  return Array.from(container.closest('.qe-grid')!.querySelectorAll<HTMLElement>('[data-sheet]'))
}
export function SectionNav({
  kind,
  editor,
  structure,
}: {
  structure?: string
  kind: string
  editor: RefObject<HTMLTextAreaElement | null>
}) {
  const bar = useRef<HTMLDivElement>(null)
  const [names, setNames] = useState<string[]>([])
  useLayoutEffect(() => {
    const list = panels(bar.current!).map((p) => p.dataset.sheet!)
    setNames((prev) =>
      prev.length === list.length && prev.every((v, i) => v === list[i]) ? prev : list,
    )
  }, [kind, structure])
  function go(title: string) {
    const panel = panels(bar.current!).find((p) => p.dataset.sheet === title)
    if (!panel) return
    if (panel instanceof HTMLDetailsElement) panel.open = true
    const heading = panel.querySelector<HTMLElement>('summary,h2')
    if (!heading) return
    if (heading.tagName === 'H2') heading.tabIndex = -1
    heading.focus({ preventScroll: true })
    panel.scrollIntoView({ block: 'start' })
  }
  const links =
    shortcuts[kind]
      ?.map((pair) =>
        pair[0] === 'Registro da inserção' && !names.includes(pair[0])
          ? ['Decisão e planejamento', 'Decisão']
          : pair,
      )
      .filter(([title]) => names.includes(title)) ?? []
  return (
    <div ref={bar} className="sheet-navigation">
      <div className="specialty-jump">
        <label>
          Ir à seção
          <select value="" onChange={(e) => go(e.target.value)}>
            <option value="">Escolher seção</option>
            {names.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => editor.current?.focus()}>
          <FilePenLine size={16} aria-hidden="true" /> Ir à revisão
        </button>
      </div>
      {links.length > 0 && (
        <div role="group" aria-label="Acesso direto às seções" className="sheet-links">
          {links.map(([title, label]) => (
            <button
              key={title}
              type="button"
              title={title}
              aria-label={'Ir para ' + label}
              onClick={() => go(title)}
            >
              {label}
              <ArrowDownRight aria-hidden="true" size={14} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
