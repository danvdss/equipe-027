# Evidências de segurança e distribuição · 17/12/2026

Recorte de MIG-00 e MIG-11, vinculado ao [roadmap](../ROADMAP.md). Base do legado em `fae7302`. Dados de teste fictícios. A inspeção remota usou metadados e leitura de código, sem autenticar usuários, consultar registros pessoais, invocar a função de acesso ou modificar serviços.

## Acesso e privacidade

- **Sessão.** Em `auth.js`, a função de acesso entrega os tokens ao SDK. O cliente verifica o usuário no servidor, renova a sessão em memória e descarta respostas de clientes antigos. Na saída local, a limpeza do atendimento e o encerramento remoto têm resultados distintos. Os testes em `auth.test.cjs` usam simulação. Para MIG-04, há risco de conflito entre a rota por hash e o retorno da recuperação de senha. Verificar o processamento e a limpeza do fragmento antes da navegação, inclusive em links inválidos, sem copiar tokens para histórico de rotas, logs ou armazenamento.
- **Supabase.** Conferidos o projeto correspondente ao cliente, os avisos de segurança e o contrato da função de acesso ativa. A consulta aos catálogos identificou permissão de uso do esquema público e negou criação para os dois papéis da aplicação. Nenhum tinha privilégios diretos de leitura, inclusão, alteração ou exclusão nas tabelas de usuários e sessões. A inspeção não identificou relações nem rotinas no esquema público. Assim, não houve tabela nesse esquema em que demonstrar isolamento entre usuários por RLS. A avaliação não abrange todos os esquemas e serviços. A política de senhas ainda exige revisão administrativa. Detalhes operacionais ficam fora do repositório público.
- **Limite do ensaio.** Continuam sem prova funcional a expiração, revogação, recuperação, proteção contra abuso e separação de duas contas de teste em ambiente isolado. O resultado de metadados não comprova os efeitos de uma sessão real. Referências do provedor sobre [permissões e RLS](https://supabase.com/docs/guides/api/securing-your-api) e [senhas](https://supabase.com/docs/guides/auth/password-security).
- **Aparelhos compartilhados.** O host guarda favoritos em `app.js` e nomes e títulos de modelos em `workflow.js` no armazenamento local. Esses textos livres podem conter informação indevida após a saída. Os rascunhos clínicos do host permanecem em memória. A limpeza local não recolhe cópias no sistema operacional, impressões ou arquivos exportados. Ver [limites de uso](../ACCESS.md).
- **PR [#5](https://github.com/danvdss/equipe-027/pull/5).** Um commit à frente da base, `096a61e`, sem integração nesta avaliação. Repetidos em cópia isolada por `git archive` os três testes de modelos de `quality.test.cjs` e o roteiro `tests/template-privacy-browser.cjs` em Chromium 158 a 390 e 1366 px. Todos passaram. A exclusão confirmada não foi revertida ao salvar uma aba desatualizada. O foco voltou ao seletor e o texto temporário na segunda aba permaneceu. A proteção contra escrita desatualizada não equivale a uma transação entre abas simultâneas.

## Distribuição e licenças

- Na base, `.github/workflows/quality.yml` copia arquivos explícitos para `public/`. A pasta `migration/` fica fora da lista. Pull requests não publicam. O disparo manual do fluxo legado na base permitia publicação de outras branches. A alteração local restringe o envio do artefato e a publicação à main. O fluxo separado de migração só tem permissão de leitura de conteúdo. Os dois testes em `scripts/migration-isolation.test.cjs` passaram localmente na prévia compilada.
- O cliente compilado de TO **já é público** no pacote legado. O código-fonte de origem permanece separado. `npm run verify:to` conferiu 924.311 bytes e o hash do manifesto de `deee2407a475`. A verificação prova integridade relativa ao manifesto, sem validar direitos de distribuição ou controle de acesso. O cabeçalho de [avisos de terceiros](../THIRD-PARTY-NOTICES.md) referencia `af9088309a09`. É preciso reconciliar as dependências com a origem atual antes de reaproveitar o pacote.
- Legado com SDK Supabase e demais avisos MIT e 0BSD, html2canvas 1.4.1 com indicação MIT no cabeçalho e Manrope com OFL. Permanecem abertas a licença do produto e as autorizações de ativos e instrumentos, incluindo Katz e MIF, conforme [decisões externas](tcr/fase-0/DECISOES-EXTERNAS.md).
- Na primeira instalação React, o lock registrou MIT, ISC e BSD-3-Clause entre as dependências de produção. Lucide inclui também o aviso MIT de ícones Feather. Conferidos na prévia os avisos de oito pacotes em `LICENSES.md`, inclusive a atribuição de Feather, e a identidade byte a byte das licenças de Manrope e Tailwind com os originais locais. A conferência final dos avisos precisa acompanhar a composição distribuída.

## Verificações locais

| Comando e recorte | Resultado |
| --- | --- |
| `node scripts/audit-local.cjs` em `19ee2b7` antes de incluir a aplicação React no índice | 188 arquivos de texto, nenhuma ocorrência nos cinco padrões. SDK distribuído idêntico ao instalado |
| `node scripts/audit-history.cjs` em main | 141 commits, 887 objetos de texto, 38 binários ignorados, nenhuma ocorrência nos cinco padrões |
| `node --test auth.test.cjs pages-bundle.test.cjs` | 24 aprovados, sem falhas ou omissões |
| `npm audit --omit=dev` na raiz e `npm audit` na primeira instalação em migration | Nenhum alerta retornado em cada consulta |

A triagem por padrões cobre tipos específicos de chave privada, token do GitHub, identificador AWS e credencial privilegiada Supabase. Não detecta todos os segredos possíveis. A consulta npm depende dos alertas disponíveis para os pacotes registrados e não valida o código avulso distribuído.

## MIG-04 · 18/12/2026

A função username-login consta ativa na listagem do projeto. A compilação conectada conferiu o endereço e a chave publicável já usados pelo cliente original, com retorno local. Não houve envio de credenciais ao projeto, disparo de e-mails, modificação de política ou publicação da aplicação.

A variante conectada valida a origem e o caminho antes de abrir o cliente. O nome de usuário e a senha seguem o contrato da função existente. A sessão fica em memória. O cliente revalida a identidade antes de liberar o painel e antes de trocar senha. A tela de convite ou recuperação só permite definir a senha ou sair. Códigos de autorização, fragmentos ambíguos e links com erro não abrem o painel. O código de demonstração não lê a configuração de produção.

O encerramento desmonta o painel antes da confirmação do servidor. Falha remota mantém o formulário bloqueado. A expiração, a troca inesperada de identidade e a saída da página invalidam as operações pendentes. A nova suíte exercita o SDK real com tráfego interceptado, inclusive renovação a partir de token vencido, conta sem confirmação, códigos 401 e 429, saída com 503, dois usuários, convite, recuperação e erro de conexão. A simulação não comprova a política do servidor nem o recebimento de e-mails. Não há controle de acesso a registros por simples verificação de rota.

Na árvore f74015f, a triagem local de 243 arquivos de texto não encontrou correspondências nos padrões do script. A consulta npm audit da migração retornou zero alertas. As limitações da triagem original permanecem.
