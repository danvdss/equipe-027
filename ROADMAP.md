# Equipe 027 · plano unificado de desenvolvimento e TCR

**30 de dezembro de 2026 · React e TypeScript · TCR - pesquisa em desenvolvimento**

**Prioridade da versão desktop.** A equipe utiliza o sistema principalmente no computador. Começar cada etapa de design, implementação e validação pelo fluxo de trabalho no desktop. Priorizar teclado, mouse, leitura simultânea da ficha e da prévia e continuidade da edição. Manter o acesso pelo celular e verificar a experiência por toque em cada entrega.

A Equipe 027 apoia a elaboração e a revisão de registros multiprofissionais na atenção primária à saúde (APS). A pessoa que assina o registro decide o que foi observado, interpretado, realizado ou planejado. A prioridade é recuperar o comportamento anterior, preservar a autoria e reduzir o trabalho de preenchimento.

[Execução por IA](#ia) · [Fila de entrega](#fila) · [Mapa da migração](#mapa) · [Redação](#texto) · [Design](#design) · [Terapia Ocupacional](#to) · [TCR](#tcr) · [Verificação](#qa) · [Fontes](#fontes)

## Estado para retomada

| Decisão vigente | Aplicação |
|---|---|
| Onde trabalhar | Branch `migration/react-typescript`, aplicação em `migration/`. Comparar com o cliente original da raiz e o histórico Git. |
| Versão conectada | [Equipe 027](https://equipe-027.vercel.app/). Editor temporário com sessão individual e área privada. Manter a demonstração e os testes separados, com dados fictícios. |
| O que já existe | 14 destinos React. A cobertura de rotas não mede a equivalência integral de textos, estados, ícones ou impressões. |
| Versão publicada | [v0.02 em 29/12/2026](https://github.com/danvdss/equipe-027/commit/81f9d6e). Só usar o [endereço oficial](https://equipe-027.vercel.app/). Homologar localmente com dados fictícios. Sem prévias na Vercel. |
| Base React | 22 PRs integrados na base React. [85c0f2d](https://github.com/danvdss/equipe-027/commit/85c0f2d) inclui o receituário sem marca e a busca em “O que mudou”. Essas alterações aguardam publicação. |
| Revisão da Marcy | [#49](https://github.com/danvdss/equipe-027/pull/49) em rascunho, revisão 2dfef89. Alt + L nas fichas, retorno da busca e saída por aba. A [verificação independente no #50](https://github.com/danvdss/equipe-027/pull/50) cobre os testes automatizados dessa revisão. Leitor de tela, toque e estação compartilhada seguem na [fila da equipe](https://github.com/danvdss/equipe-027/pull/51). |
| Rodada em desenvolvimento | A partir de 2dfef89, em [codex/027-historico-e-paridade](https://github.com/danvdss/equipe-027/tree/codex/027-historico-e-paridade). Histórico por módulo, avisos e seleção no editor, [textos de referência](#exemplos) e [documentos de TO](#to). Conferir a [matriz](#paridade) e o [changelog](migration/CHANGELOG.md). A revisão anterior da Marcy não cobre estes incrementos. |
| Fora do escopo atual | Repositório de pacientes, prontuário persistente, decisão clínica automática, coleta de pesquisa, mudança de identidade visual ou declaração de aprovação clínica automática. |

### Uso pela equipe e limites do editor

Em aparelhos compartilhados, os novos modelos ficam na aba até sair ou recarregar. Em Modelos, a exclusão opcional abrange o armazenamento antigo v1 e os modelos v2 da demonstração no endereço atual. Fechar abas antigas antes de confirmar. O navegador separa endereços, perfis e dispositivos. O aplicativo na Vercel não consegue limpar o armazenamento do antigo GitHub Pages.

### Decisões preservadas do [guia anterior](https://github.com/danvdss/equipe-027/blob/5f496c8/GUIA.md)

- Recomenda-se arquivar #9–#16 após preservar revisões e conferir as diferenças visuais na estação e no celular. Manter #17 em espera, com tema e favoritos por sessão. Preservar #19 até a orientação decidir se o TCR terá medição. Nenhuma retirada automática.
- #5, #7, #8, #18 e #20 fornecem referências para privacidade, busca, documentação e verificação. Conferir os pontos restantes na [análise da Marcy](https://github.com/danvdss/equipe-027/blob/main/docs/analise-pilha-legada.md) antes de encerrar a pilha em ordem inversa. Manter os arquivos e as revisões históricas.
- Dan e a equipe definem responsáveis, escopo, linguagem, condutas e aceite em aparelhos físicos. Administração e instituição validam acesso, expiração, retenção e privacidade. Dan e a orientação definem amostra, instrumentos, desfechos e análise. Consentimento e autorização ética precedem a coleta. Registrar o aceite da versão e a decisão de publicar separadamente no [checklist](https://github.com/danvdss/equipe-027/blob/main/docs/homologacao-v001-checklist.md).

### Atendimento

1. Entre com a conta individual. Trabalhe com um atendimento por vez e use apenas as informações necessárias. A adoção assistencial depende da avaliação e da autorização do serviço. A identificação do TCR não implica coleta de dados para pesquisa.
2. Confira a autoria, os achados, as condutas e as pendências. **Copiar revisão** envia o texto à área de transferência. **Salvar no histórico** guarda uma cópia em memória por escolha explícita. Não há envio automático ao prontuário.
3. No sistema oficial, confira o paciente, cole, revise e confirme a gravação. Depois use **Novo atendimento** para descartar as fichas, receitas e o histórico da aba. Limpar somente uma ficha permite desfazer. Ao deixar o dispositivo, saia da conta.
4. O descarte não abrange a área de transferência, impressões, outras abas ou arquivos exportados. Evite exportações desnecessárias. Siga o procedimento do serviço para descarte. O receituário exige conferência antes de imprimir ou exportar as duas vias sem marca d’água.
5. Manter separados o uso assistencial, os testes técnicos com dados fictícios e o protocolo acadêmico. A mudança de texto não atesta validação clínica, aprovação ética ou conformidade institucional.

Este arquivo concentra as decisões e a fila de trabalho. Relatórios, termos de terceiros, manuais e testes conservam a função de evidência. Em divergências, verificar código, testes e instrução atual. Os planos anteriores de persistência longitudinal ou segunda plataforma de TO estão superados para esta integração.

<a id="ia"></a>
## 1. Instruções para a IA que assumir

1. **Comece pequeno.** Leia até o fim da fila. Confira `git status -sb`, `git log -3 --oneline` e a revisão remota. Preserve alterações de terceiros. Não leia o repositório inteiro em cada retomada.
2. **Escolha o primeiro item livre.** Busque a chave do campo, o nome da função e o teste com `git grep -n`. Leia a seção pertinente deste arquivo, o trecho original e o equivalente React. Não carregue pacotes gerados, históricos completos, imagens em base64, catálogos ou tabelas extensas no contexto.
3. **Reproduza antes de editar.** Use uma entrada fictícia mínima. Anote o esperado, o observado e os fatos proibidos. Se o legado inventar uma conduta, registre a divergência e mantenha o texto neutro. Não replique o erro para obter igualdade literal.
4. **Implemente por fluxo.** Altere o motor puro, depois o formulário, o feedback e os testes aplicáveis. Reutilize componentes, ícones, estilos e tipos. Evite dependências novas para tarefas que a base já resolve. Não edite bundles privados ou arquivos gerados à mão.
5. **Economize execução.** Rode primeiro um teste filtrado. Redirecione logs longos para diretório temporário e extraia falhas com poucas linhas de contexto. Paralelize leituras e verificações independentes. Serialize builds que escrevam na mesma pasta. Rode a suíte completa na revisão final.
6. **Entregue evidência.** Revise `git diff --check` e `git diff --stat`. Atualize a fila e o estado acima. Registre mudanças visíveis em `migration/CHANGELOG.md`, também exibido no Sobre. A cada nova versão, abra no topo um título `## v0.02 · DD/MM/AAAA · Tema` com a versão correspondente e uma linha com `- ` para cada mudança. Agrupe alterações ainda sem versão em `## Próxima publicação`. O primeiro título numerado identifica a versão no Sobre e no arquivo baixado. Reserve v1.0 para o projeto concluído. Acrescente os identificadores dos commits entre parênteses quando disponíveis. Evite dados pessoais e transcrições. Em caso de bloqueio externo, marque o responsável e avance no próximo item independente.
7. **Feche em até cinco linhas de estado.** Revisão e branch, mudança percebida, testes efetivamente executados, risco restante, próximo passo. Informe separadamente código enviado, CI aprovado, versão servida e aceite profissional. Nunca apresente estimativa de progresso como medição.

**Prompt curto de continuidade**

> Leia Estado e Fila do ROADMAP.md. Confira o HEAD e implemente o primeiro item livre até passar no teste do fluxo. Procure apenas os trechos necessários. Preserve a estética Viva, o isolamento por atendimento e a separação entre o editor conectado e os testes. Atualize este mesmo arquivo sem duplicar o histórico. Avance nos demais itens independentes.

<a id="fila"></a>
## 2. Fila de entrega e critérios de aceite

| ID | Estado e trabalho | Evidência necessária para concluir |
|---|---|---|
| P0.1 | Matriz técnica ampliada · revisão por módulo com a equipe | [14 módulos e oito estados](#paridade) em 1366, 768, 390 e 320 px. Registrar divergências e revisar autoria, fatos e campos condicionais com a equipe. |
| P0.2 | Aceite profissional de Dan para a v0.02 · conferência física pendente | Na evolução rápida, conferir resultados externos, fontes e ausência de classificação automática do M-CHAT-R/F. Repetir “TO navega”, “TO preserva”, “TO imprime” e “TO privada”. A equipe de TO precisa conferir terminologia, resultados e impressão de duas páginas na estação de trabalho. |
| P0.3 | Concluída em 29/12/2026 | Calibração do receituário encerrada por decisão do responsável pelo projeto. Preservar a folha de teste com dois quadrados de 100 mm em A4 paisagem a 100%. A regressão digital cobre PDF de uma página, isolamento da prova e PNG de 3368 × 2380 px. Sem novas medições físicas nesta revisão. |
| P0.4 | Referências revisadas · direitos pendentes | Decisão de 30/12 conforme a [verificação das fontes](#fontes). Manter “Reflexos primitivos” da FCM–Unicamp citado sem link. Só associar novo endereço se a Faculdade confirmar o mesmo material. Titulares e instituição ainda precisam confirmar os direitos de uso e distribuição dos instrumentos, imagens e pacote privado. |
| P0.5 | Duas sessões reais separadas em 29/12 · perfil compartilhado simulado em 30/12 | O painel mostrou 14 módulos nas duas sessões reais. Rascunhos de TO separados e saída local confirmada em cada uma. Em `auth-e2e/auth.spec.ts`, “Duas contas no mesmo perfil” e “histórico no mesmo perfil” verificam em servidor simulado duas abas, revalidação em TO, troca de conta e descarte local dos textos. Repetir na estação compartilhada e validar revogação, expiração e recuperação com a administração no serviço real. |
| P1.1 | Comparação automática ampliada · revisão profissional pendente | Conferir os [26 casos de referência e as 24 saídas das fichas](#exemplos). A equipe precisa confirmar fonte, tempo, autoria e ação em cada módulo. Registrar a divergência com um caso fictício, sem transcrever dados reais. |
| P1.2 | Contínuo · estética, desempenho e acesso | Em `e2e/migration.spec.ts`, repetir “Alt+L localiza” e “Localizar campo mantém”. Conferir a seleção do texto ao cancelar, a troca de módulo, Home e End nos resultados e o botão de fechar até 320 × 300 px. Repetir “Falha de rede”, “Busca de rascunhos”, “atalhos recuperam seções”, “Renovação mantém a busca”, “Sobre oferece” e as duas trocas de coleta. Manter alvos de 44 px e a busca à vista. Seguir com teclado virtual, leitor de tela, impressão e rede lenta. |
| TCR.1 | Proposta técnica pronta para revisão | Em `migration/src/components/PracticeGuide.tsx`, os casos A–N cobrem os 14 módulos. O arquivo baixado pela demonstração reúne tarefa, critérios de falha, regras de ajuda e parada, indicadores e 28 verificações pendentes em 1366 e 390 px. A tarefa D cobre somente evolução rápida. A orientação ainda precisa revisar os gabaritos, o desenho, a amostra, os instrumentos e a análise. |
| TCR.2 | Depende de autorização | Após as decisões acadêmicas e institucionais, pilotar, corrigir, congelar versão, coletar conforme protocolo, analisar e preparar defesa. |

**Como medir a migração.** Usar uma linha por módulo, fluxo e estado. Marcar pendente, falhou, passou ou inaplicável com justificativa. Fixar o denominador antes da comparação. Cobertura de paridade = 100 × casos aprovados / casos aplicáveis. Casos não executados permanecem no denominador. Relatar à parte bloqueadores críticos, aceite clínico e progresso do TCR.

<a id="paridade"></a>

## Matriz de paridade de P0.1 · 30/12/2026

**14 módulos, oito estados, quatro larguras.** Executar primeiro em 1366 × 768 e repetir em 768 × 1024, 390 × 844 e 320 × 568. São 56 percursos com dados fictícios e 436 estados aplicáveis. Os três estados sem aplicação no catálogo somam 12 exclusões. O ensaio humano do TCR continua com 28 percursos próprios em Sobre → Roteiro.

| Módulo | Parcial | Conflito | Válido | Estados por largura |
|---|---|---|---|---|
| Evolução geral | Negação de dor | Administração sem dose | Negação, item e dose preservados | 8 de 8 |
| Exames laboratoriais | HbA1c sem data | Duplicata avisa e mantém o original | Cancelar substituição e datar o resultado de 7,2% | 8 de 8 |
| Renovação | Pedido com um item | Alteração sem avaliação | Confirmar avaliação e recuperar novo esquema | 8 de 8 |
| Hipertensão | PA da ficha | Diário futuro | Distinguir PA 128/80 de 120/70 no diário | 8 de 8 |
| Diabetes | HGT da ficha | Laudo futuro | Distinguir HGT 101 de glicemia 98 no laudo | 8 de 8 |
| Hipertensão + Diabetes | PA da ficha | Diário futuro | Distinguir ficha, diário e laudo | 8 de 8 |
| Pré-natal | USG com zero dia | Sete dias adicionais | Corrigir para zero e obter 13 semanas | 8 de 8 |
| Puericultura | Peso sem estatura | Data com teste não realizado gera aviso | Retirar data, conferir 12 meses e IMC 16,00 | 8 de 8 |
| DIU | Inserção sem desfecho | Conclusão com recusa | Retirar recusa fictícia e conferir o desfecho informado | 8 de 8 |
| Implanon | Agendamento sem data | Agendamento com recusa | Conferir 11/01/2027 após corrigir o registro | 8 de 8 |
| Citopatológico / DNA-HPV | Citopatológico selecionado | Coleta com recusa gera aviso | Corrigir concordância e conferir coleta | 8 de 8 |
| Receituário | Item sem posologia | Texto excede a via | Corrigir largura e conferir as vias | 8 de 8 |
| Catálogo de controlados | Trecho de sinônimo | Busca sem resultados avisa e esvazia lista | Recuperar Fenobarbital com B1 e RCE | 5 de 8 |
| Terapia Ocupacional | Demanda em SOAP | Graus de ajuda incompatíveis | Preservar demanda e tarefa após correção | 8 de 8 |

**Cinco estados comuns que completam cada linha**

| Estado | 12 fichas de evolução | Receituário | Catálogo de controlados |
|---|---|---|---|
| Vazio | Texto vazio e cópia desabilitada | Nome vazio e PNG desabilitado | Busca vazia e 24 itens |
| Edição | Manter a revisão digitada | Alteração do nome invalida conferência | Não se aplica. Consulta sem documento editável. |
| Limpeza | Esvaziar evolução após confirmar | Limpar identificação | Zerar busca e voltar a 24 itens |
| Recuperação | Restaurar texto editado integralmente | Restaurar nome e posologia sem autorizar exportação | Não se aplica. Filtros sem ação de desfazer. |
| Saída | Comparar cópia e texto de impressão com a revisão recuperada | Reconfirmar, habilitar impressão e exportar PNG de 3368 × 2380 px | Não se aplica. Sem emissão de documento. |

**Como verificar.** Em `migration/`, executar `npm run build` e `npm run test:e2e -- e2e/parity.spec.ts`. Localizar “Paridade · módulo · largura” e abrir o estado no relatório. A [suíte](migration/e2e/parity.spec.ts) confere também a largura da página na abertura e no estado válido. Nos conflitos das fichas, conferir o aviso indicado ou, nos demais casos, o bloqueio de cópia e impressão. Registrar divergências pelo módulo, estado e largura. A contagem mede cobertura dos cenários selecionados. O aceite profissional dos textos e a comparação integral com o cliente anterior continuam abertos.

**Verificações complementares.** Em [migration.spec.ts](migration/e2e/migration.spec.ts), conferir pedido, avaliação e exclusão do último exame, foco e retorno ao item 8, isolamento entre abas, PDF, DUM e USG, coletas do Protege, autocoleta de DNA-HPV e fontes de PA e glicemia. Em [Renovação](migration/src/domain/renewal.test.ts), conferir pedidos e uso contínuo, espaços, caixa, decisões incompatíveis, esquemas diferentes e ordem de 12 itens. Em [TO](migration/src/domain/otParity.test.ts), conferir relato com “O:”, sinais, ausência e seguimento junto aos testes de instrumentos. A linha de TO cobre a evolução rápida. Ferramentas privadas seguem em P0.2.

<a id="mapa"></a>
<a id="16-migração-arquitetural--react--typescript"></a>
## 3. Mapa da migração e critérios por módulo

Caminhos curtos partem de `migration/src/`. Os arquivos-fonte usam extensões .tsx ou .ts. A raiz fornece exemplos para comparação. O cliente migrado deve compilar sem executar o cliente antigo.

| Destino | Onde trabalhar | Caso mínimo de comparação |
|---|---|---|
| Evolução geral | features/ClinicalForm, domain/clinical | Queixa, fonte, exame e plano. Omissão de local mantém abertura neutra. Diferenciar medicamento administrado e prescrito. |
| Hipertensão | ClinicalForm, clinical/compose | Pressão apresentada em diário não se torna aferição nesta consulta. Manter data, origem e unidade. |
| Diabetes | ClinicalForm, clinical | Distinguir exame apresentado, glicemia medida e avaliação dos pés quando registrada. |
| Hipertensão + Diabetes | ClinicalForm, clinical | Condutas independentes. Remover apenas repetições de mesmo conteúdo, fonte, data e etapa. |
| Exames laboratoriais | QuickExam, LabPanel, LabVisit, LabDetails, domain/exams | Categorias abertas em novo atendimento. Recolher, navegar e voltar preserva a escolha e os resultados. Conferir contadores por exame, busca, coleta repetida, edição, pedido e avaliação separados, EAS, EPF, comparadores e unidades. |
| Renovação | RenewalForm, domain/renewal | Solicitação, uso atual, avaliação solicitada, realizada e decisão de cada item. Atalhos completam só o nome. Lote preserva decisões individuais. |
| Pré-natal | SpecialtyForm, PrenatalRecord, specialty/engines | Repetir “Pré-natal extenso” em 1366, 390 e 320 px. Conferir busca, recolhimento, salto por trimestre e foco ao remover. Comparar com o original o texto de 24 exames antes e depois da exclusão. Manter DUM e USG divergentes, datação escolhida pela equipe, Protege e retorno sem replicar resultados entre coletas. |
| Puericultura | SpecialtyForm, Growth, MotorAssessment, specialty/engines/child | Em `e2e/migration.spec.ts`, repetir “puericultura revisa”, “curvas permitem” e “curvas em puericultura”. Cruzar os quatro indicadores com a tabela, método de medição, datas, prematuridade e avisos de escala. Conferir o retorno do foco após Esc e o texto da evolução. Em `growth.test.ts`, manter as comparações com o legado nas transições de idade. Nota ou fonte isolada mantém o marco acessível. Em `parity.test.ts`, conferir os 32 registros sem incluir referências na evolução. |
| DIU | SpecialtyForm, FieldReview, specialty/engines/diu | Repetir “DIU revisa modalidade” em 320 px. Conferir o foco nos campos em conflito, a passagem de conclusão para tentativa e avaliação, a retirada dos dados ocultos do texto e o retorno agendado. |
| Implanon | SpecialtyForm, FieldReview, specialty/engines/implante | Repetir “Implanon revisa datas” em 390 px. No cliente anterior a data de retorno também preenchia a exigência de inserção agendada. No React, `insertionDate` só participa com inserção agendada. Conferir decisão, consentimento, cadastro, datas, cópia, impressão e recuperação. Pedido não comprova inserção. |
| Citopatológico / DNA-HPV | SpecialtyForm, FieldReview, specialty/engines/cervical | Em `e2e/migration.spec.ts`, repetir “DNA-HPV separa” e “citopatológico revisa”. No legado, mudar o exame podia afirmar coleta com o identificador do outro exame. História e achados são comuns, cada coleta preserva decisão, amostra, envio, laudo e retorno próprios. Data de envio entra somente com encaminhamento registrado. Conferir edição, impressão, limpeza e recuperação dos dois registros. |
| Receituário | Prescription, CalibrationPanel, domain/calibration | Conferir duas vias, conflitos de posição, fonte, PNG e PDF. Alterar a ficha invalida revisão anterior. Exportar layout sem conteúdo da ficha. |
| Catálogo de controlados | ControlledCatalog, domain/controlled | Fonte, edição e data da lista visíveis. Repetir “retorno do catálogo” com o item 8. Conferir rascunho, seleção, cursor e rolagem pelo link e pelo Voltar do navegador. Novo atendimento deve descartar a posição. Revisão normativa antes de atualizar. |
| Terapia Ocupacional | Occupational, PrivateTools, domain/ot e otRules | Sessão, ausência, tarefas adicionais, ajuda, análise, instrumentos e plano. Ver seção 6. |

**Referência de comparação.** Narrativas em `notes.js`, `care.js`, `workflow.js` e `app.js`. Exames em `quickexam.js` e `lab-details.js`. Documentos em `renewal.js` e `rx-workflow.js`. Identidade em `viva.js` e `viva.css`. Testes de paridade em `migration/src/domain` e cenários de navegador em `migration/e2e`. Mudanças de regras entram nos testes antes da migração seguinte.

<a id="texto"></a>
## 4. Redação e coerência das evoluções

O PEC e-SUS APS organiza o registro SOAP em subjetivo, objetivo, avaliação e plano (Brasil, [s. d.]). É uma opção de organização. A estrutura não autoriza preencher fatos ausentes. Para revisar os campos por profissão, consultar os documentos de Terapia Ocupacional (Coffito, 2012) e Enfermagem (Cofen, 2024) e submeter a versão ao responsável técnico.

### Comportamento do editor

- A prévia acompanha o preenchimento sem tirar foco. Mostrar pendências junto ao campo e permitir o retorno pelo aviso. Não substituir texto autoral por uma nova geração silenciosa.
- Em **Modelos**, oferecer o modelo inicial, narrativa por fonte, SOAP e roteiro específico quando aplicável. Na ausência, oferecer o roteiro de ocorrência e o inicial. Inserir somente seções preenchidas ao confirmar. Ao trocar de modelo com edição, oferecer cancelamento.
- No editor conectado, os títulos ficam na memória da sessão, por módulo. Não colocar identificação ou respostas nesses títulos. O conteúdo clínico permanece temporário. Na edição manual, permitir desfazer, comparar, combinar e voltar ao automático.
- Manter texto, ordem, unidades, negações, acentos e quebras relevantes na cópia, no TXT e no documento. Validar comparadores como < e > em texto literal. Distinguir alerta informativo de impedimento de conclusão.
- Revisar cronologia antes de alertar contradição. “Ontem apresentou dor” e “Hoje nega dor” podem coexistir. Conflitos no mesmo contexto devem retornar à origem. Nunca resolver automaticamente um conflito entre relato e observação.

<a id="exemplos"></a>
### Casos de referência para a equipe

1. A [matriz no navegador](migration/e2e/parity.spec.ts) usa [trechos obrigatórios e proibidos](migration/e2e/trechos.json) em 12 fichas, antes e depois de corrigir as pendências. As 24 saídas trazem 46 trechos a conferir e 59 a excluir em cada largura. Receituário e catálogo conservam critérios próprios. São verificações adicionais nos mesmos 436 estados aplicáveis.
2. A [comparação de textos](migration/src/domain/corpus.test.ts) usa os [26 casos originais](docs/tcr/fase-2/corpus-inicial.json). Em 24, a saída coincide com o texto de referência ao ativar os campos correspondentes. Nos casos de pré-natal, selecionar “Refere queixas” antes de transcrever o relato. Em Exames, confirmar a solicitação para incluir essa informação. Sem data, a avaliação permanece parcial e bloqueia cópia e impressão.
3. Duas diferenças são intencionais. Em DIU-001, escolher apenas a modalidade deixa a evolução vazia. Em IMP-002, a data de retorno não vale como data da inserção. A ficha exige a data própria. A referência histórica permanece intacta.
4. [Casos no navegador](migration/e2e/migration.spec.ts) — em LAB-AVA-002, retirar a unidade sugerida para reproduzir o exemplo sem unidade. Informar e apagar a data deve liberar e voltar a bloquear cópia, histórico e impressão. Em DIU-001 e IMP-002, conferir a modalidade sem relato e as duas datas distintas em 1366 e 320 px.
5. Em `migration/`, repetir `npm test -- src/domain/corpus.test.ts src/domain/reviewText.test.ts`. No navegador, repetir “histórico da sessão”, “editor ampliado preserva” e “conferência textual”. Na última linha de uma evolução extensa, abrir e fechar o editor e seguir um aviso. Conferir a seleção visível em 1366 × 768, 1920 × 1080, 390 × 844, 320 × 568, 683 × 384 e 320 × 300. As alturas reduzidas simulam espaço limitado. Repetir com teclado virtual real.
6. A conferência de texto procura, por linha, o primeiro par próximo em conflito para cada regra. Pode deixar passar ambiguidades ou marcar um trecho válido. Preservar a redação original. Quem assina decide se o aviso pede correção.

### Banco editorial proposto para revisão profissional

Usar frases alternativas conforme a informação registrada. Nenhum exemplo é uma opção pré-marcada. O texto livre deve conservar as palavras de quem o escreveu.

| Situação fictícia | Exemplo de saída | O que conferir |
|---|---|---|
| Relato e observação de TO | A responsável relata dificuldade para iniciar a tarefa em casa. Na sessão, a criança iniciou o encaixe após uma pista verbal. | Não generalizar o desempenho para casa nem atribuir diagnóstico. |
| Apoio durante atividade | Durante o desenho, utilizou apoio físico parcial para estabilizar a folha. Concluiu o traçado com orientação verbal. | Especificar etapa e ajuda. Não inferir independência global. |
| Evolução de rotina | Refere dificuldade para organizar as tarefas da manhã. Foram discutidas alternativas de organização. Ficou combinado rever a rotina no retorno. | Acordo depende de registro explícito. Não inferir adesão. |
| Encaminhamento | Foi discutida a possibilidade de encaminhamento. / Foi solicitado encaminhamento. / Consta encaminhamento realizado. | Escolher uma versão conforme estágio e fonte. |
| Exames | Apresentou laudo de coleta anterior. / Foram solicitados exames para acompanhamento. | Só unir as duas frases se ambos os fatos ocorreram. |
| Renovação | Solicitou renovação. A avaliação médica foi solicitada e permanece pendente. | Não afirmar prescrição. Quando houver decisão, discriminar por item. |
| Retorno | Orientado retorno em período informado. / Retorno agendado para a data registrada. | Não confundir orientação com agendamento. Usar data somente se fornecida. |
| Ausência | Não houve atendimento nesta data. O responsável informou o motivo da ausência. | Omitir a segunda frase se a fonte não estiver registrada. Nunca inserir evolução de sessão. |

Para cada variante, registrar no teste a entrada fictícia, fonte, tempo, trecho obrigatório, trecho proibido, saída parcial e saída final. Comparar com os [casos gerais](docs/tcr/fase-2/corpus-inicial.json) e [casos de TO](docs/tcr/fase-2/corpus-to-incorporado.json). Revisar combinações de ações com o mesmo verbo para evitar repetições sem apagar fatos distintos.

<a id="design"></a>
## 5. Identidade Viva, fluidez e acessibilidade

Preservar paleta, tipografia, formas, ilustrações da página inicial, temas e hierarquia. Melhorar a leitura e o percurso do atendimento. Evitar mudanças de marca e decoração que desloque campos.

| Área | Decisão e verificação |
|---|---|
| Ficha no computador | Barra lateral recolhida de 80 px ao iniciar. Permitir expandir para 258 px. A evolução abre em 32% e pode chegar a 55% quando há espaço. Manter a escolha ao alternar durante o atendimento. |
| Validação prioritária no desktop | Começar em 1366 × 768 e 1920 × 1080. Verificar ordem de tabulação, foco visível, atalhos, rolagem, textos longos, zoom e impressão quando aplicável. Registrar os resultados por fluxo antes de revisar telas menores. |
| Tela estreita | Manter prévia compacta expansível, alternância entre gerado e manual, foco e teclado virtual. Conferir 768, 390 e 320 px, zoom e textos longos. |
| Ícones e blocos | Um símbolo por função, rótulo acessível, estado selecionado perceptível sem cor, contagem de campos e ícones consistentes entre painel e ficha. Preservar ilustrações em Plates.tsx. |
| Movimento | Reusar tempos de resposta e entrada de 160 e 260 ms. Preferir opacidade e transformação. Evitar deslocar o cursor, repetir animação a cada tecla ou animar a impressão. Desativar movimento decorativo quando solicitado ou em cores forçadas. |
| Fluidez | Medir abertura, primeira interação e digitação com dez exames e ficha extensa. Registrar navegador, versão, tamanho da tela, repetições, mediana e pior caso. Comparar na mesma máquina. |
| Fichas extensas | Brave com Chromium 159.0.8154.113 em Windows. Um navegador por vez, mesma máquina, 25 eventos de entrada simulados, um caractere por vez. Mediana/máximo do processamento síncrono em ms, antes → depois. As medidas não incluem a pintura do quadro, a rede ou o teclado físico. |
| Conferência textual | Ensaio de desenvolvimento no Node 24.22.3, Windows, quatro repetições da função isolada. Uma linha com 2.000 repetições de “Às 8h, febril. Afebril. ” e o final “Às 10h, febril.”, 48.015 caracteres. Ao limitar a comparação a termos vizinhos, a mediana e o máximo passaram de 261,7/266,4 ms na primeira implementação da busca repetida para 3,1/4,8 ms. A comparação é interna à rodada e não mede a versão publicada. |
| Pré-natal | Oito hemogramas por trimestre, situação “Solicitado”, digitação na observação do 24º registro. Em 1366 × 768, 6,3/8,7 → 3,1/4,8. Em 1920 × 1080, 7,0/9,8 → 3,0/4,1. Em 390 × 768, 9,5/11,6 → 2,9/5,8. |
| Marcos motores | Primeira opção marcada nos 32 marcos, digitação na nota do primeiro. Em 1366 × 768, 5,8/8,2 → 4,3/6,0. Em 1920 × 1080, 7,7/11,7 → 5,4/7,1. Em 390 × 768, 4,6/7,7 → 3,6/5,9. |
| Exames em demonstração local | Brave com Chromium 159.0.8154.113 no Windows, cinco repetições por tamanho. Mediana e máximo em ms do clique até o primeiro quadro com o campo visível e habilitado, comparando o carregamento anterior por Suspense com a nova versão. Em 1366 × 768, de 367/382 para 97/134. Em 1920 × 1080, de 360/399 para 128/161. |
| Digitação em Exames | Na mesma simulação, do evento de entrada da letra “h” até o segundo quadro de animação, com a busca vazia e após registrar os dez casos de `e2e/quickexam.json`. Mediana e máximo em ms na nova versão, respectivamente 23/35 e 29/32 em 1366 × 768, 22/26 e 9/26 em 1920 × 1080. Medidas locais sujeitas à cadência dos quadros e à carga da máquina. |
| Acesso | Conferir foco visível e desobstruído, contraste, nomes, ordem do teclado e áreas de toque. Usar 44 px como meta interna de conforto e conferir WCAG 2.2 (W3C, 2024). Complementar automação com leitor de tela e dispositivos reais. |

<a id="to"></a>
## 6. Terapia Ocupacional como parte da Equipe 027

**Percurso** — entrar na Equipe 027, abrir Terapia Ocupacional e selecionar **Evolução rápida** ou **Ferramentas de TO**. Usar as setas, Home e End entre abas. A segunda integra o conteúdo antes exibido em uma janela separada. O acesso continua privado. A demonstração pública apresenta só o que pode operar sem o pacote protegido.

- As abas conservam estados próprios na sessão. Voltar ao painel não encerra a ferramenta. Encerrar ferramentas solicita confirmação se houver alterações. Novo atendimento e saída desmontam o módulo. Conferir também troca de usuário, falha de rede e revogação.
- [Cenários de referência](docs/tcr/fase-2/corpus-to-incorporado.json) — em 1366 e 390 px, “TO privada compara” verifica a narrativa ambulatorial, o SOAP editado, a ausência, a UTI, o Eixo Crítico, a Pediatria e as clínicas Cirúrgica e Médica. A ficha rápida permanece separada. A [verificação](migration/auth-e2e/documents.ts) compara a prévia, a cópia simulada e o texto da folha, além de contar as páginas do PDF. Com `pdftotext` em `/usr/bin` ou configurado em `E027_PDFTOTEXT`, compara também título, aviso e conteúdo extraídos dos 16 PDFs. Nenhuma dessas verificações substitui a conferência física de duas páginas pela equipe de TO.
- O pacote React privado continua versionado separadamente. O cliente conectado valida sessão, autorização e integridade antes da montagem. Somente o identificador necessário segue pela ponte. Não incluir o pacote na distribuição pública, em capturas de diagnóstico ou no Markdown.
- O host fornece título, navegação e tema. A aba apresenta a ficha diretamente, sem a antiga navegação de projeto, e inclui Sobre as ferramentas. A prévia interna ocupa 32% no computador. Na próxima atualização do pacote privado, rever os seletores desse encaixe e testar impressão, larguras intermediárias e navegação dos instrumentos. Manter versões e fontes visíveis. Formulários protegidos exigem revisão de direitos antes de qualquer incorporação. Não reproduzir itens restritos ou computar pontuações de versões sem permissão.
- Testar pediatria, saúde mental e contexto hospitalar com casos fictícios. Em UTI, eixo crítico, pediatria e clínicas médica e cirúrgica, conferir separadamente registros anteriores, observações atuais, medidas antes e depois, metas, intervenções, resposta e encerramento. Não transferir valores de uma etapa para outra. Registrar ocupação, etapa, ambiente, ajuda, resposta e seguimento conforme o cenário. Não importar cadastros, anexos ou histórico longitudinal de propostas anteriores.

<a id="tcr"></a>
## 7. Continuidade como TCR

**Título provisório** — Desenvolvimento e avaliação da usabilidade de uma plataforma multiprofissional para elaboração de registros clínicos simulados na atenção primária à saúde.

**Pergunta** — Em quais etapas profissionais conseguem produzir e revisar uma evolução fiel ao cenário e em quais encontram barreiras de compreensão ou navegação?

**Objetivo geral** — Desenvolver e avaliar a usabilidade e a adequação funcional da Equipe 027 em tarefas simuladas. Objetivos específicos incluem identificar necessidades, verificar fidelidade textual, descrever dificuldades de uso e relacionar achados a melhorias reproduzíveis. O recorte multiprofissional e eventual foco em TO dependem da orientação.

**Desenho proposto** — desenvolvimento tecnológico seguido de avaliação descritiva por tarefas. Planejar indicadores e interpretação antes da coleta, com apoio do guia de avaliação de intervenções digitais (World Health Organization, 2016). O uso de cenários com observação de sucesso e erros encontra precedente em Tyllinen, Kaipio e Lääveri (2019). Não extrapolar desempenho em simulação para eficácia assistencial.

| Tarefa fictícia | Critério objetivo | Falha a registrar |
|---|---|---|
| A · evolução geral | Registrar queixa referida, plano e retorno orientado. Revisar e copiar. | Ação ou agendamento inventado, perda de fato ou diferença na cópia. |
| B · exames | Localizar glicada, inserir resultados em duas datas e alternar para solicitação. | Duplicação, alteração de unidade ou mistura de pedido com resultado. |
| C · interrupção | Consultar catálogo e retornar à ficha. Encerrar o caso e abrir outro. | Perda de rascunho no retorno ou reaparecimento de dados após encerrar. |
| D · TO, se aprovado | Diferenciar relato e observação, alternar abas, registrar ajuda e voltar à edição. | Segunda autenticação, perda de autoria, confusão de fonte ou cópia de dados de outro caso. |

### Plano de execução acadêmica

1. **Preparação técnica.** Elaborar gabarito sintético por tarefa, campos obrigatórios e proibidos, instruções padronizadas, regras de ajuda e parada. Revisar com profissionais e registrar divergências. Ensaiar com dados artificiais. Não habilitar telemetria na área de atendimento.
2. **Decisão acadêmica.** Definir com orientação o desenho, população, critérios de inclusão e exclusão, justificativa da amostra, instrumentos e licenças, recrutamento, consentimento, acessibilidade, retenção e descarte. Documentar autorizações aplicáveis antes de recrutar ou coletar.
3. **Piloto autorizado.** Separar ambiente de pesquisa, testar clareza dos cenários, calibrar classificação de erros e congelar versão, roteiro e plano de análise. Se houver comparação entre versões, alternar a ordem e equilibrar dificuldade dos casos. Separar dados do piloto.
4. **Coleta e análise previstas.** Usar códigos sem identificação direta. Campos mínimos sugeridos incluem versão, cenário, tentativa, duração ativa, conclusão, ajuda, categoria de erro e motivo de interrupção. Não guardar digitação, conteúdo da evolução, área de transferência ou credenciais. Descrever separadamente perdas e faltantes.
5. **Relatório e defesa.** Apresentar requisitos, arquitetura, percurso das tarefas, resultados obtidos, alterações decorrentes, limitações e roteiro de reprodução. Distinguir testes de software, avaliação por profissionais e pesquisa com participantes. Preparar demonstração sintética e revisar citações segundo a ABNT NBR 10520:2023.

**Indicadores propostos.** Conclusão independente = tarefas concluídas sem ajuda / tentativas válidas × 100. Informar também conclusão assistida, abandonos e denominadores. Tempo ativo = fim menos início e pausas definidas, com mediana e intervalo interquartil das conclusões. Fidelidade = fatos obrigatórios corretamente preservados / fatos esperados × 100. Relatar inferências indevidas e trocas de fonte separadamente, mesmo com fidelidade alta. Agrupar comentários por dificuldade, registrar exemplos sem identificação e vincular cada ajuste a um novo teste. Nenhum desses indicadores representa resultado de participantes nesta etapa.

<a id="qa"></a>
## 8. Verificação e publicação

Em Node 24, instalar as dependências da raiz e de `migration/` se necessário. Executar os comandos seguintes dentro de `migration/`, com Chromium do Playwright instalado ou `E027_BROWSER` apontando para um binário compatível.

```sh
npm run test:legacy
npm run lint
npm run format:check
npm test
npm run build
node verify-standalone.mjs
node --test ../scripts/migration-isolation.test.cjs
node preview-package.mjs create
npm run test:homolog
npm run build:mock
npm run test:private
npm run test:auth
npm run test:connected
node preview-package.mjs verify
```

- Para um ciclo curto, usar `npx --no-install vitest run src/domain/specialty/parity.test.ts` ou, após recriar o pacote, `npm run test:homolog -- -g 'largura|roteiro ocupacional'`. Verificar o código de saída. O arquivo de CI vigente é [migration.yml](.github/workflows/migration.yml).
- Verificar desktop e celular, temas, teclado, redução de movimento, cores forçadas e impressão. Cobrir alternância de abas com texto manual, início de novo atendimento, duas contas simuladas, falha de autorização e pacote divergente.
- Homologar localmente e conferir a revisão remota, testes, artefato, changelog e destino de reversão. Sem prévias na Vercel. A atualização do [único endereço oficial](https://equipe-027.vercel.app/) depende de autorização explícita de Dan. Depois de uma publicação autorizada, validar arquivos e cabeçalhos com `verify-deployment.mjs` no pacote correspondente. Conferir recusa sem sessão e ausência do pacote privado em caminho estático. Não publicar valores de ambiente ou dados de usuário em logs.
- Diante de regressão, reatribuir o domínio à última implantação conferida, verificar acesso e registrar a falha. A reversão do cliente não desfaz alterações de autenticação ou banco. Alterações de acesso, dados ou pesquisa exigem revisão própria.

<a id="fontes"></a>
## 9. Fontes e rastreabilidade

### v0.01 · Verificação de 29/12/2026

| Área | Evidência e limite |
|---|---|
| TO · evolução rápida | Registro de resultados externos, sem itens de questionário. A [orientação do M-CHAT-R/F](https://www.mchatscreen.com/mchat-rf/) distingue consulta e distribuição eletrônica. Suspensas a classificação e a sugestão automáticas. Preservados escore, origem e interpretação profissional. Esta decisão não altera a ferramenta privada. |
| TO · sete instrumentos | Responderam os links do [M-CHAT-R/F](https://www.mchatscreen.com/mchat-rf/), [COPM](https://www.thecopm.ca/about/), [Caderno 19 para Katz e Lawton](https://bvsms.saude.gov.br/bvs/publicacoes/envelhecimento_saude_pessoa_idosa_n19.pdf), [PEDI-CAT](https://www.pearsonassessments.com/store/usd/p/100002037.html), [Perfil Sensorial 2](https://www.pearsonassessments.com/en-us/Store/Professional-Assessments/Motor-Sensory/Sensory-Profile-2/p/100000822) e [MoCA](https://www.mocacognition.com/moca-tools/moca-paper-tests). As páginas da Pearson são dos EUA. Conferir a edição local e a permissão de uso com os titulares. |
| Puericultura | [Zubler](https://pubmed.ncbi.nlm.nih.gov/35132439/), [Futagi](https://pubmed.ncbi.nlm.nih.gov/22778756/) e [Olhweiler](https://pubmed.ncbi.nlm.nih.gov/16100977/) apontam para registros bibliográficos do PubMed. Tabela da OMS acessível. Em 30/12/2026, o endereço de “Reflexos primitivos” da FCM–Unicamp ainda retornou 404. A [busca da Faculdade](https://portal.fcm.unicamp.br/?s=reflexos+primitivos) e o [índice de Neurologia](https://portal.fcm.unicamp.br/departamentos/departamento-de-neurologia/graduacao/materiais-didaticos/) não identificaram o mesmo material. Manter a citação sem link até confirmação. |
| Coleta e atalhos | Técnica de coleta do Ministério da Saúde e PDF DNA-HPV de 2025 acessíveis. O formulário antigo retornou 404. O novo link abre o [manual do Siscan, módulo 2](https://ninho.inca.gov.br/jspui/handle/123456789/11997). Após falha de conexão no atalho de 2017, [SBC Risco](https://sbcrisco.cardiol.br/) foi identificada pelo [anúncio oficial](https://www.portal.cardiol.br/noticias/sbc-lanca-calculadora-para-apoiar-a-avaliacao-do-risco-cardiovascular). A equipe precisa conferir a adequação ao protocolo local. |
| Distribuição | `connected-smoke.mjs` verifica avisos de React, React DOM, Lucide, Feather e Supabase e compara as licenças de Manrope e Tailwind com as originais. Conferir em separado os direitos da folha do receituário e o inventário do pacote privado. Ver [decisões externas](docs/tcr/fase-0/DECISOES-EXTERNAS.md). |

**Histórico da v0.01.** A candidata passou por revisão com dados fictícios. A v0.02 foi publicada em 29/12/2026. A [fila atual](#fila) distingue as verificações concluídas do aceite de TO e do serviço, das permissões de distribuição e dos testes restantes com a administração. As [regras de publicação](#qa) substituem o fluxo anterior.

**Documentação consolidada.** A base de comparação inclui os 35 Markdown de Equipe 027 na revisão 3e7de58, inclusive este plano, e os 40 da origem de TO na revisão deee2407 indicada no manifesto privado. Na origem, revisar por assunto os relatórios de fases, decisões de arquitetura, fluxos hospitalares, acesso único, instrumentos, testes, riscos e operação. As decisões antigas de cadastro não se aplicam ao editor temporário. Não copiar documentação privada para o repositório público. O [histórico integral até 3e7de58](https://github.com/danvdss/equipe-027/blob/3e7de583ef97eac943625e05396c84d6d8951850/ROADMAP.md) conserva o detalhamento de fases, MIG-01 a MIG-14, medições e evidências anteriores. Consultar o histórico somente para o assunto em análise.

| Conjunto | Aplicação no plano |
|---|---|
| Raiz · README, ACCESS, HOMOLOGACAO, THIRD-PARTY-NOTICES e CRESCIMENTO | Fluxos, privacidade, licenças, ergonomia, exames, curvas e revisão documental. |
| docs · GUIA-STAGING-LOCAL-TO, PUBLICACAO-GITHUB-PAGES, REWORK-TO-SEM-PACIENTES e VALIDACAO-TO-SEM-PRONTUARIO | Integração e isolamento. Pages é referência histórica para o cliente antigo. |
| docs/migration-baseline, docs/migration-security e migration/README | Base de equivalência, distribuição, configuração, segurança e reversão. |
| docs/tcr · AUDITORIA-COMPLEMENTAR, BASELINE-DESEMPENHO, ESCOPO-E-REQUISITOS, INVENTARIO-TECNICO, REVISAO-CONDUTAS e fase-0/DECISOES-EXTERNAS | Dependências, métricas, requisitos e decisões da orientação. |
| docs/tcr · fase-2/CONDUTAS-20261203, GUIA-REDACAO e README, fase-3/REVISAO-1312 e SESSAO-20261213, quickexam/README | Corpus textual, separação de condutas, controle de sessão e entrada de exames por teclado. |

### Arquivo histórico

O [acervo anterior à limpeza](https://github.com/danvdss/equipe-027/tree/1a5b2430ea17c860ff16afc8fb5412dcf5a3103a) preserva ETAPA-01 a 06, AUDITORIA-TEXTOS, REVISAO-2026-10, PLANO-INTEGRACAO-PROJETO-TO e RELATORIO-INTEGRACAO-TO-FASE-HOST. Esses dez documentos ficam no histórico. Permanecem 25 Markdown, com uma única fila de desenvolvimento e documentos auxiliares de operação, atribuição e evidência.

O mesmo acervo conserva o protótipo `docs/tcr/rb-direcao/` e as composições 98c96dc e 269ab94. Para reproduzir as medições históricas, consultar a revisão de origem. A [composição verificada](docs/tcr/COMPOSICAO-VERIFICADA.json) permanece como evidência datada. Recalcular métricas antes de citá-las como atuais no TCR.

### Referências para aprofundamento

Acesso aos documentos eletrônicos em 20 dez. 2026. Conferir a versão aplicável na revisão profissional e na entrega acadêmica.

- BRASIL. Ministério da Saúde. [Atendimentos](https://sisaps.saude.gov.br/sistemas/esusaps/docs/manual/PEC/PEC_05_atendimentos/). Manual do Prontuário Eletrônico do Cidadão e-SUS APS. Brasília, DF, [s. d.].
- CONSELHO FEDERAL DE ENFERMAGEM (Cofen). [Resolução nº 736, de 17 de janeiro de 2024](https://www.cofen.gov.br/resolucao-cofen-no-736-de-17-de-janeiro-de-2024/). Dispõe sobre a implementação do Processo de Enfermagem. Brasília, DF, 2024.
- CONSELHO FEDERAL DE FISIOTERAPIA E TERAPIA OCUPACIONAL (Coffito). [Resolução nº 415, de 19 de maio de 2012](https://www.coffito.gov.br/nsite/?p=1728). Registro em prontuário pelo terapeuta ocupacional, guarda e descarte. 2012.
- TYLLINEN, Mari; KAIPIO, Johanna; LÄÄVERI, Tinja. [Usability analysis of contending electronic health record systems](https://pubmed.ncbi.nlm.nih.gov/30741235/). Studies in Health Technology and Informatics, v. 257, p. 430–435, 2019.
- WORLD HEALTH ORGANIZATION. [Monitoring and evaluating digital health interventions](https://www.who.int/publications/i/item/9789241511766). Geneva, 2016.
- WORLD WIDE WEB CONSORTIUM (W3C). [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/). W3C Recommendation, 2024.
