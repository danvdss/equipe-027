# Evidências de revisão de 13/12/2026

## Comparação de carregamento no ZORD

Três pares de execuções alternadas do script scripts/repeat-http-measure.cjs em Brave com Chromium 159.0.8154.59, HTTP local sem cache, dados fictícios, 16 rotas, duas larguras. Valores de tempo são medianas por largura. A base é c70dc4b e a revisão é 48ff76a. O ensaio usa os arquivos do repositório antes da compactação de publicação.

| Medição | Base 1440 | Revisão 1440 | Base 390 | Revisão 390 |
|---|---:|---:|---:|---:|
| Corpos gzip no login, bytes | 258438 | 249890 | 258438 | 249890 |
| LCP do login, ms | 1748 | 1456 | 428 | 256 |
| Entrada em Puericultura, ms | 142 | 132 | 167 | 130 |
| Tarefas longas na jornada | 7 | 5 | 6 | 2 |
| Maior interação amostrada, ms | 80 | 56 | 128 | 104 |

A consulta à tabela de crescimento passou a transferir 9353 bytes gzip na abertura de Puericultura. A economia inicial foi de 8548 bytes. Há custo adicional para quem percorre todas as rotas. As observações são sintéticas e sofreram influência de outras tarefas do computador. A interação máxima e a soma dos deslocamentos de layout do ensaio não substituem INP e CLS de campo.

O teste de zoom confirmou edição, Escape, seleção por teclado e prévia com fator 2. O ensaio de falha interrompe a primeira transferência, tenta novamente e troca de tela enquanto a resposta está pendente. O texto preenchido precisa sobreviver. As verificações de contraste que o axe classificou como inconclusivas exigem conferência manual.

## Sessão, permissões e catálogo

| Prioridade | Evidência | Tratamento e limite |
|---|---|---|
| P0 | O provedor encerra a sessão antes de uma resposta assíncrona de login ou da identificação para TO. | A geração da sessão invalida resultados anteriores. Testes negativos com saída e positivo com novo acesso. |
| P0 | Encerramento na tela de redefinição. | O formulário perde validade e volta ao acesso. Testado com provedor simulado. |
| P1 | Consulta administrativa somente de leitura ao Supabase. | Função username-login ativa, versão 5. Nenhuma tabela comum ou particionada no esquema public. Isso não comprova isolamento em outras estruturas nem valida as regras internas da função. |
| P1 | O verificador de segurança apontou proteção contra senhas vazadas desativada. | Avaliar disponibilidade no plano e ativação com a administração. Não houve alteração de contas, plano, configurações ou chaves. |
| P1 | Base local da RDC 1.036/2026, de 9 de julho de 2026, indicada como versão vigente na página oficial consultada. | Testados data divergente, distribuição por lista, adendo ausente e origem de link inesperada. A base é recusada antes da exibição. A conferência documental não valida cada regra de prescrição ou exceção. |

As verificações de saúde e desempenho do serviço não retornaram apontamentos na consulta. Os testes de saída HTTP 204 e 503 usaram respostas locais. Ficam pendentes revisão dos controles de autenticação do servidor, autorizações institucionais e homologação profissional. Nenhum texto clínico real foi usado nos testes.

## Publicação

O manifesto scripts/css-release.json liga cada fonte ao respectivo CSS compactado. Para atualizar estilos, copiar os nove CSS para uma pasta temporária vazia, executar node scripts/compact-css.cjs PASTA --write-manifest com PostCSS 8.5.35 disponível, revisar as alterações e repetir a comparação do fluxo de integração em uma nova cópia. Após publicar a versão na main, executar npm run smoke:pages na revisão correspondente.

## Fontes consultadas

- [Anvisa. Lista de substâncias sujeitas a controle especial](https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/controlados/lista-substancias). Consulta em 13 dez. 2026.
- [Supabase. Password security](https://supabase.com/docs/guides/auth/password-security). Consulta em 13 dez. 2026.
