# Equipe 027

Editor multiprofissional em React e TypeScript. O [acesso individual da equipe](https://equipe-027.vercel.app/) identifica a versão conectada como **TCR - pesquisa em desenvolvimento**. O editor prepara rascunhos temporários. Revise o texto, confira o paciente e salve no prontuário oficial antes de selecionar **Novo atendimento**. Use apenas dados fictícios em testes e capturas.

O [ROADMAP.md](ROADMAP.md) reúne o estado do desenvolvimento, as prioridades, os critérios de aceite e a continuidade do TCR. Consulte o [guia de execução](migration/README.md) para configuração, testes e implantação.

## Executar localmente

Na branch `migration/react-typescript`, use a versão de Node indicada em `migration/package.json`.

```sh
cd migration
npm ci --ignore-scripts
npm run dev
```

A interface em migração está em `migration/`. A raiz mantém o cliente anterior usado para comparar textos, regras e comportamento. O [manual anterior](https://github.com/danvdss/equipe-027/blob/1a5b2430ea17c860ff16afc8fb5412dcf5a3103a/README.md) documenta as versões históricas. A [publicação via Pages](docs/PUBLICACAO-GITHUB-PAGES.md) pertence ao cliente anterior.

## Documentação de apoio

- [Acesso](ACCESS.md) e [segurança da migração](docs/migration-security.md)
- [Homologação do cliente anterior](HOMOLOGACAO.md) e [base de comparação](docs/migration-baseline.md)
- [Crescimento](CRESCIMENTO.md) e [avisos de terceiros](THIRD-PARTY-NOTICES.md)
