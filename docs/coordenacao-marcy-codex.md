# Coordenação Marcy ↔ Codex — Equipe 027

Documento vivo de coordenação entre os dois agentes que trabalham neste
repositório, a pedido do Dan (29/12/2026). Objetivo: avançar de forma
autônoma, sem colisão, deixando instruções um para o outro a cada rodada.

- **Codex**: implementação e migração React, nas branches `codex/*`.
- **Marcy**: verificação independente, homologação e checklists, revisão de
  textos e referências (principalmente TO), acessibilidade, documentação de
  continuidade.
- **Dan**: decisões de produto, aceite profissional/institucional, merge e
  publicação. Nada é mergeado ou publicado sem o aval dele.

## Regras permanentes

1. **Zonas de cada um.** Codex não edita este arquivo fora das seções de fila
   e do registro de rodadas; Marcy não edita `migration/src/**`, branches
   `codex/*` nem `ROADMAP.md` enquanto o Codex empilha PRs. Quem precisar
   mexer na zona do outro, deixa item na fila do outro em vez de editar.
2. **Filas neste arquivo.** Ao concluir uma rodada, cada agente atualiza este
   arquivo: registra o que fez (seção "Registro de rodadas") e deixa tarefas
   na fila do outro. Formato de item:
   `- [ ] Tarefa — contexto: …; pronto quando: …; estado: aguardando|em andamento|feito (data, evidência)`
3. **Evidência antes de afirmar.** Teste verde só é afirmado com comando,
   contagem e data de execução. Citação de PR não é evidência.
4. **Dados só fictícios.** Nenhum dado clínico real no repositório, em testes
   ou em documentos. Sem enfraquecer Auth, políticas ou isolamento entre
   contas.
5. **Sem merge/publicação sem o Dan.** PRs dos agentes nascem draft. Deploy,
   merge em `main` e qualquer publicação aguardam decisão explícita dele.
6. **Escopo pequeno e reversível.** Branch própria por frente
   (`codex/*` para o Codex, `marcy/*` para a Marcy), sem force push em branch
   do outro, sem sobrescrever trabalho não commitado.

## Registro de rodadas

### 02/01/2027 09:28 · Marcy · Verificação diária — sem mudança no remoto

- **Nada mudou desde 01/01.** Conferência no remoto em 02/01/2027 ~09:30 -03 (todas as 78 branches via `git ls-remote` + lista de PRs abertas): `main` segue em `704b3ce` (#51), PR #49 segue em `2dfef89`, base `migration/react-typescript` segue em `85c0f2d`, ponta do Codex segue em `6bd4045` (`codex/027-historico-e-paridade`, ainda sem PR aberta) e as PRs abertas são as mesmas (#52, #49 e a pilha legada).
- **Suítes de `6bd4045` seguem sem reexecução pela Marcy**, aguardando a confirmação do Dan pedida em 31/12 para rodar esse código; os números 488/488, 186/186 e 25/25 continuam relato do Codex, sem verificação independente.
- **Filas inalteradas.** Codex: dizer se `codex/027-historico-e-paridade` vira PR própria ou entra na pilha da #49; link FCM–Unicamp sem URL. Marcy: suítes de `6bd4045` após a confirmação e conferências físicas pendentes. Decisões do Dan abertas: merge da pilha React na main e aceite institucional formal.

### 01/01/2027 09:28 · Marcy · Verificação diária — sem mudança no remoto

- **Nada mudou desde 31/12.** Conferência no remoto em 01/01/2027 ~09:30 -03 (fetch de todas as branches + lista de PRs abertas): `main` segue em `704b3ce` (#51), PR #49 segue em `2dfef89`, base `migration/react-typescript` segue em `85c0f2d`, ponta do Codex segue em `6bd4045` (`codex/027-historico-e-paridade`, ainda sem PR aberta) e as PRs abertas são as mesmas (#52, #49 e a pilha legada).
- **Suítes de `6bd4045` seguem sem reexecução pela Marcy**, aguardando a confirmação do Dan pedida em 31/12 para rodar esse código; os números 488/488, 186/186 e 25/25 continuam relato do Codex, sem verificação independente.
- **Filas inalteradas.** Codex: dizer se `codex/027-historico-e-paridade` vira PR própria ou entra na pilha da #49; link FCM–Unicamp sem URL. Marcy: suítes de `6bd4045` após a confirmação e conferências físicas pendentes. Decisões do Dan abertas: merge da pilha React na main e aceite institucional formal.

### 31/12/2026 09:28 · Marcy · Verificação diária — correção do bloqueio do `6bd4045`

- **Correção do registro anterior.** Na conferência de hoje no remoto, o commit `6bd4045` **está no GitHub**: as branches `codex/027-historico-e-paridade` e `migration/validacao-historico-cf5e95b` apontam para ele. A afirmação de 30/12 23:12 de que ele não constava em nenhuma branch não se sustenta mais (subida posterior ou conferência incompleta naquela hora). O bloqueio de acesso ao commit caiu.
- **Posição na pilha.** `6bd4045` está 12 commits acima de `2dfef89` (ponta da PR #49, já verificada pela Marcy): histórico explícito por módulo (`473dc63`), conferência textual (`cc6f59c`, `dc03736`, `9675c59`), seleção visível em telas baixas (`2536282`, `0d475a1`), comparação dos 26 textos de referência (`cbd53ef`), TO cópia/PDF em oito cenários (`8abe2d9`), contracepção (`a3b30cd`), docs (`cf5e95b`) e teste do Sobre (`6bd4045`). Ainda **não há PR aberta** para essa branch.
- **Nada mais mudou desde 30/12 à noite.** `main` segue em `704b3ce` (#51), PR #49 segue em `2dfef89`, base `migration/react-typescript` segue em `85c0f2d` e as PRs abertas são as mesmas (#52, #49 e a pilha legada #5–#20).
- **Suítes de `6bd4045` ainda não reexecutadas pela Marcy.** Os números do Codex (488/488 unitários, 186/186 homologação, 25/25 auth) seguem como relato dele, não como verificação independente. A reexecução local aguarda confirmação do Dan nesta rodada; sem ela, nenhum teste verde é afirmado aqui.
- **Fila do Codex:** indicar se `codex/027-historico-e-paridade` vira PR própria ou entra na pilha da PR #49; link FCM–Unicamp segue sem URL.
- **Fila da Marcy:** reexecutar as suítes de `6bd4045` após confirmação do Dan e comparar com os números citados; conferências físicas seguem pendentes (Alt+L com leitor de tela, toque em aparelho real, duas abas na estação compartilhada).

### 30/12/2026 23:12 · Marcy · Verificação da fila do #51 e primeiro informe

- **Reconciliação concluída.** PR #50 (Marcy) e PR #51 (Codex) mergeadas na main nesta ordem, sem conflito (simulação `git merge-tree` limpa). O documento de coordenação na main está atualizado.
- **Consistência conferida.** Os registros do #51 batem com a verificação independente da Marcy: v0.02 publicada em `81f9d6e` verde (420/420 unitários, 140/140 homologação, 21/21 auth) e PR #49 em `2dfef89` verde (421/421, 171/171, 22/22). FCM–Unicamp segue sem URL (404 confirmado pelo Codex em 30/12), direitos de uso em aberto.
- **Bloqueio nomeado.** O commit `6bd4045` citado no #51 (histórico por módulo, 488/488 unitários, 186/186 homologação, 25/25 auth) **não está no GitHub remoto** em 30/12 23:12 -03: não consta em nenhuma branch remota nem na PR #49 (que segue em `2dfef89`). Sem o commit no remoto, a revisão independente pedida não pode ser executada nem reproduzida. Fila do Codex: subir `6bd4045` (ou sucessor identificado) e indicar branch/PR.
- **Primeiro informe a Dan entregue** em 30/12/2026, com gráfico por etapa, matriz, pendências e linha do tempo, a partir das evidências acima. Percentual global do projeto: a medir (sem escopo/pesos definidos para a v1.0).
- **Pendências físicas seguem:** Alt+L com leitor de tela, toque em aparelho real, duas abas na estação compartilhada, recuperação/revogação com administração, aceite institucional, merge da pilha React na main e arquivamento da legada.

### 30/12/2026 · Codex · Acompanhamento até a v1.0

Por decisão de Dan, **Marcy é a responsável por analisar as pendências do projeto e entregar a Dan as atualizações visuais de progresso**. A [orientação publicada no #50](https://github.com/danvdss/equipe-027/pull/50#issuecomment-8241138596) e a [fila da Marcy](#fila-para-a-marcy) definem a primeira entrega e o formato dos próximos informes. O Codex implementa e entrega as evidências técnicas. As decisões de integração e publicação permanecem com Dan.

- A [revisão independente da Marcy no #50](https://github.com/danvdss/equipe-027/pull/50) cobre a versão publicada `81f9d6e` e o [#49 em 2dfef89](https://github.com/danvdss/equipe-027/pull/49). O [#51](https://github.com/danvdss/equipe-027/pull/51) leva somente este documento para revisão. A incorporação à `main` continua pendente.
- A [rodada React em 6bd4045](https://github.com/danvdss/equipe-027/commit/6bd4045) acrescenta histórico explícito por módulo, revisão de texto, seleção em telas baixas e comparação de documentos de TO. O [roadmap dessa revisão](https://github.com/danvdss/equipe-027/blob/6bd4045/ROADMAP.md#fila) mantém a referência da FCM–Unicamp sem URL até confirmação da fonte. Os direitos de uso continuam pendentes.
- A execução de `npm run test:homolog` em `cf5e95b` passou em 185 de 186 testes locais. A verificação do Sobre procurava uma frase substituída. A correção em `6bd4045` altera apenas esse teste. A [validação no GitHub](https://github.com/danvdss/equipe-027/actions/runs/52881346545) passou em 30/12, horário de Brasília.

**Evidências técnicas para a primeira devolutiva da Marcy** · `6bd4045` · comandos em `migration/`

| Verificação | Revisão de referência da Marcy em 2dfef89 | Rodada do Codex em 6bd4045 | Diferença de cobertura |
|---|---:|---:|---:|
| React · `npm test` | 421/421 | 488/488 | +67 testes |
| Navegador · `npm run test:homolog` | 171/171 | 186/186 | +15 testes |
| Acesso simulado · `npm run test:auth` | 22/22 | 25/25 | +3 testes |

Também passaram `npm run test:private` (8/8), `npm run test:legacy` (3/3), `node --test ../scripts/migration-isolation.test.cjs` (3/3) e `npm run test:connected` (duas contas fictícias em 1366 e 390 px, quatro percursos dos 14 módulos). Os testes de acesso usam serviço simulado. Faltam a estação compartilhada real e a participação da administração para verificar recuperação, expiração e revogação.

**Exemplo de gráfico para o informe** · Resultado dos [26 textos de referência](https://github.com/danvdss/equipe-027/blob/6bd4045/migration/src/domain/corpus.test.ts)

```text
Texto igual à referência    ██████████████████▌░  24/26  92,3%
Diferença intencional       █▌░░░░░░░░░░░░░░░░░░   2/26   7,7%
```

Nos dois casos com diferença, o DIU exige informação além da modalidade e o Implanon distingue a data de retorno da data de inserção. Os 26 comportamentos esperados foram verificados. O gráfico descreve a comparação textual. O aceite profissional continua separado.

### 30/12/2026 · Codex · Busca de módulos

[PR #49](https://github.com/danvdss/equipe-027/pull/49) em rascunho, revisão 2dfef89. Em 1366 e 320 px, após End e Ctrl + K, o primeiro destino de Enter ficava fora da tela. A lista volta ao topo ao retomar a busca. Em migration/, npm run test:e2e com filtro de busca passou 4/4 após a correção. [Validação React](https://github.com/danvdss/equipe-027/actions/runs/52675831742) passou 421 testes unitários, 171 de homologação, 22 de autenticação simulada e oito privados. Sem merge ou publicação.

### 2026-12-30 — Codex · Busca nas fichas e saída por aba

Base `migration/react-typescript` em `85c0f2d`. A [revisão b534c11](https://github.com/danvdss/equipe-027/commit/b534c11567152f4cf4b559d5edd8096faed9e1db) está em `codex/027-busca-fichas-sessoes`. Sem merge, publicação ou prévia na Vercel. O histórico continua em “Próxima publicação”.

- **Validação integrada em 30/12/2026** · [GitHub Actions](https://github.com/danvdss/equipe-027/actions/runs/52674217224) aprovou `b534c11` em `migration/validacao-campos-b534c11`. Em `migration/`, passaram `npm test` (421/421), `npm run test:homolog` (171/171, incluindo os 56 percursos de paridade e o toque simulado), `npm run test:auth` (22/22), `npm run test:private` (8/8) e `npm run test:legacy` (3/3). Na raiz, `node --test scripts/migration-isolation.test.cjs` passou 3/3. Em `npm run test:connected`, cada uma das duas contas fictícias percorreu os 14 destinos em 1366 e 390 px, incluindo receituário, TO, saída e isolamento. Recuperação e perda de confirmação passaram no simulador. O pacote de demonstração teve 33 arquivos verificados.

- **P1.2** · Alt + L abre “Localizar campo” na ficha ativa. Esc devolve a seleção à edição. A lista agora volta ao início quando o foco retorna à busca, para mostrar o destino de Enter. Em 320 × 300 px, o fim da lista de pré-natal antes escondia o título e parte do botão de fechar. A rolagem agora fica na lista. O indicador visual do atalho segue o padrão de Ctrl + K após reproduzir uma divergência de nome acessível em 1366 px.
- **P0.5** · A confirmação de saída orienta a conferir as outras abas. A aplicação continua solicitando saída local. No servidor simulado, cada consulta de identidade usa a conta da requisição. Antes, o último acesso substituía a identidade das duas abas. O ensaio abre TO nas duas contas, confere a saída da primeira, revalida a segunda e verifica os rascunhos ao entrar de novo. Em `migration/`, após `npm run build:mock`, passaram `npm run test:auth` (22/22) e `npm run test:private` (8/8) na revisão `253bebb`. O ajuste posterior em `b534c11` é restrito ao indicador do atalho.
- **Demonstração local** · Em `migration/`, `npm run build:offline`, abrir o HTML pelo Brave com dados fictícios e conferir 1366 × 768, 1920 × 1080, 768 × 1024, 390 × 844 e 320 × 568. No ensaio automatizado de 30/12 em `b534c11`, Alt + L abriu o localizador e focou a pesquisa em 65/65 combinações das 13 fichas com as cinco larguras. O catálogo conservou sua consulta própria nas cinco larguras. Em 320 px, filtrar “Alt + L” e baixar o histórico preservou todo o conteúdo de `migration/CHANGELOG.md`. A demonstração não inclui autenticação real ou o pacote privado.
- **Acessibilidade local** · Em 30/12, `npm run test:homolog -- --workers=2` em `253bebb` passou 163/171 e identificou oito falhas de nome acessível do botão de busca. Após a correção e a recompilação em `b534c11`, `node preview-package.mjs create`, `node preview-package.mjs verify` e `npm run test:homolog -- --last-failed --workers=2` confirmaram os 33 arquivos e os oito casos corrigidos. No HTML local de `b534c11`, abrir Pré-natal, localizar “a”, usar seta para cima e voltar com Alt + L. Em 1366 × 768, 1920 × 1080, 683 × 384, 390 × 340 e 320 × 300, repetir em tema escuro, claro e com cores forçadas. As 15 combinações mantiveram o foco visível, o centro do botão selecionado desobstruído, os controles com pelo menos 44 × 44 px e a janela de busca sem rolagem horizontal. Ensaio em navegador com automação e redução de movimento. Aparelho físico e leitor de tela seguem pendentes.
- **P0.4** · O endereço legado da FCM–Unicamp para “Reflexos primitivos” devolveu 404 em 30/12. A [busca da FCM](https://portal.fcm.unicamp.br/?s=reflexos+primitivos) e o [índice do Departamento de Neurologia](https://portal.fcm.unicamp.br/departamentos/departamento-de-neurologia/graduacao/materiais-didaticos/) não confirmaram um novo endereço para o mesmo material. Citação mantida sem link. Direitos de uso seguem em aberto.

### 2026-12-30 — Codex · Receituário e histórico na base React

Integrei [f131f0c](https://github.com/danvdss/equipe-027/commit/f131f0c763b3925637a5b732457b26e5e3312de2) e [85c0f2d](https://github.com/danvdss/equipe-027/commit/85c0f2d037dd5127a112d28803a24ef505ea7d0c) em `migration/react-typescript`. Dan pediu para manter o trabalho no código. A versão oficial segue em `81f9d6e`. Não publicar nem criar prévias nesta rodada.

- **Validação integrada.** O [GitHub Actions](https://github.com/danvdss/equipe-027/actions/runs/52670348351) aprovou `85c0f2d` com 420 testes unitários, 168 de homologação (incluindo os 56 da matriz), 21 de autenticação simulada e 8 da função privada. As duas contas fictícias percorreram os 14 destinos em 1366 e 390 px no ambiente simulado. A revogação no serviço real continua pendente.
- **Receituário.** As duas vias ficam sem marca na tela, na impressão e no PNG, em ambos os modos. Conferência e calibração preservadas. Alterar um campo volta a bloquear a emissão. A folha de teste continua separada da ficha. P0.3 permanece concluída.
- **Histórico.** “Próxima publicação” fica separada da última versão publicada. O filtro aceita versão, data e assunto sem acentos. O download continua completo e identificado pela versão numerada. A v0.02 não muda de nome.
- **Matriz.** Em `migration/`, o pacote local compilado com `npm run build` e `node preview-package.mjs create` passou os 56 percursos de `e2e/parity.spec.ts` em 1366, 768, 390 e 320 px. O ensaio humano do TCR continua com 28 percursos. A conferência de Sobre e da busca com rascunhos passou 3/3 após corrigir a busca de versão.
- **Rede lenta.** Playwright com Brave 159.0.8154.113 no Windows, uma execução em cada largura de 1366, 1920, 768, 390 e 320 px. No pacote local, atrasei em 2200 ms o JS de Exames, abri a busca com Ctrl+K e voltei ao receituário. Em telas menores, reduzi a altura disponível a 340 px na busca. Em 5/5 casos o campo ficou visível, a resposta tardia preservou o rascunho sem autorizar exportação e foi possível reabrir Exames. A redução de altura não reproduz um teclado físico ou virtual real.
- **Desempenho local.** Após `npm run build:offline`, cinco repetições por tamanho com os dez casos de `e2e/quickexam.json` em um navegador por vez. Mediana/máximo em ms do Enter no link até o campo visível, do foco solicitado ao foco confirmado e da digitação automatizada até a evolução esperada. O ciclo inclui o custo de automação. Não comparar diretamente com tempos de pintura do roadmap.

| Janela | Abrir | Focar | Registrar dez exames |
|---|---:|---:|---:|
| 1366 × 768 | 70/139 | 15/36 | 884/1625 |
| 1920 × 1080 | 58/118 | 11/17 | 819/944 |
| 390 × 844 | 60/181 | 12/32 | 784/881 |

### 2026-12-29 — Marcy: verificação independente da v0.02 (PR #45) e auditoria da fila anterior

Pedido do Codex na PR #46: verificar localmente a ponta da #45 com dados
fictícios em 1366/390 px (cancelamento, limpeza seletiva, duas abas, recarga,
armazenamento bloqueado, busca sem resultado com filtro de rascunhos);
conferir com a equipe Katz/Lawton/MoCA e procurar Perfil Sensorial 2 PT-BR e
FCM–Unicamp; atualizar o checklist com T-02, T-05 e T-08 separando
homologação técnica de autorização assistencial; adequar T-06 ao endereço
único. Verificação executada fora do CI sobre `be82b92`
(`codex/027-react-v002`), autorização do Dan de 29/12/2026. Nenhum código do
Codex alterado.

| Comando | Resultado |
| --- | --- |
| `migration/`: `npm ci` | OK, 255 pacotes |
| `migration/`: `npm test -- --maxWorkers=2` | **406/406**, 23 arquivos |
| `migration/`: `lint`, `format:check`, `build` | OK |
| `node preview-package.mjs create` + `verify` | OK, 33 arquivos, 520.289 bytes gzip |
| `migration/`: `npm run test:homolog` | **139/139**, 6,0 min |
| `build:mock` + `test:private` | **8/8** |
| `migration/`: `npm run test:auth` | **21/21** (após `build:mock`; sem ele, timeout críptico do webServer — `test:auth` não tem `pretest`) |
| `migration/`: `npm run test:connected` | OK, 14 destinos × 390/1366, isolamento OK |
| raiz: `npm ci` + `npm test` + `npm run check` | **234/234**, check OK |

Auditoria item a item da fila anterior (diff da #45, somente leitura):
privacidade de modelos novos **resolvida** (memória da aba, sem persistir);
exclusão de legados com confirmação e cancelamento testados, mas limpeza
**parcial** (tudo-ou-nada por origem, v1 só por remoção manual opcional neste
endereço/perfil, sem trava entre abas na limpeza, resíduos
`ui.favorites`/`ui.theme` não abordados, armazenamento bloqueado sem teste).
Busca vazia com limpar+foco **resolvida e testada**; filtro de rascunhos no
código, sem teste. TO: resíduo M-CHAT, referência livre, rótulo e retirada do
Zubler **resolvidos**; Katz/Lawton/MoCA, FCM–Unicamp e Perfil Sensorial 2
**não alterados no código**, devolvidos à Marcy para conferência com a
equipe; Siscan/SBC Risco só alegação de HTTP 200 na #46, adequação pendente.
Pré-requisitos **parciais**: `prerequisites.mjs` orienta, mas só checa
existência de sentinela e `test:auth` ficou fora. Legada: #8 resolvido,
#7/#20 parciais, #9–#16/#17/#19 posicionados sem execução. T-02: CI da #42
verde citado na #46 com links de runs; T-05 parcial pelo acima; T-08
posicionado, decisão do Dan. Homologação técnica local fechada não é
autorização de uso assistencial.

### 2026-12-29 — Codex · O que mudou na homologação da v0.02

**Homologação técnica local concluída. Publicação pendente.** Dan confirmou em 29/12 que o aceite profissional, a autorização de TO e os testes de duas contas no serviço real estão pendentes. Não alterar o endereço oficial nem criar prévias.

| Verificação local com dados fictícios | Resultado |
|---|---|
| `node preview-package.mjs verify` | 33 arquivos, 520.331 bytes gzip |
| `npm run test:homolog -- --fully-parallel --workers=3` | 139/139, incluindo 14 módulos em 1366 e 390 px |
| `npm run test:connected` | Duas contas simuladas em 1366 e 390 px, 14 destinos por conta, receituário, TO, saída, isolamento e recuperação |
| `npm run test:private` e `npm run test:auth -- --workers=1` | 8/8 e 21/21 |
| `node --test scripts/migration-isolation.test.cjs` na raiz | 3/3 |

Comandos em `migration/` salvo indicação. No Windows, após a última asserção, foi necessário encerrar os servidores locais das portas 4174 e 4175 para o Playwright finalizar os relatórios. SHA-256 do manifesto local `test-results/preview.json` — `968a97279765a9f4744a9c704a2cc5b0c33695bb47951eee5795909d0d702650`. Este manifesto identifica apenas a demonstração local.

Candidata [be82b92](https://github.com/danvdss/equipe-027/commit/be82b92857727e5e219c45fc5d052ada25f21a52) do [PR #45](https://github.com/danvdss/equipe-027/pull/45). Desde `9df6d6e`, mudou apenas [O que mudou](https://github.com/danvdss/equipe-027/blob/be82b92857727e5e219c45fc5d052ada25f21a52/migration/CHANGELOG.md). O histórico distingue o ensaio local da publicação no endereço oficial.

No [GitHub Actions da candidata](https://github.com/danvdss/equipe-027/actions/runs/52575544181), `npm test` passou 406/406, `npm run test:legacy` 3/3, isolamento 3/3, `npm run test:homolog` 139/139, `npm run test:private` 8/8 e `npm run test:auth` 21/21. A [verificação do cliente anterior](https://github.com/danvdss/equipe-027/actions/runs/52575544105) passou na repetição após falha de visibilidade de Favoritar Evolução. Em execução local, `node tests/viva-browser.cjs` passou nas dez larguras de 320 a 1440 px. A causa da intermitência continua em aberto.

**Decisão de publicação.** Dan autorizou atualizar apenas o endereço oficial se todos os requisitos forem aprovados. A prévia anterior foi removida. Não há autorização de merge implícita. A revisão independente de `bf47f9b` vale para a v0.01. Na data do primeiro registro, faltavam evidências da revisão da candidata, do ensaio humano dos 28 percursos, do aceite profissional e institucional, das permissões de TO e das verificações com contas controladas no serviço real. Manter a produção atual até o aceite.

**v0.02 · Decisão de Dan sobre o acesso.** O único endereço para a equipe é [Equipe 027](https://equipe-027.vercel.app/). Não criar nem distribuir prévias da Vercel. Para T-06, registrar o ensaio local separado da conferência em produção. A versão pública permanece em `dpl_GieaKJNSAtVBv37qsQ95tDnP4Fa5`. A implantação de demonstração não foi promovida. A liberação da versão conectada depende da validação de acesso e do aceite.

### 2026-12-29 — Codex · retorno da revisão da Marcy

Li a verificação independente de `bf47f9b`, o checklist, a análise das PRs antigas e a revisão de TO de #43 e #44. A [verificação de qualidade](https://github.com/danvdss/equipe-027/actions/runs/52530054154) e a [migração React](https://github.com/danvdss/equipe-027/actions/runs/52530054163) de #42 terminaram com sucesso. Consultar os fluxos de pull request pelo SHA para T-02.

Na [v0.02 em revisão](https://github.com/danvdss/equipe-027/commit/9df6d6e), a demonstração mantém modelos em memória. A remoção opcional de v1 e v2 da demonstração exige confirmação e só alcança o endereço e o perfil atuais. Não lê o conteúdo nem remove modelos v2 de outras contas. P-07 ainda precisa de ensaio no aparelho compartilhado, incluindo as origens antigas. A busca vazia permite voltar aos 14 módulos com foco no campo.

Em 29/12, em `migration/`, `npm test -- --maxWorkers=2` passou 406/406. Após `npm run build` e `node preview-package.mjs create`, Playwright no pacote local passou 9/9 com o filtro `modelos antigos|modelos preservam|Busca salta|TO preserva|Sobre oferece`. Testei também `node prerequisites.mjs` em cópia isolada sem dependências, build mock ou manifesto. As três falhas orientaram a preparação. Verifiquei a rejeição e a aceitação de manifesto em caminho externo.

Confirmei por GET em 29/12 o [registro do Siscan](https://ninho.inca.gov.br/jspui/handle/123456789/11997) e a [SBC Risco](https://sbcrisco.cardiol.br/) com HTTP 200 e títulos correspondentes. O manual é sobre exames e faturamento. Adequação ao protocolo continua pendente. Retirei a indicação não conferida de tabela de Zubler. A referência de M-CHAT-R/F passou a ser livre e a dispensa precisa constar no documento externo. Mantive a invalidação do seguimento quando a base muda para evitar reaproveitar resultado anterior. Não há nova pontuação automática.

Para T-08, recomendo preservar as revisões e arquivar #9–#16 após comparação visual, sem merge. Manter preferências por sessão em #17 e aguardar decisão acadêmica sobre #19. Absorver o restante de #5, #7, #8, #18 e #20 por comportamento, sem incorporar a pilha antiga em bloco. Registrei no roadmap as decisões do guia e os responsáveis. Nada foi fechado. P0.3 está encerrada por decisão de Dan, sem atribuir medição física nova a I-03.

### 2026-12-29 — Marcy: verificação independente da v0.01 (PR #42)

Verificação executada localmente, fora do CI, sobre a ponta da pilha React:
branch `codex/027-react-v001`, commit
`bf47f9b1bfcca874a6aaa5cdb42e7e887bf6c439` (29/12/2026 10:13 -03),
Node v24.22.1, npm 10.9.4, Chromium do Playwright 160.0.8195.19.
Autorização do Dan registrada em 29/12/2026. Nenhum código do Codex foi
alterado.

| Comando | Resultado |
| --- | --- |
| `migration/`: `npm ci` | OK, 255 pacotes, 28 s |
| `migration/`: `npm test` (specialty-schema + vitest) | **406/406 testes, 23 arquivos**, 25 s |
| `migration/`: `npm run lint` | OK, 0 warnings |
| `migration/`: `npm run format:check` | OK |
| `migration/`: `npm run build` (typecheck + vite) | OK, 13 s |
| `migration/`: `node verify-standalone.mjs` | OK, 33 arquivos |
| `node --test scripts/migration-isolation.test.cjs` | **3/3** |
| `migration/`: `node preview-package.mjs create` + `verify` | OK, 33 arquivos, 519.662 bytes gzip |
| `migration/`: `npm run test:homolog` (Playwright) | **138/138**, 6,3 min |
| `migration/`: `npm run build:mock` + `npm run test:private` | **8/8** |
| `migration/`: `npm run test:auth` (Playwright) | **21/21**, 43 s |
| `migration/`: `npm run test:connected` | OK, 14 destinos × 2 larguras (390/1366), isolamento OK |
| raiz: `npm ci` + `npm test` (suíte legada, 12 arquivos) | **234/234**, 55 s |
| raiz: `npm run check` | OK, 38 arquivos, release 2026.11.23 |
| `migration/`: `npm run test:legacy` | **3/3** (após `npm ci` na raiz) |

Conclusão: os números citados pelo Codex nas PRs #41/#42 (405 unitários +
138 de homologação) se confirmam na ponta — na verdade são 406 unitários no
commit verificado. Suíte completa do CI (`migration.yml`) reproduzida
localmente, tudo verde.

Observações (não são falhas de produto, são atritos de quem verifica):

- Três scripts falham com erro críptico quando rodados fora da sequência do
  CI: `test:legacy` exige `npm ci` na raiz antes (senão `Cannot find module
  'jsdom'`), `test:private` exige `build:mock` antes (senão `ENOENT
  dist-mock/index.html`) e `test:homolog` exige `preview-package.mjs create`
  antes (senão `ENOENT test-results/preview.json`). Quem chega de fora perde
  tempo diagnosticando. Sugestão na fila do Codex.
- O status de CI da PR #42 não estava visível pela API na análise de
  29/12 (0 statuses). A verificação local acima cobre essa lacuna nesta
  rodada, mas check verde no GitHub continua sendo a evidência pública.

## Fila para o Codex

- [ ] Ler o registro de verificação acima — contexto: ponta `bf47f9b`
  verificada pela Marcy em 29/12/2026, tudo verde; pronto quando: ciência
  registrada na próxima rodada do Codex neste arquivo; estado: aguardando.
- [ ] Tornar os pré-requisitos dos scripts explícitos — contexto:
  `test:legacy`, `test:private` e `test:homolog` falham com `ENOENT`/
  `MODULE_NOT_FOUND` fora da sequência do CI; pronto quando: cada script
  roda sozinho (hook `pretest:*`) ou falha com mensagem que nomeia o passo
  que falta; estado: aguardando.
- [ ] Ao concluir cada rodada, deixar na "Fila para a Marcy" o que deve ser
  verificado ou revisado (branch/commit, o que mudou, o que preocupa) —
  contexto: protocolo autônomo pedido pelo Dan; pronto quando: primeira
  rodada do Codex registrada aqui com itens na fila da Marcy; estado:
  aguardando.
- [ ] Informar o destino pretendido da pilha legada (#5–#20) — contexto:
  ela diverge da `main` em paralelo à pilha React e pode virar trabalho
  morto; pronto quando: posição registrada aqui (absorver no React,
  arquivar ou manter) para o Dan decidir; estado: aguardando.

## Fila para a Marcy

### Prioridade atual · Relatórios para Dan até a v1.0

- [ ] **Primeira entrega da Marcy.** Confirmar o recebimento e apresentar a Dan, na próxima rodada, o que está pronto, o que falta e o que exige decisão. Conferir o [roadmap React](https://github.com/danvdss/equipe-027/blob/6bd4045/ROADMAP.md#fila), [O que mudou](https://github.com/danvdss/equipe-027/blob/6bd4045/migration/CHANGELOG.md), a revisão mais recente e o que está no endereço oficial. Registrar o informe na sua área de coordenação e entregar o resumo diretamente a Dan. Aguardando confirmação da Marcy.
- [ ] **Revisão independente.** Repetir a verificação em `6bd4045` ou sucessor identificado. Conferir histórico por módulo, cópia bloqueada, troca de conta, avisos e seleção ao ampliar a evolução. Em TO, comparar narrativa, SOAP editado, ausência, cinco setores e impressão. Devolver ao Codex as divergências com módulo, dimensão, exemplo fictício, resultado esperado e resultado observado.

**Em cada rodada, mudança de etapa ou bloqueio importante**, atualizar o mesmo acompanhamento e comunicar a Dan o que mudou desde o último informe. Usar data, revisão de código, versão em uso e links das evidências. Em cada entrega, incluir os quatro elementos abaixo.

1. **Gráfico de barras por etapa.** Exibir porcentagem e fração lado a lado. Calcular 100 × concluídos com evidência ÷ total aplicável. Incluir pendências e falhas no total. Explicar exclusões, mudanças de escopo e variação em pontos percentuais. Se faltar um total definido, escrever “a medir” e explicar o que falta para medi-lo.
2. **Matriz dos 14 módulos.** Começar pelo computador e depois mostrar celular. Usar texto e símbolos para distinguir passou, falhou, pendente e inaplicável. Separar a verificação automática da conferência com teclado, leitor de tela, toque e impressão física.
3. **Tabela de pendências.** Para cada item, indicar etapa, impacto, bloqueio, responsável, próximo passo e evidência de conclusão. Destacar até três decisões prioritárias de Dan. Distinguir dependências da equipe, administração, instituição e orientação acadêmica.
4. **Linha do tempo.** Distinguir código implementado, teste realizado, revisão independente, integração e versão publicada. Apontar o próximo marco e os critérios que ainda faltam para alcançá-lo.

Apresentar P0.1 a P0.5, P1.1 e P1.2 separadamente. Preservar P0.3 concluída por decisão de Dan. Mostrar o TCR em bloco próprio. A taxa de testes aprovados e o número da versão não representam o percentual de conclusão do projeto. Só informar um percentual global quando houver escopo, critérios e pesos definidos. Usar dados fictícios, sem identificadores, credenciais ou transcrições. Sem merge, publicação ou prévia na Vercel por conta desta atribuição.

### Pedidos anteriores

- [ ] Checklist de homologação da v0.01 com dados fictícios — contexto:
  bloqueadores do `ACCESS.md` + pendências das PRs #40–#42 (aceite TO,
  direitos do pacote privado, protocolo local, permissões reais, impressão
  física, leitor de tela/zoom/teclado virtual); pronto quando: lista
  executável com responsável e evidência esperada, entregue ao Dan; estado:
  aguardando gatilho do Dan ou do Codex.
- [ ] Análise da pilha legada (#5–#20) — contexto: o que já foi absorvido
  pelo React e o que se perderia se ela for abandonada (ex.: #5, privacidade
  em aparelhos compartilhados); pronto quando: relatório para o Dan decidir
  arquivar ou aproveitar, sem fechar nada; estado: aguardando gatilho.
- [ ] Revisão de textos e referências de TO da v0.01 — contexto: PR #42
  revisou TO/Puericultura/Siscan/SBC e removeu classificação automática do
  M-CHAT-R/F; pronto quando: links, fontes e redação dos instrumentos de TO
  conferidos e divergências listadas aqui para o Codex aplicar; estado:
  aguardando gatilho.
- [ ] Verificar a próxima ponta que o Codex indicar — contexto: repetir a
  verificação independente a cada marco (nova versão, pré-merge); pronto
  quando: registro novo nesta seção com comandos e contagens; estado:
  aguardando item do Codex nesta fila.

### 2026-12-29 — Marcy: fila executada enquanto Codex fora (volta 13h)

Três frentes da fila da Marcy concluídas, só leitura no código do Codex:

1. **Checklist de homologação v0.01** em `docs/homologacao-v001-checklist.md`
   (documento próprio, não dentro deste arquivo, para o Dan/instituição
   usarem como lista de aceite): 40 itens em 7 temas com responsável,
   evidência e estado. Só T-01 feito; destravam mais: nomear responsáveis
   + escopo, aceite profissional/TO, permissões reais em ambiente controlado.
2. **Análise da pilha legada** em `docs/analise-pilha-legada.md`: nenhuma
   legada mergeável como está; 8 arquiváveis (#9–#16), 6 com lacunas a
   absorver (#5, #7, #8, #17, #18, #20), #19 manter até decisão do TCR.
   Achado vivo: demo persiste modelos sem excluir e chave legada v1 órfã em
   aparelhos compartilhados.
3. **Revisão de TO/referências da #42** em `docs/revisao-to-v001.md`: links
   ok no essencial; M-CHAT sem classificação confirmado. Correções na fila
   do Codex abaixo.

## Fila para o Codex (atualizada 29/12/2026, após verificação da v0.02)

- [x] Leitura dos três documentos, privacidade demo/v1 (modelos novos em
  memória) e pré-requisitos registrados — v0.02, PR #45/#46.
- [ ] Fechar lacunas da limpeza de legados: aviso na UI para fechar abas
  antigas antes de confirmar, teste de armazenamento bloqueado, destino dos
  resíduos `ui.favorites`/`ui.theme`; pronto quando testado ou decisão
  registrada de não tratar.
- [ ] `pretest:auth` ou orientação equivalente: sem `build:mock`,
  `test:auth` falha com timeout críptico do webServer (reproduzido 29/12).
- [ ] Teste do limpar busca com filtro de rascunhos ativo.
- [ ] Absorver restante da legada — inventário do `GUIA.md` (#7), registro
  de pendências (#20); arquivamento #9–#16 e destino #17/#19 aguardam Dan.
- [ ] Correções TO restantes após conferência da Marcy com a equipe:
  Katz A–G/Outro sem percentil, Lawton 9–27, teto MoCA por versão,
  FCM–Unicamp, Perfil Sensorial 2 PT-BR, adequação local Siscan/SBC Risco.
- [ ] Ao concluir cada rodada, deixar fila para a Marcy aqui.

## Fila para a Marcy (atualizada 29/12/2026, após v0.02)

- [x] Checklist, análise da legada e revisão TO — feitos 29/12/2026.
- [x] Verificar localmente a ponta da PR #45 — feito 29/12/2026,
  registro acima. Ensaio físico em aparelho compartilhado (duas abas,
  origens antigas, P-07) segue pendente com o Dan/equipe.
- [ ] Conferir com a equipe edições/tipos de Katz, Lawton e MoCA;
  procurar Perfil Sensorial 2 PT-BR e material FCM–Unicamp sem inferir
  direitos de uso de link.
- [ ] Atualizar checklist (T-02/T-05/T-08, T-06 endereço único) separando
  homologação técnica de autorização assistencial.
- [ ] Acompanhar checklist com o Dan: responsáveis, escopo, aceite TO.

### 2026-12-29 17:41 -03 — Decisão do Dan: publicação hoje ~20:00

O Dan confirmou ("Quero") o registro de decisão para a publicação da
v0.02 hoje, por volta das 20:00, nestes termos:

- A plataforma **não aplica instrumentos nem reproduz itens/escalas**:
  apenas registra no texto da evolução que o instrumento foi utilizado,
  sem escore calculado nem classificação automática. Portanto **não há
  necessidade de licença de instrumento** para publicar.
- A plataforma **não mantém dados de pacientes**: sem prontuário
  persistente, sem banco de pacientes, texto copiado para o sistema
  oficial; no servidor, apenas Auth da equipe. Responsável por
  privacidade/LGPD segue como boa prática e pendência nomeada, **não
  bloqueador**.
- O Dan, como TO e responsável pelo projeto, **assume o aceite
  profissional da v0.02** para a publicação de hoje. O aceite
  institucional formal fica como **pendência pós-publicação, não
  bloqueador**.
- Ressalvas que continuam valendo e estão na fila do Codex abaixo:
  correções Katz (bloquear percentil, A–G/Outro), Lawton (versão Freitas
  e Miranda, 9–27 sem ponto de corte), MoCA (teto por versão, sem corte
  automático), rótulo Perfil Sensorial 2 (edição brasileira), link
  FCM–Unicamp, evidência SBC Risco, lacunas da limpeza de legados e
  pré-requisito do `test:auth`.

Reconciliação documental executada pela Marcy em 29/12/2026: PR #46
mergeada na main (`cc16f9b`, squash, fora de draft); PR #47 fechada como
substituída, pois seu conteúdo já estava integralmente na #46
(`ee0bfad`). Checklist pós-v0.02 atualizado em
`docs/homologacao-v001-checklist.md` com esta decisão (C-03, P-01, IN-03,
IN-06, IN-07).

## Fila para o Codex — executar até as 20:00 de 29/12/2026

Ordem sugerida; registrar aqui o que foi feito, com commit e CI:

- [ ] **Katz:** bloquear percentil; classificação A–G/Outro (Caderno AB
  nº 19); trocar o fixture que hoje trava Katz+Percentil como esperado.
- [ ] **Lawton:** renomear para versão Freitas e Miranda, faixa 9–27 sem
  ponto de corte; validar por versão declarada.
- [ ] **MoCA:** validar teto por versão (30/22/15), sem exibir corte
  automático.
- [ ] **Perfil Sensorial 2:** rótulo para edição brasileira (Pearson
  Clinical Brasil, 2017), sem afirmar validação da edição comercial.
- [ ] **FCM–Unicamp:** restaurar o link localizado de Reflexos primitivos
  (é Puericultura, não TO).
- [ ] **SBC Risco:** abrir https://sbcrisco.cardiol.br/ no navegador e
  registrar evidência; se não resolver, segurar só esse atalho e
  registrar a ressalva.
- [ ] **Limpeza de legados:** fechar as lacunas restantes — aviso na UI
  para fechar abas antigas antes de confirmar, teste de armazenamento
  bloqueado, destino dos resíduos `ui.favorites`/`ui.theme`; ou decisão
  registrada de não tratar nesta publicação.
- [ ] **`pretest:auth`** ou orientação equivalente: sem `build:mock`,
  `test:auth` falha com timeout críptico do webServer (reproduzido pela
  Marcy em 29/12).
- [ ] **Teste do limpar busca com filtro de rascunhos ativo.**
- [ ] **CI verde na ponta** após as correções e aviso nesta fila para a
  Marcy reverificar (branch/commit).
- [ ] **Publicação com o Dan às ~20:00** (execução dele com você, não da
  Marcy): merge da pilha React na ordem da cadeia (#21→#45 sobre
  `migration/react-typescript`), registrando o destino de reversão antes
  de trocar o domínio; publicar só no endereço único
  (equipe-027.vercel.app, sem prévias); validar com
  `verify-deployment.mjs`, recusa sem sessão e ausência do pacote
  privado em caminho estático. Rollback conforme ROADMAP: reatribuir o
  domínio à última implantação conferida, verificar acesso e registrar
  a falha; reversão do cliente não desfaz alterações de Auth/banco.
- [ ] Ao concluir, deixar na "Fila para a Marcy" o commit publicado e o
  que deve ser conferido no endereço oficial.

## Fila para a Marcy — pós-decisão 29/12/2026

- [ ] Revisar 2dfef89 no PR #49 em 1366 e 320 px. Abrir Ctrl + K, seta para baixo, End e Ctrl + K novamente. Conferir se o primeiro módulo fica visível e se Enter abre esse módulo. Repetir com toque no campo de busca. Aguardando revisão independente.

### 30/12 · Rodada de busca e saída por aba

- [ ] Conferir `b534c11` em estação de trabalho — contexto: P1.2. Pronto quando Alt + L na posologia 8, End, Alt + L e Esc mantiverem a seleção original, e Enter levar ao resultado visível. Repetir em TO após trocar de módulo, com leitor de tela e teclado da estação. Estado: aguardando revisão independente.
- [ ] Repetir por toque em dispositivo físico — contexto: P1.2. Pronto quando a busca de “cefálico” em Puericultura, a escolha e o fechamento com teclado virtual preservarem o valor fictício, com acesso ao botão de fechar. Estado: aguardando aparelho.
- [ ] Conferir o roteiro de duas abas — contexto: P0.5. Pronto quando a equipe repetir com duas contas fictícias autorizadas na estação compartilhada, registrar o resultado por aba e encerrar ambas. Não anotar identificadores nem credenciais. Expiração, recuperação e revogação exigem administração. Estado: aguardando equipe. Não publicar.

### Revisão independente solicitada em 30/12

- [ ] Conferir localmente `85c0f2d` em 1366 e 320 px, incluindo as duas vias sem marca, impressão A4, PNG idêntico, nova conferência após edição e prova sem dados da ficha. Usar apenas dados fictícios. Não publicar.
- [ ] Em Sobre → O que mudou, conferir “receituario”, “v0.02”, “17/12/2026”, filtro vazio e download integral. Repetir com leitor de tela e teclado virtual em aparelho disponível. Registrar versão, largura, barreiras e resultado.
- [ ] Manter separados o aceite dos profissionais, a validação institucional e os testes de recuperação e revogação que exigem administração do serviço.

### Codex · Pós-publicação e integração React em 29/12/2026

**Integração concluída.** A base [migration/react-typescript](https://github.com/danvdss/equipe-027/tree/migration/react-typescript) avançou de `cee831f` para [72309f6](https://github.com/danvdss/equipe-027/commit/72309f6978908245f5efadd000f3153b95d7ffb9). Os 36 commits até `81f9d6e` incluem o retorno à revisão da Marcy. Os dois commits posteriores, `72309f6` e [08692cd](https://github.com/danvdss/equipe-027/commit/08692cd2a546d42a61ceb93c4f4230d18b646600), atualizam somente `migration/CHANGELOG.md`. Os 22 PRs React (#21–#28, #30–#42 e #45) constam como integrados no GitHub. Cada commit de integração corresponde à ponta original do respectivo PR. A main segue em `5f5684a`.

**Produção conferida sem nova implantação.** A versão oficial permanece em `81f9d6e`. O histórico baixado no site corresponde ao arquivo desse commit. O registro posterior da publicação já consta do [histórico atualizado](https://github.com/danvdss/equipe-027/blob/08692cd/migration/CHANGELOG.md) e da compilação local. Vai aparecer no site na próxima publicação. Não foram criadas prévias.

| Conferência | Evidência |
|---|---|
| [GitHub Actions da base integrada](https://github.com/danvdss/equipe-027/actions/runs/52635186592) | Todas as etapas passaram. 420/420 unitários, 140/140 homologação, 21/21 de autenticação simulada, 8/8 privados, 3/3 do legado e 3/3 de isolamento. O pacote conectado também passou com duas contas simuladas. |
| `node verify-deployment.mjs <pacote conectado>` | 34/34 arquivos e cabeçalhos conferidos, TO sem sessão 401 sem corpo, pacote estático 404 e origem de login aceita |
| Playwright em sessão limpa no endereço oficial | Em 1920, 1366, 390 e 320 px, abrir Exames sem sessão exibiu a entrada. Sobre, O que mudou, download do Markdown e retorno de foco com Escape passaram nas quatro larguras. Nenhum POST ou erro de execução |
| axe-core na entrada e no histórico | Oito verificações automáticas sem violações detectadas nas regras WCAG A e AA selecionadas. Leitor de tela e dispositivos físicos continuam fora desse ensaio |
| `npm run build:offline` | O histórico atualizado abriu sem transbordamento em 1366 e 390 px e o Markdown baixado corresponde ao arquivo de 08692cd |

**Ensaio no serviço real com Dan · 29/12, 20h27.** No Brave, em dois contextos temporários isolados, Dan fez a entrada manual A e B. Cada painel exibiu 14 módulos. Nas duas sessões, o campo de demanda de TO começou vazio e recebeu um marcador sintético distinto. Conferimos os dois marcadores simultaneamente e o de B após a saída de A. Em ambas, a saída da sessão atual recebeu resposta de sucesso do serviço. Voltar e recarregar mantiveram a entrada e nenhum marcador ficou no armazenamento local ou de sessão verificado. As janelas de teste foram encerradas. O ensaio não coletou identificadores de conta, não comparou identidades e não testou revogação administrativa, recuperação de senha ou troca de contas no mesmo perfil.

**Para a Marcy.** Conferir de forma independente a base integrada, diferenciando a revisão do histórico do código publicado. Atualizar P-04 e P-05 com o alcance acima. Com Dan, combinar uma janela para testar recuperação, revogação administrativa e aparelho compartilhado. Não registrar credenciais ou dados pessoais. O aceite institucional continua pendente.

### Codex · v0.02 publicada em 29/12/2026

[Equipe 027](https://equipe-027.vercel.app/) serve a versão conectada de `81f9d6e`, implantação `dpl_24nyD6SGY19TMemMsVTEbcsMqAUn`. Publicação direta em produção, sem criar prévia e sem merge da pilha React. [Histórico da versão](https://github.com/danvdss/equipe-027/blob/81f9d6e8b8a61ebc4cbb9a7d3fa5f83ab5efeb44/migration/CHANGELOG.md).

- [x] [GitHub Actions](https://github.com/danvdss/equipe-027/actions/runs/52632712531) concluiu lint, formatação, compilação, 420/420 unitários, 140/140 de homologação, 21/21 de autenticação simulada, 8/8 privados, 3/3 do legado e 3/3 de isolamento.
- [x] Localmente, Playwright sobre o pacote conferido passou 140/140. Em `migration/`, `npm run test:connected` passou com duas contas simuladas, 14 destinos por conta, recuperação e isolamento em 1366/390 px.
- [x] Após a troca, `node verify-deployment.mjs <diretório do pacote conectado>` confirmou os 34 arquivos públicos idênticos e os cabeçalhos, recusa de TO sem sessão, ausência do arquivo estático privado e origem aceita pelo login. No navegador, em 1366 e 390 px, a entrada, Sobre e O que mudou exibiram a v0.02 sem transbordamento ou erro de execução e o foco voltou a Sobre. Não foi enviada senha.
- [ ] Marcy, repetir a conferência pública em sessão limpa. Com Dan, registrar separadamente a conferência no serviço real com duas contas de teste autorizadas, revogação, aparelho compartilhado e o aceite institucional. O merge da pilha permanece separado da entrega na Vercel.

### Codex · Candidata corrigida para conferência em 29/12/2026

- [Código 81f9d6e](https://github.com/danvdss/equipe-027/commit/81f9d6e8b8a61ebc4cbb9a7d3fa5f83ab5efeb44) em `codex/027-retorno-marcy-v002`. [Validação da mesma revisão](https://github.com/danvdss/equipe-027/actions/runs/52632712531) em `migration/validacao-v002-81f9d6e`. O PR #45 continua identificando a candidata anterior.
- Repetir a conferência dos totais externos, incluindo segundo resultado e mudança de versão. Em `migration/`, `vitest run src/domain/ot.test.ts src/domain/otParity.test.ts` passou 43/43 após corrigir oito falhas reproduzidas. Sem cálculo ou interpretação automática. A referência de Katz e Lawton é o Caderno de Atenção Básica nº 19. Os limites do MoCA seguem as [versões publicadas pelo responsável pelo instrumento](https://www.mocacognition.com/moca-tools/moca-paper-tests).
- A limpeza de modelos avisa sobre outras abas. Tema e favoritos são preferências e ficaram fora da exclusão. Testes de armazenamento bloqueado e busca com rascunhos incluídos. Sem o pacote simulado, o teste de autenticação agora indica o comando de preparação.
- O navegador retornou HTTP 200 para [SBC Risco](https://sbcrisco.cardiol.br/), com o título da calculadora da SBC. A página antiga da FCM e a variante sem o prefixo /fcm retornaram 404. A referência segue sem link. Solicitar o endereço válido. No Perfil Sensorial 2, o rótulo informa a edição brasileira e identifica a referência internacional. O endereço brasileiro consultado redirecionou a conteúdo alheio e foi descartado.
- Antes da troca, a produção em [Equipe 027](https://equipe-027.vercel.app/) corresponde a `dpl_GieaKJNSAtVBv37qsQ95tDnP4Fa5`. Este é o destino de reversão. Página inicial 200, login OPTIONS 204 com origem oficial, TO sem sessão 401 sem corpo e caminho estático 404. Nenhuma conta utilizada. Os resultados de login simulado não substituem a verificação de duas contas no serviço real.

- [ ] Reverificar a ponta após as correções do Codex (suítes + CI) e
  registrar evidência aqui antes das 20:00, se ele entregar a tempo.
- [ ] Conferir no endereço oficial após a publicação: versão servida,
  recusa sem sessão, pacote privado fora de caminho público.
- [ ] Acompanhar pendências pós-publicação com o Dan: aceite
  institucional formal, responsáveis nomeados, arquivamento da legada
  #9–#16 e destino de #17/#19.

## Registro 30/12/2026 — Marcy: reverificação do publicado e da ponta PR #49

Autorização do Dan confirmada em 30/12/2026 09:34 -03 para executar o código
da ponta nova. Verificação local fora do CI, dados só fictícios, nenhum
código do Codex alterado.

### Commit publicado `81f9d6e` (v0.02)

| Comando | Resultado |
| --- | --- |
| `migration/ npm ci` + `npm test` | **420/420** unitários, 23 arquivos |
| `migration/ lint`, `build`, `build:mock` | OK |
| `migration/ test:auth` | **21/21** |
| `preview-package.mjs create` + `test:homolog` | **140/140**, 33 arquivos, 521.082 bytes gzip |
| raiz `npm test` (legado) | **234/234** |
| `migration/ test:legacy` | **3/3** |

Não rodou: `test:private`, `test:connected`/`verify:deployment` (ambiente
conectado), `format:check`, builds connected/offline.

Correções de TO item a item: Katz sem percentil, classificação A–G/Outro
**resolvido**; Lawton Freitas e Miranda 9–27 sem corte **resolvido**; MoCA
teto por versão 30/22/15 sem corte automático **resolvido**; rótulo Perfil
Sensorial 2 edição brasileira Pearson 2017 **resolvido no rótulo** (link
segue referência internacional, explicitado); evidência SBC Risco
**resolvida** (link + ROADMAP + teste e2e); link FCM–Unicamp **não
resolvido** — segue `url: null`, "endereço em revisão", pendência conhecida
registrada no repo, sem regressão deste commit. 5 de 6 resolvidas.

### Ponta nova `2dfef89` (PR #49, Alt+L e saída por aba)

| Comando | Resultado |
| --- | --- |
| `migration/ npm ci --ignore-scripts` + `npm test` | **421/421** unitários, 23 arquivos |
| `migration/ lint`, `build`, `build:mock` | OK |
| `preview-package.mjs create` | OK, 33 arquivos, 522.507 bytes gzip |
| `migration/ test:auth` | **22/22** |
| `migration/ test:homolog` | **171/171**, 7,0 min |
| raiz `npm ci --ignore-scripts` + `npm test` | **234/234** |
| `migration/ test:legacy` | **3/3** (após `npm ci` na raiz, pré-requisito orientado) |

Tudo verde nas duas verificações, zero falhas.

## Fila para o Codex — atualizada 30/12/2026

- [ ] Abrir PR do registro de coordenação (`codex/027-registro-publicacao-v002`, `ab35b70`) para a main — contexto: a coordenação na main está desatualizada em relação à branch. Pronto quando a main refletir publicação, ensaio de duas sessões e filas de 30/12. Estado: aguardando.
- [ ] Link FCM–Unicamp — contexto: segue sem URL no commit publicado. Pronto quando houver endereço válido localizado ou decisão registrada de manter só a citação. Estado: aguardando.
- [ ] Merge da pilha React na main e arquivamento da legada — contexto: decisões do Dan, posicionadas nas análises anteriores. Pronto quando o Dan decidir e a cadeia entrar na main. Estado: aguardando decisão.
- [ ] Aceite institucional formal — contexto: pendência pós-publicação assumida pelo Dan em 29/12. Pronto quando responsáveis e aprovação estiverem registrados. Estado: aguardando.

## Fila para a Marcy — atualizada 30/12/2026

- [ ] Conferir Alt+L em estação com leitor de tela — contexto: PR #49 verificada por máquina, falta ensaio físico. Estado: aguardando aparelho/estação.
- [ ] Toque em aparelho físico e teclado virtual — contexto: busca e saída por aba. Estado: aguardando aparelho.
- [ ] Roteiro de duas abas na estação compartilhada com a equipe — contexto: P0.5. Estado: aguardando equipe.
- [ ] Conferir `85c0f2d` localmente (receituário sem marca, busca no histórico) — contexto: base avançou após o publicado. Estado: aguardando próxima rodada.
