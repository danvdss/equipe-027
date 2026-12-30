# Equipe 027 · O que mudou

O projeto está em desenvolvimento. A versão 1.0 marcará a conclusão do projeto. As datas indicam mudanças no código. Publicação e validação profissional são etapas separadas.

## Próxima publicação

- Na evolução geral, os rótulos “dose” e “via” deixam de se repetir quando já foram digitados. Puericultura escreve a idade no singular ou plural conforme o valor. (dc03736)
- Ao ampliar a evolução, voltar à ficha ou abrir um aviso, o editor mantém a seleção visível mesmo em telas baixas. (2536282, 0d475a1)
- A conferência textual considera a ordem, a negação, os horários e as fontes do relato. Em linhas longas, o aviso destaca termos próximos no mesmo contexto, sem alterar a evolução. (cc6f59c, 0d475a1, 9675c59)
- Só “Salvar no histórico” guarda uma cópia na aba, inclusive na demonstração. Textos iguais mantêm a origem de cada módulo. Salvar de novo no mesmo módulo traz o texto para o início da lista. (473dc63)
- Em Painel → Histórico, a lista rola sem esconder o botão de fechar. Cada texto tem seu próprio botão de cópia. Limpar o histórico preserva os rascunhos. (473dc63)
- Ampliamos os testes de texto, cópia e impressão em Exames, DIU, Implanon e Terapia Ocupacional. (cbd53ef, 0d475a1, a3b30cd, 8abe2d9)
- Ao voltar à busca de módulos com Ctrl + K ou pelo campo de pesquisa, o primeiro resultado volta a ficar visível antes de pressionar Enter. (2dfef89)
- Ao sair, a tela de acesso confirma que a sessão terminou nesta aba e lembra de sair também nas outras abas abertas. (2c7c732)
- Nas fichas com “Localizar campo”, use Alt + L para buscar sem voltar ao topo. Nos resultados, Home e End vão ao primeiro e ao último campo. Esc devolve o foco à edição. (6946fc6)
- Em telas com pouca altura, a lista de campos rola sem esconder a busca ou o botão de fechar. (6946fc6)
- O receituário mostra as duas vias sem marca d’água na tela, na impressão e no arquivo receituario.png. A conferência antes de imprimir ou exportar continua obrigatória. (f131f0c)
- Em Sobre → O que mudou, busque por assunto, data ou versão, mesmo sem acentos. O download sempre inclui o histórico completo. (85c0f2d)

## v0.02 · 29/12/2026 · Privacidade dos modelos e busca

- Em Terapia Ocupacional, o registro de Katz separa classificação e escore, sem percentil. Lawton e MoCA distinguem o total da versão informada dos resultados por subdomínio. A conferência não calcula escores nem interpreta o resultado.
- Após a revisão da Marcy, a tela de Modelos orienta a fechar as outras abas antes de excluir modelos antigos. A exclusão preserva favoritos e tema.
- A v0.02 foi publicada em 29/12/2026 em https://equipe-027.vercel.app/ (revisão `81f9d6e`). Conferimos os 34 arquivos públicos, a entrada, o histórico de mudanças e o bloqueio da área privada de TO sem sessão.
- No site oficial, duas sessões de teste mantiveram rascunhos fictícios de TO separados. Sair de uma preservou o rascunho da outra. Depois de sair, voltar ou recarregar a página não reabriu a ficha.
- A demonstração guarda novos modelos só na aba atual até sair ou recarregar. Em Modelos, é possível excluir os antigos deste endereço após confirmação, sem abrir o conteúdo.
- Quando a busca não encontra resultados, Limpar busca e ver todos restaura a lista e devolve o foco ao campo.
- Na evolução rápida de TO, informe a referência do documento externo. A ficha deixou de sugerir uma edição fixa ou atribuir a dispensa do seguimento ao algoritmo.
- Ajustamos a identificação do manual do Siscan e a referência bibliográfica de Zubler.

## v0.01 · 29/12/2026 · Terapia Ocupacional e referências

- A evolução rápida de TO preserva os escores informados e a interpretação profissional. O M-CHAT-R/F deixou de gerar classificação e sugestão automáticas.
- Os instrumentos apresentam a referência junto das orientações de uso. PEDI-CAT, Perfil Sensorial 2 e MoCA têm links diretos para as páginas dos responsáveis.
- Puericultura agora permite localizar três estudos de desenvolvimento motor pelo PubMed.
- O atalho de risco cardiovascular abre a SBC Risco. A ficha de coleta aponta para o manual do Siscan. A referência da Unicamp aguarda um novo endereço.
- O painel Sobre mostra a versão e permite baixar O que mudou com a identificação da versão. Os registros anteriores documentam a preparação da v0.01.

## 29/12/2026 · Paridade dos 14 módulos

- A matriz do roadmap reúne uma linha por módulo e oito estados em computador e celular. Renovação inclui o pedido individual e a conferência entre listas.
- Os testes conferem a recuperação da edição e a saída de cada ficha. O Catálogo tem critérios próprios de busca e limpeza. O ensaio do TCR continua separado.
- A etapa P0.3 de calibração do receituário foi encerrada por decisão do responsável pelo projeto.

## 29/12/2026 · Roteiro de demonstração e busca

- O painel da demonstração ganhou um roteiro no Sobre. São 14 casos fictícios com condições de conferência, indicadores e uma matriz para baixar. Nenhum resultado é coletado. Os casos ficam fora do pacote conectado. (a851843)
- Nos resultados da busca de módulos, Home e End saltam para o primeiro e o último item. Ctrl + K volta ao campo e seleciona o termo sem alterar o filtro de rascunhos.

## 28/12/2026 · Impressão e orientação de uso

- O Sobre passou para o topo do painel, com instruções de uso e histórico para baixar. (37553cf)
- O receituário ganhou uma folha de teste sem dados da ficha, duas referências de 100 mm e ajustes com direção e medida por teclado.
- Os avisos passaram a indicar qual dado falta na identificação e em cada medicamento.
- Na renovação, a revisão passou a distinguir uma avaliação não realizada de uma avaliação sem confirmação.

## 28/12/2026 · Continuidade do atendimento

- Receituário e renovação passaram a preservar o ponto de edição e as decisões ao copiar entre listas. (28d31d6)
- Pré-natal ganhou busca e revisão de exames por trimestre. A busca geral passou a localizar rascunhos. (022f649, d72bdec)
- Terapia Ocupacional ganhou conferência lado a lado e impressão da evolução em A4. (51c7dc7, 643cfb9)
- As 14 fichas ganharam mais espaço no computador. A consulta de controlados passou a devolver o foco ao receituário. (0fc30a8, f2793e9)
- O guia do projeto chegou à entrada e ao painel. (409523e)

## 27/12/2026 · Conferência das fichas

- Puericultura ganhou ampliação das curvas e tabela de medidas, com revisão dos marcos motores e da fonte vacinal. (7118698, bdfb377)
- Citopatológico e DNA-HPV passaram a separar as coletas. DIU e implante passaram a distinguir as etapas e datas. (0d1b368, 7b263e9)
- Exames passaram a abrir as categorias expandidas. Os avisos do receituário passaram a levar ao campo correspondente. (c71ec88, b349fa6)

## 20/12/2026 · Revisão e autoria

- A equipe passou a escolher quando copiar, guardar no histórico da sessão e descartar o atendimento. (cee831f)
- A edição ganhou modelos, revisão textual e evolução em tempo real. O receituário recuperou a calibração das vias. (5e21014, f8e8592, b01bb18)

## 19/12/2026 · Módulos e sessão

- Entraram renovação por item, pré-natal, puericultura, contracepção e coleta cervical. (329a3d1, 3b52439)
- O projeto incorporou o receituário em duas vias, o catálogo de controlados, as curvas locais e ferramentas de Terapia Ocupacional. (e218d8c, af696e7)
- Os testes passaram a conferir o isolamento entre contas. (a1aa2bb)

## 18/12/2026 · Fichas e exames

- Quatro fichas clínicas foram integradas ao painel. Os conjuntos de exames passaram a incluir EAS, EPF e hemograma. (dedc26d, 89c2977)

## 17/12/2026 · Início da migração

- A base React e TypeScript começou com o painel, a busca de exames, a revisão manual e os testes de comparação com a versão anterior. (da8baf7, f9d98a4, bb0e740)
