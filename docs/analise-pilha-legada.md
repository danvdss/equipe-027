# Pilha legada (#5, #7–#20) × migração React (#21–#42)

Análise somente leitura da Marcy, 29/12/2026. Ponta React: PR #42,
`codex/027-react-v001`, `bf47f9b`. Ponta legada: PR #20, `2942fff`.
Nenhuma PR foi fechada; recomendação é para o Dan decidir com a posição do
Codex.

## Topologia

- #5 e #7–#20 existem, abertas em draft, encadeadas (#5 → #7 → … → #20);
  fechar a #5 sem tratar as demais quebra a base da #7. #6 é React.
- Etapas legadas 11 (condutas) e 14 (TCR contínuo) não têm PR — pendências
  de decisão no `GUIA.md` da #7.
- #29 já mergeada: legado não é mais acesso público; arquivar arrisca perda
  de comportamento/decisão, não de produção. Branches/SHAs preservam código.

## Tabela-resumo

| PR | Tema | Absorvido pelo React? | Recomendação |
|---|---|---|---|
| #5 | Privacidade em aparelhos compartilhados | Parcial — conectado mais forte; demo e chave v1 com lacunas | **Absorver lacunas**, depois arquivar |
| #7 | `GUIA.md`: operação, inventário, pendências | Parcial — inventário/pendências não | **Absorver docs**, depois arquivar |
| #8 | Limpar busca vazia | Não | **Absorver** (item pequeno) |
| #9 | Tokens CSS Viva | Sim, em espírito | Arquivar |
| #10 | Acesso mobile | Sim, majoritário | Arquivar |
| #11 | Painel por tarefa | Sim/parcial, React superior | Arquivar |
| #12 | Navegação/foco | Sim/parcial | Arquivar |
| #13 | Revisão ao alcance (barra mobile) | Parcial | Arquivar, conferir no aceite mobile |
| #14 | Cópia manual no editor | Sim | Arquivar |
| #15 | Feedback no diálogo | Sim/parcial | Arquivar |
| #16 | Linguagem de revisão | Sim/parcial | Arquivar |
| #17 | Preferências visuais persistidas | Não/parcial — React é só-sessão | Absorver só se Dan quiser persistência |
| #18 | Modelos temporários | Parcial forte | **Absorver lacunas** com a #5 |
| #19 | Simulação isolada + métricas | Parcial — roteiro sim, instrumento não | **Manter** até decisão do TCR |
| #20 | Verificação integrada/mobile | Parcial, maioria sim | **Absorver itens pontuais**, depois arquivar |

Resumo: nenhuma legada deve ser mergeada como está. 8 arquiváveis já
(#9–#16, com ressalvas), 6 com lacunas a absorver (#5, #7, #8, #17, #18,
#20), 1 aberta até decisão acadêmica (#19).

## Achados principais

- **#5/#18 (privacidade):** no conectado, React é mais restritivo (modelos
  só em memória da sessão). Lacunas: na **demonstração**, modelos persistem
  em `localStorage` (`equipe027.ui.templates.v2`) sem botão de excluir, sem
  trava entre abas e com aviso mais fraco; e a chave legada **v1** não é
  lida, migrada nem apagada — resíduo invisível e inexcluível em aparelhos
  compartilhados. Absorver: exclusão+aviso na demo ou parar de persistir;
  limpeza/migração da v1; arquivar auditoria de permissões.
- **#7:** `GUIA.md` traz inventário de preservação e pendências do Dan sem
  equivalente confirmado no React. Absorver conteúdo decisório.
- **#8:** falta botão "Limpar busca e ver todos" no vazio de
  `ModuleSearch.tsx`. Item pequeno com teste de foco.
- **#17:** tema/favoritos persistidos no legado; React só-sessão (privacidade
  > conveniência), sem decisão registrada. Resíduos legados órfãos no
  aparelho, como a v1.
- **#19:** único instrumento de medição (isolamento, cronômetro, exportação
  mínima); React tem roteiro maior (`PracticeGuide`) sem instrumento. Manter
  até desenho do TCR.
- **#20:** registro de verificação/pendências e itens pontuais (exportação
  da simulação, trava ao acrescentar seções, rótulo "Novo") não absorvidos.

## Antes de fechar qualquer uma

1. Confirmar resíduos `templates.v1`, `ui.favorites`, `ui.theme` nos
   aparelhos da equipe e decidir limpeza — único risco de privacidade vivo.
2. Equivalências visuais (#9, #10, #11, #13) só com captura lado a lado.
3. Teste e2e do foco assíncrono (#12) no React.
4. Registrar decisões: preferências só-sessão (#17), instrumento (#19).
5. Ao arquivar: manter branches ou registrar SHAs (#5 `096a61e`, #7
   `5f496c8`, #20 `2942fff`); fechar na ordem inversa (#20 → #5).
