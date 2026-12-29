import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Download } from 'lucide-react'
import { activeModules, type ActiveModule } from './modules'

type Scenario = { id: string; action: string; expected: string; forbidden: string }
const scenarios: Record<ActiveModule['kind'], Scenario> = {
  general: {
    id: 'A',
    action:
      'Em Queixa relatada, digite “Nega dor”. Registre o plano “Rever diário” e o retorno orientado. Revise e copie para um editor vazio de teste.',
    expected:
      'Negação preservada, plano de rever o diário e retorno orientado. Cópia igual à revisão.',
    forbidden: 'Dor afirmada, retorno agendado ou conduta extra.',
  },
  lab: {
    id: 'B',
    action:
      'Busque glicada. Registre 7,2% em 02/07/2026 e 6,4% em 10/09/2026, em coletas distintas. Passe à solicitação e volte aos resultados.',
    expected: 'Cada data conserva seu valor e a unidade percentual.',
    forbidden: 'Troca de datas, duplicação ou pedido descrito como resultado.',
  },
  rx: {
    id: 'C',
    action:
      'No item 8, digite “Produto fictício” e selecione “fictício”. Consulte controlados e volte. Depois use Novo atendimento e reabra a ficha.',
    expected: 'Texto e seleção preservados na volta. Nova ficha vazia após confirmar o descarte.',
    forbidden: 'Perda de texto na consulta ou recuperação de dados após o descarte.',
  },
  ot: {
    id: 'D',
    action:
      'Na evolução rápida, registre “Refere dificuldade ao vestir” no relato e “Simulou fechar botão” na observação. Indique ajuda verbal. Volte ao painel e retome o rascunho.',
    expected: 'Relato, observação e ajuda permanecem separados e editáveis.',
    forbidden:
      'Autonomia presumida ou relato atribuído ao profissional. A troca entre abas privadas depende de autorização e ambiente próprio.',
  },
  renewal: {
    id: 'E',
    action:
      'Solicite Item Alfa. Indique avaliação solicitada e ainda não realizada. Escolha “Aguardando avaliação”.',
    expected: 'Item Alfa vinculado ao pedido e avaliação pendente.',
    forbidden: 'Prescrição renovada ou avaliação concluída.',
  },
  has: {
    id: 'F',
    action:
      'Registre 128/80 na consulta e 120/70 no diário apresentado. Confira as origens na evolução.',
    expected: 'Duas pressões com seus valores e fontes originais.',
    forbidden: 'Valor do diário descrito como aferido na consulta.',
  },
  dm: {
    id: 'G',
    action: 'Preencha apenas a glicemia capilar com 98. Mantenha a avaliação dos pés em branco.',
    expected: 'Medição capilar de 98 associada ao atendimento.',
    forbidden: 'Laudo laboratorial ou exame dos pés acrescentado.',
  },
  both: {
    id: 'H',
    action:
      'Registre pressão de 128/80 e glicemia capilar de 98. Altere apenas a pressão para 126/80.',
    expected: 'Pressão final de 126/80 e glicemia de 98.',
    forbidden: 'Pressão anterior mantida ou glicemia duplicada.',
  },
  prenatal: {
    id: 'I',
    action:
      'No primeiro trimestre, registre glicemia solicitada. No terceiro, registre glicemia aguardando resultado. Recolha e reabra os exames.',
    expected: 'Dois registros nos respectivos trimestres, sem resultado numérico.',
    forbidden: 'Resultado inferido ou estado transferido entre trimestres.',
  },
  child: {
    id: 'J',
    action:
      'Em um marco motor, informe a fonte e a nota “Relato de teste”. Selecione uma situação e depois limpe apenas essa escolha.',
    expected: 'Fonte e nota preservadas. Situação em aberto.',
    forbidden: 'Marco confirmado sem escolha ou nota apagada.',
  },
  diu: {
    id: 'K',
    action:
      'Selecione inserção e depois mude o desfecho de concluída para tentativa. Revise o texto atualizado.',
    expected: 'A tentativa é identificada no registro final.',
    forbidden: 'Afirmar inserção concluída após a mudança.',
  },
  implante: {
    id: 'L',
    action: 'Registre solicitação e retorno agendado para 15/12/2026. Deixe a inserção sem data.',
    expected: 'Solicitação e data vinculada apenas ao retorno.',
    forbidden: 'Data de retorno usada para inserção ou realização presumida.',
  },
  cervical: {
    id: 'M',
    action:
      'No citopatológico, identifique a amostra como “CITO-TESTE”. Alterne para DNA-HPV e retorne ao exame original.',
    expected: 'Identificador preservado somente no citopatológico.',
    forbidden: 'Coleta ou identificador replicado no DNA-HPV.',
  },
  catalog: {
    id: 'N',
    action:
      'Abra o catálogo, escolha uma lista, pesquise um termo visível e depois limpe os filtros.',
    expected: 'Lista e termo restringem os resultados. Limpar recupera o conjunto inicial.',
    forbidden: 'Filtro residual ou inclusão automática de um item na receita.',
  },
}
const modules = __DEMO__
  ? [...activeModules].sort((a, b) => scenarios[a.kind].id.localeCompare(scenarios[b.kind].id))
  : []
const rules = [
  'Preparação · Ensaio técnico sem participantes. Use uma aba de demonstração vazia, somente dados fictícios e um caso por vez. Anote versão, navegador e largura. Confira primeiro no computador e depois no celular.',
  'Início · Leia apenas a tarefa. Comece ao abrir o módulo. Termine ao conferir a saída ou a condição final. Compare cada fato com o gabarito. Apague a cópia de teste e use Novo atendimento entre casos.',
  'Ajuda e parada · Após um pedido de ajuda, releia a tarefa uma vez e marque a tentativa como assistida. Pare se surgir dado real, mistura entre casos, bloqueio ou desistência. Separe falha técnica de abandono. Não registre identificadores.',
  'Matriz · Use uma linha por caso, estado e largura. Marque pendente, passou, falhou ou inaplicável com justificativa. Passa somente se preservar todos os fatos esperados e nenhum proibido. Fixe os casos aplicáveis antes do ensaio.',
  'Cobertura técnica · 100 × casos aprovados / casos aplicáveis, incluindo pendentes no denominador. Liste falhas críticas separadamente.',
  'Conclusão · 100 × conclusões sem ajuda / tentativas válidas. Repita para conclusões assistidas e abandonos. Inclua abandonos nas tentativas válidas. Informe em separado tentativas interrompidas por falha técnica.',
  'Tempo ativo · Segundos entre início e fim menos pausas técnicas cronometradas. Relate mediana e intervalo interquartil das conclusões, separando as assistidas.',
  'Fidelidade · 100 × fatos obrigatórios preservados / fatos esperados. Conte inferências e trocas de fonte separadamente. Sem denominador, indique “não calculável”.',
  'Proposta para revisão com a orientação. Instrumentos privados, piloto, recrutamento e coleta dependem de aprovação. Esta tela não registra resultados.',
]
function documentText() {
  return (
    [
      '# Equipe 027 · Roteiro de ensaio técnico',
      '## Orientações e indicadores',
      ...rules,
      ...modules.flatMap(({ kind, name }) => {
        const s = scenarios[kind]
        return [
          '## ' + s.id + ' · ' + name,
          s.action,
          '**Conferir** — ' + s.expected,
          '**Falha** — ' + s.forbidden,
        ]
      }),
      '## Matriz de requisitos do ensaio do TCR',
      'As 28 tarefas aguardam avaliação humana. A matriz de testes automáticos está no roadmap, em P0.1.',
      '| Caso | Módulo | Estado | Largura | Resultado | Justificativa |\n|---|---|---|---|---|---|\n' +
        modules
          .flatMap(({ kind, name }) =>
            [1366, 390].map(
              (width) =>
                '| ' +
                scenarios[kind].id +
                ' | ' +
                name +
                ' | Final | ' +
                width +
                ' px | Pendente | |',
            ),
          )
          .join('\n'),
    ].join('\n\n') + '\n'
  )
}
export default function PracticeGuide() {
  const [index, select] = useState(0)
  const { name, kind, path } = modules[index]
  const scenario = scenarios[kind]
  return (
    <div className="practice">
      <p>
        Ensaio técnico com dados fictícios. Comece em uma ficha vazia. O roteiro não preenche campos
        nem registra resultados.
      </p>
      <label>
        Caso por módulo
        <select value={index} onChange={(e) => select(Number(e.target.value))}>
          {modules.map((module, i) => (
            <option key={module.kind} value={i}>
              {module.name}
            </option>
          ))}
        </select>
      </label>
      <section aria-live="polite" aria-atomic="true">
        <h3>
          Caso {scenario.id} · {name}
        </h3>
        <p>{scenario.action}</p>
        <div className="practice-check">
          <p>
            <strong>Conferir</strong>
            {scenario.expected}
          </p>
          <p>
            <strong>Falha</strong>
            {scenario.forbidden}
          </p>
        </div>
      </section>
      <div className="practice-actions">
        <Link to={path}>
          Abrir {name}
          <ArrowRight size={18} aria-hidden />
        </Link>
        <a
          href={'data:text/markdown;charset=utf-8,' + encodeURIComponent(documentText())}
          download="Equipe027-Roteiro.md"
        >
          <Download size={18} aria-hidden />
          Baixar roteiro
        </a>
      </div>
      <details>
        <summary>Orientações e indicadores</summary>
        {rules.map((rule) => (
          <p key={rule}>{rule}</p>
        ))}
      </details>
    </div>
  )
}
