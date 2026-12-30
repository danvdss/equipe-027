# Equipe 027 · Prévia React

**Simulação local com dados fictícios.** Esta aplicação é independente do site em uso. A navegação por hash permite abrir e atualizar a rota no servidor estático. O painel abre Evolução geral, Hipertensão, Diabetes, Hipertensão + Diabetes, Renovação, Exames laboratoriais, Pré-natal, Puericultura, DIU, Implanon, Citopatológico / DNA-HPV, Receituário, Catálogo de controlados e Terapia Ocupacional. Ctrl + K abre a busca e as setas percorrem os destinos. Ctrl + Enter leva à revisão. Favoritos, recentes e rascunhos são independentes por sessão. As onze fichas clínicas preservam a edição manual ao alterar o formulário e exigem uma escolha antes de copiar uma versão divergente. O pacote padrão não recebe credenciais nem importa rascunhos do site. A variante conectada exige autenticação via Supabase e é compilada separadamente. Recarregar ou fechar a aba descarta o estado local. O aceite e as pendências ficam no [roadmap oficial](../ROADMAP.md).

## Ambiente

Use Node.js 24 e npm. Execute na raiz do repositório, mantendo os arquivos do legado disponíveis para comparações, marca e fonte.

```sh
npm ci --ignore-scripts
cd migration
npm ci --ignore-scripts
npm run dev
```

Abra o endereço local exibido pelo Vite. A prévia funciona sem arquivo de ambiente. O prefixo `E027_PUBLIC_` destina-se somente a configuração pública. Nunca use dados clínicos ou segredos em variáveis expostas ao navegador.

## Exames laboratoriais

**Avaliação de exames** mantém resultados, coletas, achados do laudo e condutas. Em **Solicitação de exames**, escolha o destino antes de buscar pelo nome ou sinônimo e confirmar com Enter. A lista inicial registra o que o paciente mencionou. A lista de solicitações profissionais exige seleção explícita. Cada modo tem revisão e recuperação independentes. O texto de abertura só aparece após confirmação.

## Ensaio de reversão da MIG-08

Compile em diretórios separados a demonstração do commit 2bc6776 e a candidata. No diretório migration da candidata execute `node rollback-smoke.mjs /caminho/da/versao/anterior/migration/dist` com Chromium instalado ou indicado por `E027_BROWSER`. O script serve os pacotes apenas em loopback no subdiretório /equipe-027/. Confere o retorno ao acesso após recarga, abre os módulos, verifica a presença do novo fluxo na candidata e o retorno à versão anterior. O ensaio não altera hospedagem nem banco.

## Fichas de especialidades

A interface React consome os esquemas versionados de `src/domain/specialty/schema.json`. As regras de pré-natal, puericultura, DIU, implante e citopatológico estão em módulos TypeScript estritos em `src/domain/specialty/engines/`. A API é exportada por `engines/index.ts` e consumida por `src/domain/specialty/index.ts`. O Vite não lê os programas da interface anterior para compor as fichas. O teste `node verify-standalone.mjs` compila o cliente em uma pasta temporária sem eles.

O comando `npm test` usa `specialty-source.mjs` como referência de compatibilidade. Para atualizar deliberadamente os esquemas a partir de uma mudança no cliente antigo, use `node specialty-schema.mjs` e confira os dois arquivos gerados antes de integrá-los. Mudanças futuras nos esquemas próprios devem manter ou revisar explicitamente os testes comparativos.

**Localizar campo** pesquisa os rótulos e títulos de seção das fichas de especialidade, evolução geral, hipertensão, diabetes, acompanhamento conjunto, TO, renovação de medicamentos e receituário. Para ir direto ao segundo pedido, digite `solic 2 frequ`. Para conferir a última posologia, digite `posologia 8`. Números devem coincidir por inteiro. A ordem prioriza o nome exato, o início do nome, palavras no rótulo e, por último, termos da seção. Use as setas para selecionar, Enter para abrir a seção e Esc para cancelar. A pesquisa é local e ignora os valores preenchidos.

As fichas iniciam sem datas preenchidas. Valores de campos condicionais ficam no rascunho enquanto ocultos e saem da composição automática. Copiar mantém a ficha aberta. Só **Salvar no histórico** inclui uma cópia temporária em **Painel → Histórico**, inclusive na demonstração. Textos iguais de módulos diferentes ficam separados. Salvar de novo o mesmo texto no mesmo módulo atualiza o horário e a posição na lista. Limpar o histórico preserva as fichas. Os novos modelos ficam em memória até o fim da sessão. Consulte o [fluxo de uso pela equipe](../ROADMAP.md#uso-pela-equipe-e-limites-do-editor).

### Puericultura

Na seção Crescimento, informe as datas de nascimento e atendimento, sexo registrado e medidas fictícias. Selecione o indicador, amplie ou abra as quatro curvas. As medidas usam o modelo TypeScript em `src/domain/growth.ts`. A referência `growth.js` participa somente dos testes comparativos. O build verifica os intervalos e hashes das 18 tabelas com growth-sources.json. A visualização respeita os bloqueios do legado, usa idade em dias e mostra a posição na escala mensal. As curvas não acrescentam interpretações ao texto. Consulte [CRESCIMENTO.md](../CRESCIMENTO.md) para a origem das referências.

## Terapia Ocupacional e recuperação

A rota `#/terapia-ocupacional` contém a evolução rápida pública. A composição, os bloqueios e os avisos usam `src/domain/otRules.ts`. Os testes comparam a saída com a referência `app.js`. Os controles são gerados em `src/domain/occupational.json`. O Projeto-TO privado e os questionários restritos continuam fora do pacote. Os registros de antes e depois são descritivos. A impressão da evolução usa a versão revisada com marca de simulação.

Atendimento e ausência têm rascunhos independentes. As modalidades com atendimento compartilham o mesmo preenchimento. Ao mudar de instrumento com dados, confirme a troca ou adicione outro. Confira a origem, a edição e as limitações antes da revisão.

Depois de limpar uma ficha, use **Recuperar rascunho** na própria ficha ou descarte a cópia. Em Receituário use **Desfazer limpeza**. Só a última limpeza por contexto fica disponível na memória da aba. Recarregar, fechar ou sair encerra a recuperação. Nenhum histórico clínico é gravado no armazenamento local.

### Integração do Projeto-TO

Na demonstração pública e offline, apenas a evolução rápida está disponível. O teste de autenticação local serve o artefato verificado por interceptação do Playwright com identidade fictícia. No ambiente conectado, a compilação com a variável de processo `E027_PRIVATE_TO=1` ativa a opção **Abrir Projeto-TO**. A opção fica desligada por padrão. O build lê o manifesto e não distribui o arquivo privado.

Para homologar a área privada, valide o pacote com `npm run verify:to` na raiz. Em migration, configure as três variáveis públicas de .env.connected.local, com o retorno HTTPS terminado em barra. Compile com E027_PRIVATE_TO=1 e `npm run build:connected`. Execute `npm run serve:connected` atrás de um proxy HTTPS que encaminhe o caminho completo para 127.0.0.1, porta 4180 ou PORT. A origem deve ser permitida pela função username-login e o retorno precisa estar autorizado no Supabase. Não registre o cabeçalho de autorização, conteúdo de formulários ou tokens. Não sirva a raiz do repositório nem ot-embedded como pasta estática.

O POST relativo em `api/projeto-to` exige a origem configurada e a sessão da Equipe 027 verificada pelo Supabase. A conta deve ter e-mail confirmado, função e audiência authenticated e não ser anônima. O Projeto-TO abre diretamente nas ferramentas com a mesma identidade, sem permissão adicional nem outra senha. O cadastro continua fechado. Novas contas confirmadas da equipe terão o mesmo acesso.

A página verifica o SHA-256 antes de importar o módulo. A ponte fornece apenas a função de confirmação do identificador. O módulo confere a sessão ao ganhar foco, ao voltar à aba e a cada 60 segundos em primeiro plano. Falha de verificação encerra o módulo e pode descartar alterações internas. O rascunho da evolução rápida permanece na sessão ativa. A checagem não recolhe cópias já baixadas. O fluxo legado de Pages ainda distribui o cliente estático.

Na Vercel, a versão conectada fica em [Equipe 027](https://equipe-027.vercel.app/). Para reproduzir a preparação, use Node 24, o mesmo projeto Supabase da equipe e o retorno HTTPS exato da raiz com barra final. Execute `npm run stage:vercel` com E027_PRIVATE_TO=1. O diretório temporário indicado no final contém public, api e vercel.json. Publique apenas esse conjunto com saída public. A função incorpora o cliente de TO validado e exige a sessão em cada solicitação. A implantação é manual e não acompanha os pushes da branch. A origem precisa constar na função username-login. Confira também o retorno de recuperação autorizado no Supabase.

Após `npm run build:mock`, execute `npm run test:private` e `npm run test:auth`. Para o aceite real, confira o acesso por duas contas da equipe em sessões distintas, a expiração, a revogação e a recuperação de senha.

## Receituário e catálogo

O módulo usa a imagem `src/domain/sheet.png` e as coordenadas em `src/domain/sheet.ts`. A comparação com o modelo HTML anterior fica nos testes. Preencha nome e endereço fictícios e pelo menos um par de medicamento e posologia. Os campos usam uma linha cada. Confira as duas vias antes de imprimir ou exportar o PNG. Toda edição anula a conferência. Nos dois modos, as vias aparecem sem marca d’água na tela, na impressão e no arquivo receituario.png. A impressão requer permissão para abrir a janela da folha. Em **Calibrar impressão**, ajuste cada via nos eixos horizontal e vertical em até 3 mm e altere a escala do texto entre 90% e 105%. A posição do fundo permanece fixa. A opção de restaurar retorna aos valores originais.

O módulo TypeScript `src/domain/controlled.ts` lê a edição local de 13/07/2026 na compilação. Mantém a verificação de integridade, filtros, sinônimos, exceções e adendos do legado. A busca não preenche a receita. Confira a vigência na fonte oficial. Os módulos são carregados sob demanda na versão web.

## Verificação

Em `migration/`, com a porta 4173 livre, execute os comandos abaixo. A compilação inclui a verificação de tipos em modo estrito. O Playwright inicia e encerra o servidor da prévia compilada.

```sh
npm run test:legacy
npm run lint
npm run format:check
npm test
npm run build
node --test ../scripts/migration-isolation.test.cjs
npx --no-install playwright install chromium
npm run test:e2e
```

Se já houver um Chromium compatível, dispense a instalação e informe o caminho com `E027_BROWSER=/caminho/para/chromium npm run test:e2e`. Sem essa variável, o teste local procura um executável funcional em `/usr/bin/chromium` e, se indisponível, usa o navegador do Playwright. Em CI usa o navegador do Playwright por padrão.

Para inspecionar manualmente o resultado após a compilação, execute `npm run preview`. A saída local `dist/` inclui os avisos de bibliotecas em `LICENSES.md`, a licença da fonte em `MANROPE-OFL.txt` e a do Tailwind em `TAILWIND-LICENSE.txt`.

## Acesso, simulação e homologação

| Comando em migration                       | Resultado                                                                                    |
| ------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `npm run build`                            | Demonstração em dist. O SDK de autenticação não entra no pacote.                             |
| `npm run build:offline`                    | HTML autônomo em dist-offline/Equipe027-Crescimento.html com fontes e licenças incorporadas. |
| `npm run build:mock` e `npm run test:auth` | SDK real em dist-mock com respostas fictícias do Playwright. Usa porta 4174.                 |
| `npm run build:connected`                  | Aplicação protegida em dist-connected. Exige configuração explícita.                         |

No ambiente autorizado de homologação, copie .env.example para .env.connected.local. Informe o endereço HTTPS do projeto Supabase sem barra final, a chave **publicável** e a URL exata da aplicação com o caminho de hospedagem. Para uma prévia local, use por exemplo `http://127.0.0.1:4175/` e rode `npm run preview -- --mode connected --host 127.0.0.1 --port 4175 --strictPort`. O endereço de retorno deve constar na lista autorizada do provedor para a recuperação. A aplicação bloqueia uma origem ou caminho diferente. Não use chaves de serviço.

O projeto precisa da função username-login do legado. O cliente envia apenas usuário e senha para essa função e verifica a conta confirmada pelo SDK. Links de convite e recuperação usam os fragmentos do contrato atual. Os tokens são retirados da barra antes da navegação. O fluxo não implementa PKCE e rejeita códigos inesperados. Fechar, sair ou recarregar descarta a sessão em memória e os rascunhos. Uma falha de saída bloqueia novos envios. A retirada do acesso local não prova revogação remota.

A demonstração, os testes e a variante conectada são separados em tempo de compilação. Nenhuma delas contém dados reais de pacientes. Não use contas de terceiros para validar o acesso. Os cenários reais de confirmação, recuperação e revogação dependem de homologação em ambiente autorizado.

## Integração contínua

O [fluxo de validação](../.github/workflows/migration.yml) roda em pushes para branches `migration/**`, pull requests e disparos manuais. Usa permissões de leitura e não publica artefatos no Pages. O [fluxo legado](../.github/workflows/quality.yml) mantém sua lista própria de arquivos públicos. A aprovação técnica não comprova equivalência integral, acessibilidade em aparelhos físicos ou homologação profissional.

### Pacote para homologação da demonstração

O fluxo de migração guarda a demonstração por 14 dias após os testes de cada envio bem-sucedido à branch migration/react-typescript. O nome do artefato inclui o SHA da revisão. O fluxo não publica no Pages. Antes de abrir uma prévia, confirme a revisão de origem e execute com Node 24 na raiz do pacote extraído.

```sh
node preview-package.mjs verify
```

O manifesto SHA-256 detecta divergência dos arquivos em relação à cópia de referência. Preserve uma cópia confiável do manifesto fora da pasta servida. Sirva apenas a pasta dist em ambiente de testes, mantendo o HTML sem cache persistente e os assets com hash. Use dados fictícios. Mantenha a versão anterior disponível. Em caso de falha, restaure o diretório anterior inteiro, recarregue e confira o painel e a entrada de exames. Não misture as pastas de duas versões.

Para repetir o ensaio local após o build, execute `node rollback-smoke.mjs /caminho/da/demo-anterior/dist`. O script usa Chromium e um servidor temporário em loopback. Compara as duas revisões e a volta à anterior. O limite local de 512 KiB considera a soma dos tamanhos gzip individuais, incluindo licenças. Os indicadores do navegador vêm de uma sessão sintética curta. A maior duração de interação observada não mede o INP de usuários reais.

Para testar uma cópia extraída com o código de verificação do repositório, defina a variável de ambiente `E027_PACKAGE` com o diretório que contém `dist` e `test-results/preview.json` e execute `npm run test:homolog` em migration com Chromium instalado. Para um build local, execute `npm run build`, `node preview-package.mjs create` e `npm run test:homolog` sem a variável. Preserve o manifesto recebido ao testar pacotes externos.

O servidor temporário aceita conexões em 127.0.0.1 na porta 4175 e serve em /equipe-027/ apenas os bytes verificados em memória. A política de conteúdo bloqueia conexões da aplicação com serviços externos. Os casos cobrem a interface de demonstração e conservam os alertas de acessibilidade inconclusivos para revisão. A autenticação simulada tem suíte própria.

### Homologação do pacote conectado

Com Node 24 e Chromium do Playwright, `npm run test:connected` gera um pacote de teste separado com configuração fictícia. O navegador percorre duas sessões sucessivas em 390 e 1366 px. O teste usa a função Node gerada, cabeçalhos da distribuição e o cliente compilado. Todas as chamadas ao provedor são simuladas. A comparação visual cobre a igualdade do painel inicial e do PNG para a mesma amostra em contas diferentes, dentro da mesma execução. Um defeito comum às duas sessões ainda pode passar.

Após `npm run stage:vercel`, mantenha o diretório indicado na última linha. A partir de migration, com as mesmas variáveis públicas, execute `npm run verify:deployment -- DIRETORIO_GERADO`. Esse comando confere os arquivos servidos, cabeçalhos, resposta sem sessão, ausência do caminho estático de TO e preflight de login. Não envia senhas e não valida o recebimento de e-mail. Não envie o diretório de preparação ao Pages nem como artefato público do CI, pois ele inclui a função com o pacote incorporado.

### Troca de versão e recuperação

1. Antes da troca, confira no painel Vercel do projeto equipe-027 o domínio, a implantação ativa e a anterior. Guarde os dois identificadores no registro da operação. Use o resultado de uma execução bem-sucedida do GitHub Actions na mesma revisão.
2. Confirme que não há atendimento em curso antes de pedir recarga. Rascunhos são temporários. Nunca transfira um token, senha ou conteúdo clínico para o registro de testes.
3. Se houver falha no login, entrega indevida do módulo, mistura de dados entre sessões ou regressão de impressão, interrompa a liberação. Restaure a implantação anterior validada do mesmo projeto. Confira a associação do domínio e repita a verificação com o pacote correspondente.
4. A reversão da Vercel não desfaz alterações de Auth, redirecionamentos ou banco. Mantenha a origem do Pages autorizada até o aceite e a transição formal. O endereço secundário permite ensaiar a troca de versões, mas não substitui a autenticação no domínio canônico.
