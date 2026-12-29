# Checklist de homologação restrita — Equipe 027 v0.01

Versão examinada: PR #42, commit `bf47f9b` · Escopo: homologação restrita,
somente dados fictícios, sem publicação · Regra: item sem evidência
registrada permanece pendente.

Fontes: `ACCESS.md`, `HOMOLOGACAO.md` (matriz histórica da versão anterior —
referência de ensaios, não comprova a v0.01), corpos das PRs #40–#42,
`docs/coordenacao-marcy-codex.md`, `docs/migration-security.md`.
Levantado pela Marcy em 29/12/2026.

## 1. Técnico

| ID | Item | Responsável | Evidência esperada | Estado |
|---|---|---|---|---|
| T-01 | Reproduzir suíte completa fora do CI | Marcy | Comandos, contagens, data, commit | **Feito** 29/12/2026: 406/406 unitários, 138/138 homologação, 21/21 auth, legado 234/234, lint/build OK |
| T-02 | CI verde da PR #42 no GitHub | Codex | Checks aprovados no commit `bf47f9b` | Pendente — status não visível pela API em 29/12 |
| T-03 | Matriz técnica dos 14 módulos | Codex/Marcy | 28 percursos, 218 verificações, divergências | Parcial — matriz completa 1366/390 px (#40/#41); aceite profissional pendente |
| T-04 | Roteiro de ensaio fictício executado por humano | Dan/Marcy | Registro dos 28 percursos com falhas/dúvidas | Pendente — roteiro existe, sem registro humano completo |
| T-05 | Pré-requisitos dos scripts explícitos | Codex | `test:legacy/private/homolog` isoláveis ou erro claro | Pendente — na fila do Codex |
| T-06 | Prévia restrita + destino de reversão | Dan/Codex | URL, commit servido, implantação anterior | Pendente — #42 é "sem publicação" |
| T-07 | Pacote privado TO fora de caminho público | Codex/Marcy | Artefato servido sem sessão/pacote acessível | Parcial — testado local; falta no artefato homologado |
| T-08 | Destino da pilha legada #5–#20 | Codex/Dan | Posição registrada | Pendente — análise da Marcy em `docs/analise-pilha-legada.md` |

## 2. Clínico/profissional

| ID | Item | Responsável | Evidência esperada | Estado |
|---|---|---|---|---|
| C-01 | Responsável técnico/clínico nomeado | Dan/instituição | Nome e função | Pendente — bloqueador 1 do `ACCESS.md` |
| C-02 | Modelos/textos/protocolos dos 14 módulos aprovados | Dan/instituição | Aprovação por módulo com ressalvas | Pendente — "aceite profissional pendente" (#41) |
| C-03 | Aceite específico de TO | Dan/equipe TO | Terminologia, fontes, impressão, fluxos TO | Pendente — revisão técnica na #42 feita |
| C-04 | M-CHAT-R/F sem classificação automática | Dan/Marcy | Escore/origem/interpretação preservados | Parcial — implementado e testado; falta aceite |
| C-05 | Redação de Renovação e demais módulos | Dan/equipe | Exemplos permitidos/proibidos aprovados | Pendente |
| C-06 | Siscan/SBC adequados ao protocolo local | Dan/instituição | Decisão registrada | Pendente |
| C-07 | Referência FCM–Unicamp recuperada/substituída | Marcy/Codex | URL válida ou decisão documentada | Pendente — 404, citação sem link |
| C-08 | Alertas ≠ diagnóstico/prescrição | Dan/instituição | Aceite clínico dos limites | Pendente |

## 3. Privacidade, segurança e LGPD

| ID | Item | Responsável | Evidência esperada | Estado |
|---|---|---|---|---|
| P-01 | Responsável por privacidade nomeado | Dan/instituição | Nome e escopo | Pendente — bloqueador 2 |
| P-02 | Parecer LGPD | Instituição | Parecer datado com ressalvas | Pendente |
| P-03 | Admin/configuração do Supabase confirmados | Dan/instituição | Registro sem segredos | Pendente — bloqueador 3 |
| P-04 | Duas contas fictícias autorizadas, isolamento | Dan/Codex/Marcy | Teste em ambiente controlado | Parcial — simulado; falta ambiente real |
| P-05 | Revogação/expiração/recuperação de sessão | Dan/Codex | Prova no serviço controlado | Parcial — só simulação |
| P-06 | Proteção contra abuso e política de senhas | Instituição/Codex | Configuração conferida | Pendente |
| P-07 | Privacidade em aparelho compartilhado | Marcy/Codex/Dan | Favoritos, títulos, clipboard, limpeza | Parcial — ver lacunas demo/v1 na análise da pilha legada |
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
| IN-03 | Direitos de instrumentos e imagens | Dan/instituição | Autorização ou só resultado autorizado | Pendente |
| IN-04 | Avisos de licenças da composição | Codex/Marcy | Inventário conferido | Parcial |
| IN-05 | Decisão acadêmica/TCR | Dan/instituição | Desenho, consentimento, autorizações | Pendente |
| IN-06 | Aprovação formal da versão | Dan/instituição | Data, commit, responsáveis, decisão | Pendente — bloqueador 6, "não concedida" |
| IN-07 | Merge/publicação autorizados | Dan | Decisão explícita separada | Pendente |

## O que mais destrava

1. Nomear responsáveis (clínico, privacidade, admin Supabase) e fechar o
   escopo — sem isso os bloqueadores 1, 2, 3 e 6 não têm quem assine.
2. Aceite profissional dos 14 módulos, foco TO e protocolo local.
3. Permissões reais em ambiente controlado (contas, isolamento, revogação).

Decisões do Dan: escopo, responsáveis, aceite TO/módulos, uso de contas/
estação/impressora/aparelhos, direitos de pacote/instrumentos, TCR, destino
da pilha legada, merge/publicação.
