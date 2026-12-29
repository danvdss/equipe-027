# Revisão de textos e referências de TO — PR #42 (v0.01)

Revisão somente leitura da Marcy, 29/12/2026. Branch `codex/027-react-v001`,
commit `bf47f9b`, base `c4cde00`. Links checados em 29/12/2026. Correções de
código são do Codex — itens na fila dele em
`docs/coordenacao-marcy-codex.md`.

## O que a #42 mudou (textos/referências)

- M-CHAT-R/F: classificação automática removida por completo; restou
  validação de faixa e "Interpretação automática indisponível."
- Textos de TO: origem/edição/idioma, acesso autorizado, rastreio ≠
  diagnóstico, referência só para consulta.
- Referências: PEDI-CAT e Perfil Sensorial 2 → páginas Pearson (EUA); MoCA →
  `moca-tools/moca-paper-tests`; Puericultura → PubMed (Zubler, Futagi,
  Olhweiler), FCM–Unicamp sem link ("Endereço em revisão"); Siscan → manual
  módulo 2 (INCA, 2021); SBC → SBC Risco.
- Testes novos travam ausência de classificação.

## Links

Ok e fonte certa: M-CHAT-R/F (oficial; licença exigida p/ formato eletrônico
— sustenta suspender classificação), COPM, PEDI-CAT (Pearson EUA, PT-BR
listado), MoCA, Zubler/Futagi/Olhweiler (PubMed conferem), OMS (janelas
batem; leitura integral não foi possível).

Ressalvas:

- **Katz/Lawton:** Caderno de Atenção Básica nº 19 (MS, 2006), PDF inteiro
  sem âncora (Anexos 6/7, p.145/147). Fonte certa, antiga.
- **Perfil Sensorial 2:** página Pearson EUA lista só espanhol além do
  inglês — edição PT-BR **não confirmada**.
- **Siscan:** handle `123456789/11997` **não confirmado abrindo**; e manual
  ≠ formulário de requisição (documento antigo) — título pode prometer o
  formulário.
- **SBC Risco:** site **não verificado diretamente** (falha de leitura);
  fonte certa confirmada pelo anúncio oficial da SBC. Troca substantiva
  (2017 → Diretriz 2025/PREVENT); adequação local pendente.
- **FCM–Unicamp:** sem link, referência não localizável até recuperar.
- **Zubler:** detalhe "Tabela 6" do título não confirmado no PubMed.

## M-CHAT-R/F

Sem classificação automática no essencial; escores e interpretação
profissional preservados. Resíduos de redação:

1. Opção "Dispensada conforme algoritmo" segue no select e entra no texto —
   pressupõe algoritmo no fluxo documental.
2. Opção fixa "arquivo oficial 2018" idem; decidir se permanece.
3. Invalidação que apaga seguimento ao editar campos permanece — confirmar
   se é o desejado.
4. Idade sem conferência 16–30 meses (só >0), sem alerta fora-de-faixa.
5. Rótulo "· M chat" em `instruments.ts` — grafia estranha.

## Instrumentos de TO

Presentes: M-CHAT-R/F, COPM, Katz, Lawton e Brody, PEDI-CAT, Perfil
Sensorial 2, MoCA, Outro. **Sem MIF nem sinais vitais** como instrumento de
TO. Registro genérico sem faixa por instrumento (exceto M-CHAT 0–20 e
percentil 0–100); sem itens de questionário incorporados.

- **Katz:** Caderno 19 classifica **A–G/Outro** (6 funções), não é número
  nem percentil — app aceita qualquer valor/tipo (teste fictício usa Katz
  com percentil). Impedir/alertar incompatível.
- **Lawton:** 9 funções × 1–3, faixa **9–27** não conferida; nome "e Brody"
  não consta no anexo linkado.
- **MoCA:** tetos 30/22/15 por versão não conferidos ("35" passa).
- **PEDI-CAT/Perfil Sensorial 2/COPM:** faixas além do percentil não
  verificadas nem conferidas pelo app.
- Redação geral fiel às fontes; avisos novos adequados.

## Não verificado

Abertura direta de Siscan e SBC Risco, "Tabela 6" do Zubler, tabela OMS
integral, faixas COPM/PEDI-CAT (T/escalonado)/Perfil Sensorial 2.
