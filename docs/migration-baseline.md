# MIG-00 · Equivalência e linha de base

Amostra local de 17/12/2026 em fae7302, Node 24.24.0, Chromium headless 158.0.8127.0. Dados fictícios e respostas locais. Não há medição de consulta, rede real ou validade clínica. Critérios de aprovação no [roadmap](../ROADMAP.md#16-migração-arquitetural--react--typescript).

## Matriz de equivalência

| Origem e comportamento observável | Destino | Verificação comparativa | Estado na prévia |
|---|---|---|---|
| auth.js, formulário, renovação, reconexão, logout, limpeza | MIG-04/11 | auth.test, session e connection-states com respostas tardias e indisponibilidade | Só legado |
| viva, atalhos, painel, 14 módulos, histórico e temas | MIG-03/05/12 | foco, busca, rotas, contraste, zoom, retorno e redução de movimento | Painel parcial, apenas exames operável |
| app, care, notes, workflow, geral, HAS, DM e ambos | MIG-06/07 | corpus da Fase 2, texto final, cópia e campos inativos | Só legado |
| renewal, prenatal, growth, puericultura | MIG-06/07 | medicações, trimestres, datas, curvas, limites e arredondamentos | Só legado |
| Citopatológico, DNA-HPV, contracepção, DIU, implante | MIG-06/07 | separar coleta, relato, orientação e planejamento, edição manual | Só legado |
| enhancements, modelos e drafts por atendimento | MIG-06/11 | alternância, cancelamento, nova sessão e conflito de abas do PR #5 | Memória experimental independente, sem importar modelos |
| quickexam, lab-details, busca e resultados | MIG-08 | catálogo individual, classificação, unidade, duplicação, IME, foco e prévia | Parcial. Separar solicitação, EAS/EPF estruturados, painéis e revisão final |
| Receituário, controlados e rx-workflow | MIG-09 | comparar catálogo, duas vias, PNG, PDF, margens e quebras | Só legado |
| occupational-portal, pacote validado de TO | MIG-10 | acesso, contextos, Katz, MIF, pré/pós, narrativas, exportações e direitos de uso | Fora do build React |
| Pages, manifesto e pacote permitido | MIG-11/15 | verificar isolamento e servir build em subdiretório | Sem deploy |

Os testes do legado caracterizam a origem. Apenas comparações que executam ambos os lados demonstram equivalência no escopo testado.

## Medições do legado

Uma execução de tests/performance-browser.cjs por tamanho, com arquivos locais interceptados. O login carregou 249.255 bytes estimados em gzip. O tempo por rota inclui dois quadros após a renderização.

| Janela | LCP do login | CLS do login | Painel | Exames |
|---|---:|---:|---:|---:|
| 1440 × 900 | 256 ms | 0,00313 | 56 ms | 80 ms |
| 390 × 844 | 184 ms | 0 | 42 ms | 99 ms |

Em tests/quickexam-browser.cjs, dez exames exigiram 110 teclas, zero cliques e zero submissões em cada modo. P95 da busca de 0,8 / 1,3 / 0,9 ms em 320 / 390 / 1440 px. Sem estimativa de INP de campo. A prévia inicia no painel e não inclui autenticação ou os demais módulos, portanto não cabe declarar ganho de desempenho global.

## Inventário estático da origem

226 arquivos versionados. scripts/dependency-graph.cjs com TypeScript local identificou 94 fontes, 48 relações de recurso, nenhuma referência local ausente, 144 relações globais candidatas e 28 unidades com eventos. Análise sintática sem resolução completa de escopo ou caminhos calculados. A tabela agrupa testes, documentos e ativos que compartilham responsabilidade. Contagem DOM lexical de seletores, criação e escrita HTML. Eventos e símbolos são candidatos a contratos. Não há autorização de exclusão por ausência de uso estático.

| Arquivo ou grupo | Tratamento | DOM | Eventos | Globais consumidos |
|---|---|---:|---|---|
| app.js | Refatorar | 90 | animationend, change, click, close, input, keydown, load, pagehide, pageshow | Access, Care, DIU, Flow, GrowthCharts, Implante, LabDetails, LiveReview, Narrative, Notes, Prenatal, Renewal, Shortcuts, Viva |
| auth.js | Refatorar | 22 | abort, blur, dynamic, focusout, offline, online, pagehide, remask, submit | Flow, Viva, app, destroyReceituario, drafts, extraCount, field, history, logged, page, render |
| care.js | Adaptar | 0 | — | Occupational, field, join, modules, sentence, titles |
| controlados.html | Reimplementar interface | 0 | — | — |
| controlados.js | Refatorar | 11 | DOMContentLoaded, click, dynamic | $, render |
| diu.js | Refatorar | 6 | change | Care, Narrative, compose, esc, field, join, outputPanel, section, sentence |
| enhancements.js | Refatorar | 33 | DOMContentLoaded, change, dynamic, input, new-encounter | QuickExam, field, join, restore |
| growth-data.js | Reutilizar integralmente | 0 | — | — |
| growth.js | Adaptar | 28 | change, close, input | GrowthReference, join |
| implante.js | Refatorar | 4 | change | Care, Narrative, compose, esc, field, join, outputPanel, section |
| index.html | Reimplementar interface | 0 | — | — |
| lab-details.js | Refatorar | 0 | — | Care, compose, esc, field, join |
| notes.js | Adaptar | 11 | change, dynamic, input | Care, clinical, compose, esc, field, join, page, section, sentence, unique |
| occupational-portal.js | Refatorar | 3 | click | Access |
| prenatal.js | Refatorar | 26 | change, click, input | Care, Flow, Notes, chips, compose, drafts, esc, field, join, outputPanel, section, sentence |
| quickexam-search.js | Adaptar | 0 | — | — |
| quickexam.js | Reimplementar interface | 32 | change, dynamic, input, keydown, new-encounter, pointerdown | Flow, LabDetails, QuickExamSearch, addLab, compose, drafts, field, join, restore, unique |
| receituario.html | Reimplementar interface | 44 | change, click, input | — |
| renewal.js | Refatorar | 32 | input | Care, Flow, chips, compose, drafts, esc, join, outputPanel, parseRecordDate, section, sentence, toast |
| rx-workflow.js | Refatorar | 30 | beforeunload, close, dynamic, input | $, join, restore |
| shortcuts.js | Reimplementar interface | 8 | — | esc, join, page |
| viva.js | Reimplementar interface | 38 | animationend, change, dynamic | app, join, page, uiIcon |
| workflow.js | Refatorar | 100 | beforeunload, change, close, compositionend, compositionstart, dynamic, focusin, focusout, input, keydown, message, new-encounter, resize, scroll | Access, Care, Cervical, ChildCare, Narrative, Occupational, PrenatalExams, Renewal, collect, compose, copy, destroyReceituario, drafts, esc, extraCount, field, generate, history, join, logged, login, page, render, saveHistory, section, sentence, titles, toast |
| CSS e tokens | Adaptar por componente e comparar cascata | — | — | — |
| SVG, Manrope, licenças e fontes de catálogo | Reutilizar integralmente com avisos | — | — | — |
| supabase.min.js e html2canvas.min.js | Adaptar via serviços e revisar versões | — | — | — |
| ot-embedded e manifesto | Reutilizar integralmente só no pipeline autorizado atual | — | — | — |
| Testes, scripts, manifests npm, Git e CI | Adaptar preservando validações legadas | — | — | — |
| Documentação e evidências TCR | Reutilizar integralmente como histórico | — | — | — |
| Protótipos anteriores à Viva | Potencialmente obsoletos como UI, conservar evidência | — | — | — |

Fronteiras de estado a observar em app.js incluem logged, page e drafts. A nova sessão deve invalidar edições e respostas assíncronas anteriores. A prévia não consulta os armazenamentos do legado. Para detalhes da superfície de dados, ver [auditoria](migration-security.md).
