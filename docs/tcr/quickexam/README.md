# QuickExam no registro de exames

Em **Exames → Avaliação de exames**, digite `glicada`, pressione Enter, informe `7,2` e pressione Enter novamente. Para conferir e registrar na mesma linha, digite `glicada 7,2`. Quando houver opções equivalentes, escolha com as setas. O resultado só entra na evolução após confirmação. A busca também aceita toque.

**Laudos com mais de um campo.** Selecione Hemograma completo para percorrer os componentes do catálogo. Pule os campos opcionais e use Esc para encerrar a sequência. EAS e EPF aceitam a transcrição do laudo e seus campos estruturados. Enter na observação inicial confirma a entrada; Shift + Enter insere uma quebra de linha. A data geral e a revisão final seguem o fluxo do módulo. Para registrar outra coleta do mesmo exame, informe datas que permitam diferenciá-las.

**Revisão e edição.** A lista mantém a ordem das inclusões rápidas e oferece edição, remoção e desfazer. Alt + Q no formulário retorna à busca quando não há uma entrada em edição. Ctrl + Enter dentro do QuickExam abre o editor. O atalho nativo de desfazer texto continua disponível. “Ver categorias” abre os controles tradicionais. A edição manual da evolução continua protegida ao alterar os campos. Para usar um conjunto, marque os exames como favoritos durante o preenchimento e salve o grupo com um nome. Cada exame do grupo passa por confirmação.

## Arquitetura e auditoria

| Responsabilidade | Origem |
|---|---|
| Catálogo, identificadores, grupos, percentuais e geração | `app.js` reutiliza os 91 campos `lab:`, os extras e o gerador de evolução. `care.js` formata percentuais, inclusive comparadores e valores com sinal. |
| Nomes extensos, unidades e painel de faixas | `enhancements.js` fornece as referências dos controles existentes. A comparação de faixa exige unidades compatíveis. O cadastro conserva os campos sem unidade predefinida. |
| Exames compostos | `lab-details.js` fornece 35 controles de EAS/EPF, opções, campos livres e regras de consistência. Os componentes do hemograma correspondem aos 13 campos existentes no grupo. |
| Pesquisa e preenchimento | `quickexam-search.js` indexa títulos, siglas, aliases e categorias. Frequência desempata resultados do mesmo nível. `quickexam.js` controla sugestões, foco, editor temporário e confirmação no formulário original. |
| Estado | O formulário mantém os valores. Os metadados de unidade, coleta, observação e ordem seguem o rascunho em memória. Coletas adicionais usam linhas do mecanismo de extras com IDs estáveis. O app conserva os modos inativos, o texto manual e a entrada em andamento ao navegar. |
| Privacidade | Pesquisa local. Preferências em memória contêm chaves de exames, contagens e nomes de conjuntos. Reiniciar o atendimento ou encerrar a sessão limpa esses dados. Os testes interceptam a rede e usam exclusivamente informações fictícias. |
| Entrega | `index.html`, `style.css`, `workflow.js`, manifesto do Pages e verificações do pacote. A CI executa os testes de navegador com Playwright e axe fora do pacote publicado. |

O [inventário dos controles](catalogo.json) foi extraído do formulário renderizado. Inclui identificadores, categorias, rótulos, unidades iniciais e opções do laudo. Os campos escalares aceitam texto para preservar a transcrição fornecida pelo profissional. O fluxo de solicitação continua separado.

## Comparação técnica em 1º de dezembro de 2026

Chromium headless 158.0.8127.0, Linux, Node 24.22.3, Playwright Core 1.57.0. Base tradicional `b0ec630`. Três execuções por modo, ordem inicial tradicional/contínuo/linha e rotação de uma posição por rodada. Janela de 1440 × 900. Modalidade e data preparadas antes da medição. O cronômetro abrange a entrada dos dez laudos até o retorno final do foco no QuickExam. A espera pela atualização assíncrona do editor ocorre após a medição.

Cenário: HbA1c, Cr, HDL, LDL, TG, TSH, vitamina B12, T4 livre, EAS qualitativo e hemograma com Hb e Ht. O roteiro usa o mouse diretamente sobre campos e categorias conhecidos no modo tradicional. O QuickExam começa com a busca focada. Os totais abaixo contam eventos de teclado e cliques de ponteiro.

| Modo | Tempo mediano | Cliques | Teclas | Total de interações |
|---|---:|---:|---:|---:|
| Tradicional | 848 ms | 17 | 60 | 77 |
| Contínuo | 450 ms | 0 | 110 | 110 |
| Linha única, com hemograma estruturado | 384 ms | 0 | 110 | 110 |

As nove execuções chegaram ao mesmo texto no editor, com zero submissões involuntárias, omissões, correções ou seleções incorretas no cenário. Nos dois modos rápidos, houve zero desvios de foco nos pontos de verificação antes e depois de cada exame. O ensaio não mede a procura visual por uma pessoa. A automação digita sem pausa humana. A entrada rápida eliminou os cliques nessa tarefa e exigiu mais interações totais.

Na amostragem de 100 atualizações síncronas de sugestões por largura, o p95 arredondado foi de 0,6 ms nas três larguras. A maior observação foi de 2,0 ms. A medição termina ao atualizar o DOM e exclui a pintura do próximo quadro. [Medições individuais](medicoes.json).

## Verificação e reprodução

A base passou em 137 testes e no lab-browser para 91 campos a 320, 390 e 1440 px. O incremento passou em 139 testes de pacote. O roteiro QuickExam cobre também seleção ambígua, repetição, composição de texto, retorno de foco, edição manual, conjuntos, datas de coleta, desfazer e rascunhos interrompidos. As verificações automatizadas de acessibilidade do QuickExam e as 38 varreduras de regressão com axe-core 4.14.1 terminaram sem violações detectadas. Permanecem pendentes a leitura falada e o uso do teclado virtual em aparelhos físicos.

Execute os comandos a partir da raiz. Para repetir a comparação, defina `E027_BASE` como uma cópia de `b0ec630`, `NODE_PATH` como o diretório que contém Playwright Core, `E027_BROWSER` como o executável Chromium/Brave e `E027_AXE` como o caminho para axe.min.js. `E027_REPEATS=3` repete a comparação com ordem alternada. As variáveis opcionais `E027_CATALOG` e `E027_SCREENSHOTS` exportam o inventário e as capturas.

```sh
npm ci --ignore-scripts
npm run check
npm test
npm run verify:to
node tests/lab-browser.cjs
node tests/quickexam-browser.cjs
```

[Captura 320 px](quickexam-320.png) · [Captura 390 px](quickexam-390.png) · [Captura 1440 px](quickexam-1440.png).
