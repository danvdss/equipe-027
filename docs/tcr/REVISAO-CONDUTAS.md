# Condutas por contexto de atendimento

A equipe seleciona o que aconteceu e complementa o registro com destinatário, conteúdo, resposta e seguimento quando pertinentes. No PEC e-SUS APS, o plano do SOAP admite texto e registro estruturado das intervenções (Brasil, 2024). As opções abaixo são recursos de documentação. A revisão clínica e a adequação ao protocolo local cabem aos profissionais responsáveis.

| Contexto na plataforma | O que documentar | Exemplo fictício de registro |
|---|---|---|
| Evolução geral | Intervenção realizada e plano pactuado em campos separados. Informar destino e motivo quando houver encaminhamento. | “Discutidas as dificuldades para comparecer ao serviço de referência. Plano pactuado: a equipe verificará a possibilidade de atendimento no turno da tarde.” |
| Hipertensão | Distinguir a revisão de medidas apresentadas da orientação sobre como aferir ou registrar a pressão. | “Revisadas as medidas de pressão arterial apresentadas. Combinada a apresentação do registro na próxima consulta.” |
| Diabetes | Registrar se as medidas foram revisadas e quais dificuldades com o glicosímetro ou insumos foram discutidas. | “Revisados os registros de glicemia apresentados. A pessoa relatou dificuldade para utilizar o glicosímetro.” |
| Hipertensão e diabetes | Selecionar separadamente quais registros foram apresentados e o conteúdo das orientações. | “Revisadas as medidas de pressão arterial apresentadas. Combinada a apresentação do registro de glicemias no retorno.” |
| Exames — solicitação | Distinguir o pedido da pessoa, os exames efetivamente solicitados e a orientação sobre como realizar a coleta. | “Paciente solicita exames de rotina. Esclarecido o fluxo para avaliação do pedido de exames.” |
| Exames — avaliação | Registrar quais laudos foram discutidos e o que ficou pendente. A decisão de solicitar avaliação médica tem campo próprio. | “Laudos apresentados discutidos com a pessoa atendida. Combinada a apresentação dos laudos pendentes.” |
| Renovação | Registrar pedido, fonte das informações e decisão por medicamento. Manter explícita a pendência da avaliação quando informada. | “Solicitação aguardando avaliação médica. Orientada a pessoa sobre como acompanhar o pedido.” |
| Pré-natal | Distinguir exames solicitados de resultados apresentados, registrar destino do encaminhamento e diferenciar agendamento orientado de consulta agendada. | “Encaminhamento: serviço de referência, para avaliação da demanda registrada. Orientado agendamento da próxima consulta de pré-natal.” |
| Puericultura | Identificar o responsável que recebeu a orientação e especificar a ação relativa à caderneta, ao brincar, à triagem ou ao desenvolvimento. | “Caderneta da criança revisada com o responsável. Discutidas oportunidades de brincar durante a rotina familiar.” |
| Citopatológico e DNA-HPV | Diferenciar coleta realizada, amostra obtida em tentativa interrompida, tentativa sem amostra e autocoleta recebida. | “Tentativa interrompida sem amostra. Discutida a possibilidade de nova tentativa de coleta.” |
| DIU | Registrar orientação correspondente à solicitação, à inserção concluída ou à tentativa interrompida. | “Tentativa de inserção interrompida. Discutidos os próximos passos com a pessoa atendida.” |
| Implante | Documentar a preferência expressa, a situação administrativa do pedido e as informações de seguimento oferecidas. | “Paciente optou por mais tempo para decidir.” Se o pedido foi enviado: “Esclarecido como acompanhar a solicitação do implante.” |
| TO — evolução rápida | Registrar a atividade, ajuda oferecida, resposta observada, orientação e destinatário. Separar a intervenção já realizada do próximo objetivo. Em ausência, registrar o contato e o seguimento, se houver. | “Durante o treino de vestir a camiseta, utilizou pista visual para localizar a gola. Plano: retomar a tarefa com a estratégia escolhida.” |
| Projeto-TO — ambulatório | Manter separados o relato da pessoa, a atividade realizada e o próximo passo. Preservar o trecho revisto pelo profissional ao atualizar o formulário. | “Relata dificuldade para organizar a mochila.” Um plano possível registrado no cenário é “Retomar a organização no próximo encontro.” |
| Projeto-TO — hospital | Identificar o setor e a origem de cada informação. Na pediatria, distinguir o relato do familiar do desempenho observado. Nas intercorrências, registrar o que levou à pausa quando informado. | “Familiar relata interesse por desenho.” Na mesma sessão fictícia, “Escolheu as cores e desenhou com apoio para segurar a folha.” |
| Projeto-TO — ausência | Registrar a ocorrência e a providência efetivamente informada. O formulário mantém em memória os trechos da sessão para permitir o retorno ao rascunho. | “Familiar solicitou remarcação. Aguarda definição da data.” |

O receituário emite o documento prescrito pelo profissional. O catálogo de controlados oferece consulta. O histórico conserva o texto já registrado. O Projeto-TO incorporado mantém seu processo próprio de revisão e publicação. O complemento de 03/12/2026 abrange o registro de ausência e a redação de observações de comunicação no hospital. Os cenários do ambulatório e dos cinco setores hospitalares podem ser conferidos no [corpus de TO](fase-2/corpus-to-incorporado.json).

## Verificação

Os casos em `quality.test.cjs` verificam as orientações próprias de cada modalidade de exames, retorno ao rascunho, seleção independente de HAS e diabetes, puericultura com apenas uma conduta, encaminhamento de pré-natal sem duplicação e orientações em etapas distintas de coleta e contracepção. Os testes de módulos existentes continuam exercitando renovação por medicamento, procedimentos interrompidos, atendimento de TO não realizado e edição manual.

## Referência

BRASIL. Ministério da Saúde. *Qual código de procedimento do SIGTAP deve ser registrado na eMulti na APS?* Brasília, DF, 2024. Disponível em: https://www.gov.br/saude/pt-br/composicao/saps/acoes-interprofissionais/emulti/faq/orientacoes-sobre-o-registro-das-acoes-das-emulti-no-pec-e-sus-aps/qual-codigo-de-procedimento-do. Acesso em: 1 dez. 2026.
