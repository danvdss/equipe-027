# Equipe 027 · Prévia React

**Simulação local com dados fictícios.** Esta aplicação é independente do site em uso. A navegação por hash permite abrir e atualizar a rota no servidor estático. O painel e o recorte de avaliação de exames permitem testar a navegação e o preenchimento por teclado. Não há autenticação, integração com o Supabase ou importação dos rascunhos do site. Recarregar ou fechar a aba descarta o estado local. O aceite e as pendências ficam no [roadmap oficial](../ROADMAP.md).

## Ambiente

Use Node.js 24 e npm. Execute na raiz do repositório, mantendo os arquivos do legado disponíveis para comparações, marca e fonte.

```sh
npm ci --ignore-scripts
cd migration
npm ci --ignore-scripts
npm run dev
```

Abra o endereço local exibido pelo Vite. A prévia funciona sem arquivo de ambiente. O prefixo `E027_PUBLIC_` destina-se somente a configuração pública. Nunca use dados clínicos ou segredos em variáveis expostas ao navegador.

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

## Integração contínua

O [fluxo de validação](../.github/workflows/migration.yml) roda em pushes para branches `migration/**`, pull requests e disparos manuais. Usa permissões de leitura e não publica artefatos no Pages. O [fluxo legado](../.github/workflows/quality.yml) mantém sua lista própria de arquivos públicos. A aprovação técnica não comprova equivalência integral, acessibilidade em aparelhos físicos ou homologação profissional.
