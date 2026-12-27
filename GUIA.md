# Equipe 027 • Guia operacional

Referência inicial do ciclo Viva em 26/12/2026 — `096a61e` (PR #5 aberto, sobre `fae7302`). A versão do pacote é 2026.11.23. Para reproduzir uma avaliação, registre também o commit.

## Uso e limites

Apoio à escrita multiprofissional na APS, em desenvolvimento como produto de TCR. A revisão e a autoria cabem ao profissional. Homologação institucional e autorização para pesquisa continuam pendentes.

1. Entre com a conta individual autorizada. O painel reúne 14 entradas. Use Buscar módulo ou Ctrl+K e selecione pelo teclado ou toque.
2. Preencha só o que foi informado ou realizado. Se faltar informação, deixe o campo vazio. Nunca deduza negativas, normalidade, diagnóstico ou conduta.
3. Revise a evolução no editor único. Compare antes de substituir alterações manuais. Confira datas, unidades e autoria.
4. Copie, imprima ou exporte somente por ação explícita. Confira o destino. Arquivos, papel e área de transferência ficam fora do controle do site.
5. Para voltar sem descartar, use Início. Novo atendimento descarta os módulos da sessão após confirmação. Saída e recarga devem limpar rascunhos. Não use o histórico temporário como prontuário.

## Mapa de manutenção

| Área | Fonte e contrato |
| --- | --- |
| Entrada | index.html carrega scripts clássicos em ordem. auth.js usa username-login e Supabase Auth. Mantenha autorização no serviço e formulários fora das requisições. |
| Painel | app.js controla rotas, dados em memória e busca. viva.js organiza a apresentação, filtros, atalhos e ilustrações. |
| Registro | workflow.js coordena revisão e navegação. notes.js, care.js, prenatal.js, implante.js e diu.js participam da composição. Não alterar recomendações, cálculos ou classificações sem fonte e aprovação individual. |
| Infância | growth.js lê o endereço em data-growth-src e carrega growth-data.js sob demanda. Preserve as fontes e alternativas textuais. |
| Exames | LAB integra lab-details.js e QuickExam. quickexam-search.js faz a busca. Confira valor, unidade e data no documento. |
| Documentos | renewal.js, receituario.html, rx-workflow.js, controlados.html e catálogo local têm fluxos próprios. Valide duas vias, margens, PNG e impressão. |
| TO | occupational-portal.js integra o pacote em ot-embedded. A fonte é o Projeto-TO. Recompile na origem e confira manifesto, montagem, retorno e descarte. Não edite JS compilado nem inclua prontuário ou segredos. |

A cascata em index.html segue style.css → design.css → dashboard-cards.css → viva-tokens.css → viva.css. Verifique também as folhas das páginas internas. Preserve Manrope local, folhas sobrepostas, verde #007871, texto #162F39 e fundo #F4F9F9 no claro. A entrada começa em modo noturno. Confira foco, movimento reduzido, legibilidade e áreas de toque nos dois temas.

## Ambiente e regressão

Na raiz, use Node 22 como na integração contínua. Instale com `npm ci --ignore-scripts`. Para inspeção local, sirva a pasta com `python -m http.server 8080 --bind 127.0.0.1`. A abertura local por si só não isola o serviço remoto. Use os roteiros com interceptação e dados fictícios.

```sh
npm run check
npm test
npm run verify:to
node tests/viva-browser.cjs
node tests/inside-browser.cjs
node tests/session-browser.cjs
node tests/template-privacy-browser.cjs
```

Configure NODE_PATH com playwright-core 1.57.0, axe-core 4.14.1 e postcss 8.5.35, E027_BROWSER com o caminho do Chromium e E027_AXE com axe.min.js. Para fidelidade documental, instale pdftotext. Consulte [.github/workflows/quality.yml](.github/workflows/quality.yml) para os demais comandos. A verificação de TO valida o artefato, não a jornada.

Teste 320, 360, 390, 430, 768, 1024, 1280, 1440 e 1920 px, rotação, zoom de 200%, teclado e erro. Capture antes/depois fora do pacote. Diferencie emulação e aparelho real.

## Ensaio local sem coleta real

Na raiz, com o navegador configurado, execute `node tests/simulacao.cjs` para abrir a janela isolada ou `node tests/simulacao.cjs --test` para verificar os três fluxos. Os arquivos de tests ficam fora do Pages. A janela usa origens de teste interceptadas, sem conta e sem conexão ao Supabase. Feche-a antes de voltar ao ambiente assistencial.

Versão 1.0. O tempo começa quando o módulo está pronto e termina em Concluir ou Interromper. O preenchimento é descartado ao encerrar. Reiniciar ou Sair e limpar descarta a métrica. Apenas Exportar duração grava o JSON em Downloads/Ensaio027 ou na pasta externa definida por E027_ENSAIO. A conclusão declarada exige conferência independente do observador. Não use o ensaio para coleta com pessoas sem autorização.

## Publicação e privacidade

Uma branch e um PR por etapa, encadeados enquanto a anterior estiver aberta. O workflow valida PRs sem enviar o artefato ao Pages. Push em main e execução manual podem publicar. Não dispare esses eventos. Preserve a lista explícita de arquivos, caminhos relativos, avisos de terceiros, licença da fonte e hashes do CSS compactado. Não inclua materiais acadêmicos em public.

Somente preferências visuais sem identificação podem persistir. Não encaminhe conteúdo clínico a armazenamento, URL, logs, telemetria, IA ou APIs. Verifique encerramento, expiração, falha de rede e troca de usuário. Confira [limites de acesso](ACCESS.md) e a [matriz histórica](HOMOLOGACAO.md).

## Reconciliação documental

| Documento | Evidência e encaminhamento |
| --- | --- |
| README antigo e ETAPA-03 | O acesso compartilhado é histórico. auth.js e auth.test.cjs descrevem login individual e recuperação. Use ACCESS.md como referência de limites. |
| ROADMAP v2 | A base b4f65eb antecede 096a61e. Permanecem úteis as evidências de desempenho, revisão e isolamento, com as versões originais. Use a sequência abaixo para este ciclo. |
| Planos antigos de TO em docs | A integração sem prontuário substituiu os planos iniciais. Confira occupational-portal.js, verify-pages-to.cjs e [reformulação](docs/REWORK-TO-SEM-PACIENTES.md). |
| Privacidade dos modelos | A partir da etapa 12, workflow.js guarda modelos novos e edições só na memória do atendimento. Modelos antigos permanecem até exclusão voluntária. Alterações em outra aba interrompem a operação. |
| HOMOLOGACAO | A matriz se refere a 2026.11.21. Repetir na candidata e documentar responsáveis antes de qualquer uso assistencial. |

## Inventário de preservação

Nenhuma exclusão autorizada. Para recuperar um arquivo, consulte o caminho em 096a61e. Para restaurar uma branch, use o SHA completo do PR após verificar a ponta atual. Ausência de referência estática não prova desuso.

| Item | Função, dependência e risco |
| --- | --- |
| ETAPA-01.md a ETAPA-06.md | Ensaios anteriores. ETAPA-02 e ETAPA-05 citam o ambiente antigo. Sem consumo direto no aplicativo, testes ou CI. Reter para reprodução. |
| AUDITORIA-TEXTOS.md e REVISAO-2026-10.md | Histórico textual e de versões citado no inventário técnico. Fora do pacote e dos testes executáveis. Excluir perderia rastreabilidade. |
| docs/tcr/fase-1/antes e depois | Capturas, PDFs e medições referidos no ROADMAP. Fora da CI e do produto. Conservar como evidência científica datada. |
| docs/tcr/fase-2, fase-3, quickexam, viva e rb-* | Inventários, roteiros, comparações e medições. Não distribuídos pela lista do Pages. Preservar até revisão de proveniência e cobertura. |
| growth-data.js, controlados-dados.json, ot-embedded | Carga indireta, catálogo e integração. Testes de crescimento, controlados e pacote, além da cópia no workflow. Excluir quebraria funcionalidades. |
| MANROPE-OFL.txt e THIRD-PARTY-NOTICES.md | Avisos distribuídos pela CI. Manter junto aos ativos. |
| design/bento-login | PR #1 integrado em beba297. Histórico de entrada, recuperar pela ponta 2dae6c8. |
| feature/e027-ot-host | PR #2 integrado em 9503b7a. Histórico da integração. |
| roadmap/revisao-fases-1-3-1312 | PR #3 integrado em 00bbe65. Base de evidências. |
| roadmap/isolamento-sessao-1312 | PR #4 integrado em fae7302. Base do PR #5. |
| migration/mig08-repeated-collections | PR #6 integrado em 1ab9c54 na linha de migração. Isso não prova presença na main. Preservar 8d68270. |

Branches não são carregadas pelo aplicativo ou testes. A CI usa a referência do evento. Conferir diferenças posteriores e PRs dependentes antes de cogitar retirada. Manter as demais, inclusive a base aberta de privacidade.

## Sequência do ciclo

00 guia e inventário · 01 diagnóstico · 02 componentes Viva · 03 entrada · 04 painel · 05 módulos · 06 ergonomia · 07 editor · 08 feedback · 09 redação · 10 preferências · 11 condutas · 12 segurança e acessibilidade · 13 simulação · 14 TCR contínuo desde 00 · 15 validação integrada. Consulte os PRs para estado e evidências.

## Verificação da candidata em 27/12/2026

A candidata parte de 78851ba e inclui os ajustes locais do cabeçalho e do editor. Em 320 px, o botão Novo mantém o nome acessível Novo atendimento. O editor desativa correção ortográfica, autocorreção e preenchimento automático quando o navegador respeita esses atributos.

A regressão local passou com 237 testes, verificação dos arquivos próprios e verificação de TO. Os roteiros de navegador conferiram o painel, o fluxo mobile, a revisão, a simulação e a fidelidade documental. A impressão de 120 linhas ocupou três páginas. O teste de receituário conferiu as duas vias, a exportação PNG e o bloqueio de saída para nome longo. A conferência física de impressão permanece pendente.

A auditoria automática em duas larguras produziu 38 amostras sem violações detectadas. Houve 18 resultados inconclusivos de contraste. Conferir esses elementos manualmente, além de teclado, leitor de tela e aparelhos físicos. A autenticação foi exercitada com respostas simuladas.

Na etapa 11, conferir a vigência dos [PCDTs](https://www.gov.br/conitec/pt-br/assuntos/avaliacao-de-tecnologias-em-saude/protocolos-clinicos-e-diretrizes-terapeuticas/pcdt), incluindo a atualização de DM2 de 2026. Cada proposta clínica depende de revisão profissional e aprovação individual de Dan.

## Pendências do Dan

| Etapa | Decisão e responsável | Impacto e trabalho independente |
| --- | --- | --- |
| 00 | Dan avalia retenção e exclusões por item | Preservar tudo. Interface pode avançar. |
| 05–11 | Dan e revisores profissionais validam linguagem, fontes, populações e cada conduta | Bloqueia mudança clínica. Manter testes sintéticos. |
| 06, 12, 15 | Dan e equipe local testam Android, iOS, leitores de tela e impressora | Impede aceite físico. Prosseguir em emulação. |
| 12 | Administração e responsável por privacidade validam políticas, expiração, revogação e retenção | Sem homologação. Testar falhas localmente. |
| 13–14 | Dan e orientador definem pergunta, delineamento, amostra, instrumento, desfecho e análise | Sem recrutamento. Ensaiar tarefas fictícias. |
| 13–15 | Instituição e instâncias éticas definem consentimento, autorizações e governança | Sem coleta real. Preparar protocolo editável. |
| 15 | Dan e instituição decidem homologação e publicação da versão identificada | Sem merge ou deploy. Revisar PRs e evidências. |
