# EQUIPE-027 — Roadmap oficial único
**Versão:** 2.0 | **Data:** 23/11/2026 | **Base auditada:** main, b4f65eb, produto 2026.11.23
**Planejamento:** por dependências e critérios de aceite, sem prazos fixos.
**Estado:** desenvolvimento técnico; homologação assistencial e autorização de pesquisa não presumidas.

Este é o único documento normativo de planejamento. Consolida o ROADMAP-ATUALIZADO.md, PLANO-CONCLUSAO.md e o roadmap de adequação ao TCR v1.0 enviado em 23/11/2026. Relatórios de auditoria, homologação, fontes e histórico permanecem evidências, não roadmaps concorrentes. Não apagar dados históricos nem alterações locais de outras cópias.

## 1. Objetivos e limites
Desenvolver incrementalmente uma plataforma de apoio à elaboração de registros clínicos multiprofissionais na APS, com experiência visual profissional, narrativas coesas, manutenção simples e avaliação de usabilidade em tarefas simuladas como produto técnico-tecnológico de TCR. Preservar edição manual, rascunhos independentes, todos os módulos, autenticação, exportações e impressão. Não substituir prontuário, decisão clínica ou validação profissional. Pesquisa exclusivamente com casos fictícios; separar pesquisa e assistência. Nunca inferir diagnósticos, normalidade, consentimento, orientações, prescrições ou condutas não informadas.

## 2. Diagnóstico inicial e inventário
A inspeção da cópia principal identificou HTML estático com JavaScript modular, Supabase Auth, GitHub Pages e pipeline de checagem, testes e verificação do bundle privado de TO. O app.js concentra cerca de 102 KB; receituario.html 269 KB; style.css 54 KB; design.css 18 KB; dashboard-cards.css 10 KB. O índice carrega 16 scripts locais e três folhas de estilo; design.css e rx-workflow.css importam theme.css. Há uma fonte Google externa. O catálogo de controlados é carregado por página própria, com JSON, CSS, JS, teste e script gerador. Os arquivos vendorizados supabase.min.js e html2canvas.min.js são dependências de execução, não lixo. growth-sources.json é fonte rastreável de crescimento e requisito de teste. measure.cjs é ferramenta histórica de medição, não asset público.
- [x] Identificar cópia principal e verificar sincronização com origin/main; preservar outros worktrees/clones com alterações locais.
- [x] Inventariar arquivos versionados, entradas HTML, scripts de pacote e manifesto de publicação.
- [x] Identificar concorrência documental dos dois roadmaps antigos.
- [x] Conferir referências estáticas dos arquivos JS/CSS/HTML/JSON/CJS na raiz: todos os arquivos próprios consultados têm função identificada em execução, testes, documentação ou automação. Não houve remoção de código nesta passagem. Baseline: 34 arquivos próprios verificados; 137/137 testes aprovados em 23/11/2026, Node 24.22.3.
- [x] Gerar inventário estático e dinâmico de dependências do host: includes, imports, URLs, rotas, candidatos a globals, eventos, assets, scripts, CI, testes e interface do bundle TO. Evidências: INVENTARIO-TECNICO.md e GRAFO-DEPENDENCIAS.json.
- [x] Complementar resolução lexical/dinâmica e composição fina dos bundles; não interpretar ausência de cobertura como código morto.
- [x] Classificar cada arquivo: 80 arquivos da base classificados, mais três novos artefatos; evidência em docs/tcr/INVENTARIO-TECNICO.md (26/11/2026). Nenhuma exclusão adicional justificada.
- [x] Medir baseline local sintético: tamanhos brutos/gzip estimados, tarefas longas, cobertura acumulada JS/CSS, renderizações, heap e navegação; BASELINE-DESEMPENHO.md.
- [ ] Completar transferência real, cobertura por rota/interação e custo de interação em aparelhos físicos; depende de ambiente e aparelhos disponíveis.
- [x] Executar npm audit --omit=dev: 0 vulnerabilidades conhecidas nas dependências de produção reportadas pelo registro npm nesta consulta; não inclui arquivos vendorizados, código próprio ou configuração remota.
- [x] Verificar manifesto do bundle TO: 923594 bytes de cliente, fonte af9088309a09.
- [x] Executar triagem local de segredos (árvore e histórico main), npm audit, avisos de produção e auditoria preliminar de fontes e instrumentos; AUDITORIA-COMPLEMENTAR.md.
- [ ] Confirmar direitos de distribuição dos instrumentos/ativos, licença própria, revogação histórica e configuração efetiva do Supabase com responsáveis autorizados; revisão profunda na Fase 3. Não declarar segurança ou licença integral.
- [x] Remover relatório local antigo test-results.txt (versão 2026.11.22, 134 testes) e ignorar sua regeneração; não era arquivo versionado nem asset.
- [x] Registrar remoções com razão, dependências consultadas, testes e referência de recuperação quando versionadas. Evidência: docs/tcr/AUDITORIA-COMPLEMENTAR.md; b575558 removeu os dois roadmaps concorrentes; test-results.txt era local e não recuperável pelo Git. Nenhuma nova remoção.
- [x] Consolidar os dois planejamentos anteriores neste arquivo e atualizar os links de README; remover os documentos concorrentes da árvore ativa, mantendo o histórico no Git.
- [x] Reconciliar a função documental de README e evidências históricas com o planejamento vigente; preservar ACCESS, HOMOLOGACAO, AUDITORIA-TEXTOS, fontes, relatórios e testes. Marcadores de historicidade e links para evidências atuais, 26/11/2026.
**Aceite:** inventário rastreável, baseline registrada, ausência de referências quebradas, testes aprovados, relatório de riscos e exclusões. Não remover bibliotecas, cenários ou fontes usadas.

## 3. Organização da execução
| Fase | Entrega | Dependência |
|---|---|---|
| 0 | Auditoria, limpeza, governança e escopo científico | nenhuma |
| 1 | Design system, navegação, acessibilidade e desempenho | 0 |
| 2 | Revisão integral de textos e fluxos clínicos | 0; em paralelo com 1 |
| 3 | Segurança, privacidade e regressão clínica | 0–2; controles transversais desde 0 |
| 4 | Ambiente de pesquisa isolado | 0–3 |
| 5 | Cenários fictícios, tarefas, instrumentos | 4 |
| 6 | Métricas, dados e relatórios | 5 |
| 7 | Validação técnica, piloto e coleta autorizada | 0–6 |
| 8 | Consolidação e defesa do TCR | 7 |

P0: segurança, privacidade, regressões, integridade textual e bloqueadores antes da coleta. P1: entrega científica e melhorias essenciais de experiência. P2: melhorias opcionais. Distribuir trabalho de forma equilibrada entre interface, arquitetura/dados, qualidade/segurança e método/validação conforme capacidade e dependências. Cada item tem responsável, evidência, teste, status e risco. Concluir uma fase por vez com testes integrados; manter testes rápidos em mudanças críticas. Nenhum item é concluído por mera geração de código.

## 4. Fase 0 — saneamento e diagnóstico científico
- [x] Estabelecer inventário de módulos/rotas e matriz requisito → tarefa → indicador → evidência em docs/tcr/ESCOPO-E-REQUISITOS.md; proposta preliminar, não aprovação acadêmica.
- [ ] Confirmar com orientação acadêmica modalidade do TCR, recorte APS multiprofissional ou especialidade, população, inclusão/exclusão, recrutamento e método de análise.
- [x] Selecionar três fluxos técnicos representativos preliminares: evolução geral, exames e catálogo com retorno ao rascunho. Confirmar a seleção com orientação; não limitar outros módulos.
- [x] Documentar política de versões, riscos, critérios de conclusão, arquitetura atual e dependências de alto nível no inventário técnico e neste roadmap.
- [x] Aplicar limpeza apenas a itens comprovados obsoletos: baseline anterior removeu test-results.txt; inventário atual não justifica outras exclusões. Histórico e outros clones preservados.
**Aceite:** baseline reproduzível, escopo coerente, matriz e inventário, nenhum arquivo necessário removido.

## 5. Fase 1 — revisão integral de design, fluidez e desempenho
Diagnóstico de código: paleta central em theme.css, múltiplas camadas sobrepostas, gradientes e animações em dois arquivos de cards, cor de foco hardcoded em design.css, tamanhos mínimos de cards de cerca de 200–260 px, login com animação contínua, fonte externa Onest coexistindo com declaração Inter, páginas de controlados e receituário com CSS específico. O render() de app.js também substitui app.innerHTML; medir custo, restauração de foco e eventos antes de modificar. São pontos de revisão, não falhas visuais comprovadas sem navegador.
- [x] Executar baseline em Brave/Chromium local com Playwright isolado (sem alterar dependências versionadas): mobile-browser.cjs interrompido por contexto de execução destruído durante navegação (linha 31); theme-browser.cjs falhou na expectativa de foco workspace-main (linha 75). Nenhum dos dois ensaios foi aprovado.
- [x] P0 (26/11/2026): removido redirecionamento anterior a collect(); catálogo integrado por iframe no workspace. Testes de navegador adaptados à consulta e ao modo rápido de TO. Validados retorno, rascunho manual, foco, catálogo isolado e login/logout com HTTP simulado; autenticação real e dispositivos físicos não avaliados.
- [x] Capturar baseline de login, dashboard, módulos, editor, controlados, TO e impressão com dados fictícios em desktop e mobile; mapear fluxo e fricção.
- [x] Consolidar tokens semânticos de fundo, superfície, texto, destaque, estados, borda, foco, tipografia, espaçamento, raios e sombras; preservar impressão independente.
- [x] Manter estética escura clínica com tons neutros azul-petróleo e verde discreto; gradientes moderados e cores específicas apenas quando distinguem módulo/estado. Unificar fonte com fallback local; evitar dependência de rede desnecessária.
- [x] Remodelar dashboard bento responsivo, hierarquia de módulos, títulos e descrições concisas, atalhos úteis e busca/navegação previsíveis. Preservar todas as rotas e ícones reconhecíveis.
- [ ] Padronizar login, navegação, cabeçalhos, formulários, botões, cards, tabelas, modais, toasts, estados vazios, carregamento, erro, sucesso e offline; evitar modais e cliques redundantes.
- [x] Usar progressão de campos condicionais, seções recolhíveis sem apagar dados, painel de exames inicialmente minimizado e opção com resultado inicialmente selecionada quando aplicável; manter motivo, modalidade, conduta e avaliação médica explícitos.
- [x] Aprimorar editor: prévia narrativa legível, ações copiar/revisar/limpar claramente distintas, comparação antes de substituir texto manual, foco estável, proteção de rascunhos.
- [x] Integrar visualmente o catálogo controlados (pesquisa por substância, indicação da lista e receita com cor e texto, fonte e versão normativa verificáveis, sem presumir que toda apresentação tem a mesma regra); harmonizar TO e receituário sem quebrar bundle/ impressão.
- [x] Reduzir CSS duplicado após auditoria de cascata; carregar módulos sob demanda quando comprovado seguro, otimizar scripts próprios e efeitos custosos; evitar refatoração massiva ou alteração do bundle privado sem processo de origem.
- [x] Usar transições discretas de 120–200 ms quando apropriado; preferir transform/opacity; remover animações decorativas contínuas se prejudicarem desempenho; respeitar prefers-reduced-motion.
- [ ] Testar viewport 320/360/390/768/1024/1440 px, teclado virtual, zoom até 200%, rotação, navegação por teclado, leitores de tela, contraste, foco, alvos de toque e mensagens não dependentes só de cor. Adotar WCAG 2.2 AA como meta de engenharia, sem alegar conformidade sem auditoria.
- [ ] Medir antes/depois com condições comparáveis: LCP, INP, CLS, tamanho transferido, tarefas longas e navegação/edição; metas orientativas LCP ≤2,5 s, INP ≤200 ms, CLS ≤0,1, a confirmar em campo; não inventar resultados.
**Aceite:** fluxos principais sem regressão, visual consistente, sem cortes/rolagem horizontal indevida, sem perda de foco, evidências antes/depois e desempenho medido. Testar em Android/Chrome, iPhone/Safari e desktop reais quando disponíveis.

### Rebranding — identidade, experiência e motion design (P1)

Objetivo: elevar a identidade da plataforma de documentação clínica multiprofissional com estética contemporânea, precisão visual e interações fluidas. Manter Equipe 027 como identidade de origem até decisão expressa sobre nome comercial. Não alterar escopo clínico ou científico; P0 prevalece.

#### Viva • revisão visual de 12/12/2026

**Direção Viva aprovada por Dan e integrada em feature/viva-tcr.** Confluência permanece como histórico. Não usar fotografias, avatares ou ilustrações de pessoas. A identidade deve vir da própria interface.

- **RB-02/03.** [App Health](https://www.apphealth.com.br/), consultado em 12 dez. 2026, inspirou o título em dois pesos, o verde-água e a composição com prévias. A faixa de indicadores dá lugar a quatro atalhos reais. Símbolo original de folhas sobrepostas, minitela HTML/CSS, ícones do host e traços próprios. Sem código ou ativos da referência. Agenda, cobrança e IA estão fora desta entrega.
- **RB-04 a 07.** Manrope variável latina de @fontsource-variable/manrope 5.3.2 sob [SIL OFL 1.1](MANROPE-OFL.txt), local. Verde #007871, texto #162F39, superfície branca e fundo #F4F9F9. Tema noturno com a paleta do host. [Estilos](viva.css) e [componentes](viva.js). Animação de entrada de 480–550 ms na ilustração, resposta de 160–180 ms nos atalhos e redução pelo sistema. Sem movimento contínuo durante o preenchimento.
- **RB-08 a 10.** O login apresenta a proposta de Trabalho de Conclusão de Residência em desenvolvimento. A aplicação mantém a autenticação, a recuperação e a troca de senha. Apenas a demonstração local permite explorar sem credenciais. Botões antes da arte no celular. Busca pelo botão ou Ctrl/Cmd+K, 14 módulos com filtros, favoritos, histórico e atalhos externos. Os quatro destaques são escolhas de design, sem inferência de frequência.
- **RB-11 a 13.** Reutilizar fluxos, validação e narrativas do host. Navegação inferior somente no painel até 1000 px. Nos módulos, preservar a barra de copiar e revisar, teclado virtual e rascunhos. Até 760 px usar lista e diálogo de busca inferior. Trocar tema sem remontar o formulário. Catálogo e receituário em documentos separados com [cores de tela](quadros.css). Preservar impressão e pacote de TO.
- **RB-14/15.** Histórico da demonstração sobre 6415f76. Chromium 133, Linux e dados fictícios. Verificadas 16 rotas em 320/360/390/768/1024/1101/1280/1440 px sem transbordamento horizontal do documento. Em 390 e 1440, axe-core 4.14.0 com regras WCAG A/AA no documento principal, 16 rotas mais diálogo por largura, sem violações reportadas após ajustar contraste. Excluídos frames internos. Em seis larguras passaram filtros, busca, “glicada 7,2” com Enter e foco, edição manual, retorno ao rascunho após troca de tema, inicialização do receituário, abertura do TO e alternância para evolução rápida. Pendentes dispositivos físicos, leitores de tela, teclado virtual, estados internos, impressão física e desempenho após integração.
- **Reprodução.** Com Node 24, executar `node docs/tcr/viva/montar.cjs ../Equipe027-TCR.html`, depois `node docs/tcr/viva/testar.cjs ../Equipe027-TCR.html` com playwright-core e E027_BROWSER apontando ao Chromium. O [gerador](docs/tcr/viva/montar.cjs) cria arquivo externo sem Supabase e não modifica o produto. Usar apenas dados fictícios. A ferramenta incorporada de TO pode exigir identidade verificada. Atalhos externos exigem internet. Não publicar a demonstração como aplicação.

**Integração de 12/12/2026 • base 7774a06.** O painel e os módulos usam transições de entrada e de seleção, com redução de movimento pelo sistema. A edição mantém o rascunho. Corrigidos contraste do catálogo e tema explícito de TO. Nenhuma mudança de conduta clínica.

- Passaram check, verify:to e 182 testes. O [teste Viva](tests/viva-browser.cjs) cobriu dez larguras de 320 a 1440 px. Sessão simulada e dados fictícios. [38 verificações axe](docs/tcr/viva/axe.jsonl) sem violações automáticas, com casos inconclusivos para revisão manual.
- [Três pares locais](docs/tcr/viva/http.jsonl) no Chromium 133 com movimento reduzido. Medianas de LCP do login em 390 e 1440 px de 68 para 80 ms e de 100 para 120 ms. Corpo gzip total de 215.388 para 249.058 bytes. Verificar custo da fonte e dos estilos em rede móvel. Medidas locais não representam desempenho em campo.
- Antes da publicação, validar em aparelho físico com teclado virtual e leitor de tela, testar sessão real autorizada, impressão e revisão clínica. A indicação de proposta acadêmica não implica aprovação institucional. Para reverter esta integração na branch isolada, usar git revert no commit de integração e repetir os testes sobre a base restaurada. Manter produção intacta.

**13/12/2026 • RB-08, 09, 13–15 • base 118bb82.** Login e definição de senha permitem conferir cada campo separadamente. Ao sair do conjunto campo/botão, enviar ou tirar o foco da janela, a senha volta a ficar oculta. A demonstração continua sem credenciais. Ao reorganizar os favoritos e fechar a busca, o foco volta a Organizar ou ao atalho Favoritos quando a seção desaparece. Um fechamento anterior não descarta mais a referência de foco da janela reaberta.

- Passaram check, verify:to e os 182 testes. Chromium 133 com casos fictícios em tests/viva-browser.cjs nas dez larguras de 320 a 1440 px. Rotação simulada 390 × 844 → 844 × 390 → 390 × 844 preservou a edição. Testados também sessão simulada, estados de conexão e navegação de teclado na busca. [38 varreduras automáticas sem violações reportadas](docs/tcr/viva/axe-13.jsonl). Revisão manual, aparelhos físicos e conta real continuam pendentes. Reversão isolada por git revert do segundo commit da branch feature/viva-tcr.

**13/12/2026 • RB-10, 13–16 • tema inicial e publicação.** Dan autorizou publicar no site oficial após os testes pelo ZORD. Referência anterior da produção ac30a764061fb366e60d75fbb3786e3c310daf18, com cópia Git de segurança no ZORD. A atualização inclui a série Viva até 3574703, tema escuro no HTML inicial e na demonstração, alternância para claro durante a sessão e 14 ilustrações SVG próprias. No toque, a primeira exibição dispara o movimento de cada objeto. Em desktop, o movimento responde ao ponteiro ou foco. Redução de movimento e cores forçadas desativam a animação.

- Validação local em Chromium 133 com dados fictícios. Passaram check, 182 testes, verify:to, Viva em dez larguras, componentes, temas, entrada do painel, exames, documentos e sessão simulada. Em oito dimensões móveis, 16 telas sem transbordamento detectado. 93 seções por largura (390 e 1440) sem falhas de contraste amostradas. [38 verificações axe](docs/tcr/viva/axe-escuro.jsonl) sem violações automáticas, com verificações manuais pendentes. Demonstração em seis larguras. Não houve validação de conta real, impressão física, celular físico nem aceite científico.
- Conferir implantação via GitHub Pages e smoke-pages.cjs. Em caso de regressão, restaurar o conteúdo da referência anterior por novo commit revisado, com repetição dos testes e sem reescrever o histórico.

**13/12/2026 • RB-07, 11–16 • interior dos módulos.** Base publicada c152b52. Atualização solicitada para o site oficial pelo ZORD após os testes. O cabeçalho reutiliza a ilustração do módulo e concentra os atalhos. A barra do formulário inclui 33 atalhos de seção em 11 formulários, incluindo TO rápida. No DIU, o destino acompanha a modalidade. Prévia, formulário, anamnese e campos receberam estilos de tela e ações com redução de movimento. O painel de crescimento passou a ocupar espaço próprio em telas pequenas. Busca do catálogo antecipada, com legenda e dados da fonte expansíveis. No receituário, alterações apenas de tela. O pacote interno de TO continua preservado.

- [Regressão de navegação](tests/inside-browser.cjs) em 320, 390 e 1440 px no Chromium, usando dados fictícios nos 14 módulos. Cobertura de foco, rascunho, modalidades do DIU, catálogo, painel e gráficos. Executar com playwright-core e E027_BROWSER. Passaram 182 testes, check, verify:to, Viva, componentes, QuickExam, fidelidade de documentos, editor, tema, sessão simulada, dispositivos emulados e movimento. [38 verificações axe](docs/tcr/viva/axe-interno.jsonl) sem violações automáticas. Permanecem pendentes conta real, aparelhos físicos, leitura assistiva e revisão clínica.
- Reversão pelo conteúdo do commit c152b52, preservando o histórico. Conferir os arquivos de produção com smoke-pages.cjs e os estilos dos documentos incorporados.

#### Confluência • proposta anterior de 12/12/2026

**Recomendação para Dan avaliar.** Manter o nome Equipe 027. Dois percursos de cuidado convergem sob um ponto de referência. A curva menor deixa uma abertura no símbolo para que ele continue reconhecível a 16 px. O azul concentra a ação, a menta acompanha a curva, o âmbar fica restrito à ilustração institucional. A marca ocupa espaço no acesso e recua durante a escrita. A tela clínica mantém leitura vertical, números alinhados e foco estável. Aprovar separadamente símbolo, tratamento cromático e hierarquia dos atalhos. Nenhuma alteração na aplicação nesta rodada.

[Abrir o código do protótipo local](docs/tcr/rb-direcao/Confluencia.html) • [Comparar main e Motion-08, de cima para baixo](docs/tcr/rb-direcao/comparacao.webp) • [Cascata](docs/tcr/rb-direcao/css.json) • [HTTP](docs/tcr/rb-direcao/http.jsonl) • [axe inicial](docs/tcr/rb-direcao/axe.jsonl) • [ensaio em cópia separada](docs/tcr/rb-direcao/ensaio.jsonl)

Baixar o HTML e abrir no navegador. Testar Painel → Exames → “glicada” → Enter. Depois, escrever um exemplo fictício em Evolução, visitar Catálogo e voltar. Alternar tema e movimento sem reiniciar. O demonstrador utiliza três termos e seis composições, não autentica, não envia dados nem substitui os 91 campos. Os três destaques são exemplos de composição. Em produção usar escolhas explícitas dos favoritos, com alternativa neutra quando vazios. Nenhum ganho de produtividade presumido.

| Direção | Forma e voz | Uso prolongado e acessibilidade | Custo, identidade e decisão |
|---|---|---|---|
| Entrelinhas • evolução da Motion-08 | Arcos paralelos, verde profundo e Georgia no acesso. Cabeçalhos editoriais e superfícies escuras | Leitura tranquila, porém pouca separação entre navegação e conteúdo no painel atual. Restringir serifas aos títulos | Menor custo e maior continuidade. Manter como controle visual |
| Prisma • expansão de Living Healthcare | Mosaico assimétrico, ilustrações por especialidade, esmeralda, violeta e ciano | Facilita reconhecimento inicial, mas muitas regiões competem com alertas. A ordem precisa sobreviver à quebra de colunas | Maior custo de ilustração e manutenção por módulo. Aproveitar só a hierarquia de tamanhos |
| **Confluência** | Curvas convergentes, azul ultramarino, menta e ponto solar. Três entradas e índice textual | A cor identifica ações. O nome identifica o módulo. Lista estável acomoda termos longos, teclado e novos módulos. Verificar densidade a 200% | SVG e CSS nativos, custo intermediário. Recomendada pela separação entre marca e trabalho clínico |

Comparação heurística, sem participantes. Testar as três tarefas da Fase 0 em ordem alternada com casos equivalentes antes de inferir superioridade. Registrar erros, interações, retorno ao rascunho, tempo e observações de leitura. As autorizações da pesquisa continuam independentes.

#### Auditoria de partida

Base principal ac30a76. design/bento-login já está contida em main, assim como revisao/condutas-contextuais e roadmap/condutas-integradas. prep/rebranding-motion-20261208 acrescenta oito commits e design/rb-motion-08 acrescenta o nono, 7b533b2. Incluem o agrupamento clínico 6d4c58f. Não reaplicar patches antigos. Usar esta última árvore como base visual isolada. Comparar novamente com main antes de integrar.

- Host estático em index.html, scripts clássicos e CSS. Supabase JS 2.117.1, jsdom 26.1.0 para teste, html2canvas local, sem React no host. React pertence ao cliente isolado de TO deee2407a475. Preservar CSP/políticas existentes, convite, recuperação, sessão e permissões. Manter nomes, metadados, SVG e theme-color coerentes em index.html, auth.js, equipe-027.svg e shell de app.js. Não levar a decoração para TXT, PNG, impressão, pesquisa ou dados.
- Painel e histórico em app.js, workflow.js, shortcuts.js. A captura de 1440 px mostra a busca na barra e no painel, depois atalhos externos e favoritos vazios antes dos módulos. Manter acesso por toque e Ctrl/Cmd+K com um único diálogo. Reordenar pelo DOM, sem duplicar comandos ou esconder favoritos. render() pode substituir o conteúdo do app. Evitar remontagem para tema, estados e movimento.
- Evolução, HAS, DM e HAS+DM em app.js e care.js, renovação em renewal.js, pré-natal em prenatal.js, puericultura e gráficos em growth.js, citopatológico/DNA-HPV, DIU e Implanon em app.js, diu.js e implante.js. Testar local não informado, grupos condicionais, zero, negativas e troca de modalidade. Preservar distinção entre relato, realização, solicitação, decisão médica, orientação e seguimento.
- Exames em quickexam.js, quickexam-search.js e lab-details.js. Não misturar pedido e avaliação. Editor, histórico, prévia, comparação e exportação em app.js, workflow.js, notes.js e enhancements.js. Manter IME, revisão manual e rascunhos. Catálogo controlados.html e receituario.html têm estilos e contextos próprios. TO usa occupational-portal.js e Shadow DOM. Não editar o compilado. Preservar impressão das duas vias, ausência e cinco setores, recuperação após falha e aviso de conexão.
- PostCSS 8.5.35, seis folhas e 1.264 regras. Nenhuma repetição exata na amostra por arquivo. 12 sobrescritas em style.css e duas em design.css. Investigar sticky → static no editor móvel e raio do login antes de consolidar. Não remover fallbacks por contagem. theme.css já oferece tokens, mas index.html declara escuro. Expandir tema por contexto e preservar alto contraste do TO. A transição de width e margin-left da barra em design.css pode provocar recálculos. Medir em movimento normal.
- **Bloqueio de qualidade antes da integração.** Em 1440 px o axe apontou label-content-name-mismatch em .module-search-button nas 16 rotas. O span nomeia o botão e a dica Ctrl K faz parte do texto visível. Em cópia descartável, manter aria-keyshortcuts e o nome, trocar o texto do kbd oculto à árvore por data-hint e desenhar a dica com kbd::before e content attr(data-hint). O ensaio passou nas 38 varreduras e no roteiro da barra. Conferir por voz e leitor de tela antes de aceitar. Não esconder o nome do comando. No diagnóstico original há também 18 resultados incompletos por regra/tela, incluindo contraste sobre gradientes.

#### Referências examinadas em 12 dez. 2026

| Referência e autoria | Decisão para o Equipe 027 | Origem técnica e limite |
|---|---|---|
| [21st, @crysta1221, Combobox](https://21st.dev/%40crysta1221/components/combobox) e [W3C, APG](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) | Sugerir sem deslocar o foco do campo. Distinguir opção ativa de exame confirmado e manter Esc | React/Tailwind na referência visual. Testar a implementação nativa existente |
| [Designeer, Dhruv Jaradi](https://designeer.xyz/) | A separação entre exploração, busca e favoritos inspira um índice persistente abaixo dos atalhos | Curadoria consultada na página pública. Direitos de cada item são independentes |
| [React Bits, Spotlight Card](https://reactbits.dev/components/spotlight-card) | Traduzir iluminação localizada em realce estático por foco e toque. Evitar rastreamento do ponteiro e texto desfocado | Efeito React substituído por estado CSS |
| [Magic UI, Bento Grid](https://v3.magicui.design/docs/components/bento-grid) | Variar largura só no primeiro grupo. Os demais módulos seguem a ordem de leitura | Composição v3 traduzida para CSS Grid, sem pacote |
| [Uiverse, comunidade, Buttons](https://uiverse.io/buttons) | Distinguir ação primária, secundária e destrutiva por texto, forma e peso. Evitar efeitos infinitos | Galeria CSS/Tailwind, nenhum trecho importado |
| [Motion, Accessibility](https://motion.dev/docs/react-accessibility) | Respeitar a preferência global antes de iniciar efeitos. Redução local só restringe mais | CSS atende ao host. Usar Web Animations API apenas se houver cancelamento complexo comprovado. Motion for React exigiria alterar a arquitetura |
| [Linear, 16 out. 2025](https://linear.app/changelog/2025-10-16-mobile-app-redesign) e [Notion, busca](https://www.notion.com/help/search) | Aproximar comandos recorrentes do polegar e tornar a busca acessível por teclado. Uma ação visível em telas pequenas | Produtos observados, sem ativos reutilizados |
| [GOV.UK Design System, Error summary](https://design-system.service.gov.uk/components/error-summary/) | Ligar o resumo de erros ao campo após envio, manter mensagem local e evitar roubar foco ao digitar | Referência de comportamento, sem biblioteca |

Registro de procedência • As páginas sem versão publicada são identificadas pela data da consulta. Não há código, fonte, ícone nem ilustração de terceiros incorporados nesta proposta. SVG original, fonte do dispositivo. Não presumir licença de galeria ou de produto. Antes de qualquer reutilização, registrar autor, URL, versão imutável, licença, obrigações de distribuição e dependências em THIRD-PARTY-NOTICES.md. Bloquear a incorporação se faltarem direitos. Licença própria e instrumentos continuam na Fase 0.

#### Contrato visual proposto

Usar primitivas numeradas por tom em theme.css e mapear para --ui-* já existentes. Os pares são claro / escuro. Manter tinta escura sobre botão claro no tema escuro, branco sobre botão azul no claro. Legenda, ícone e texto acompanham cada estado. Medir combinações renderizadas, inclusive hover e disabled.

| Papel | Valores |
|---|---|
| Página, cartão, texto, apoio | #F3F6FA / #091527 · #FFFFFF / #13253B · #12254A / #F1F6FF · #4A6076 / #BED0E4 |
| Divisor decorativo, contorno, foco de 3 px | #CCD6E1 / #38516A · #768499 / #94A9C0 · #A43C00 / #FFCA75 |
| Primária, secundária e seleção | #234DD8 / #A9C6FF · #006955 / #77EDCF · #E6EDFF / #233E6B |
| Informação, sucesso, atenção, erro, crítico | #1944B2 / #BBCEFF · #006955 / #77EDCF · #804A00 / #FFCA75 · #A12646 / #FFB8C5 · #78142B / #FFD4DB |
| Indicadores e séries | Azul, menta e violeta #6039AF / #D3C2FF com traço, marcador e rótulo. Preservar unidades, origem das faixas e ausência de interpretação automática |
| Elevação e grafismo | Plano sem sombra, popover 0 6px 24px #162E5014, modal com fundo opaco. Gradiente #101E65 → #2852E9 só na marca, nunca atrás de resultados |

- system-ui, números tabulares e corpo 16/24. Apoio 14/20, seções 20/26, títulos clínicos 28/34, apresentação fluida 34–78 px. Escala 4, 8, 12, 16, 24, 32, 48 px. Raios 8, 12, 18 e 26 px. Ícones de 24 px, traço arredondado de 1,6–2 px. Símbolo isolado quadrado e assinatura horizontal. Simplificar a curva interna se desaparecer no favicon.
- Grade de 12 colunas até 1180 px úteis, uma coluna abaixo de 900, duas áreas quando houver espaço, barra retrátil a partir de 1101. Rever 580/720/900/921/1101 do estudo e da base em RB-13. A ordem visual deve seguir Tab. Controles com alvo preferencial de 44 px, rótulo persistente e foco externo. Separar botão primário, secundário, destrutivo, chip, campo, tabela, diálogo, aviso e estado vazio. Prever normal, foco, hover, pressionado, selecionado, inválido, indisponível e ocupado.
- **Funcional** • Campo, seletor, tabela, conduta, busca, editor, conexão, impressão e alerta. Dados, foco e erro imediatos. Só cor e borda em 100–160 ms. Sem animação de número, texto, gráfico clínico ou linha sob o cursor. Recolher grupos mantendo valor e foco no acionador. Confirmação de cópia somente após sucesso.
- **Expressivo** • Painel, barra, diálogo, histórico, favorito e título. Entrada por opacidade em 220 ms, escalonamento máximo total de 84 ms uma vez por rota. Indicador do título em 300 ms. Saída de camada decorativa até 140 ms, sem reter foco. Esqueleto estático de dimensões reservadas só durante espera real. Falha, vazio e nova tentativa com mensagem imediata.
- **Imersivo** • Símbolo e ilustração do login em 560 ms uma vez, deslocamento até 6 px. Campos disponíveis desde o primeiro quadro. Curva padrão cubic-bezier(.16,1,.3,1). Mola opcional só em grafismo, massa 1, rigidez 300, amortecimento 32, sem repetição. Não introduzir motor de física para isso. Preferência do sistema, redução interna ou cores forçadas zeram deslocamento, atraso, mola e transição. Nenhum loop no atendimento.

#### Execução por dependências

Os identificadores abaixo substituem as listas RB de planejamento anteriores. Os incrementos RB-motion-01 a 08 permanecem como histórico, sem reimplementação automática. Correspondência antiga → atual • 01 → 01, 02 → 02–03, 03 → 08–13, 04 → 04–05, 05–07 → 06, 08 → 13–14, 09 → 07 e 11, 10 → 14–15, 11 → 02, 12 → 09, 13 → 03–13, 14 → 14–16. A lista geral da Fase 1 mantém o aceite transversal. A decisão de Dan precede mudanças de produto. P0 clínico e de segurança tem precedência.

| Frente e estado | Objetivo e justificativa | Depende de • arquivos e execução | Teste, aceite e evidência exigida |
|---|---|---|---|
| RB-01 • auditada em ambiente local | Fixar referência para distinguir regressões existentes | Base Git • comparar index, controlados, receituário, TO e histórico. Repetir phase1-capture e audit-css-cascade por revisão | Conferir login, 16 rotas e dois frames. Arquivar capturas, CSS e revisões acima. Estados internos exaustivos seguem em 15 |
| RB-02 • Viva aprovada | Escolher direção sustentável durante o atendimento | 01 • comparar as três linhas e referências desta seção com Confluencia.html. Registrar decisão e restrições de licença | Percorrer busca, edição e retorno em ambas as cores. Anexar escolha de Dan e ressalvas |
| RB-03 • símbolo aplicado | Diferenciar a marca sem trocar o nome | 02 • desenhar versões de equipe-027.svg, adaptar favicon de index.html e assinatura de auth.js. Conferir direitos e uso monocromático | Capturas a 16/32/48 px, tela pequena e alto contraste. Símbolo legível e aprovação registrada |
| RB-04 • temas aplicados | Distinguir ação, estado e leitura | 02 • mapear pares acima em theme.css, declarar esquema em index.html, manter fallback e impressão | Matriz de contraste com ≥4,5 para texto comum, ≥3 para texto grande e controles relevantes. Anexar shared-design e amostras manuais |
| RB-05 • tokens aplicados | Dar previsibilidade aos componentes e reduzir sobreposição | 03,04 • definir escala, grade e variantes no theme.css e design.css. Mapear seletores legados de style.css antes de migrar | Comparar propriedades via css-cascade-browser e registrar exceções intencionais por estado. Nenhum corte ou perda de foco |
| RB-06 • movimento integrado | Coordenar os três níveis sem bloquear entrada | 05 • estender tokens de theme.css e dashboard-cards.css. Aplicar redução ao host e frames, cancelar ao trocar de rota e não repetir após render | rb-motion, rb-dashboard-entry e rb-module-motion em normal, reduzido e cores forçadas. Gravar perfil sem loop nem atraso de ação |
| RB-07 • componentes em validação | Unificar componentes, mantendo semântica e falhas identificáveis | 05,06 • migrar botões, chips, campos, detalhes, diálogos e toast em app.js, workflow.js e design.css por família. Remover duplicação apenas após comparação | phase1-components e connection-states. Registrar teclado, offline, espera, erro e recuperação em seis larguras com valores intactos |
| RB-08 • login integrado | Dar identidade ao acesso sem comprometer sessão | 03,07 • adaptar somente apresentação em auth.js, design.css e index.html. Manter convite, recuperação, nova senha, mensagens genéricas e logout | auth.test, session-browser e captura de espera/erro/retorno. Foco imediato e sem alteração de permissões. Sessão real em ambiente autorizado |
| RB-09 • navegação integrada | Descobrir módulos sem perder contexto | 07 • corrigir dica Ctrl K conforme ensaio, revisar atalhos de ação em app.js e shortcuts.js. Evitar conflito com QuickExam, medir barra recolhida e manter foco | rb-sidebar, rb-palette, axe, voz e toque. Esc retorna ao acionador. Anexar evidência de rascunho e nome acessível sem divergência |
| RB-10 • painel integrado | Trazer módulos para a primeira área visível | 09 • em app.js e dashboard-cards.css priorizar favoritos existentes e índice. Manter acesso a links externos, organização, pesquisa e histórico. Não criar indicadores | Comparar vazio, favoritos, nomes longos e busca sem resultado. Comprovar 14 destinos, sem duplicar IDs, e sem replay após render |
| RB-11 • módulos em validação | Harmonizar módulos sem distorcer registros | 07,09 • seguir mapa da auditoria em lotes geral/crônicos, saúde da mulher/infância, catálogo, documentos e TO. Adaptar controlados.css e rx-workflow.css em tela. Alterar TO só pela origem | Corpus Fase 2, contraception, specialist-recovery, catalog-states, document-fidelity. Comparação literal, duas vias e hashes do bundle. Revisão profissional independente |
| RB-12 • edição testada localmente | Preservar digitação contínua e revisão | 07,09 • vestir quickexam.js, workflow.js e editor sem mudar algoritmos. Manter unidades, comparadores, conflitos, desfazer, foco, modal e rascunhos por modo | lab, quickexam e editor-zoom. 91 chaves, dez entradas sem mouse nem envio, p95 local <50 ms, texto idêntico e revisão manual preservada. Anexar logs |
| RB-13 • responsivo integrado | Evitar que tema ou largura escondam informação | 08–12 • harmonizar breakpoints em style.css e design.css, transmitir tema por interface suportada. Preservar contraste do TO e print independente | mobile, theme, to-shadow-theme e impressão. Capturar 320/360/390/768/1024/1440, rotação, zoom 200%, teclado móvel e cores forçadas. Sem rolagem indevida |
| RB-14 • medição local, aceite aberto | Proteger leitura e fluidez | 01 e cada lote, fechar após 13 • repetir axe-browser e repeat-http-measure, inspecionar pintura, fontes, tarefas longas e remontagem | Três pares por revisão, traços de frames próximos de 16,7 ms a 60 Hz e comparação de campo conforme Fase 1. Sem bloqueadores de contraste, voz e teclado. Anexar dados brutos e revisão manual |
| RB-15 • regressão local | Evitar regressões de jornada | 14 • executar check, test, verify:to e roteiros de tests em CI e aparelhos físicos. Simular sessão, falha e retorno. Usar exclusivamente casos fictícios | Matriz versão × tema × estado × dispositivo, diffs visuais, prova de exportação e reteste de cada falha. Nenhuma regressão aberta |
| RB-16 • aguardando | Entregar versão rastreável e reversível | 15 • consolidar neste ROADMAP, README, avisos e evidências em docs/tcr. Documentar reversão por commit, testar manifesto e obter decisão de integração | Conferir links, licenças, CI, restauração e aceite de Dan. Registrar limites físicos, clínicos e acadêmicos separadamente. Sem deploy automático pela proposta |

#### Medidas e evidências desta rodada

Chromium 133.0.6943.0 em Linux, Node 24.24.0, serviços externos bloqueados no navegador, dados fictícios. scripts/repeat-http-measure.cjs em duas árvores com três pares alternados, HTTP local, movimento reduzido, 16 rotas por passagem. Medianas em ms, do ac30a76 ao 7b533b2. A comparação é entre versões existentes, não entre o produto e o demonstrador.

| Largura | LCP login | Painel | Evolução | Exames | Maior interação amostrada |
|---|---|---|---|---|---|
| 390 | 60 → 72 | 35 → 35 | 44 → 44 | 72 → 89 | 24 → 24 |
| 1440 | 88 → 100 | 35 → 37 | 44 → 43 | 71 → 73 | 16 → 16 |

Corpo gzip do login 210.233 → 215.127 bytes (+4.894). Mediana da soma de deslocamentos sem interação zero. Investigar o aumento móvel antes de adicionar efeitos. Amostra pequena, sem inferência de causalidade, FPS efetivo, INP ou CLS de campo.

- Na árvore 7b533b2 passaram check (37 arquivos), verify:to (924.311 bytes), 182/182 testes de pacote e 11 roteiros de navegador • mobile, os sete rb-*, quickexam, phase1-components e document-fidelity. 128 combinações de rota e dimensão sem transbordamento detectado. Busca síncrona p95 de 0,7/0,9/0,8 ms em 320/390/1440. Dez exames por modo, zero cliques e submissões. Conferidas prévia, cópia, TXT, três páginas PDF e duas vias em A4. A verificação axe separada encontrou o problema descrito em RB-09.
- Em Confluencia.html, seis telas × seis larguras × dois temas sem transbordamento horizontal da página. Axe 4.14.0 sem violações reportadas em 24 varreduras a 390 e 1440 após corrigir o marco das preferências e o anúncio de seleção. Verificados “glicada”, setas, Enter e retorno ao texto fictício. Não constitui certificação WCAG. Falta validar a proposta com Dan, leitores de tela, aparelho real, revisão assistencial e desempenho da futura implementação.

**Aceite:** identidade aprovada por Dan; protótipos e tokens documentados; todos os módulos preservados; microinterações consistentes e não bloqueantes; modo de movimento reduzido; nenhuma regressão de segurança, fidelidade clínica, edição ou impressão; desempenho medido e comparação registrada. Não marcar concluído por proposta ou geração de código.

#### Execução remota e fila de integração

- [ ] OP-01 — Preparar alterações em ciclos horários, inclusive fora do horário comercial, usando GitHub autorizado e ROADMAP.md como fonte única; priorizar P0/P1/P2 e dependências.
- [ ] OP-02 — Manter branch isolada, commits verificáveis e PR em rascunho quando permitidos; se a escrita estiver bloqueada, gerar patches cumulativos com SHA base, caminhos, evidências e instruções. Não alterar main nem produção automaticamente.
- [ ] OP-03 — Registrar testes executados e pendentes, riscos, alterações e ordem de integração. Não duplicar trabalho ativo nem depender do ZORD para tarefas independentes.
- [ ] OP-04 — Integrar localmente somente após aviso/autorização expressa de Dan e verificação de conexão, git status, alterações locais, backup e compatibilidade; testar e corrigir de forma reversível. Não desligar a máquina automaticamente. Preservar dados e utilizar apenas casos fictícios.

#### Histórico de incrementos • IDs RB anteriores à revisão de 12/12

Incremento RB-motion-01 preparado remotamente em 08/12/2026: tokens de movimento, spotlight estático acionado por hover/foco e feedback direcional dos cards; atmosfera estática no login e transições de controles. Implementação original em CSS, sem copiar código de terceiros e sem novas dependências. Integração local em 08/12/2026, branch prep/rebranding-motion-20261208, base ac30a76: git diff --check, npm run check (37 arquivos), npm test (181/181 após adequar a asserção do media query), npm run verify:to, phase1-components-browser (320, 360, 390, 768, 1024 e 1440 px) e tests/rb-motion-browser.cjs (Brave; Spotlight, hover, seta, reduced motion, forced colors e Enter) aprovados. CI remoto, desempenho comparativo, dispositivos físicos e avaliação profissional pendentes. A entrada animada escalonada permanece planejada para implementação que não se repita em cada render. Nenhum critério marcado como concluído.

Incremento RB-motion-02 em 08/12/2026: Command Palette integrada ao diálogo de módulos existente, com Ctrl+K/Cmd+K, normalização de acentos e termos múltiplos, relevância com favoritos como desempate, resultado anunciado, setas, Enter, Esc, retorno de foco e animação curta respeitando reduced motion. Sem novas dependências. Preservada a navegação original, favoritos, rascunhos e o QuickExam. Evidências: npm run check (37 arquivos), npm test (181/181), phase1-components-browser (seis larguras) e tests/rb-palette-browser.cjs (Brave; 390 e 1440 px, movimento normal/reduzido, atalhos, foco, resultados e rascunho fictício). Corrigido Esc consumido pelo campo search no Chromium. RB-12 parcial: atalhos para ações além de módulos, teste físico e leitores de tela pendentes. RB-13 parcial: sidebar retrátil e remodelação mais ampla pendentes. CI remota não verificada.

Incremento RB-motion-03 em 08/12/2026 (base 811eeeb): sidebar desktop retratil com estado em memoria, controle por teclado, nomes acessiveis, indicador ativo inclusive no historico e area de trabalho/receituario ampliada sem remontar formularios. Sem novas dependencias. Movimento reduzido desativa transicoes. npm run check (37), npm test (181 testes), npm run verify:to, rb-sidebar-browser (390, 1120 e 1440 px, movimento normal/reduzido), rb-palette-browser e phase1-components-browser (seis larguras) aprovados com dados ficticios. Custo de layout da transicao de largura, leitor de tela e validacao fisica pendentes; RB-13 parcial, sem encerramento de criterio.

Incremento RB-motion-04 em 08/12/2026 (base 1770824): entrada escalonada dos 14 cards do dashboard somente ao acessar a rota, sem repetir ao renderizar a mesma tela. Opacidade discreta (sem deslocar alvo clicavel), duracao de 220 ms e atraso limitado a 84 ms, sem animacao persistente, desativada em movimento reduzido e cores forcadas. Corrigida regressao de hover observada no primeiro ensaio; teste aguarda o estado visual real em vez de um atraso fixo. rb-dashboard-entry-browser (390/1440 px, quatro configuracoes), rb-motion-browser, npm run check, npm run verify:to e npm test (181/181) aprovados com dados ficticios. RB-13 parcial; desempenho comparativo, revisao visual em dispositivos e identidade definitiva pendentes.

Incremento transversal Fase 1/2 em 08/12/2026 (base 2874a64): evolução geral separa as 13 opções de conduta existentes em procedimentos realizados, solicitações/encaminhamentos, orientações e acompanhamento. Detalhes da administração e retorno acompanham seus respectivos grupos; chaves, opções, narrativa e rascunho preservados, sem inferência de atos clínicos. Novo teste específico aprovado; npm test 182/182, check, verify:to, phase1-components em seis larguras, editor-zoom 200% e rb-sidebar-browser aprovados com dados fictícios. Validação profissional e revisão integral continuam pendentes.

Incremento RB-motion-05 em 08/12/2026 (base 6d4c58f): transição de rota mediante acento decorativo de 300 ms no cabeçalho, sem alterar opacidade, posição ou disponibilidade dos campos clínicos; sem repetição ao renderizar a mesma rota. Movimento reduzido e cores forçadas desativam o efeito. rb-module-motion-browser (390/1440 px, quatro configurações), check, verify:to e 182/182 testes aprovados com dados fictícios. Primeiro ensaio corrigido para expandir a seção recolhida antes da digitação. RB-13 parcial; medição comparativa e avaliação física pendentes.

Incremento RB-motion-06 em 08/12/2026 (base 937376d): refinamento visual do QuickExam com seleção destacada, feedback semântico de sucesso/erro, controles de 44 px, descrição acessível dos registros e estados de movimento reduzido/cores forçadas. Algoritmo, unidades, resultados e regras de coletas preservados. rb-quickexam-browser (320/390/1440 px, quatro configurações), quickexam-browser com axe, phase1-components em seis larguras, check, verify:to e npm test 182/182 aprovados. Dois fluxos de dez exames com narrativa idêntica, zero cliques e submissões; p95 de busca local síncrona 2,0/1,6/1,7 ms em 320/390/1440 px (não INP). Axe instalado somente em pasta temporária, após caminho inicial inexistente. Validação em aparelhos físicos e leitores de tela pendente. RB-13 parcial.

Incremento RB-motion-07 em 08/12/2026 (base b1d1a6b): editor clínico com diferenciação visual de modo automático/manual, alterações posteriores do formulário e texto parcial, contador fora da camada de realce, status sem anúncios redundantes, foco e ferramentas responsivas. Transições de 160 ms restritas a controles e desativadas em movimento reduzido; impressão e narrativa preservadas. rb-editor-browser (320/390/1440 px, quatro configurações), editor-zoom-browser (200% em duas larguras), phase1-components em seis larguras, check, verify:to e npm test 182/182 aprovados com dados fictícios. Ensaio inicial corrigido para usar o botão de revisão móvel, em vez do controle desktop oculto. Sem novas dependências. Validação física, leitores de tela, CI remoto, desempenho comparativo e identidade definitiva pendentes; RB-13 permanece parcial.

**RB-Motion-08 — identidade e login (proposta para aprovação de Dan).** Três linhas que fazem a mesma curva representam profissionais que compartilham uma direção de cuidado. O símbolo acompanha o nome Equipe 027 e funciona isolado no favicon. A composição usa Georgia para o título editorial e a fonte de sistema para campos, botões e mensagens. O verde profundo (#163E3E) identifica a marca, a menta (#A4E5D9) sinaliza a ação principal, a ardósia (#1A252F) delimita o formulário e o branco frio (#EEF4F6) dá contraste ao texto. O foco usa o azul do sistema (#A9D8FF).

O painel editorial e o formulário dividem a tela ampla. Até 720 px, o cabeçalho compacto prioriza os campos. Entrada, recuperação por e-mail e definição de senha compartilham a composição. [Desktop](docs/tcr/rb-motion-08/login-1440.png) · [Celular](docs/tcr/rb-motion-08/login-390.png). Evidências locais: check, 182/182 testes e verify:to aprovados. Chromium em 320, 390, 768 e 1440 px: símbolo carregado, sem rolagem horizontal, recuperação aberta por teclado e retorno ao login. Movimento reduzido ativado no ensaio; botão principal visível em cores forçadas. Pendentes aprovação da marca, CI remota e homologação em aparelho físico com leitor de tela.


### QuickExam — entrada de resultados pelo teclado

P1 de experiência da Fase 1. A Fase 2 acompanha a fidelidade da evolução, unidades e separação entre solicitação e avaliação. A Fase 3 acompanha isolamento, privacidade e regressões como P0. Evidências reproduzíveis em [QuickExam](docs/tcr/quickexam/README.md).

| ID | Critério de conclusão | Estado técnico |
|---|---|---|
| QE-01 | Inventariar os 91 campos, EAS, EPF, unidades, regras, estado, eventos, gerador e publicação. Executar a base anterior. | Validado |
| QE-02 | Pesquisar as 91 chaves e verificar precedência, aliases, acentos, prefixos, categorias, empates e tolerância a erros. | Validado |
| QE-03 | Navegar por setas, selecionar por Enter, fechar por Esc e exigir escolha em empate. | Validado |
| QE-04 | Completar dez exames pelo teclado, com retorno do foco e zero submissões. | Validado |
| QE-05 | Confirmar entradas com números no nome, zero, vírgula, ponto, comparador, unidade e texto. | Validado |
| QE-06 | Registrar componentes opcionais do hemograma e laudos EAS/EPF, incluindo validação de conflito e coleta repetida. | Validado |
| QE-07 | Editar, remover, desfazer e diferenciar datas sem substituir silenciosamente um resultado. | Validado |
| QE-08 | Obter a mesma narrativa no cenário comparativo, preservar texto manual, rascunhos e separação de modalidades. | Validado |
| QE-09 | Salvar favoritos, apresentar recentes/frequentes, usar grupos de chaves em sequência e limpar as preferências ao encerrar. | Validado com conjunto, frequência, recentes e reinício |
| QE-10 | Validar alvos e semântica, três larguras, teclado virtual e leitura falada no dispositivo. | Validação parcial; aparelhos físicos pendentes |
| QE-11 | Medir a atualização local das sugestões e verificar p95 abaixo de 50 ms no cenário documentado. | Validado em navegador automatizado |
| QE-12 | Comparar três fluxos com dez exames fictícios, conferir texto, interações e regressão. | Validado em simulação técnica |
| QE-13 | Publicar documentação, executar CI, integrar no repositório e conferir os recursos servidos pelo Pages. | Validado em 02/12/2026: CI 46782065412 e 22 recursos publicados conferidos na revisão 8deaa3d |

## 6. Fase 2 — auditoria textual, coerência e fidelidade clínica
Escopo: 100% dos textos visíveis e gerados: login, navegação, descrições, títulos, labels, placeholders, alertas, ajuda, validações, mensagens de rede, exportações, impressão, relatório e todos os modelos clínicos. Inventariar origem (arquivo/função), variante, condições, saída esperada, revisão técnica, revisão profissional e teste. Usar AUDITORIA-TEXTOS.md como evidência anterior, não como aprovação atual.
- [ ] Catalogar textos por módulo e remover inconsistências terminológicas, ortografia, acentuação, concordância, pontuação, abreviações, redundâncias e rótulos técnicos indevidos.
- [x] Criar guia de redação pt-BR: linguagem objetiva, respeitosa, impessoal quando cabível e profissionalmente neutra; distinguir relato, observação, avaliação, intervenção, resposta e plano; respeitar sequência temporal e modalidade/local explicitamente selecionados.
- [ ] Revisar composição narrativa por regras de módulo, com conectivos naturais, parágrafos contínuos e transição harmônica. Evitar lista mecânica de campos ou frases truncadas. Preservar medidas, datas, unidades, fontes, nomes de medicamentos e texto livre sem mudança semântica.
- [ ] Revisar geral, HAS, DM, HAS+DM, exames (solicitação/avaliação), renovação, receituário, pré-natal, puericultura, citopatológico/DNA-HPV, DIU, Implanon, TO ambulatorial e hospitalar (UTI, Eixo Crítico, Pediatria, Clínica Médica/Cirúrgica, Katz/MIF e sinais vitais antes/depois quando registrados), controlados e qualquer módulo novo identificado.
- [ ] Verificar combinações de campos vazios, completos, incompatíveis, negativos/positivos, opcionais, repetidos, números zero, datas inválidas e procedimentos interrompidos. Exibir divergências para revisão sem apagar conteúdo ou preencher informação inventada.
- [ ] Assegurar que solicitação não seja descrita como avaliação/realização, relato não seja convertido em achado confirmado e pedido de renovação não implique prescrição; condutas, consentimento, exame normal, orientação e avaliação médica só se informados.
- [x] Preservar edição manual, cópia exata, histórico temporário, rascunhos separados e confirmação antes de sobrescrever.
- [x] Criar corpus de cenários fictícios e golden tests de saída por módulo, com asserções de ausência de inferências, dados omitidos, duplicações e contradições. Testar casos-limite, alterações de modo e retorno ao rascunho.
- [ ] Revisar terminologia clínica e protocolos locais com profissionais habilitados; registrar fonte, versão, data, responsável, ressalvas e decisão. Não usar serviço externo para enviar texto clínico; não automatizar interpretação clínica.
**Exemplo fictício:** “Paciente comparece à unidade para solicitar exames de rotina. Registra-se a solicitação dos exames informados. Foi orientado retorno à unidade para continuidade do cuidado.” Somente afirmar comparecimento, solicitação efetiva e orientação se explicitamente registrados. Se apenas pediu exames, escrever “solicita”; não presumir atendimento médico.
**Aceite:** catálogo completo, casos fictícios aprovados tecnicamente, sem fatos inferidos ou perda de dados, leitura fluida e revisão profissional documentada antes de uso assistencial.

## 7. Fase 3 — segurança, privacidade e qualidade clínica
- [ ] Auditar Supabase real: autorização, Edge Function username-login, acesso individual, política de senhas, rotação se necessária, abuso, recuperação, expiração/revogação, logout, perda de rede e sessões. Não expor credenciais.
- [ ] Verificar memória/armazenamento, clipboard, impressão, logs, exportações, equipamentos compartilhados, retenção, eliminação, incidente e responsabilidades de privacidade. Revisar LGPD institucionalmente.
- [ ] Validar faixas laboratoriais ilustrativas, unidades, métodos, idade, jejum, gestação e fonte do laudo; sem diagnóstico automático. Revisar todos os modelos e instrumentos, condições de uso e impressão física.
- [ ] Executar npm run check, npm test, npm run verify:to, testes de navegador e smoke de publicação aplicáveis; ampliar CI e regressões para novas funcionalidades.
- [ ] Verificar disponibilidade/versão do catálogo controlados com fonte oficial e condições de receituário; não inferir exceções normativas. Atualizações versionadas e testadas.
- [ ] Registrar riscos, gravidade, reprodução, correção, evidência e reteste; teste positivo e negativo de permissões; documentar bloqueadores de homologação.
**Aceite:** nenhuma falha bloqueadora conhecida nos percursos selecionados; segurança e privacidade revisadas por responsáveis; publicação versionada e reversível. Homologação assistencial depende de termo institucional separado.

## 8. Fase 4 — ambiente de pesquisa / simulação
- [ ] Criar entrada e banner persistente “SIMULAÇÃO — DADOS FICTÍCIOS — NÃO UTILIZAR EM ATENDIMENTO REAL”.
- [ ] Segregar rotas, configuração, estado, rascunhos, exportações e dados; limpar entre cenários e participantes, na saída e em falhas de conexão; testar isolamento.
- [ ] Marcar/desabilitar impressão e exportação de simulação conforme protocolo; não exigir dados/credenciais de pacientes.
- [ ] Começar com dados fictícios em memória; armazenamento persistente somente se protocolo e segurança autorizarem. Não duplicar autenticação/modelos; autorização efetiva no servidor se houver backend.
**Aceite:** isolamento verificado, zero mistura de resultados, clínica preservada, fluxo de dados documentado.

## 9. Fase 5 — cenários, tarefas e instrumentos
- [ ] Criar banco fictício versionado: ID, versão, módulo, objetivo, dados, instrução uniforme, critério de sucesso. Incluir interrupção/retorno se pertinente.
- [ ] Elaborar checklist de observador, erros críticos/omissões/preferências, ajuda e gabarito de fidelidade documental revisado por profissionais.
- [ ] Fluxo participante: instruções → tarefas → questionário → encerramento → limpeza. Código pseudônimo; não solicitar nome, CPF, CNS, prontuário ou e-mail sem justificativa aprovada.
- [ ] Selecionar SUS validada em português e condições de uso adequadas, se confirmada; registrar fonte, licença, versão e regras; itens incompletos sem imputação.
- [ ] Questionário complementar próprio claramente identificado, feedback opcional sem dados pessoais, mensagens neutras; consentimento conforme protocolo, não substituído por termos de uso.
**Aceite:** aplicação reproduzível por dois avaliadores, regras de sucesso/erro anteriores à coleta, instrumentos e casos validados metodologicamente.

## 10. Fase 6 — indicadores e relatórios
- [ ] Definir previamente taxa de conclusão (concluídas/iniciadas ×100), tempo (fim−início com pausa definida), erros por categoria, ajuda, SUS conforme versão autorizada e distribuição de percepção.
- [ ] Cronômetro com início/pausa/fim; não capturar digitação ou clipboard. Versionar sistema, cenários, instrumentos e regras.
- [ ] Modelo mínimo: research_session (ID, versão, cenário, horários necessários), task_result (tempos, conclusão, ajuda, erros), usability_response (versão, respostas, escore válido), feedback opcional e study_release imutável.
- [ ] Separar dados brutos e agregados; painel descritivo com n e faltantes; exportar CSV/JSON adequado ao destinatário, pseudonimizado/anonimizado conforme protocolo; revisar texto livre antes de exportação pública.
- [ ] Definir acesso, retenção, backup, eliminação e autorização no servidor se persistir; testar permissões e cálculo com dataset fictício e conferência independente.
**Aceite:** resultados reproduzíveis, nenhuma coleta desnecessária, dados faltantes e exclusões transparentes.

## 11. Enquadramento científico e fases 7–8
Título de trabalho: Desenvolvimento e avaliação de uma plataforma digital de apoio aos registros clínicos e à organização do processo de trabalho na Atenção Primária à Saúde.
Pergunta: como profissionais avaliam usabilidade e adequação funcional do Equipe-027 em tarefas simuladas de registro clínico na APS?
Objetivo: desenvolver, aprimorar e avaliar usabilidade e adequação funcional em cenários simulados; levantar necessidades, descrever arquitetura e salvaguardas, construir cenários, medir conclusão/tempo/erros, investigar percepção e documentar limitações.
Delineamento preliminar: pesquisa metodológica de desenvolvimento tecnológico, potencialmente métodos mistos; confirmar com orientador. Sem comparação controlada, não alegar superioridade ao fluxo usual; se comparativo, definir equivalência, treinamento, ordem, amostragem e análise.
### Fase 7 — validação e estudo
- [ ] Confirmar autorizações éticas/institucionais pertinentes antes de recrutamento e coleta, treinamento, versões e instrumentos.
- [ ] Executar piloto autorizado, documentar dificuldades e ajustes; congelar versão, cenários, instrumentos, dicionário, plano de análise e exclusões antes da coleta principal.
- [ ] Aplicar roteiro uniforme; verificar perdas, duplicidades e inconsistências sem alterar respostas; analisar dados reais conforme protocolo; registrar limitações, amostragem, treinamento e efeito de aprendizagem.
**Aceite:** rastreabilidade entre cada resultado, cenário e versão, sem conclusão causal indevida.
### Fase 8 — entrega acadêmica
- [ ] Manual de uso/avaliador, arquitetura, fluxo de dados, histórico e capturas fictícias.
- [ ] Métodos, resultados reais, discussão, limitações, relatório técnico, versão demonstrável, material de defesa; citações conforme ABNT NBR 10520 e demais normas aplicáveis.
- [ ] Entregar pacote congelado e evidências verificáveis; distinguir implementado, validado, proposto e não avaliado.
**Aceite:** objetivos, métodos, dados e conclusões coerentes; percurso reproduzível; nenhuma liberação assistencial implícita.

## 12. Requisitos do módulo de pesquisa
| ID | Requisito | Evidência |
|---|---|---|
| TCR-RF-01 | Identificação persistente da simulação | navegação |
| TCR-RF-02 | Cenários fictícios versionados | reprodução |
| TCR-RF-03 | Reinício limpo | isolamento |
| TCR-RF-04 | Checklist de observação | ficha |
| TCR-RF-05 | Instrumento de usabilidade | respostas válidas/incompletas |
| TCR-RF-06 | Código pseudônimo e versão | registro |
| TCR-RF-07 | Tempo e conclusão | casos de controle |
| TCR-RF-08 | Indicadores | cálculo independente |
| TCR-RF-09 | Exportação | revisão de campos |
| TCR-RF-10 | Painel agregado | totais conferidos |
| TCR-RF-11 | Perfis se exigidos | autorização servidor |
| TCR-RF-12 | Relatório de versão/incidentes | release |
Requisitos transversais: privacidade, segurança, usabilidade, acessibilidade, confiabilidade, manutenibilidade. Documentos de evidência em docs/tcr: escopo, protocolo, cenários, instrumentos/licenças, dicionário, gestão de dados, matriz de validação, histórico e resultados. Não criar roadmaps adicionais.

## 13. Portões de decisão
- [ ] A: escopo metodológico aprovado (objetivos, módulos, métricas, protocolo).
- [ ] B: ambiente isolado seguro para piloto, cenários fictícios e regressões aprovadas.
- [ ] C: autorizações éticas e institucionais pertinentes, instrumentos e consentimento adequados.
- [ ] D: após piloto autorizado, ajustes registrados, versão congelada e plano de análise definido; coleta principal autorizada.
- [ ] E: dados e resultados rastreáveis, relatório e versão demonstrável arquivados.

## 14. Riscos e definição de pronto
Escopo excessivo → 2–4 fluxos; mudanças durante coleta → congelamento; uso de dados reais → isolamento; coleta sem autorização → gates; acesso indevido → auditoria e testes negativos; instrumento inadequado → validação; causalidade indevida → desenho adequado; regressão → testes; exposição em exportação → minimização; remoção equivocada → inventário e Git; alteração semântica → golden tests e revisão profissional.
Entrega concluída somente com requisito implementado, teste automatizado e manual aplicável, ausência de regressão conhecida, documentação, evidência, riscos residuais e distinção entre conclusão técnica, validação profissional, aptidão para pesquisa e homologação assistencial. Não declarar aprovação ética ou institucional por automação.

## 15. Decisões e próximo ciclo

### Evidências de execução — 26/11/2026
- Base sincronizada b575558; alterações restritas a catálogo, testes e documentação. Rascunhos continuam em memória; sem dados reais.
- Node 24.22.3: npm run check, 137/137 testes de npm test, npm run verify:to aprovados (bundle 923594 bytes).
- Brave + Playwright Core isolado: mobile-browser aprovado em oito viewports, 16 rotas, sem ocorrências de overflow no teste; formulário e texto manual preservados após catálogo. theme-browser aprovado em 1440 e 390 px (90 seções por largura; menores razões de contraste medidas 4,54 e 5,55; não constitui auditoria WCAG completa). session-browser aprovado em logout simulado HTTP 204 e 503; retorno preserva texto, limpeza verificada. inventory-browser aprovado com requisições de rotas e assets registrados em docs/tcr/INVENTARIO-TECNICO.md.
- Fase 0: matriz, inventário e proposta de fluxos entregues. Fechamento integral ainda condicionado a escopo acadêmico aprovado, cobertura fina de dependências, baseline de desempenho/dispositivos reais e revisão de segredos/licenças/documentação histórica (seção 2). Não presumir homologação. Próxima tarefa técnica: concluir essas verificações; não avançar gate acadêmico sem autorização.

Em aberto: programa e normas do TCR, recorte, módulos avaliados, instrumentos/licenças, amostragem, persistência, autorizações e condições de assistência. Primeiro completar Fase 0 e baseline; executar Fases 1 e 2 em frentes equilibradas e controles da Fase 3 desde o início. Só então desenvolver pesquisa isolada e avançar aos gates. Manter este arquivo atualizado após cada fase; não criar um novo planejamento concorrente.

### Evidências complementares — 26/11/2026
- npm audit --omit=dev: zero vulnerabilidades reportadas, 10 dependências de produção segundo metadados do npm.
- Baseline DOM simulado (mediana/p95 ms): geral 11.63/15.18; renovação 13.27/17.08; pré-natal 23.92/31.74; puericultura 37.65/44.25; TO 19.41/25.67. Script measure.cjs apresentou erro assíncrono após imprimir métricas; resultados preliminares, não aceite.
- Licenças: avisos originais de dependências de produção instaladas e versões conferidas com lockfiles de Equipe-027 e Projeto-TO (origem af9088309a09) reunidos em THIRD-PARTY-NOTICES.md e incluídos no manifesto de publicação CI. html2canvas mantém aviso MIT no arquivo. Inventário conservador, não SBOM exaustiva.
- Pendentes: licença do código próprio por decisão do titular, verificação de ativos/fontes e instrumentos, composição exata dos bundles, segredos e configuração remota; baseline em dispositivos reais e correção do script de medição. Fase 0 permanece aberta.

### Complemento técnico — 26/11/2026
- Corrigido measure.cjs; saída 0, mediana/p95 (ms): geral 11.07/14.91, renovação 13.75/16.71, pré-natal 21.87/28.04, puericultura 37.81/44.53, TO 19.94/24.10.
- Baseline de navegador: tests/performance-browser.cjs aprovado em 1440×900 e 390×844, 16 rotas por viewport, zero erros de página. Evidência em docs/tcr/BASELINE-DESEMPENHO.md; medidas sintéticas, gzip estimado, cobertura acumulada e heap CDP, não dados de campo.
- Triagem heurística de 84 arquivos textuais rastreados sem correspondências nos padrões selecionados; UMD Supabase igual após normalização de finais de linha e espaços externos. Não prova ausência de segredos nem substitui auditoria remota.
- README, relatórios históricos e guia de publicação reconciliados quanto à governança e avisos de terceiros. Nenhum arquivo removido.
- Permanecem abertos grafo exaustivo, cobertura por rota/interação, desempenho físico e rede real, licenças de fontes/instrumentos, histórico de segredos e configuração remota autorizada; escopo acadêmico e licença própria dependem dos responsáveis.

- Regressão integrada: npm run check, npm run verify:to e npm test concluídos com saída 0; 137/137 testes aprovados.

### Fechamento da auditoria local — 26/11/2026
- Grafo: 52 arquivos, 33 referências locais, 121 candidatos globais, eventos em 22 entradas, zero destinos locais ausentes no levantamento. Histórico main: 87 commits e 477 blobs examinados, zero correspondências nos padrões selecionados.
- Fontes Onest/Inter OFL 1.1; MIF e demais instrumentos inventariados, direitos não presumidos. Registro de remoções e limites em docs/tcr/AUDITORIA-COMPLEMENTAR.md.
- Auditoria local documentada e reproduzível, sem alterações clínicas. Gate integral da Fase 0 permanece condicionado aos itens abertos das seções 2 e 4. Preparação de Fase 1 somente com autorização explícita para paralelizar pendências externas; não implica homologação.

### Consolidação de estabilidade — 26/11/2026, 11h36 BRT
- Base local/remota conferida: 4cbf28d904e09e12b33bd0b6979f1df0bc513e1c, árvore limpa antes da consolidação.
- GitHub Actions: cinco execuções mais recentes da main concluídas com sucesso (b575558, 41f3651, cbd83f7, ff7573c, 4cbf28d). Na execução https://github.com/danvdss/equipe-027/actions/runs/45831659892 os jobs quality e deploy foram aprovados; conclusão às 10h42 BRT.
- Pages: THIRD-PARTY-NOTICES.md retornou HTTP 200 com cabeçalho esperado; bundle TO público de 923594 bytes coincide por SHA-256 com o arquivo local. Verificação de disponibilidade e integridade, não homologação assistencial.
- Revalidados npm run check (34 arquivos próprios) e npm run verify:to (origem af9088309a09), saída 0. Regressão local anterior 137/137 permanece como evidência da base testada.
- Processos: três Node iniciados às 06h56 aparentam integrar os serviços de conexão remota; nenhuma execução de teste/auditoria do projeto ou Git/npm ativa na amostragem. Nenhum processo interrompido. Não inferir ausência de trabalho não salvo em outros aplicativos.
- Não houve alteração funcional nesta consolidação. As pendências residuais das seções 2 e 4 permanecem abertas; não iniciar remodelação até decisão explícita sobre paralelização. Não confundir publicação técnica com aprovação institucional ou acadêmica.

### Fase 1 — início autorizado, 26/11/2026
- Autorizado o início da remodelação visual pelo titular, sem presumir encerramento integral da Fase 0. Pendências externas continuam abertas nas seções 2 e 4; não autoriza pesquisa nem uso assistencial.
- Primeira entrega incremental: theme.css ganhou tokens de tipografia nativa, raios, espaçamento, sombra e transição de 160 ms; design.css harmoniza login, cabeçalhos, navegação e superfícies; dashboard-cards.css compacta bento com acentos por módulo e remove animações decorativas contínuas. index.html deixa de solicitar Google Fonts no host e atualiza cache CSS. Os 14 cartões, rotas, ícones e fluxos clínicos foram preservados. Catálogo ainda solicita fonte externa; integração visual de catálogo/receituário/TO e deduplicação completa permanecem pendentes.
- Validação local: npm run check, npm test (137/137), npm run verify:to, inventory-browser e mobile-browser (8 viewports, 16 rotas cada, zero ocorrências) aprovados. theme-browser: 1440 e 390 px, 90 seções por largura, zero falhas, menor contraste amostrado 6,63 em ambas. Não constitui auditoria WCAG integral. Inventário confirma ausência de requisição externa no login do host; fonte do catálogo permanece.
- Próximo incremento: capturar evidência visual comparativa, completar padronização de componentes e harmonizar catálogo/receituário preservando impressão; medir desempenho antes/depois sob condições comparáveis. Nenhuma alegação de ganho de desempenho sem medição.

### Fase 1 — segundo incremento, 26/11/2026
- Padronizados campos, seções, ações do editor, estados selecionados, controles do receituário, catálogo e contêiner/navegação TO com tokens existentes. Estilos novos limitados à tela; sem alteração da lógica clínica, textos normativos ou bundle privado. Catálogo passa a utilizar theme.css e fonte nativa; cores e texto das categorias preservados.
- Inventário de rede: 16 rotas locais, nenhuma solicitação externa observada no login ou catálogo. Publicação anterior 42a6464 confirmada no Actions https://github.com/danvdss/equipe-027/actions/runs/45841339201.
- Validação: npm run check, npm test 137/137, verify:to, mobile-browser (8 viewports x 16 rotas), theme-browser (1440 e 390 px, 90 seções por largura, contraste mínimo amostrado 6,63, zero falhas), release-browser (busca, desfazer/refazer, modelos, TXT e PDF multipágina) e phase1-components-browser (1440, 390 e 320 px: alinhamento das camadas do editor, rascunho preservado, busca/limpeza do catálogo e visibilidade em impressão de receituário) aprovados. Primeira regressão falhou somente na asserção literal de import CSS sem versão; corrigida para aceitar query de cache e incluir catálogo, suíte integral repetida com sucesso.
- Pendentes: evidência visual comparativa, auditoria fina de cascata e redução de duplicação, estados restantes, integração visual interna do bundle privado via origem, métricas comparáveis e acessibilidade em aparelhos reais. Não declarar conformidade WCAG ou conclusão integral da Fase 1.

### Fase 1 — evidência comparativa e acesso à busca, 26/11/2026

- Capturas no ZORD com Brave headless, movimento reduzido, sessão simulada, dados fictícios e serviços externos bloqueados. Comparação entre o fim da Fase 0 (`b5ea1ad`) e o segundo incremento (`258c557`) acrescido da mudança de posição da busca. O roteiro `tests/phase1-capture.cjs` gera seis imagens e um PDF A4 por largura e revisão. Os arquivos usam os prefixos `1440-` (1440 × 900) e `390-` (390 × 844).
- Fluxo observado no painel a 390 px: após o título, quatro links externos precediam a busca. Agora o botão aparece logo após o título. A ordem do DOM acompanha a visual. Enter abre a busca e foca o campo, Escape devolve o foco ao botão e Tab segue para o primeiro atalho. Regressão de componentes aprovada a 320, 390 e 1440 px.
- Evidências de login, painel, consulta geral, editor, catálogo filtrado, TO e impressão: [antes](docs/tcr/fase-1/antes) e [depois](docs/tcr/fase-1/depois). Painel móvel [anterior](docs/tcr/fase-1/antes/390-painel.jpg) e [atual](docs/tcr/fase-1/depois/390-painel.jpg). Impressão conferida no modo print do Chromium com exportação PDF; impressora física pendente.
- Desempenho: uma passagem de `tests/performance-browser.cjs` por revisão e largura, na mesma máquina, com 16 rotas e zero erros de página por passagem. Os recursos locais do login passaram de 674.111 para 680.054 bytes brutos (+5.943) e de 195.001 para 196.076 bytes em gzip estimado (+1.075). A abertura do catálogo passou de 531 para 244 ms no desktop e de 282 para 266 ms na largura móvel. Na consulta geral móvel, passou de 76 para 113 ms. A variação entre rotas e a amostra única impedem concluir ganho global. [Medições anteriores](docs/tcr/fase-1/antes/desempenho.jsonl) e [atuais](docs/tcr/fase-1/depois/desempenho.jsonl).
- Próxima frente: revisar regras sobrepostas do painel e estados de interface, usando estas capturas como referência. Continuam pendentes a integração visual interna do TO pela origem, medições repetidas e verificação em aparelhos reais.

### Fase 1 — consolidação dos cartões do painel, 26/11/2026

- A grade responsiva, as cores dos módulos e os estados dos cartões passaram a ser definidos em `dashboard-cards.css`. Removidos gradientes sobrepostos, pseudoelementos decorativos e regras antigas para ilustrações substituídas por SVG. Os ícones dos 14 módulos agora medem 44 px também em telas pequenas. A folha dos cartões e a de design somam 24.687 bytes no Git, ante 33.926 na base `6ee4811` (−9.239 bytes).
- No Brave, a grade apresentou uma coluna a 390 px, duas a 768 e 1100 px e seis trilhas a 1440 px, com cartões de larguras diferentes no desktop. Zero transbordamento da grade nessas quatro medições. [Cartões no celular simulado](docs/tcr/fase-1/cartoes-390.jpg).
- Regressões aprovadas no ZORD: 137/137 testes, verificação de 34 arquivos, integridade do TO publicado, 16 rotas em oito dimensões de tela e auditoria de tema com 90 seções por largura (1440 e 390 px, menor contraste amostrado 6,63). O ensaio de componentes a 320, 390 e 1440 px verificou foco no modo de cores forçadas, ausência de deslocamento no hover com movimento reduzido, marcação e desmarcação de favorito, preservação do rascunho e impressão do receituário.
- Desempenho sintético: três execuções por versão, duas larguras, 16 rotas, ordem antes/depois, depois/antes, antes/depois. Recursos locais do login passaram de 680.157 para 670.795 bytes e de 196.051 para 193.780 bytes em gzip estimado. A mediana para abrir o painel passou de 52 para 42 ms a 390 px e de 153 para 174 ms a 1440 px. Houve dispersão e sobreposição parcial com outros testes na máquina; a redução de bytes é verificável, e os tempos ainda exigem medição em campo. [Resultados por execução e rota](docs/tcr/fase-1/desempenho-cartoes.csv).
- Próxima frente da fase: verificar no navegador os estados de carregamento, vazio, falha e recuperação do catálogo e dos demais módulos. A integração visual interna do TO e a avaliação em dispositivos físicos seguem abertas.

### Fase 1 — recuperação da consulta ao catálogo, 26/11/2026

- Corrigido o fluxo que orientava a recarregar a página inteira após uma falha na leitura da base. A nova tentativa busca apenas os dados do catálogo, preservando a sessão de atendimento, o termo pesquisado e o tipo de controle. O filtro de lista fica disponível quando as listas terminam de carregar.
- Busca sem correspondência apresenta contagem zero e a orientação sobre os limites da relação nominal. Em falha, o catálogo exibe a indisponibilidade e o botão **Tentar novamente**. O botão aceita teclado, impede requisições simultâneas e, após sucesso, devolve o foco à busca se o usuário ainda estiver nele.
- Evidência reproduzível no ZORD: `node tests/catalog-states-browser.cjs` passou a 320, 390 e 1440 px em Brave com dados locais e rascunho fictício. Foram controladas a espera pela resposta, a interrupção da conexão, o HTTP 503 e uma base rejeitada pela verificação de contagem. Conferidos ausência de resultados parciais, recuperação, filtros, limpeza de busca vazia e retorno ao rascunho. `tests/phase1-components-browser.cjs` também passou nas três larguras.
- Seguem abertas a verificação dos estados nos demais módulos e a validação em aparelhos físicos. O teste de conexão interrompida simulou a falha na requisição da base com a página já aberta.

### Fase 1 — recuperação do Projeto-TO e do receituário, 26/11/2026

- **Terapia Ocupacional.** A integração oferece nova tentativa quando o módulo falha. Reutiliza o carregamento em curso, contorna o cache de uma importação rejeitada e descarta respostas destinadas a uma tela que o usuário já fechou. A evolução rápida continua disponível durante a falha. A mudança está no Equipe-027; o pacote interno do Projeto-TO segue na revisão af9088309a09.
- **Receituário.** O formulário passa a aceitar interação depois de inicializar seus controles. Falha de rede, erro HTTP e ausência do script principal oferecem recuperação no próprio módulo. Ao trocar de tela durante a espera, o receituário pode terminar de abrir em segundo plano. O foco permanece no módulo em uso e a prescrição preenchida fica disponível ao voltar durante a mesma sessão.
- **Evidências.** O teste [specialist-recovery-browser](tests/specialist-recovery-browser.cjs) controla a ordem das respostas no Brave e exercita o fluxo a 320, 390 e 1440 px, com dados fictícios. No TO, ele provoca falha, repete a tentativa pelo teclado, abre a evolução rápida antes de liberar a resposta atrasada e confere o rascunho após recuperar o módulo. No receituário, provoca três falhas sucessivas, muda de tela durante a recuperação e confere o foco e o conteúdo ao retornar. Capturas a 390 px: [TO](docs/tcr/fase-1/to-indisponivel.png) e [receituário](docs/tcr/fase-1/receituario-indisponivel.png).
- **Regressão.** 34 arquivos verificados, 137/137 testes aprovados. Reexecutados catálogo, componentes, fluxo de exportação, integridade do pacote de TO e navegação móvel (16 rotas em oito dimensões, zero ocorrências de transbordamento). A evidência cobre falhas simuladas com a aplicação já aberta.
- **Pendências.** Verificar a edição e revisão do texto com ampliação de 200%, teclado e leitores de tela. Manter em aberto a integração visual interna do TO na origem e a avaliação em Android e iOS físicos.

### Fase 1 — edição e comparação com zoom de 200%, 29/11/2026

- No comparador, cada seletor de destino agora expõe o parágrafo candidato como descrição acessível. A árvore de acessibilidade do Chromium apresentou o nome do primeiro seletor e o conteúdo integral do trecho associado.
- [Teste do editor ampliado](tests/editor-zoom-browser.cjs) executado em Brave no ZORD, com perfil temporário, dados fictícios e zoom nativo de 200%. As duas janelas produziram larguras úteis de 712 e 392 px CSS. Em ambas, o teclado permitiu editar, cancelar a comparação com Escape, voltar ao editor com o rascunho intacto, acrescentar um trecho e conferir o texto resultante na prévia. Ao fechar a prévia, o foco voltou ao botão de exportação. A página e os diálogos avaliados couberam na largura disponível.
- Verificação de 34 arquivos e suíte com 137 testes aprovados. A leitura falada com Narrador, TalkBack ou VoiceOver e os testes em Android e iOS físicos continuam pendentes. O Narrador está instalado no ZORD; a leitura efetiva não foi aferida nesta execução.


### Fases 0 e 1 — composição reproduzida, navegação de exames e temas do TO, 29/11/2026

- **CONCLUÍDA — complemento lexical e composição:** [script](scripts/audit-composition.cjs) e [resultado](docs/tcr/COMPOSICAO-VERIFICADA.json). 15 scripts clássicos, 150 referências lexicais entre arquivos. Build Vite do checkout autorizado Projeto-TO af9088309a09 reproduziu 923594 bytes e SHA-256 e287520688d955ed0084ec3947dc088724ecc02efa859ffaa84b1a3f3bf54c55; módulos de origem/virtuais (15), React (4), Scheduler (2), React DOM (4). Tamanhos renderizados do relatório Rollup são anteriores à minificação, não somáveis como bytes de transferência. A análise não é prova de ausência de chamadas dinâmicas ou de código morto.
- **CONCLUÍDA — dashboard bento:** consolidação anterior dos 14 cartões, busca, favoritos, rotas e ícones; regressões mobile, theme e phase1-components aprovadas novamente. Evidências comparativas registradas acima.
- **CONCLUÍDA — progressão de campos:** seletor de seções agora inclui as seções internas de solicitação e avaliação de exames; opções indisponíveis são ocultadas e seleções obsoletas limpas. Grupos de resultados fechados inicialmente; busca abre grupos pertinentes, seleção direciona foco, valores persistem ao recolher ou alternar modos. O painel gráfico permanece recolhido e filtrado por resultados preenchidos. Não presumir modalidade clínica, motivo, resultado ou avaliação médica. Teste lab-browser em 320, 390, 1440 px, 91 campos de exames.
- **CONCLUÍDA — editor:** revisão da evidência de comparação de texto, foco e rascunhos, opção de copiar, revisão e limpeza, TXT/PDF multipágina e zoom nativo de 200%. Ensaios release, editor-zoom e phase1-components aprovados; leitura falada em dispositivo real permanece no critério de acessibilidade.
- **EM VALIDAÇÃO — harmonização TO:** tokens de tema escuro do host aplicados ao elemento que contém Shadow DOM; alto contraste explícito no host (sem essa regra, a propriedade de fundo continuava no tema escuro após a troca). Botões escuro/alto contraste são os disponíveis na entrada incorporada; não criar modo claro inexistente. Teste specialist-recovery verifica contraste amostrado de texto/acento >=4,5 e contorno de controle >=3 em três superfícies, estado aria-pressed, impressão sem a sobreposição do host e rascunho preservado, a 320/390/1440 px. Não foi alterado o bundle de origem. Revisão visual integral interna e correção da transformação de seletores na origem seguem abertas.
- **EM VALIDAÇÃO — desempenho:** [roteiro HTTP](tests/http-routes-browser.cjs), [base f7ad232](docs/tcr/fase-1/http-f7ad232.jsonl), [incremento](docs/tcr/fase-1/http-incremento-20261129.jsonl). Mesmo Brave, servidor loopback com gzip, rede externa bloqueada, dados fictícios, 16 rotas em 1440 e 390 px por versão. Transferência do login 200918 → 201194 bytes (+276), LCP desktop 792 → 872 ms e móvel 184 → 176 ms. Tempo de abertura de exames desktop 131 → 123 ms, móvel 128 → 109 ms; amostra única por condição, sem inferência de ganho. Soma de deslocamentos sem input zero, maior duração de interação amostrada 32/56 → 32/40 ms (desktop/móvel), não é INP. Bytes gzip por rota e funções executadas registrados; possíveis diferenças de checkout/finais de linha, cache, e sobreposição assíncrona tornam a comparação de payloads indicativa. Não equivale a rede de campo, auditoria de cobertura completa ou Core Web Vitals de produção. Amostras preliminares http-antes.jsonl e http-atual.jsonl preservadas sem atribuir revisão ou usá-las para aceite.
- Regressão integrada: check (34 arquivos), verify:to, npm test (137/137), mobile-browser (8 dimensões × 16 rotas, zero ocorrências), theme-browser (90 seções por largura, contraste mínimo amostrado 6,63), phase1-components, release, editor-zoom, catalog-states, specialist-recovery, session (HTTP 204 e 503) e contraception aprovados no ZORD. Sem dados reais e sem alteração de lógica clínica.
- **BLOQUEADA — Fase 0 integral:** confirmação acadêmica, licença própria, direitos de instrumentos/ativos e autorização para auditoria remota continuam externas; desempenho em rede/dispositivos físicos não medido. Fase 1 segue em desenvolvimento conforme autorização anterior, sem presumir homologação.
- Próxima frente técnica: auditoria fina de cascata/duplicação CSS e acessibilidade efetiva dos componentes restantes, incluindo Shadow DOM; medições repetidas e validação física quando disponíveis. Não iniciar Fase 2 como concluída nem substituir os critérios de aceite.

### Fase 1 — auditoria automatizada de acessibilidade, 29/11/2026

- **EM VALIDAÇÃO:** [roteiro axe-core 4.14.0](tests/axe-browser.cjs), [base 3b5f5a3](docs/tcr/fase-1/axe-3b5f5a3.jsonl) e [incremento](docs/tcr/fase-1/axe-incremento-20261129.jsonl). 38 varreduras por versão em Brave (login, 16 rotas e dois iframes, em 390 e 1440 px); dados fictícios, rede externa bloqueada e acesso simulado exclusivamente no navegador de teste. Seções disponíveis abertas; não equivale a todos os estados possíveis ou auditoria completa WCAG.
- Seis ocorrências de regras com violação em oito elementos/condições na base; zero no incremento. Corrigidos contraste do número decorativo, nomes acessíveis de remoção de medicamentos, links isolados de referência com alvo de 44 px e grupos semânticos no painel, renovação e catálogo. Botão do gráfico de crescimento ganhou aria-controls e símbolo decorativo oculto da árvore de acessibilidade.
- A revisão manual do axe ainda aponta contraste e correspondência de rótulo do controle do gráfico; não declarar aprovação nesses casos. Nenhuma pendência automatizada de aria-prohibited-attr permaneceu. Leitores de tela e aparelhos físicos continuam pendentes. Não alterar lógica clínica, bundle de TO ou critérios de aceite.
- Reproduzir com NODE_PATH para Playwright, E027_BROWSER para Brave, E027_AXE para axe.min.js 4.14.0, E027_AUDIT_REV e E027_AXE_STRICT=1; executar node tests/axe-browser.cjs. A dependência de auditoria é externa ao pacote de produção. Evidências armazenam seletores, não conteúdo de prontuários.
- Regressão final: check (34 arquivos), verify:to, npm test (137/137), mobile-browser (16 rotas × 8 dimensões, zero transbordamentos), catalog-states-browser (320/390/1440 px) e axe estrito (38 varreduras, zero violações) concluídos com código 0. Corrigida divergência temporária do sufixo de cache mantendo a versão base do pacote.

### Fase 1 — auditoria de cascata e tema isolado do TO, 29/11/2026 (continuação)

- **EM VALIDAÇÃO — redução de CSS:** auditoria PostCSS de seis folhas, por seletor exato, ancestralidade de media queries, propriedade e importância. Removidas 10 declarações exatamente repetidas e a regra media vazia; preservados sobrescritos com valores distintos, fallbacks e contextos não equivalentes. style.css: 53533 → 53243 bytes na cópia de trabalho. [Auditoria](scripts/audit-css-cascade.cjs), [antes](docs/tcr/fase-1/cascade-b97cb5c.json), [depois](docs/tcr/fase-1/cascade-incremento-20261129.json). O [teste comparativo](tests/css-cascade-browser.cjs) substitui apenas style.css com a versão b97cb5c e compara 30 propriedades/retângulos de elementos visíveis em 20 estados × quatro larguras (320/390/768/1440), incluindo editor, cores forçadas e impressão. [80 comparações iguais](docs/tcr/fase-1/cascade-browser-20261129.jsonl). Não é cobertura exaustiva da cascata, pseudoelementos ou interação; esta evidência antecede a harmonização do bundle.
- **EM VALIDAÇÃO — integração TO:** causa raiz em scopeStylesForShadow: a minificação elimina aspas de seletores data-theme, e a substituição anterior produzia :host[data-theme=contrast], inválido no Shadow DOM. Corrigida na origem, em branch isolada equipe027/theme-shadow-fix-20261129, a partir de af9088309a09, commit 269ab946a9374493b194425abe46de6221c9afc3. Main da origem preservada (475cca0). Check, lint, build:embedded aprovados; primeira suíte 324/325 (falha de temporização/estado em evolution-autosave), teste isolado aprovado, suíte repetida com dois workers 325/325 em 43 arquivos. Novo bundle via stage:to: 923613 bytes, SHA-256 ec7d149b3624fe5a13a3d5a88f3a5cfa32a65e00a9ad20fd555752ba54764e80. Reproduzido pelo script de composição [resultado](docs/tcr/COMPOSICAO-VERIFICADA-269ab94.json); verificação de ausência de backend de pacientes e globals Node aprovada. Removido fallback duplicado de contraste no host; tema escuro mantém os tokens compartilhados. [Teste isolado do bundle](tests/to-shadow-theme-browser.cjs) confirmou escuro, claro via atributo de teste, alto contraste por botão, movimento reduzido, entrada com identidade fictícia e desmontagem em 320/390/1440 px, sem rede externa. Não se criou opção visual inexistente de modo claro no TO.
- **Regressão integrada:** check 34 arquivos, verify:to, npm test 137/137, mobile-browser 16 rotas × 8 dimensões sem transbordamentos, theme-browser 90 seções/largura (contraste mínimo amostrado 6,63), phase1-components, editor-zoom, release, lab, catalog-states, specialist-recovery, session e contraception aprovados. [axe-core 4.14.0](docs/tcr/fase-1/axe-shadow-theme-20261129.jsonl) 38 varreduras, zero violações automatizadas; casos manuais continuam abertos. Sem dados reais. A publicação anterior b97cb5c teve quality e deploy aprovados (Actions 46331124096).
- Pendências: auditoria de duplicações não idênticas e otimização fundamentada, movimento normal (detectada animação antiga de 250 ms no workspace), desempenho em condições comparáveis, revisão visual de estados internos e dispositivos reais. Critérios e portões não alterados.


### Fase 1 — tokens compartilhados e remoção de animação duplicada, 29/11/2026 (continuação)

- **CONCLUÍDA — tokens e estética:** theme.css é a base compartilhada de paleta, tipografia, espaçamento, raios, sombra e duração, preservando cores semânticas de categorias e regras de impressão. Padronizados toast, tipografia dos gráficos SVG e fundos de sobreposições; removido backdrop-filter de barras móveis e diálogos de revisão/crescimento. [Teste de design](tests/shared-design-browser.cjs) em 390 e 1440 px verifica 13 tokens de cor nas páginas principais e iframes, fonte nativa, superfícies, feedback, ausência de requisição externa e impressão. [Evidência](docs/tcr/fase-1/shared-design-20261129.jsonl). Amostragem representativa, não inventário pixel a pixel.
- **CONCLUÍDA — integração visual de módulos:** catálogo e receituário consomem tokens do host, cores e texto das categorias permanecem, e TO com tema corrigido via origem (269ab94) preserva isolamento, rascunho, autenticação e impressão. Regressões de recuperação, busca, filtros e impressão descritas nas seções anteriores e novamente aprovadas após integração. Não implica homologação clínica ou normativa.
- **EM VALIDAÇÃO — movimento:** removida animação enter de 250 ms que afetava o workspace inteiro, sobreposta à entrada atual. Estados amostrados (login, dashboard, evolução geral e catálogo) apresentam durações de 150–200 ms e nenhuma animação infinita; modo de movimento reduzido desativa transições/animações testadas, inclusive partículas do TO. O TO preserva a animação de marca com controle de pausa; custo em uso real e demais estados ainda requerem avaliação.
- **Regressão final:** check 34 arquivos, verify:to, 137/137 testes, mobile-browser (16 × 8), theme-browser (90 seções/largura, contraste mínimo amostrado 6,63), phase1-components, editor-zoom, release, shared-design e [axe estrito](docs/tcr/fase-1/axe-motion-20261129.jsonl) (38 varreduras, zero violações) aprovados. A publicação 54ecccd teve CI e deploy aprovados (Actions 46332692852). Todos os dados fictícios. Pendências de WCAG manual e dispositivos reais permanecem.
- Medição repetida preparada: scripts/repeat-http-measure.cjs alterna três pares da mesma medição HTTP em duas cópias isoladas, sem inferir resultado até execução completa.


### Fase 1 — medição HTTP repetida, 29/11/2026 (continuação)

- [Roteiro](scripts/repeat-http-measure.cjs) executado até o fim: três pares alternados, b97cb5c e 11e76b0 extraídos por git archive, Brave 158.0.8127.92, duas larguras, 16 rotas por passagem, HTTP loopback com gzip, movimento reduzido e sem serviços externos. [12 registros](docs/tcr/fase-1/http-repeat-20261129.jsonl) e [medianas por rota](docs/tcr/fase-1/http-repeat-summary-20261129.json).
- Medianas: transferência de login 201467 → 201375 bytes; LCP desktop 664 → 748 ms, móvel 176 → 176 ms. Abertura do TO 199 → 181 ms (desktop), 196 → 191 ms (móvel); dashboard 172 → 136 ms e 135 → 127 ms. Catálogo 255 → 281 ms e 254 → 265 ms. Soma de deslocamentos sem input zero; tarefas longas 3/2 em ambas as revisões; maior duração amostrada de interação 32/40 ms em ambas.
- Resultados mistos: não demonstram ganho global de desempenho nem representam INP/CLS em campo; a amostra reduzida não autoriza inferência estatística. O critério de desempenho permanece EM VALIDAÇÃO; ainda falta aferição em dispositivos/rede reais e custo da animação de marca do TO fora de movimento reduzido. Nenhum critério foi flexibilizado.
- Próxima tarefa: aprofundar auditoria de estados e cascata não idêntica, validar movimento normal, custo de interação e leitores de tela; preservar critérios clínicos e bloqueadores externos.


### Fase 1 — movimento sob demanda e rótulo de crescimento, 01/12/2026

- **CONCLUÍDA — movimento:** após os incrementos anteriores de transição discreta e movimento reduzido, o brasão decorativo do TO incorporado inicia pausado; o controle de ativação por teclado permanece disponível. Sem alteração da modalidade standalone, da lógica clínica ou dos dados. Origem preservada em branch isolada, commit 98c96dc40a86cff871cb896d0c7df8231b5dd635, bundle de 923659 bytes, hash 636c34041aea30c87c3c8baac9869e3ab4ed3e0404395e1fb749602aba5a83e6; [composição](docs/tcr/COMPOSICAO-98c96dc.json) reproduzida.
- [Ensaio](tests/to-motion-browser.cjs) em Brave com preferência normal, três alternâncias ativo/pausado, 390 e 1440 px, movimento reduzido e desmontagem. Na amostra de abertura de 1,5 s, 287 → 0 animações em execução em ambas as larguras; tempo de tarefas da thread principal (CDP) 872 → 305 ms em 390 px e 757 → 84 ms em 1440 px. [Base](docs/tcr/fase-1/to-motion-662a258.jsonl), [incremento](docs/tcr/fase-1/to-motion-98c96dc.jsonl). Nova execução confirma zero animações iniciais e após reduced motion. Não é medição de INP nem estimativa de energia/bateria; resultados locais, abertura com amostra única, tempos sujeitos a variação.
- **Acessibilidade:** botão de crescimento utiliza texto visível Mostrar/Recolher coerente com nome acessível e estado expandido. [axe revalidado](docs/tcr/fase-1/axe-98c96dc-revalidated-20261201.jsonl): 38 varreduras, zero violações automatizadas; contraste não resolvido pelo axe continua sujeito à revisão, além de leitores de tela/dispositivos reais.
- Base 662a258 inclui QuickExam e preservação dos bytes do bundle em Windows, trabalho anterior preservado. Regressão integrada: check, verify:to, 139/139 testes, mobile (8 × 16), shared-design, to-shadow-theme, specialist-recovery, to-motion, axe estrito e composição aprovados. Nenhum dado real.
- Origem TO revalidada na branch isolada: TypeScript, lint e 325/325 testes em 43 arquivos aprovados com dois workers.


### Fase 1 — indicação de conexão, 01/12/2026

- **EM VALIDAÇÃO — padronização de estados:** aviso acessível com texto e cores semânticas no login e workspace, atualizado pelos eventos online/offline do navegador, sem alterar a sessão, autenticação, foco, conteúdo ou navegação. A reconexão sinalizada pelo navegador não comprova disponibilidade do servidor; não há promessa de acesso offline integral, sincronização ou armazenamento de rascunhos. Aviso de não recarregar/fechar a aba; oculto na impressão.
- [Teste](tests/connection-states-browser.cjs) com bloqueio de rede e dados fictícios confirma login, recuperação do aviso, edição e navegação com rascunho preservado, foco, ausência de persistência e impressão em 320/390/1440 px. [Evidência](docs/tcr/fase-1/connection-states-20261201.jsonl).
- Regressão: check, verify:to, 139/139 testes, mobile 8 × 16, theme, shared-design, session, editor-zoom, specialist-recovery, catalog-states, release e [axe estrito](docs/tcr/fase-1/axe-connection-20261201.jsonl) (38 varreduras) aprovados. CI de 4d40246 aprovado (46785530583). A revisão abrangente dos componentes e estados continua aberta.


### Fases 0, 1 e 2 — execução simultânea, 01/12/2026

- **Fase 0 — EM VALIDAÇÃO:** [auditoria local atualizada](docs/tcr/fase-0/auditoria-20261201.json): 140 arquivos de texto rastreados, 108 commits, 622 blobs de texto, zero ocorrências nos cinco padrões, npm audit de produção sem vulnerabilidades reportadas, grafo com 73 arquivos e 37 referências literais, zero destinos locais ausentes. A triagem não comprova ausência de outras vulnerabilidades nem configuração remota. [Decisões externas](docs/tcr/fase-0/DECISOES-EXTERNAS.md) preparadas para orientação, direitos de instrumentos/ativos, licença, infraestrutura e dispositivos; sem presumir aprovação.
- **Fase 1 — EM VALIDAÇÃO:** autenticação diferencia mensagens de processamento, sucesso, falha e aviso por conteúdo e tokens semânticos. Preservadas privacidade de recuperação, verificação no servidor e limpeza de sessão. Teste de estado em auth.test.cjs. Campo de local começa não informado em seis módulos; navegação e rascunho preservados. QuickExam revalidado em 320/390/1440 px, dez exames em ambos os modos, zero cliques/submissões, narrativa idêntica; p95 síncrono 1,4–1,8 ms, não INP ou tempo humano. CI de 8bade08 aprovado (46785957650).
- **Fase 2 — INICIADA:** [guia de redação pt-BR](docs/tcr/fase-2/GUIA-REDACAO.md) criado, critério editorial técnico concluído; revisão profissional continua aberta. [Inventário inicial](docs/tcr/fase-2/README.md): 83 arquivos, 13.012 candidatos (9.663 host, 3.349 TO de origem), indexados por posição/escopo/condição, sem exportar literais do projeto privado. Não equivalem a textos visíveis únicos nem a itens revisados. Índice público e hash reproduzíveis; estados dinâmicos e inventário completo seguem em validação.
- Correção de fidelidade: sete variantes de exames, puericultura, citopatológico/DNA-HPV, renovação, DIU e Implanon deixam de presumir comparecimento à unidade; local explícito de unidade/domicílio/leito, campo inicial não informado, preservação de relatos livres, autocoleta recebida e modalidade. Data do resultado da triagem neonatal rotulada como data, não resultado. Local do laboratório permanece contexto comum do atendimento, sem fundir campos de solicitação e avaliação.
- [Corpus inicial](docs/tcr/fase-2/corpus-inicial.json): 13 casos fictícios com saídas exatas e fatos proibidos, nos 12 módulos do host com composição narrativa (duas variantes de laboratório). Testes em quality.test.cjs; corpus estrito, variantes completas, TO incorporado, impressão, receituário e controlados continuam pendentes.
- Regressão: check, verify:to, 155/155 testes, mobile (16 × 8 dimensões), QuickExam, lab (91 exames × 3 larguras), contraception, phase1-components, editor-zoom 200%, conexão, session, shared-design e axe estrito ([local](docs/tcr/fase-2/axe-location-20261201.jsonl), [final](docs/tcr/fase-2/axe-final-20261201.jsonl), 38 varreduras cada) aprovados. Nenhum dado real. Não há homologação, coleta autorizada ou conformidade WCAG integral.

### Fase 2 — revisão documental das condutas por contexto

Revisados os fluxos de conduta dos editores clínicos do host. A [matriz por atendimento](docs/tcr/REVISAO-CONDUTAS.md) descreve as escolhas e os exemplos fictícios. Os testes em `quality.test.cjs` verificam que a troca de modalidade ou de etapa não atribui uma conduta incompatível à evolução. Seguimento pactuado, orientações realizadas e decisão médica mantêm significados distintos. A validação assistencial e a revisão interna do Projeto-TO incorporado permanecem abertas.

### Fases 0–2 — integração de condutas e composição final, 02/12/2026

- Fase 0. A triagem local de 151 arquivos de texto rastreados encontrou zero ocorrências nos padrões configurados. O SDK Supabase distribuído corresponde byte a byte à cópia instalada. A auditoria npm das dependências de produção retornou zero alertas. Permanecem abertas as verificações externas listadas na Fase 0.
- Fase 1. QE-13 conferido com a execução [46782065412](https://github.com/danvdss/equipe-027/actions/runs/46782065412) e verificação do Pages contra a árvore publicada 8deaa3d, já contendo QuickExam. Os 22 recursos da entrada retornaram HTTP 200 e corresponderam aos hashes calculados pelo smoke test. Para o DIU, o seletor de seções agora limpa a seleção quando a modalidade oculta a seção corrente. QE-10 continua em validação física.
- Fase 2. Integradas a revisão 88377cc e a correção de local de atendimento da main. Os 13 cenários fictícios do corpus inicial verificam prévia e geração final: 12 aceites com texto exato e uma rejeição esperada por ausência de dados. Campos de ausência em TO ou orientações exclusivas de pós-inserção do DIU não bastam para documentar um atendimento em outra modalidade.
- Regressão integrada. 173 testes de pacote aprovados, check e verify:to aprovados. Oito roteiros de navegador aprovados: QuickExam, contracepção, laboratório, componentes, conexão, navegação móvel, exportação e axe. As 38 varreduras do axe registraram zero violações automatizadas. A revisão profissional, o corpus do TO incorporado e a avaliação em aparelhos físicos seguem abertos.

### Revalidacao de estabilidade — 03/12/2026, 11h08 BRT

- ZORD, Windows, Node 24.22.3, revisao 4d095cbd467b2ac507d851324d898793946494ad; copia principal limpa e alinhada ao GitHub antes dos testes.
- `npm run check`: aprovado, 37 arquivos proprios verificados. `npm test`: 173/173 aprovados, zero falhas, ignorados ou cancelados; 39,3 s. `npm run verify:to`: aprovado, fonte privada 98c96dc40a86 e 923659 bytes de cliente publico. Todos os comandos retornaram codigo 0. Arvore limpa apos os testes.
- Nenhum criterio adicional encerrado: navegadores e aparelhos fisicos nao foram reavaliados nesta sessao; permanecem pendentes a revisao profissional, corpus interno do TO e os demais criterios abertos das fases 0–2. Nenhum dado real de paciente utilizado.

### Fase 1 — cobertura responsiva em Brave, 03/12/2026

- Ampliados os roteiros `connection-states-browser.cjs` e `phase1-components-browser.cjs` para as seis larguras previstas: 320, 360, 390, 768, 1024 e 1440 px. Ambos aprovados em todas as larguras, com dados exclusivamente ficticios e requisicoes externas bloqueadas.
- Revalidado `editor-zoom-browser.cjs` em zoom real de 200%: duas janelas, larguras CSS observadas de 712 e 392 px, edicao e aplicacao por teclado, Escape, descricao acessivel e previa aprovados.
- Incremento de cobertura automatizada, sem alteracao funcional. Nenhum criterio adicional encerrado: leitores de tela reais, aparelhos fisicos e demais verificacoes previstas permanecem pendentes.


### Fase 2 — separação sistemática das condutas, 03/12/2026

- **EM VALIDAÇÃO:** [revisão por módulo](docs/tcr/fase-2/CONDUTAS-20261203.md). HAS, DM, HAS+DM, renovação, pré-natal, puericultura, DIU e Implanon passam a distinguir ações realizadas, solicitações e encaminhamentos, decisão médica, orientações e plano/retorno. Campos explícitos de estado, sem inferir renovação, agendamento ou procedimento. Prévia incompleta preserva as informações e identifica etapas médicas a conferir. Nenhuma nova recomendação de tratamento.
- 181/181 testes aprovados; seis novos testes específicos e preservação dos 13 cenários iniciais. Check, verify:to, mobile 128 combinações, contracepção, componentes (seis larguras), QuickExam e zoom 200% aprovados. [Axe](docs/tcr/fase-2/axe-condutas-20261203.jsonl): 38 varreduras, zero violações detectadas, 16 ocorrências incompletas. Ensaios locais com agrupamentos CSS preexistentes não publicados neste incremento.
- A revisão textual, testes de variantes, dispositivos físicos e homologação profissional permanecem abertos; nenhum critério integral adicional marcado como concluído.

### Fases 0–2 — fidelidade dos documentos, 03/12/2026

- **Fase 0.** O [guia de montagem](docs/GUIA-STAGING-LOCAL-TO.md) passou a refletir a validação e a distribuição do cliente compilado e de seu manifesto. O verificador da publicação inclui os recursos do receituário e confere o pacote de TO pelo tamanho e pelo SHA-256 dos bytes.
- **Fase 1.** O receituário identifica a via que precisa de ajuste quando dois campos ocupam o mesmo espaço ou um campo ultrapassa a divisão da folha. O teste reproduz as duas falhas com a calibração da interface. QE-10 segue em validação com teclado virtual e leitor de tela.
- **Fase 2.** A modalidade de ausência no Projeto-TO incorporado tem registro próprio. A troca de modalidade preserva em memória a ocorrência e os trechos clínicos, inclusive a revisão manual. A comunicação hospitalar preserva frases completas e negativas. A origem privada das correções está fixada no [manifesto](ot-embedded/bundle-manifest.json) em `deee2407a475`.
- **Cobertura documental.** Acrescentados ao corpus o ambulatório, os cinco setores hospitalares e a ausência. O [teste](tests/document-fidelity-browser.cjs) compara prévia, cópia e PDF, verifica 120 linhas de uma evolução em três páginas no Chromium usado, testa o TXT em UTF-8 e verifica duas vias em A4 e em PNG. [Cenários e limites](docs/tcr/fase-2/README.md).
- **Regressão.** Aprovados 327 testes na origem do Projeto-TO, 173 no Equipe-027 e dez roteiros de navegador no cliente integrado. As 38 varreduras automatizadas do axe terminaram com zero violações reportadas. Permanecem em aberto a revisão profissional das condutas, as demais combinações do corpus, a impressão física e as verificações institucionais já registradas.

### 13/12/2026 — Fase 2 · Citopatológico e DNA-HPV

- A revisão opcional sinaliza exame anterior marcado como nunca realizado com data ou resultado, DUM desconhecida com data e amostra pendente de transporte ou não encaminhada com data de envio. Os avisos preservam as respostas e permitem copiar a evolução.
- A data do atendimento segue a mesma validação de calendário das demais datas. A comparação cronológica considera apenas pares válidos e ativos. Ao alternar para coleta sem amostra, os dados de envio permanecem no rascunho e saem da prévia e dos alertas.
- Evidência em quality.test.cjs. Os dois novos testes falharam na base b21cb34 e passaram após a correção. Suíte local com 184/184, npm run check e npm run verify:to aprovados. Ensaio local no Chromium em 320, 390 e 1440 px confirmou a troca de situação da coleta e a recuperação da data sem transbordamento horizontal.
- Permanecem pendentes a revisão profissional, as demais combinações do corpus e a avaliação em dispositivos físicos.

### 13/12/2026 — Fases 1 e 2 · Revisão por teclado e fidelidade das condutas

- Em atendimento geral, HAS, DM, HAS+DM e pré-natal, o conflito de encaminhamento aponta para a opção selecionada. Corrigir ou desfazer preserva as outras ações. O teste tests/revisao-browser.cjs foi incluído no fluxo de integração e confere o foco com Enter em 320, 360, 390, 768, 1024 e 1440 px.
- Em atendimento geral e nos três módulos de condições crônicas, orientar o retorno e agendá-lo podem coexistir. Um retorno isolado também gera texto, sem repetir a mesma orientação.
- Renovação usa as mesmas verificações por medicamento na prévia e na composição final. A data fica a conferir quando não há item completo confirmado ou a cronologia é inválida. Anotações sem resultado permanecem na cópia e não indicam uma decisão.
- Puericultura sinaliza datas de coleta ou resultado incompatíveis com a situação do teste do pezinho. No pré-natal, o formulário já desativava os campos ocultos do Protege. A composição parcial agora também ignora datas inativas recebidas diretamente e identifica datas posteriores à consulta para conferência.
- Validação local com dados fictícios. Sete testes adicionais em quality.test.cjs, 191/191 no total, 38 arquivos verificados e pacote de TO conferido. Chromium aprovou revisão por teclado, QuickExam, Viva e fidelidade dos documentos. A avaliação assistencial, os leitores de tela e o uso em aparelhos físicos continuam pendentes.

### 13/12/2026 — Fases 1 a 3 · Narrativa, teclado, publicação e troca de atendimento

- Fase 1. Consolidada a regra global de movimento reduzido e acrescentada compactação verificada na preparação do pacote público. Os nove CSS passaram de 152.796 para 143.073 bytes no ensaio. As 80 comparações de estilos e dimensões passaram. O foco acompanha a remoção e a restauração de uma seleção durante a revisão. As descrições de campos e os estados de erro de outros controles permanecem disponíveis. A área de trabalho recebeu identificação semântica.
- Fase 2. Em atendimento geral, HAS, DM, HAS+DM e pré-natal, a composição reconhece formas explícitas de relato, preserva negativas e evita acrescentar outro falante ou duplicar o verbo. Testados relatos atribuídos, frases interrogativas e valores decimais. A cobertura das variantes linguísticas continua parcial.
- Fase 3. Corrigida a regravação tardia de texto após cópia. Retestados troca de atendimento, limpeza do histórico, saída simulada com HTTP 204 e 503, falha da cópia e fechamento com prévia de impressão. Fluxo de integração ampliado com testes de sessão e do CSS preparado.
- Evidências locais em [Sessão e acessibilidade](docs/tcr/fase-3/SESSAO-20261213.md). Aprovados 197 testes, 38 arquivos próprios, verificação do pacote de TO e 38 varreduras automáticas sem violações reportadas. Contraste, leitores de tela, Supabase real e homologação profissional permanecem em aberto.

### 13/12/2026 — Revisão no ZORD e publicação em branch isolada

**Fase 1.** Os dados das curvas são carregados apenas em Puericultura. A indisponibilidade apresenta nova tentativa sem impedir o registro. A saída antes do carregamento não insere o painel em outra tela. A comparação entre c70dc4b e 48ff76a e os limites da medição estão no [relatório técnico](docs/tcr/fase-3/REVISAO-1312.md). Verificados zoom de 200% no Brave, 80 comparações de CSS e 38 varreduras do axe. Continuam em aberto a conferência manual de contraste, leitura falada, teclado virtual físico e a padronização completa dos estados.

**Fase 2.** O [corpus](docs/tcr/fase-2/corpus-inicial.json) reúne 26 cenários de prévia e composição final. Os 12 editores do host passaram pelo ciclo de edição manual, cancelamento da substituição, cópia, retorno ao rascunho e limpeza no novo atendimento. O corpus incorporado de TO, os testes do catálogo e os testes documentais de impressão complementam essa cobertura. O índice foi atualizado com a origem de TO indicada no manifesto. Permanecem abertas a classificação editorial integral e a revisão profissional.

**Fase 3.** Três regressões de autenticação corrigidas. A conferência de edição e listas do catálogo ocorre antes da exibição. CI ampliada com falhas de rede, recuperação dos gráficos e catálogo. Suíte local de 229 testes aprovada. O verificador do Pages compara os CSS com a versão compactada e inclui o catálogo. A publicação do PR é separada da integração em main e da verificação posterior do site.

### 13/12/2026 — Fase 3 · Isolamento do formulário de acesso

- **P1 · Troca de usuário.** Durante a inicialização e a saída, o formulário aceitava outra solicitação. Uma resposta tardia podia substituir a tela restaurada. Agora os controles ficam indisponíveis durante a transição, o bloqueio de envio pertence ao formulário e as respostas do cliente anterior são descartadas. Se o servidor não confirmar a saída, a página limpa os dados locais de atendimento, interrompe a renovação e orienta fechar a aba. Essa medida não confirma revogação remota.
- **Reteste.** Quatro regressões reproduzidas antes da correção. Um quinto teste cobre encerramento pelo provedor durante o carregamento. Executar `node --test auth.test.cjs`. Em `tests/session-browser.cjs`, o Brave no ZORD aguardou uma saída simulada, recusou envio durante a espera e conferiu limpeza e acesso seguinte com HTTP 204 e 503. No segundo cenário houve recarga. Em `tests/connection-states-browser.cjs`, seis larguras de 320 a 1440 px preservaram foco e rascunho na perda de conexão e ocultaram o aviso na impressão. O fluxo de integração passa a executar ambos.
- **Limites.** Dados fictícios e respostas HTTP simuladas. Resta verificar as políticas do serviço real, revogação, navegação pelo histórico em dispositivos físicos e revisão institucional. O índice público da Fase 2 foi regenerado sem incluir o código privado de TO.

## 16. MIGRAÇÃO ARQUITETURAL — REACT + TYPESCRIPT

17/12/2026 · Base main fae73024fc41f85110113521223be2849e86796d · migration/react-typescript. A única ponta remota fora da main na inspeção foi 096a61e (PR #5 em rascunho). Reconciliar a proteção de modelos entre abas antes de migrar persistência. A distribuição atual permanece na lista explícita de quality.yml. A prévia em migration/ não recebe dados reais. Para reverter a experiência experimental, encerrar a prévia e usar a distribuição estável. Não executar deploy manual da branch.

Cada linha define o aceite, não uma declaração de conclusão. Mantêm-se os portões anteriores, incluindo TCR, direitos dos instrumentos e homologação. Reaproveitar as evidências das fases indicadas e registrar regressões, melhorias deliberadas, diferenças visuais e pendências profissionais separadamente.

| ID | Dependência e fase | Entrega e evidência exigida |
|---|---|---|
| MIG-00 | F0–3 | Inventário classificado, matriz funcional, riscos, linha de base e testes de caracterização. |
| MIG-01 | 00 · F0 | React, TS estrito, Vite, rotas relativas, erros, ambiente e CI isolada. Validar compilação, lint, testes e recarga em subdiretório. |
| MIG-02 | 01 · F2 | Domínio tipado independente, serviços separados e estado mínimo. Comparar funções puras com o legado. |
| MIG-03 | 01 · F1 | Incorporar Viva e RB-Motion em tokens, identidade e biblioteca de controles, navegação, tabelas, formulários e feedback. Verificar dois temas, teclado e tamanhos. |
| MIG-04 | 02,03,11 · F3 | AuthProvider, Supabase, rotas, login, recuperação, renovação, expiração e saída. Repetir falhas, concorrência, revogação e limpeza. |
| MIG-05 | 03,04 · F1 | Painel, atalhos, busca, preferências e navegação responsiva. Conferir todos os destinos por perfil. |
| MIG-06 | 02–05,11 · F2 | Todos os formulários, condicionais, validação contextual, edição manual e rascunhos isolados. Testar conversão reversível e conflitos. |
| MIG-07 | 02 · F2 | Comparar corpus e composição final por contexto. Distinguir relato, achado, execução, pedido, orientação, decisão, encaminhamento e plano. Homologar mudanças clínicas à parte. |
| MIG-08 | 02,03,06,07 · F1–2 | QuickExam por teclado, sinônimos, foco, duplicatas, edição, unidades e revisão. Conferir catálogo, rascunhos e evolução. |
| MIG-09 | 06,07 · F2 | Separar editor, impressão e PNG. Comparar vias, margens, conteúdo institucional, catálogo e dimensões. |
| MIG-10 | 04,11 · F0–3 | Validar separadamente os contextos de TO, instrumentos, sinais, pré/pós, narrativa e documentos. Excluir fontes restritas do público. |
| MIG-11 | 00 e contínua · F3 | Conferir RLS, autorização, dependências, dados locais, logs, erros, entradas e pacote. Exigir evidência administrativa para o serviço real. |
| MIG-12 | 03 · F1 | Aplicar movimentos de marca, navegação, controles e feedback com redução, sem atrasar digitação. |
| MIG-13 | 01 e contínua · F1 | Comparar bytes, memória, LCP, INP, CLS, formulários, teclado, leitor de tela, contraste e WCAG 2.2 AA. |
| MIG-14 | 04–13 · F0–8 | Suítes unitárias, integração, E2E, visuais e equivalência nos dois sistemas. Sem regressão crítica. Preservar separação de simulação e validações do TCR. |
| MIG-15 | 14 · F3 | Prévia, smoke, versão recuperável e ensaio de reversão. Produção somente após homologação e autorização. |
| MIG-16 | 15 estabilizada · F0 | Desativar somente itens comprovadamente substituídos. Conservar recuperação, histórico e atualizar inventário, pipeline e documentação. |

Protótipos de componentes e domínio podem ser testados isoladamente antes da integração de todas as dependências. A promoção de cada etapa exige evidências dos critérios aplicáveis.

### 17/12/2026 · Primeiro incremento local da migração

- **MIG-00.** [Linha de base e matriz](docs/migration-baseline.md) e [segurança](docs/migration-security.md). 234/234 testes da raiz, check e verify:to aprovados. Chromium local aprovou as suítes de desempenho, QuickExam, sessão, Viva, revisão, conexão, gráficos, catálogo e fidelidade documental. Axe 4.14.1 no legado, 38 recortes sem violações detectadas, 19 com verificações inconclusivas. Revisão manual ainda necessária.
- **MIG-01.** Fundação compilada e verificada localmente. [Execução](migration/README.md). Rotas e assets testados em /equipe-027/ e recarga de #/exames. O módulo de exames só carregou ao entrar na rota. JS inicial 88,77 kB gzip e JS de exames 42,37 kB gzip. Workflow separado, sem deploy. A restrição adicional do Pages à main só terá efeito após integração do workflow. CI remota ainda não executada.
- **MIG-02/03/05/06/07/08/12.** Domínio de exames, formulário com React Hook Form e Zod, painel Viva, dois temas, busca global, foco e movimento reduzido. Apenas o destino de exames está ativo. Comparação de 91 campos individuais, ao menos 352 buscas e 637 combinações de exame e valor. Rascunho em memória, descartado ao recarregar. Sem acesso aos modelos ou dados do site.
- **Diferença intencional, para homologação profissional.** A origem abre a evolução com uma solicitação do paciente. O resultado isolado não demonstra essa solicitação. A simulação a omite até confirmação explícita. Com a confirmação, o texto dos dez exames fictícios coincide com a origem. Sem resultados, a prévia automática fica vazia. Testes em migration/src/domain/exams.test.ts e migration/e2e/migration.spec.ts. Nenhuma regra do site atual foi modificada.
- **MIG-11/13/14.** TypeScript, lint, formatação, build, 3 caracterizações, 15 testes Vitest, 2 verificações de isolamento e 7 cenários Playwright aprovados. 17 análises axe na prévia sem violações detectadas em 320, 390, 768 e 1366 px. Corrigidos nome acessível e reabertura da busca. Sem certificação AA, teste em aparelho físico ou validação de leitor de tela.
- **Sequência.** MIG-04/11 em ambiente isolado com contas fictícias, inclusive retorno de recuperação e concorrência de sessão. Reconciliar PR #5 antes dos modelos. Completar exames estruturados, sequência de hemograma, favoritos, solicitações, composição final e persistência compatível. Demais módulos, TCR, licenças, homologação, publicação e desativação permanecem nos portões anteriores.

### 18/12/2026 · Acesso e entrada de exames

- **MIG-04/11 em homologação técnica.** Login Viva por convite, recuperação e definição de senha. AuthProvider protege a montagem das rotas. SDK 2.117.1, sessão em memória, renovação, descarte de respostas tardias e saída bloqueada em caso de falha do servidor. [Contrato e limites](docs/migration-security.md). A função do projeto está ativa. A variante conectada compilou com a configuração pública do legado e retorno local. Os testes usaram servidor simulado, sem alterar o projeto Supabase.
- **MIG-03/05/12/13.** Tema compartilhado entre acesso e painel, remascaramento da senha, estados offline e saída. Removida a transição que reduzia o contraste do botão ao trocar de tema. Acesso, painel e exames usam carregamento separado. Demonstração HTML autônoma validada em 360 e 1366 px, sem requisições externas. [Comandos de compilação e validação](migration/README.md).
- **MIG-06/08.** Hemograma em sequência com 13 campos, avanço sem inferir resultados, edição de duplicados, favoritos, conjuntos, recentes e frequência em memória. Sem reaproveitar os dados de outra sessão ou alterar o armazenamento legado. Falta migrar EAS e EPF estruturados, solicitação e validação final.
- **MIG-14.** Na validação local passaram 234 testes do legado, 3 caracterizações, 29 testes Vitest, 2 verificações de isolamento e 19 cenários Chromium, dos quais 12 de acesso e 7 de painel e exames. TypeScript, ESLint, Prettier, build, check e verify:to aprovados. CI ampliada com o servidor simulado. Sem certificação de acessibilidade por testes automáticos.
- **Portões abertos.** Confirmar recuperação por e-mail, lista de retornos, revogação e duas contas em ambiente autorizado antes de promover MIG-04. Manter revisão das permissões, reconciliação do PR #5, módulos restantes e homologação profissional. MIG-15/16 sem liberação para produção.

### 18/12/2026 · Laudos de EAS e EPF

A rodada db9c31b foi enviada a migration/react-typescript e aprovada no [GitHub Actions](https://github.com/danvdss/equipe-027/actions/runs/50364252262). Os cenários de autenticação simulada e de navegação também passaram no Brave do ZORD. Nenhuma integração na main.

Em 7ac0ab8, MIG-07/08 incorporaram os 20 campos de EAS e seis opções de organismos do EPF com os demais campos do laudo. A busca compara as 94 entradas do legado, incluindo os três grupos. A transcrição conserva datas distintas e o texto manual. O botão de cópia exige conteúdo, data geral, ausência de conflito nos laudos e nenhum resultado em edição. Essa barreira é uma decisão de interface da prévia e não certifica a validade clínica do texto. A cópia é explícita e usa a área de transferência do dispositivo.

Reteste local com 40 testes Vitest, incluindo 11 comparações dos laudos, e 20 cenários Chromium aprovados, incluindo 12 de autenticação e 8 de painel e exames. A cópia foi testada com área de transferência simulada. Compilação, lint, formatação e isolamento aprovados. Permanecem parciais os grupos com coletas adicionais, conjuntos com laudos estruturados, solicitação e fechamento integral da evolução. A demonstração continua exclusiva para dados fictícios.

### MIG-08 e MIG-14 · Conjuntos mistos · 18/12/2026

A prévia React permite combinar exames individuais, hemograma, EAS e EPF nos favoritos da sessão. Ao iniciar um conjunto, o hemograma se expande uma única vez por componente, respeitando a primeira posição selecionada. EAS e EPF usam uma cópia temporária do laudo. Confirmar aplica a etapa, pular ou encerrar descarta apenas a edição em curso. O bloqueio de cópia continua ativo durante a sequência. Os atalhos guardam as chaves dos exames, sem resultados.

Com as coletas adicionais dos laudos estruturados implementadas na rodada de 19/12, continuam pendentes na MIG-08 o fluxo de solicitação e o fechamento integral da evolução. A prévia continua restrita a dados fictícios.

Validação local com 234 testes da raiz, três caracterizações, 41 testes Vitest e 21 cenários Chromium (12 de autenticação simulada e nove de painel e exames). A interação em 390 px revelou que o fechamento das sugestões deslocava a estrela antes do clique. O ajuste mantém o foco na busca ao marcar o favorito. O teste cobre EAS, creatinina e EPF em sequência, bloqueio de confirmação incompleta, descarte de alterações e retorno do foco. Build, tipos, lint, formatação e check da raiz aprovados.

### MIG-08 e MIG-14 · Coletas repetidas de EAS e EPF · 19/12/2026

A prévia React permite registrar coletas adicionais de EAS e EPF com campos próprios, data de coleta, método, amostra e observações. A data é obrigatória nas coletas adicionais e não pode repetir outra data do mesmo exame. Os laudos permanecem separados na narrativa, com a data de cada coleta, e o primeiro grupo mantém a forma anterior. É possível remover uma coleta adicional sem apagar os outros resultados. Os campos manuais continuam transcritos literalmente. A validação técnica não substitui a homologação profissional.

Passaram 234 testes da raiz, três testes de caracterização do legado, 218 testes Vitest, 13 cenários E2E no Brave, build da prévia, tipos, lint, formatação dos cinco arquivos alterados, check da raiz e `git diff --check`. Os E2E cobrem quatro larguras de tela, navegação, composição e coletas com datas diferentes. A demonstração permanece limitada a dados fictícios; fluxo de solicitação e fechamento integral da evolução seguem pendentes.

### MIG-05, MIG-06 e MIG-07 · Quatro fichas clínicas na prévia · 18/12/2026

- **MIG-05 em andamento.** Dos 14 destinos, cinco abrem na prévia React. O painel identifica os nove disponíveis apenas no legado. Há atalhos laterais no desktop, busca por siglas com Ctrl + K, setas e Enter, favoritos, recentes e filtro de rascunhos. Os indicadores usam apenas caminhos de módulos e ficam na sessão. Ainda falta validar os destinos por perfil real e incorporar os demais módulos.
- **MIG-06 em andamento.** Evolução geral, hipertensão, diabetes e acompanhamento combinado compartilham uma ficha tipada com campos específicos. Os módulos preservam dados ao alternar rotas, inclusive o QuickExam. Sair ou recarregar descarta o estado. A limpeza confirmada afeta só a ficha atual. A prévia não importa rascunhos legados. Permanecem a conversão reversível, os roteiros auxiliares, os módulos restantes e a cobertura de conflitos do fluxo completo.
- **MIG-07 em andamento.** O domínio em migration/src/domain/clinical compara o catálogo de app.js e a saída de Notes.compose e Care.decorate para as quatro fichas. A suíte cobre opções individuais, 112 combinações de local e motivo, atribuição, negação, medidas, administração e separação entre pedido, avaliação médica, orientação e plano. Campos ocultos ficam fora do texto. Registro manual divergente exige escolha antes da cópia. Decisões da prévia sujeitas à homologação incluem data inicialmente vazia e bloqueio da cópia diante de queixa simultânea a “Sem queixas no momento”. Faltam equivalência dos avisos e do fechamento completo, mesclagem seletiva de parágrafos e homologação profissional.
- **MIG-13/14.** Verificação local sobre 89c2977 com 234 testes da raiz, três caracterizações, 215 testes Vitest, duas verificações de isolamento e 25 cenários Chromium (13 de interface e 12 de autenticação simulada). A suíte inclui axe em dois temas e painel em 320, 390, 768 e 1366 px. Corrigidos nome acessível dos cartões e contraste durante mudança de tema. Build padrão, mock, HTML offline, check, tipos, lint e formatação aprovados. Prévia offline aberta no Chromium com evolução fictícia. Produção e dados do Supabase permanecem inalterados.

### MIG-05, MIG-06 e MIG-07 · Renovação e revisão seletiva · 19/12/2026

Base 1ab9c54, após integração do PR #6. Mantidas as coletas repetidas de EAS e EPF.

- **MIG-05.** Seis dos 14 destinos estão ativos na prévia. Renovação abre em #/renovacao, na busca por MUC, no menu e nos filtros da sessão. A busca global não interrompe uma comparação modal.
- **MIG-06.** Renovação separa pedidos e medicamentos em uso. Reaproveitar um item não transfere decisões nem substitui uma linha idêntica. O resultado por item, os dados do atendimento, o retorno e as orientações exigem registro explícito. A marcação em lote pede confirmação e, por escolha da prévia, exclui itens incompletos, já decididos ou com anotações de decisão. O roteiro da ficha geral só acrescenta achado e contexto após ação explícita.
- **MIG-07.** As cinco fichas clínicas compartilham revisão manual e mesclagem seletiva. O profissional confere o resultado, escolhe substituições ou acréscimos, pode cancelar e desfazer a última substituição antes de editar de novo. Colisões de destino e texto divergente bloqueiam a aplicação. O QuickExam mantém sua revisão própria. O teste de renovação compara 20 combinações de local e decisão com renewal.js e care.js. A ficha documenta a renovação e não emite receita.
- **MIG-13/14.** Passaram localmente 234 testes da raiz, três caracterizações, 248 testes Vitest, duas verificações de isolamento, 17 cenários Chromium da demonstração e 12 de autenticação simulada. Check, tipos, lint, formatação, builds padrão, simulado e offline aprovados. A prévia offline abriu em 390 px no Chromium e gerou um pedido fictício. Os cenários de renovação em 320 px e do diálogo de comparação incluem axe.
- **Pendências.** Conferir equivalência de avisos, atalhos do catálogo e fechamento completo, histórico e recuperação de rascunhos, migrar os oito destinos restantes e validar perfis e conteúdo com a equipe. As diferenças de lote exigem homologação. Sem publicação em produção.

### MIG-05, MIG-06 e MIG-07 · Especialidades · 19/12/2026

Continuação local de 329a3d1 sobre a base remota 1ab9c54. Demonstração com dados fictícios, sem publicação ou homologação assistencial.

- **MIG-05 em andamento.** O painel abre 11 dos 14 destinos. Entraram Pré-natal, Puericultura, DIU, Implanon e Citopatológico / DNA-HPV. Ainda faltam Terapia Ocupacional, Receituário e Catálogo de controlados.
- **MIG-06 em andamento.** Pré-natal permite escolher DUM ou USG e registrar exames repetidos de 21 tipos por trimestre. Puericultura separa relato e observação, calcula idade e IMC e sinaliza inconsistências nas triagens. DIU, implante e coleta cervical filtram o registro conforme as opções. Os rascunhos ficam em memória até recarregar ou encerrar a sessão.
- **MIG-07 em andamento.** Dez fichas compartilham edição e revisão. As cinco novas reutilizam funções do legado durante a compilação. As comparações cobrem exemplos sintéticos e o teste detecta divergências entre o esquema de campos e os formulários originais. A equivalência integral das regras e dos avisos continua aberta.
- **MIG-13/14.** Passaram 234 testes da raiz, três de caracterização, 277 do Vitest, dois de isolamento, 20 cenários Chromium da demonstração e 12 de autenticação simulada. Conferidos tipos, lint, formatação, compilação e abertura direta da prévia offline com um exemplo de DUM.
- **Próximas verificações.** Conferir curvas e referências de crescimento, histórico e recuperação dos rascunhos, operações de fechamento, impressão, acesso por perfil e homologação assistencial. Manter o isolamento de TO e as pendências da etapa anterior.

### MIG-09 · Receituário e catálogo · 19/12/2026

Após sincronização de 3b52439 com migration/react-typescript, a prévia chega a 13 de 14 destinos ativos. Terapia Ocupacional continua separada para a MIG-10. A contagem de destinos mede acesso na demonstração, sem representar aceite das etapas.

- **Editor e saída em andamento.** Dois campos de identificação, oito pares de medicamento e posologia, limpeza com recuperação, prévia ampliável e revisão invalidada por edição. O fundo e as coordenadas são extraídos do modelo original. As duas vias recebem marca de simulação. O editor bloqueia linhas largas ou incompletas e não valida condutas.
- **Catálogo em andamento.** Edição local de 13/07/2026 com verificação de 783 registros, sinônimos, listas, modalidades, adendos e exceções. Consulta independente do preenchimento, sem confirmação de vigência regulatória.
- **MIG-11/13/14.** Validação local de 234 testes da raiz, três caracterizações, 279 testes Vitest, dois testes de isolamento, 22 cenários Chromium e 12 de autenticação simulada. Conferidos PNG 1684 × 1190, igualdade da imagem de impressão e exportação, uma página A4 em paisagem e abertura offline. O teste de esquema agora compara sem regravar o arquivo de referência. A compilação offline rejeita marcadores do módulo restrito.
- **Pendências.** Calibração manual, personalização de fonte e fundo, quebra de linhas com verificação de colisão, impressão física, validação institucional e revisão da base normativa. Permanecem abertas as pendências anteriores, inclusive curvas de crescimento, histórico e homologação clínica.

### MIG-10 · Evolução rápida de Terapia Ocupacional · 19/12/2026

A partir de e218d8c, os 14 destinos do painel abrem na demonstração React. Esse indicador mede a navegação. O aceite clínico e a equivalência integral com o legado seguem pendentes.

- **MIG-10 em andamento.** A rota #/terapia-ocupacional usa a ficha pública do app.js, com nove modalidades, texto corrido e SOAP, nove domínios do perfil ocupacional, tarefas e ajuda por contexto, instrumentos e resultados repetíveis, origem externa ou presencial, sinais descritivos antes e depois e impressão simulada. A ausência tem edição e recuperação próprias. Os campos do rastreio dependem do instrumento escolhido. O seguimento requer revisão ao alterar os dados iniciais. Conflitos bloqueiam cópia e impressão até correção.
- **Limite de TO.** O Projeto-TO privado, itens de questionários protegidos e tabelas restritas permanecem fora da prévia. Falta validar a integração em ambiente autorizado, permissões, fluxos específicos de cada contexto, instrumentos e documentos completos. A prévia não homologa os algoritmos clínicos do legado.
- **MIG-09.** Cada via permite ajuste de posição de −3 a +3 mm em cada eixo. A escala do texto varia de 90% a 105%. Alterar ou restaurar a calibração exige nova conferência. Permanecem pendentes a impressão física, fundos alternativos e a quebra de linhas.
- **Recuperação.** As onze fichas com revisão compartilhada e os exames permitem recuperar a última limpeza na mesma sessão ou descartar a cópia. O receituário mantém a opção de desfazer. Substituir um preenchimento novo exige confirmação. O encerramento da sessão e a recarga descartam os dados. Persistência e histórico longitudinal continuam fora do escopo da demonstração.
- **Verificações locais.** Passaram 234 testes do legado, três caracterizações, 294 testes do Vitest, dois testes de isolamento, 25 cenários Chromium e 12 de autenticação simulada. Conferidos tipos, lint, formatação, pacotes de demonstração e offline. Um exemplo fictício de evolução gerou uma página A4 em PDF. A recarga do HTML offline descartou o exemplo. Sem publicação na produção.

### MIG-08 e MIG-15 · Solicitações e reversão local · 19/12/2026

- **Exames.** A busca por teclado admite nomes e sinônimos na solicitação. A lista inicial representa exames mencionados pelo paciente. O usuário escolhe explicitamente o destino para registrar uma solicitação profissional. Valores digitados junto ao nome na busca de pedidos geram aviso. Avaliação e solicitação mantêm achados, condutas, encaminhamento, texto manual e recuperação independentes. A abertura depende de confirmação. Oito casos com confirmação comparam diretamente os dois fluxos e quatro locais com a composição do legado.
- **Distribuição.** O ensaio em `migration/rollback-smoke.mjs` alterna dois builds locais sob /equipe-027/ e verifica a versão carregada após recarga. Compara a candidata ao commit 2bc6776, abre os 14 destinos e volta ao pacote anterior em 390 e 1366 px. A recarga passa pelo acesso e pela navegação do painel. Esse ensaio não cobre reversão do banco nem do serviço hospedado.

### Estimativa de progresso técnico · 20/12/2026

O roadmap não define pesos. Para esta estimativa, cada etapa vale até quatro pontos. Zero indica trabalho ainda não iniciado, um indica levantamento, dois indicam entrega parcial, três indicam fluxo principal demonstrado com testes e pendências, quatro indicam evidência dos critérios técnicos previstos para a etapa. A estimativa não mede horas restantes, aprovação profissional ou autorização de produção.

| Etapa | Pontos | Evidência ou principal lacuna |
|---|---:|---|
| MIG-00 | 4 | Inventário, matriz, riscos, linha de base e caracterizações documentados |
| MIG-01 | 4 | Build, rotas relativas, erros, configuração, CI isolada e recarga em subdiretório |
| MIG-02 | 4 | Compilação independente, cinco motores e funções comuns em TypeScript estrito com testes de equivalência |
| MIG-03 | 4 | Ícones comuns, controles de ficha e revisão, busca, teclado, temas e movimento adaptado |
| MIG-04 | 3 | Entrada com contas reais confirmada pelo usuário. Faltam saída, recuperação e revogação no ambiente conectado |
| MIG-05 | 4 | Perfil único da equipe, 14 destinos acessados por teclado em duas contas simuladas, filtros, atalhos e isolamento |
| MIG-06 | 3 | Formulários, recuperação em memória e quatro curvas de crescimento. Falta equivalência completa |
| MIG-07 | 3 | Comparações automáticas por contexto. 1.620 combinações adicionais verificadas. Falta homologação profissional |
| MIG-08 | 3 | Entrada rápida, coletas, pedido e avaliação. 288 cenários combinados comparados. Falta aceite profissional |
| MIG-09 | 3 | Catálogo, calibração e saída simulada. Falta impressão física e personalização integral |
| MIG-10 | 3 | Evolução rápida e Projeto-TO integrado com login único confirmado pela equipe. Faltam homologação e documentos completos |
| MIG-11 | 3 | Pacote isolado e inventário administrativo. Acesso real confirmado. Faltam revogação supervisionada e revisão do alerta de autenticação |
| MIG-12 | 4 | Marca, navegação, controles e feedback com redução e digitação testada |
| MIG-13 | 3 | Testes de teclado, contraste e métricas de laboratório. Faltam leitor de tela e métricas em uso real |
| MIG-14 | 3 | Suítes de integração e equivalência executadas. Comparação visual da busca de renovação nos dois temas. Falta ampliar a comparação entre versões para telas completas |
| MIG-15 | 3 | Homologação conectada na Vercel. Reversão ensaiada no endereço secundário. Sessão compartilhada confirmada. Falta aceite final |
| MIG-16 | 0 | Legado preservado até estabilização e aceite |
| **Total** | **54 de 68** | **79,4% de avanço técnico estimado** |

Verificação local em 19/12/2026 com 580 testes aprovados, sendo 234 do legado, três caracterizações, 303 Vitest, dois de isolamento, 26 cenários Chromium e 12 de autenticação simulada. O arquivo JS inicial mediu 87.706 bytes com gzip em ambos os builds do ensaio. A comparação exclui módulos carregados sob demanda.

### 19/12/2026 — Integração do Projeto-TO e curvas de crescimento

A partir de 55000ea, a MIG-10 passou de dois para três pontos pelo teste de integração do pacote real com identidade simulada. A estimativa passou de 67,6% para 69,1% com os mesmos pesos. A prévia offline mantém apenas a evolução rápida de TO. A liberação do módulo privado depende de hospedagem protegida, conferência dos perfis e políticas RLS e homologação com contas autorizadas.

- MIG-10 e MIG-11 — Verificação de identidade, falha e nova tentativa, cancelamento durante o carregamento, confirmação de descarte e preservação do rascunho rápido ao voltar. O pacote privado fica fora da distribuição pública.
- MIG-06 e MIG-13 — Quatro curvas locais na puericultura com ampliação em telas pequenas. O build confere 18 tabelas. As comparações com o legado usam dados sintéticos em sete transições de idade para ambos os sexos. Ainda falta validação clínica.
- MIG-14 — 600 testes locais aprovados (234 do legado, três caracterizações, 319 Vitest, dois de isolamento, 27 cenários Chromium e 15 de autenticação simulada). Prévia offline verificada com os quatro indicadores. Sem alteração de produção.

### 19/12/2026 — Candidata de demonstração para homologação

A estimativa passou de 47 para 51 pontos em 68. A pontuação de movimento considera os critérios técnicos da interface React. Não houve liberação clínica.

- MIG-11 (+1). Inspeção administrativa em modo de leitura no projeto correspondente à configuração. Nenhuma tabela, visão, rotina ou política no esquema public e nenhum bucket de armazenamento. Sem política de Storage. O verificador de segurança apontou proteção contra senhas vazadas desativada. Rever o alerta e validar duas contas, perfis, recuperação e revogação no destino. A ausência de objetos não comprova autorização por perfil. Sem alterações no serviço.
- MIG-12 (+2). Entrada da marca e dos títulos, confirmação de favoritos, retorno de cópia e pressão dos controles. Chromium verificou navegação com teclado e busca imediata de glicada até o foco no resultado sob movimento normal, reduzido e cores forçadas.
- MIG-13 (+1). Em loopback, a soma gzip cresceu de 450197 para 450395 bytes. Em 390 e 1366 px, a candidata apresentou respectivamente LCP de 92 e 72 ms, deslocamento acumulado de 0 e 0,00244, heap de 9,9 e 14,8 MB e interação máxima observada de 24 ms em ambos. Uma amostra por largura, sem equivalência a INP em campo. Permanecem pendentes leitor de tela e medição representativa.
- MIG-14. 605 testes locais aprovados (234 do legado, três caracterizações, 319 Vitest, três de isolamento, 31 cenários de interface e 15 de autenticação simulada). Receituários independentes em duas abas, ficha vazia após saída e recarga. O PR #5 segue aberto para os modelos persistentes do legado.
- MIG-15. Ensaio local entre a demonstração af696e7 e a candidata com retorno à anterior em duas larguras, recarga, digitação e 14 destinos. Pacote com manifesto e licenças, separado dos builds conectado e simulado de autenticação. Antes de produção, validar hospedagem protegida do Projeto-TO, impressão física, equivalência clínica, acesso real e reversão no destino. Exigir homologação e autorização.

### 19/12/2026 — Início da homologação técnica da demonstração

- MIG-14 e MIG-15. O ZIP da execução 50511140112 teve o SHA-256 conferido contra o GitHub. Os 27 arquivos de dist da revisão 35a1d5e coincidiram com a entrega local. A homologação usa /equipe-027/ em loopback, confere o manifesto antes de servir o pacote e bloqueia conexões externas da aplicação.
- MIG-05 e MIG-13. No primeiro ensaio, Ctrl+K não abriu a busca imediatamente após a entrada no painel em um cenário de HAS e DM. Registro do atalho e foco inicial movidos para antes da pintura. Os novos testes percorrem os 14 destinos pelo teclado em 320 e 1366 px com tema claro e conferem o histórico do navegador após a saída. Os três casos adicionais passaram na candidata original.
- O fluxo de integração passa a testar a cópia do pacote antes de guardá-la. A pontuação permanece em 51 de 68. Seguem pendentes a revisão profissional, impressão física, autenticação real, proteção do módulo privado e reversão no destino.

### 19/12/2026 — Autenticação conectada e autorização de TO

- MIG-04. Conferidas configurações públicas reais de Auth com cadastro desativado e confirmação de e-mail exigida. A função de login está ativa. O preflight da origem atual respondeu 204. Compilação conectada com a chave publicável conferida. Ainda faltam entrada com duas contas autorizadas para o teste, recuperação e revogação no serviço real.
- MIG-10/11. O servidor de homologação valida o usuário no Supabase por solicitação e exige concessão administrativa explícita. A variante React privada bloqueia acesso estático, nega perfis sem permissão, verifica o hash antes de importar e reavalia o acesso ao voltar à aba e em intervalos de um minuto em primeiro plano. Oito testes do servidor e 17 cenários de autenticação simulada passaram. No navegador com o servidor local e provedor simulado, a mesma solicitação foi negada sem permissão e autorizada após concessão fictícia, com montagem do cliente real.
- MIG-15. A publicação conectada exige hospedagem com servidor, origem autorizada, definição dos perfis e transição do cliente estático legado. A saída de sessão e a retirada da permissão precisam ser conferidas no ambiente de destino. Sem mudanças no serviço, nas contas, na assinatura ou no Pages. Mantidos 51 de 68 pontos até validação real.

### 19/12/2026 — Equipe 027 na Vercel com sessão única

A [versão de homologação](https://equipe-027.vercel.app/) reúne o painel e o Projeto-TO. Por decisão do responsável, a sessão confirmada da Equipe 027 dá acesso às ferramentas de TO. Esta decisão substitui a exigência anterior de concessão individual. Nenhuma conta foi criada ou alterada.

- MIG-04 e MIG-10. A função username-login v6 inclui a nova origem e mantém as origens anteriores. A mesma identidade é revalidada pelo Supabase antes de servir o cliente de TO. A abertura segue diretamente para as ferramentas. No navegador com provedor simulado, houve uma única solicitação de login, sem senha adicional. Passaram 17 testes de autenticação simulada e oito do servidor.
- MIG-11. Verificação de autenticação, audiência, confirmação do e-mail e rejeição de acesso anônimo. Sem chave administrativa na aplicação. O cadastro continua fechado. O alerta sobre senhas vazadas permanece pendente. A distribuição estática do cliente anterior continua no ambiente legado.
- MIG-15. Implantação manual no projeto equipe-027, com public separado da função Node. A raiz respondeu 200, a solicitação sem sessão recebeu 401 e o caminho estático antigo do módulo recebeu 404 na Vercel. O preflight de login retornou 204 tanto na nova origem quanto no Pages. Não houve alteração do projeto Vercel projeto-to. O endereço anterior continua ativo.
- Critérios de saída. Validar entrada e saída com contas reais, confirmar os retornos de recuperação, ensaiar reversão na hospedagem e concluir a homologação profissional e física antes da substituição do legado. Manter dados fictícios nesta fase.

### 19/12/2026 — Homologação do pacote conectado e recuperação na Vercel

- MIG-05 (+1). Há um perfil de acesso para a equipe confirmada. A suíte conectada compilou o pacote da Vercel com provedor fictício. Duas contas consecutivas em 390 e 1366 px abriram os 14 módulos pelo teclado, com uma autenticação por sessão e entrada direta nas ferramentas de TO. O teste conferiu a limpeza da ficha na troca de conta. A estimativa técnica alcançou 52 de 68 pontos. A validação das contas reais permanece na MIG-04.
- MIG-04 e MIG-11. A consulta agregada ao projeto após a implantação encontrou dois POST de login e nove consultas de identidade com resposta 200. Não identifica contas, origem exata nem uso do Projeto-TO. Ainda é necessário conferir recuperação por e-mail, revogação e entrada real em TO. Não incluir credenciais, identificadores de pacientes ou tokens nas evidências.
- MIG-09 e MIG-14. Comparação visual automática do painel e do PNG 1684 × 1190 entre duas contas com as mesmas entradas. A edição posterior desabilitou a exportação até nova revisão. Continuam pendentes a conferência física, o uso com leitor de tela e o aceite profissional das narrativas e dos documentos.
- MIG-15. O endereço secundário protegido equipe-027-projeto-to.vercel.app alternou entre dpl_77Tczbny8YLWEGeWoyXewWNCem3H, dpl_5GAsc2WaGFSpadkWd2teR16seVNb e a primeira implantação. A API confirmou as associações. O domínio principal permaneceu na versão atual. A validação posterior conferiu 28 arquivos idênticos, os cabeçalhos, a recusa de TO sem sessão, a ausência do arquivo estático na Vercel e a origem do login. O ensaio não reverteu dados ou Auth.
- Manter a versão conectada em homologação com dados fictícios. Não retirar o legado nem remover a marca de simulação antes da conclusão dos aceites previstos.

### 19/12/2026 — Confirmação de acesso pela equipe

- MIG-04. O usuário confirmou que conseguiu entrar com as contas reais existentes. Evidência por relato, sem coleta de identificadores ou senhas. A pontuação permanece em 3 de 4 até concluir os demais testes de sessão.
- MIG-10 e MIG-15. Para confirmar o login único em uso real, verificar se as ferramentas do Projeto-TO abrem a partir da Equipe 027 sem solicitar nova autenticação. O aceite clínico e a autorização de publicação continuam pendentes.

### 20/12/2026 — Login único confirmado e testes de regressão

- MIG-04, MIG-10 e MIG-15. O usuário confirmou a entrada no Projeto-TO a partir da Equipe 027 com conta real, sem nova autenticação. A confirmação cobre a abertura das ferramentas. Permanecem pendentes a saída e a troca de conta, a recuperação por e-mail e a revogação supervisionada no serviço real.
- MIG-13 e MIG-14. Corrigida a perda de foco ao desmontar o diálogo de TO. O teste conectado verificou o retorno ao botão de abertura por Esc e pelo botão de voltar, inclusive após perda simulada de confirmação. O navegador não exibiu o painel após voltar no histórico depois da saída. A recuperação simulada conferiu o endereço de retorno, a remoção dos tokens da URL, a troca de senha e o encerramento da sessão em 390 e 1366 px.
- MIG-07 e MIG-08. Quatro contextos com 405 combinações cada de avaliação, renovação, encaminhamento e retorno. Os casos válidos foram comparados com o legado e os incompatíveis bloquearam o texto. Outros 288 cenários de solicitação e avaliação de exames foram comparados com o legado. A equivalência técnica não substitui a validação clínica.
- A estimativa continua em 52/68. Permanecem os critérios profissionais, físicos e de acessibilidade e os itens de migração parcial da matriz. Manter o cliente anterior disponível.

### 20/12/2026 — Homologação atualizada e primeira revisão visual em React

- MIG-15. A autorização cobre a versão 450f85b no endereço principal de homologação. A Vercel associou equipe-027.vercel.app a dpl_3mDMW3QUwVJdboVC176xog4d3Pcr. A conferência encontrou 28 arquivos idênticos, cabeçalhos previstos, bloqueio de TO sem sessão, ausência do pacote estático e origem aceita no login. A versão anterior é dpl_77Tczbny8YLWEGeWoyXewWNCem3H. Manter simulação e dados fictícios.
- MIG-02, MIG-09 e MIG-10. A candidata seguinte usa TypeScript para classificação e adendos do catálogo, coordenadas da receita e regras da evolução rápida de TO. Preserva o PNG original e a edição JSON compartilhada. Os testes comparam os 783 registros, as coordenadas, a imagem, nove modalidades de TO e limites de seguimento. Não há alteração de conteúdo clínico pretendida.
- MIG-03 e MIG-05. Reaproveitados os 14 desenhos do painel em componentes React compartilhados com a navegação e a busca. Bloco principal de evolução, ícones em segundo plano, atalhos de rascunho, filtros com contadores e movimento reduzido. Na tela larga a lista lateral rola separadamente, mantendo a saída acessível.
- Inventário. Os 14 destinos já são telas React. A integração de TO carrega um pacote React de compilação independente pela função privada. A geração dos esquemas ainda consulta as telas antigas. Cinco especialidades ainda usam regras extraídas por specialty-source.mjs. O cliente anterior continua separado.
- Próximo lote. Migrar regras por especialidade, preservar os comparativos com o legado, revisar blocos de formulário, busca e retorno de foco, testar dispositivos e consolidar aceite antes de desativar o legado. A revisão visual e a migração dos motores seguem em validação separada da versão ativa.

### 20/12/2026 — Cálculos das curvas em TypeScript

- MIG-02 e MIG-06. O modelo de crescimento passou para `migration/src/domain/growth.ts`. O adaptador `growth-assets.ts` valida as 18 tabelas e fornece apenas dados. O build deixou de extrair funções de `growth.js`. Os testes usam a versão anterior como referência para os quatro indicadores, limites de idade, forma de medição e avisos. A mudança preserva o conteúdo das curvas.

- MIG-13. Em 320 px, o foco inicial do navegador deslocava o cabeçalho para fora da tela. O painel agora recebe foco sem rolagem automática e a navegação inicia no topo. Conferidos o controle Sair e a largura útil em 320, 390, 930 e 1366 px. A prévia offline percorreu 14 módulos e as quatro curvas em 390 e 1366 px.

### 20/12/2026 — Novo painel em homologação e cinco especialidades independentes

- MIG-15. O domínio equipe-027.vercel.app recebeu a revisão autorizada 7420f07, implantação dpl_Cy17eWz7MG26sZvgSG6GfWSKNpcP. Foram conferidos 28 arquivos, cabeçalhos, login por origem e bloqueio do módulo privado sem sessão. A revisão anterior está em dpl_3mDMW3QUwVJdboVC176xog4d3Pcr. Manter o aviso de homologação e dados fictícios.
- MIG-02 e MIG-06. Na próxima candidata, os cinco motores usam módulos JavaScript independentes com contrato TypeScript. O build isolado gerou 30 arquivos sem os scripts da aplicação anterior. O código de referência é usado para testes e conferência de esquemas. A tipagem estrita das implementações internas ainda está pendente.
- MIG-07. Comparação automatizada de textos, avisos e bloqueios por campo e opção. Conferidos 21 tipos de exame em três trimestres e a visibilidade das opções do DIU. O código de puericultura deixou de conter uma condição inativa de coleta cervical. A equivalência de software não comprova adequação clínica.
- MIG-03 (+1). Componente de título com ícones dos 14 módulos, seções com expansão animada, estados de revisão e busca de campos em dez fichas. A busca abre seções fechadas e usa somente rótulos, sem guardar o texto da busca. Conferidos dois temas, teclado e sete fichas em quatro larguras. Estimativa de 53 pontos em 68. O restante inclui a conferência física, profissional, de acessibilidade e de gestão das sessões e a transição do cliente anterior.

### 20/12/2026 — Formulários em homologação e motores em TypeScript

- MIG-15. O domínio equipe-027.vercel.app recebeu a revisão f025673 na implantação dpl_DmdH2yCreT1wgRtAgs3sSTT5qRXD. Conferidos 31 arquivos públicos, cabeçalhos, bloqueio de TO sem sessão e origem autorizada para login. A versão anterior é dpl_Cy17eWz7MG26sZvgSG6GfWSKNpcP. Manter dados fictícios.
- MIG-02 (+1) e MIG-07. A candidata substitui os arquivos JavaScript de regras e a declaração separada por módulos TypeScript estritos. Os testes comparam textos, avisos e bloqueios por campo também em fichas com dados combinados. A equivalência com o código anterior ainda requer revisão profissional.
- MIG-03. A busca local classifica primeiro o nome exato, depois o início do nome, os demais trechos e as seções. Empates conservam a ordem do formulário. Destaque da ação de Enter, foco visível e transições adaptadas à preferência de movimento.

### 20/12/2026 — Busca de campos na renovação e no receituário

- MIG-03, MIG-06 e MIG-09. A busca passou de dez para doze fichas. A renovação separa solicitações e medicamentos em uso pelo grupo e pelo número do item. O receituário permite localizar as oito posologias e abrir os controles de calibração por nome, sem incluir o ajuste numérico na busca. Os atalhos da ficha ficam suspensos enquanto a janela de busca está aberta.
- MIG-14. Em 320 e 1366 px, o teste compara capturas do mesmo diálogo nos temas escuro, claro e escuro novamente. Exige que a imagem mude ao trocar de tema e seja idêntica ao voltar. Também confere foco, preservação do preenchimento e exclusão de valores digitados da busca. O ensaio verifica estabilidade dentro da mesma execução. Na comparação com a revisão 1720fec, as capturas dos cabeçalhos de puericultura, pré-natal e TO ficaram idênticas em ambas as larguras. Renovação e receituário ganharam o botão de busca. A comparação não cobre telas inteiras.

### 20/12/2026 — Prioridade definida pela equipe · recuperar a versão anterior em React

O critério de migração passa a ser a equivalência dos fluxos de trabalho. Manter novas funções e propostas visuais em espera. A pontuação de engenharia acima não representa o percentual de funções recuperadas. Não declarar uma ficha concluída por ter uma rota React.

| Referência no cliente anterior | O que voltou na candidata React | Conferência restante |
| --- | --- | --- |
| viva.js e viva.css | Abertura, gravuras SVG originais dos 14 módulos, oito movimentos, ordem, atalhos, filtros por área, navegação superior e barra inferior no celular | Conferir login, tipografia, espaçamentos e navegação interna com a equipe |
| app.js e quickexam.js | Avaliação por categorias sincronizada com entrada rápida, exame avulso, revisão, dados de coleta e laudos EAS e EPF | Conferir todos os grupos, repetições, atalhos e equivalência da evolução |
| enhancements.js | Painel de exames com filtros, limites do laudo, conferências de unidade, faixa e jejum, marcador visual e inserção explícita de exames complementares | Conferir fontes e aplicabilidade dos valores ilustrativos com responsáveis. Não liberar uso clínico |
| workflow.js | Histórico temporário, novo atendimento com confirmação, prévia, impressão e arquivo de texto | Comparar modelos reutilizáveis, desfazer e refazer edição, modos de visualização e atalhos do editor |
| Demais fichas | Somente o que já tem evidência na matriz | Conferir anamnese estruturada e seguimento de condições crônicas, condutas, formulários, receituário e instrumentos de TO em cada fluxo |

Em cada etapa, comparar a interface em execução com os complementos carregados, além do HTML básico. Conferir conteúdo gerado, campos condicionais, ações e atalhos, rascunho, limpeza e separação de atendimentos. Preservar a autenticação compartilhada e a proteção do Projeto-TO. O domínio principal permanece na revisão autorizada f025673 em homologação.

**Anamnese estruturada de enhancements.js.** Recuperados os cinco campos comuns nas fichas de evolução, renovação e especialidades, mais cinco de seguimento nas telas de hipertensão, diabetes e atendimento combinado. A inserção depende de uma ação explícita e preserva a edição existente. Conferir cada ficha com a versão antiga, incluindo fontes de consulta e texto gerado. Teste de regressão para troca de módulo, limpeza e recuperação em hipertensão.

### 20/12/2026 — Recuperação do editor do workflow.js

- Modelos por conta, módulo e modalidade de exames. Criar, editar, duplicar, restaurar os títulos iniciais e acrescentar apenas seções preenchidas. Somente nome e títulos ficam no navegador. Não importar automaticamente o armazenamento compartilhado antigo, que não identifica a conta.
- Histórico de até 80 alterações por ficha, com Ctrl/Cmd + Z, Ctrl/Cmd + Y e Ctrl/Cmd + Shift + Z. Limpar ou recuperar um rascunho reinicia a sequência de edição. Um novo atendimento descarta as pilhas anteriores.
- Editor ampliado, retorno por Escape e ajuste de largura entre 32% e 55% no computador. As duas verificações textuais de workflow.js exibem trechos selecionáveis e realce opcional sem alterar o texto. Não há validação clínica.
- Continuar a comparação do realce sobre o próprio texto, navegação entre pendências e ligação com campos de origem. Ctrl + Enter ainda abre a revisão conforme a interface React. No cliente anterior também acionava cópia no formulário. Conferir o comportamento de cópia com a revisão pendente antes de equiparar esse atalho. Ainda conferir todos os casos de exames, narrativas das especialidades, impressão e TO.

### 20/12/2026 — Evolução em tempo real em React

- O preenchimento conserva uma prévia parcial quando falha a geração da evolução geral, dos acompanhamentos ou das especialidades. A renovação distingue o que foi digitado de um resultado confirmado. A cópia, a exportação e o histórico ficam bloqueados enquanto a validação aponta erros. A edição manual é preservada até uma decisão explícita.
- Acompanhamento da evolução em tela estreita, painel lateral de exames, realce no editor com rolagem sincronizada, retorno ao campo de origem e desmarcação reversível de opções conflitantes. O realce de trechos usa as duas regras textuais originais. Alertas não equivalem a validação clínica.
- Roteiros de intervenção e resposta de TO, exame físico, desenvolvimento observado, achados da coleta e intercorrência na inserção. Só acrescentar ao campo mediante confirmação. Testar novamente limpeza, recuperação e troca de atendimento ao editar esses roteiros.
- A compilação utiliza JSON validado para as 18 tabelas de crescimento. A comparação com o original permanece nos testes. A versão React compila sem os scripts do cliente antigo. O catálogo, os arquivos de identidade visual e o manifesto de fontes continuam compartilhados. O Projeto-TO privado tem seu próprio pacote React, carregado sob autenticação.
- **Manutenção**. Para mudar uma ficha, começar no formulário em migration/src/features e no motor correspondente em migration/src/domain. Manter as verificações de completude separadas do texto parcial. Rodar os testes de comparação com o cliente antigo, o build independente e os testes de homologação. Não remover a raiz anterior enquanto ela ainda serve de referência e atende ao GitHub Pages.
- **Ainda em comparação**. Linguagem das prévias parciais, atalhos de cópia, regras de revisão por especialidade, calibração do receituário, instrumentos privados de TO e telas de login. Manter o uso exclusivo de dados fictícios.

### 20/12/2026 — Recuperação dos documentos e instrumentos em React

- Receituário em duas vias com posição individual de dez campos por via, tipografia, quebra de linhas, guias de conferência, verificação de colisões e impressão A4 em paisagem. O PNG de 3368 × 2380 preserva a marca de simulação. A calibração lê arquivos equipe027-layout v1 e exporta somente o layout. Deslocamentos globais adicionais são próprios do React.
- Exames preserva o texto manual quando a evolução gerada muda. A liberação da cópia exige conferir a edição, combinar parágrafos ou retomar o automático. Ctrl ou Cmd + Enter leva à revisão na ficha e copia a partir do editor quando a revisão estiver liberada.
- TO recupera o catálogo de instrumentos e referências, contagens, abertura do perfil, revisão do seguimento e acesso aos campos pendentes. O motor de pontuação só foi testado com itens fictícios. Nenhum questionário restrito foi incorporado.
- Especialidades recuperam a navegação dos avisos e o resumo da solicitação do implante.
- Permanecem em homologação a impressão em papel, a equivalência das narrativas e dos fluxos por especialidade e a revisão profissional. Comparar também o comportamento das fichas privadas do Projeto-TO. Usar apenas dados fictícios.

- Na sessão de TO, a anamnese estruturada é opcional. Os campos entram no editor apenas por ação do usuário, acompanham a recuperação da sessão e ficam separados do registro de ausência. O contador inclui também ajudas nas tarefas adicionais e sinais antes e depois.

### 20/12/2026 — Navegação dos formulários da versão anterior

- Doze módulos com seletor de seção, atalhos por ficha e acesso ao editor. DIU alterna entre decisão e inserção conforme as seções disponíveis. A ficha de ausência de TO mantém somente os destinos pertinentes.
- Evolução geral, hipertensão, diabetes, acompanhamento combinado e renovação usam seções recolhíveis com ícones, numeração e contadores. Os blocos dessas fichas iniciam abertos para preservar o preenchimento direto. A busca reabre a seção do campo selecionado.
- Exames inclui busca por rótulos de laudos e condutas, respeitando a ficha ativa. Os atalhos e o índice não incluem o conteúdo das respostas. A entrada rápida de exames continua independente.
- A equivalência visual e documental completa e a validação em impressora continuam em aberto. Manter a identificação de homologação e somente dados fictícios.

### 20/12/2026 — Texto durante o preenchimento e atalhos da equipe

- Recuperadas prévias parciais da evolução geral, hipertensão, diabetes, acompanhamento combinado, pré-natal, DIU e implante. Renovação preserva a distinção entre ações confirmadas e pendências. Os bloqueios de revisão permanecem.
- A prévia móvel acompanha o trecho alterado e permite comparar o texto gerado com a edição preservada. Os avisos indicam campos em conflito sem duplicar a mensagem já apresentada na ficha.
- Início com favoritos da sessão organizáveis pela busca. Quatro atalhos com ícones no painel e nas fichas. O Drive original abre a área pessoal e o endereço da SBC retornou HTTP 503 na verificação.
- Seguem abertas a comparação integral das narrativas e telas, a calibração em impressora e a validação clínica. Homologação apenas com dados fictícios.

### 20/12/2026 — Marcos motores, textos de apoio e renovação

- Puericultura recupera os 32 registros de marcos, janelas da OMS e reflexos em dez grupos. A situação vem sem seleção e pode ser limpa sem perder a fonte ou as observações. Busca por rótulo, navegação por teclado, contador e prévia móvel testados. O teste compara o texto combinado dos 32 registros com o cliente anterior.
- Recuperados 25 textos de apoio em cinco especialidades, Terapia Ocupacional e renovação. Os textos e a bibliografia ficam fora da evolução. As seções animadas respeitam a preferência por movimento reduzido.
- Referências em seis fichas. Substituído o endereço quebrado das diretrizes DNA-HPV pelo PDF do INCA de 2025. Das 15 referências, dez responderam com HTTP 200 após a correção. Na rede de teste, duas de coleta retornaram 503 e três de desenvolvimento motor retornaram 403. Manter a verificação externa em aberto.
- Renovação e MUC recuperam os quatro atalhos originais e a busca com os 13 nomes. Somente o nome entra na primeira linha inteiramente vazia ou em uma nova linha. Não há preenchimento de dose, decisão ou disponibilidade de estoque.
- Continuar comparando os demais fluxos, animações, documentos e o Projeto-TO privado. A validação clínica e a impressão em papel seguem pendentes. Homologação com dados fictícios.

- Painel Viva em React com entrada escalonada dos quatro atalhos, folhas da marca, realce do filtro, favoritos, navegação e transição de contorno nas fichas. Testes de movimento padrão, movimento reduzido e cores forçadas incluídos na homologação.
