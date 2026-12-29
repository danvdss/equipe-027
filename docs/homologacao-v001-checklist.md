# Checklist de homologação restrita — Equipe 027 v0.02

Versão examinada: PR #45, commit `be82b92` (v0.01: PR #42, `bf47f9b`) ·
Escopo: homologação restrita, somente dados fictícios · Regra: item sem
evidência registrada permanece pendente.

**Decisão do Dan registrada em 29/12/2026, 17:41 -03, para a publicação
de hoje, por volta das 20:00:**

- A plataforma **não aplica instrumentos nem reproduz itens/escalas**:
  apenas registra no texto da evolução que o instrumento foi utilizado,
  sem escore calculado nem classificação automática. Portanto **não há
  necessidade de licença de instrumento** para publicar.
- A plataforma **não mantém dados de pacientes**: sem prontuário
  persistente, sem banco de pacientes, texto copiado para o sistema
  oficial; no servidor, apenas Auth da equipe. Responsável por
  privacidade/LGPD segue como boa prática e pendência nomeada, **não
  bloqueador** da publicação.
- O Dan, como TO e responsável pelo projeto, **assume o aceite
  profissional da v0.02** para a publicação de hoje. O aceite
  institucional formal fica como **pendência pós-publicação, não
  bloqueador**.
- Ressalvas que continuam valendo, na fila do Codex para antes das
  20:00: Katz (bloquear percentil, classificação A–G/Outro), Lawton
  (versão Freitas e Miranda, 9–27 sem ponto de corte), MoCA (teto por
  versão, sem corte automático), rótulo do Perfil Sensorial 2 (edição
  brasileira), link FCM–Unicamp, evidência do SBC Risco, lacunas da
  limpeza de legados e pré-requisito do `test:auth`.

Homologação técnica e autorização assistencial continuam sendo decisões
separadas no registro: a técnica está abaixo; a assistencial foi assumida
pelo Dan nos termos acima, com o aceite institucional pendente.

Fontes: `ACCESS.md`, `HOMOLOGACAO.md` (matriz histórica da versão anterior —
referência de ensaios, não comprova a v0.02), corpos das PRs #40–#47,
`docs/coordenacao-marcy-codex.md`, `docs/migration-security.md`.
Levantado pela Marcy em 29/12/2026; atualizado pós-v0.02 em 29/12/2026.

## 1. Técnico

| ID | Item | Responsável | Evidência esperada | Estado |
|---|---|---|---|---|
| T-01 | Reproduzir suíte completa fora do CI | Marcy | Comandos, contagens, data, commit | **Feito** 29/12/2026 sobre `be82b92`: 406/406 unitários, 139/139 homologação, 21/21 auth, 8/8 private, connected OK 390/1366, legado 234/234, lint/format/build OK |
| T-02 | CI verde no GitHub | Codex | Checks aprovados no commit examinado | **Feito (técnico)** 29/12/2026: #42 verde ([qualidade](https://github.com/danvdss/equipe-027/actions/runs/52530054154), [migração React](https://github.com/danvdss/equipe-027/actions/runs/52530054163)); candidata v0.02 verde ([Actions da candidata](https://github.com/danvdss/equipe-027/actions/runs/52575544181): 406/406, 139/139, 8/8, 21/21). CI verde é homologação técnica, não autorização assistencial |
| T-03 | Matriz técnica dos 14 módulos | Codex/Marcy | 28 percursos, 218 verificações, divergências | Parcial — matriz completa 1366/390 px (#40/#41) e homologação 139/139 na v0.02; aceite profissional pendente (autorização assistencial separada) |
| T-04 | Roteiro de ensaio fictício executado por humano | Dan/Marcy | Registro dos 28 percursos com falhas/dúvidas | Pendente — roteiro existe, sem registro humano completo |
| T-05 | Pré-requisitos dos scripts explícitos | Codex | Scripts isoláveis ou erro claro que nomeia o passo que falta | Parcial (técnico) 29/12/2026: `prerequisites.mjs` orienta a preparação (3 falhas guiadas em cópia isolada), mas só checa existência de sentinela e `test:auth` ficou fora — sem `build:mock` antes, falha com timeout críptico do webServer (reproduzido pela Marcy; falta `pretest:auth` ou orientação equivalente, na fila do Codex) |
| T-06 | Endereço único da equipe + destino de reversão | Dan/Codex | Endereço oficial, commit servido, implantação anterior | Parcial 29/12/2026: único endereço é [Equipe 027](https://equipe-027.vercel.app/) — **sem prévias da Vercel** (não criar nem distribuir; prévia anterior removida). Ensaio local da v0.02 registrado separado da conferência em produção; versão pública permanece em `dpl_GieaKJNSAtVBv37qsQ95tDnP4Fa5` e a demonstração não foi promovida. Pendente: conferência no endereço oficial após aceite e registro do destino de reversão |
| T-07 | Pacote privado TO fora de caminho público | Codex/Marcy | Artefato servido sem sessão/pacote acessível | Parcial — `test:private` 8/8 local na v0.02; falta conferir no artefato efetivamente publicado no endereço único |
| T-08 | Destino da pilha legada #5–#20 | Codex/Dan | Posição registrada e decisão do Dan | Parcial 29/12/2026: posição do Codex registrada na #46 — preservar revisões, arquivar #9–#16 após comparação visual sem merge, manter preferências por sessão em #17, aguardar decisão acadêmica sobre #19, absorver o restante de #5/#7/#8/#18/#20 por comportamento sem incorporar a pilha antiga em bloco; nada foi fechado. Pendente: decisão do Dan (na v0.02, #8 resolvido; #7/#20 parciais) |

## 2. Clínico/profissional

| ID | Item | Responsável | Evidência esperada | Estado |
|---|---|---|---|---|
| C-01 | Responsável técnico/clínico nomeado | Dan/instituição | Nome e função | Pendente — bloqueador 1 do `ACCESS.md` |
| C-02 | Modelos/textos/protocolos dos 14 módulos aprovados | Dan/instituição | Aprovação por módulo com ressalvas | Pendente — "aceite profissional pendente" (#41) |
| C-03 | Aceite específico de TO | Dan/equipe TO | Terminologia, fontes, impressão, fluxos TO | **Assumido pelo Dan em 29/12/2026 17:41 -03** para a publicação de hoje ~20:00, como TO e responsável pelo projeto. Ressalvas na fila do Codex: Katz/Lawton/MoCA, FCM–Unicamp e Perfil Sensorial 2 |
| C-04 | M-CHAT-R/F sem classificação automática | Dan/Marcy | Escore/origem/interpretação preservados | Parcial — resíduo, referência livre e rótulo resolvidos e testados na v0.02, sem nova pontuação automática; falta aceite profissional |
| C-05 | Redação de Renovação e demais módulos | Dan/equipe | Exemplos permitidos/proibidos aprovados | Pendente |
| C-06 | Siscan/SBC adequados ao protocolo local | Dan/instituição | Decisão registrada | Pendente — links conferidos por GET com HTTP 200 em 29/12/2026 (#46); adequação ao protocolo local continua pendente |
| C-07 | Referência FCM–Unicamp recuperada/substituída | Marcy/Codex | URL válida ou decisão documentada | Pendente — 404, citação sem link |
| C-08 | Alertas ≠ diagnóstico/prescrição | Dan/instituição | Aceite clínico dos limites | Pendente |

## 3. Privacidade, segurança e LGPD

| ID | Item | Responsável | Evidência esperada | Estado |
|---|---|---|---|---|
| P-01 | Responsável por privacidade nomeado | Dan/instituição | Nome e escopo | Pendente nomeado, **não bloqueador** (decisão do Dan 29/12/2026 17:41 -03): plataforma não mantém dados de pacientes; no servidor, apenas Auth da equipe |
| P-02 | Parecer LGPD | Instituição | Parecer datado com ressalvas | Pendente |
| P-03 | Admin/configuração do Supabase confirmados | Dan/instituição | Registro sem segredos | Pendente — bloqueador 3 |
| P-04 | Duas contas fictícias autorizadas, isolamento | Dan/Codex/Marcy | Teste em ambiente controlado | Parcial — duas contas simuladas OK em 390/1366 na v0.02 (14 destinos por conta, isolamento e recuperação); teste no serviço real confirmado pendente pelo Dan em 29/12/2026 |
| P-05 | Revogação/expiração/recuperação de sessão | Dan/Codex | Prova no serviço controlado | Parcial — só simulação |
| P-06 | Proteção contra abuso e política de senhas | Instituição/Codex | Configuração conferida | Pendente |
| P-07 | Privacidade em aparelho compartilhado | Marcy/Codex/Dan | Favoritos, títulos, clipboard, limpeza | Parcial — modelos novos só em memória da aba (v0.02) e exclusão de legados com confirmação/cancelamento testados; limpeza tudo-ou-nada por origem, v1 só por remoção manual opcional neste endereço/perfil, sem trava entre abas, resíduos `ui.favorites`/`ui.theme` não abordados, armazenamento bloqueado sem teste; ensaio físico no aparelho compartilhado pendente |
| P-08 | Só dados fictícios na homologação | Todos | Registros sem dado identificável | Parcial — regra documentada |

## 4. Aparelhos reais

| ID | Item | Responsável | Evidência esperada | Estado |
|---|---|---|---|---|
| A-01 | Android/Chrome físico | Dan/Marcy | Aparelho, roteiro, falhas | Pendente — bloqueador 4 |
| A-02 | iPhone/Safari físico | Dan/Marcy | Idem | Pendente |
| A-03 | Desktop da estação da equipe | Dan/equipe | Fluxos principais + TO fictícios | Pendente |
| A-04 | Teclado, toque, rotação, perda de conexão | Dan/Marcy | Resultado por aparelho | Parcial — simulado |
| A-05 | Ensaio mínimo de Exames no celular físico | Dan/Marcy | Roteiro do `HOMOLOGACAO.md` preenchido | Pendente |

## 5. Impressão

| ID | Item | Responsável | Evidência esperada | Estado |
|---|---|---|---|---|
| I-01 | Impressão na impressora da unidade | Dan/instituição | Configuração, páginas, comparação | Pendente — bloqueador 5 |
| I-02 | Evolução TO de 2 páginas em papel | Dan/equipe TO | Linhas, acentos, margens | Pendente |
| I-03 | Receituário em papel (se no escopo) | Dan/instituição | A4 paisagem 100%, vias | Parcial — regressão digital OK, sem medição física nova |
| I-04 | Descarte seguro de impressões/exportações | Dan/instituição | Procedimento local | Pendente |

## 6. Acessibilidade

| ID | Item | Responsável | Evidência esperada | Estado |
|---|---|---|---|---|
| AC-01 | Leitor de tela nos fluxos principais | Marcy/Dan | Leitor, tarefas, barreiras | Pendente |
| AC-02 | Zoom e textos longos | Marcy/Dan | Desktop e celular | Pendente |
| AC-03 | Teclado virtual em aparelho físico | Dan/Marcy | Edição e ações com teclado aberto | Pendente |
| AC-04 | Navegação completa por teclado | Marcy/Codex | Tab/Ctrl+K/setas/foco registrados | Parcial — testes automatizados OK |
| AC-05 | Contraste, movimento reduzido, cores forçadas | Marcy/Codex | Ensaios da v0.01 | Parcial |
| AC-06 | Alvos de toque e nomes acessíveis, 14 módulos | Marcy/Codex | 320/390/768/1366 px | Parcial |

## 7. Institucional, direitos e decisão formal

| ID | Item | Responsável | Evidência esperada | Estado |
|---|---|---|---|---|
| IN-01 | Escopo: restrita/fictícia ou assistencial | Dan/instituição | Escopo escrito | Pendente |
| IN-02 | Direitos do pacote privado TO e ativos | Dan/instituição | Autorização escrita | Pendente |
| IN-03 | Direitos de instrumentos e imagens | Dan/instituição | Autorização ou só resultado autorizado | **Sem licença necessária para instrumentos** (decisão do Dan 29/12/2026 17:41 -03): a plataforma não aplica instrumentos nem reproduz itens/escalas, apenas registra no texto que foram utilizados, sem escore calculado nem classificação automática. Direitos de imagens/ativos seguem em IN-02/IN-04 |
| IN-04 | Avisos de licenças da composição | Codex/Marcy | Inventário conferido | Parcial |
| IN-05 | Decisão acadêmica/TCR | Dan/instituição | Desenho, consentimento, autorizações | Pendente |
| IN-06 | Aprovação formal da versão | Dan/instituição | Data, commit, responsáveis, decisão | **Aceite profissional assumido pelo Dan em 29/12/2026 17:41 -03** para publicar hoje ~20:00; aceite institucional formal = pendência pós-publicação, não bloqueador |
| IN-07 | Merge/publicação autorizados | Dan | Decisão explícita separada | Parcial 29/12/2026: Dan autorizou atualizar apenas o endereço oficial se todos os requisitos forem aprovados; sem autorização de merge implícita e sem prévias. Publicação da v0.02 decidida pelo Dan em 29/12/2026 17:41 -03 para hoje ~20:00, com as ressalvas da fila do Codex; merge da pilha React e publicação são execução do Dan com o Codex |

## O que mais destrava

1. Codex executar as ressalvas da fila (Katz, Lawton, MoCA, Perfil
   Sensorial 2, FCM–Unicamp, SBC Risco, limpeza de legados,
   `pretest:auth`) na ponta e voltar com CI verde; Marcy reverifica.
2. Dan com o Codex às ~20:00: merge da pilha React na ordem da cadeia,
   publicação só no endereço único, validação pós-publicação e registro
   do destino de reversão.
3. Pós-publicação: aceite institucional formal, responsáveis nomeados
   (clínico, privacidade, admin Supabase), permissões reais em ambiente
   controlado e conferência no endereço oficial.

Decisões do Dan: escopo, responsáveis, aceite TO/módulos, uso de contas/
estação/impressora/aparelhos, direitos de pacote/instrumentos, TCR, destino
da pilha legada, merge/publicação.
