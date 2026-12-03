# Guia de montagem local do Projeto-TO dentro do Equipe-027

**Finalidade:** preparar o ambiente local de testes da interface integrada, sem publicar o código privado, dados clínicos, credenciais ou prontuários.

**Estado:** uso por desenvolvedores; não representa homologação ou autorização institucional.

## Pré-requisitos

- Checkouts dos dois projetos no computador, com Node.js e npm instalados.
- Checkout privado do Projeto-TO fora da árvore do Equipe-027, com as dependências instaladas e a revisão da integração em um commit limpo.
- Equipe-027 na branch de integração.
- Git disponível no PATH ou pelo GitHub Desktop.
- Usar exclusivamente dados fictícios de testes.

## Preparar

Dentro da pasta do Equipe-027:

```powershell
npm ci
npm run check
npm run stage:to
npm run verify:to
```

A rotina `stage:to` busca por padrão um checkout privado irmão chamado `projeto-to-integration`. Se o projeto estiver em outro local, aponte o diretório:

```powershell
$env:PROJETO_TO_DIR = "C:\caminho\para\projeto-to"
npm run stage:to
```

Para usar outro executável Git local, opcionalmente defina `E027_GIT_BIN`.

O comando compila a origem privada, verifica o cliente estático e grava dois arquivos em `ot-embedded/`. O manifesto `bundle-manifest.json` identifica o commit de origem e registra o tamanho e o SHA-256 de `projeto-to-embedded.js`. O Git permite rastrear esses dois arquivos na pasta. A rotina rejeita outros arquivos rastreados ali.

Ao integrar uma revisão nova, atualize a versão da URL do módulo em `occupational-portal.js` com os primeiros 12 caracteres do commit registrado no manifesto. Atualize o sufixo de cache desse carregador em `index.html`, preservando a versão numérica do projeto. Execute `npm test` para conferir também a correspondência entre o carregador e o manifesto. O fluxo de publicação está descrito em [Publicação no GitHub Pages](PUBLICACAO-GITHUB-PAGES.md).

### Verificação sem copiar

```powershell
node prepare-private-to.cjs --verify-only
```

Essa opção exige um build privado já existente e apenas confere os pré-requisitos e o pacote, sem alterá-lo.

## Visualização

Para inspecionar a aba integrada, sirva o Equipe-027 localmente, restrito ao loopback:

```powershell
py -m http.server 8766 --bind 127.0.0.1
```

Acesse `http://127.0.0.1:8766/`. O login real deve ser feito **somente por meio do Equipe-027** e usando um ambiente de teste institucional autorizado. A página de Terapia Ocupacional deverá abrir a home original do Projeto-TO, com botão **Entrar**, ferramentas temporárias sem cadastro nem banco clínico, e a alternativa **Evolução rápida**.

A conexão a uma conta real não foi validada neste ciclo. Não use credenciais ou dados reais até a conclusão da revisão de privacidade.

## Guardas de segurança

1. Restrinja o conteúdo distribuído de `ot-embedded/` ao JavaScript compilado e ao manifesto verificado. O código-fonte, os mapas de origem e as credenciais pertencem ao ambiente privado. O cliente distribuído no Pages é publicamente legível.
2. **Não compartilhar a pasta de desenvolvimento em rede pública**; usar `127.0.0.1`.
3. O Projeto-TO não recebe o cliente Supabase nem tokens do E027; o shell confirma apenas a conta profissional. O texto da evolução permanece na memória do componente.
4. O histórico de pacientes do backend antigo não é alterado por este comando. A retenção e desativação desse serviço exigem avaliação separada.
5. Impressão ou salvar como PDF são ações explícitas do profissional e transferem a responsabilidade de guarda para o destino escolhido.

## Critérios para homologação futura

- Ambiente privado realmente integrado à autenticação do Equipe-027.
- Teste E2E com conta de homologação e permissões adequadas, sem dados pessoais reais.
- Testes de acessibilidade com teclado, leitor de tela e dispositivos físicos.
- Revisão das licenças e versões dos instrumentos.
- Auditoria de CSP/headers implantados, backups, serviços e dados legados.
- Aprovação clínica e institucional documentada.

**Não publicar como pronto para uso clínico até que esses critérios sejam atendidos.**
