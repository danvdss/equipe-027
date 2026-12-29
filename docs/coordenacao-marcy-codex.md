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
