# Fase 2 — inventário inicial e corpus documental

Evidência subordinada ao ROADMAP.md, iniciada em 01/12/2026. A revisão profissional e a cobertura integral permanecem abertas.

## Inventário estático

O script scripts/inventory-text-candidates.cjs indexa literais, fragmentos de template, texto JSX, nós de texto/atributos HTML e valores textuais estruturados de dados locais. Usa AST TypeScript e JSDOM, sem executar o código ou consultar o banco. Registra posições e escopo de origem, candidatos a condição, categoria heurística e espaços para saída esperada, revisão e teste.

Resultado: 83 arquivos, 13.012 candidatos, dos quais 9.663 do host e 3.349 da origem privada do TO, incluindo candidatos técnicos que podem não aparecer na interface. São candidatos, não 13.012 textos visíveis distintos. A classificação não é exaustiva nem representa conclusão da revisão. A origem do TO corresponde ao manifesto 98c96dc40a86; o índice privado completo fica local no ZORD, separado do repositório público. Não se exportam literais da origem privada nem itens de instrumentos protegidos.

- candidate-index-host.tsv: índice público de origem e rastreabilidade, sem literal; "—" significa informação ainda não preenchida.
- inventory-summary.json: contagens, hashes normalizados dos arquivos públicos e hash do índice completo, sem símbolos internos privados.
- O índice completo foi gerado duas vezes com SHA-256 idêntico antes da alteração de formato da exportação TSV. O script reproduz ambos os formatos com a origem privada autorizada na revisão do manifesto.

Reprodução a partir da raiz: definir E027_GIT e E027_TS (caminhos para Git e TypeScript instalado na origem autorizada), executar node scripts/inventory-text-candidates.cjs --to-source=../projeto-to-source --out=<diretorio-novo>. O inventário final local foi preservado em evidencias-fase-2-20261201-v2, no diretório de integração do ZORD. Os nomes de campos/escopos indicam candidatos estáticos; texto derivado, condições combinadas, acessibilidade, CSS, exportação, impressão, catálogo e estados dinâmicos exigem cobertura adicional.

## Matriz inicial de variantes e evidências

| Módulo ou área | Origem principal | Evidência nesta sessão | Pendência |
|---|---|---|---|
| Login e navegação | auth.js, app.js, design.css | Feedback semântico, regressão de acesso e navegação | Revisar todos os rótulos e estados |
| Geral, HAS, DM e HAS+DM | notes.js, care.js, app.js | 4 golden tests, relatos e medidas preservados | Variantes completas, conflitos e revisão profissional |
| Exames | app.js, lab-details.js, quickexam.js, care.js | 2 golden tests, solicitação distinta de avaliação; testes dos 91 exames e QuickExam | Repetições, datas, unidades e todos os laudos |
| Renovação | renewal.js, care.js | 1 golden test; local explícito e pedido sem prescrição presumida | Todas as decisões por medicamento |
| Pré-natal | prenatal.js, notes.js | 1 golden test de relato | Datação, trimestres e demais variantes |
| Puericultura | app.js (ChildCare), growth.js | 1 golden test; data do resultado rotulada corretamente | Curvas, triagens e marcos |
| Citopatológico/DNA-HPV | app.js (Cervical) | 1 golden test de autocoleta recebida | Demais modalidades e situações |
| DIU e Implanon | diu.js, implante.js, care.js | 2 golden tests de abertura; regressão de finalidade | Procedimentos, interrupções e todos os condicionais |
| TO rápido | app.js (Occupational) | 1 golden test de relato/intervenção/resposta | SOAP, ausência, instrumentos e demais modalidades |
| Projeto-TO incorporado | origem privada 98c96dc40a86 | Inventário estático de candidatos e integridade do bundle | Corpus específico por modalidade ambulatorial/hospitalar; revisão na origem |
| Receituário e controlados | receituario.html, rx-workflow.js, controlados.js e dados locais | Inventário estático e regressão de navegação | Corpus de impressão/exportação e textos normativos |

## Corpus inicial

corpus-inicial.json contém 13 cenários fictícios de prévia documental, com entradas, saídas esperadas exatas e afirmações proibidas. quality.test.cjs executa cada cenário em DOM isolado, tanto na prévia quanto na composição final. Para DIU-001, informar somente a modalidade gera uma abertura na prévia e uma mensagem de preenchimento obrigatório na composição final. Nos outros 12 casos, a saída final deve coincidir integralmente com o texto esperado. A cobertura é técnica e limitada aos cenários listados. Valores zero foram usados deliberadamente como casos-limite documentais, não como achados reais ou recomendações. Não congelar a redação como definitiva: alterações futuras devem revisar o gabarito explicitamente, com justificativa e teste.

O GUIA-REDACAO.md é a primeira referência editorial técnica. A conclusão do catálogo textual, revisão por módulo, corpus integral e validação profissional continuam pendentes.
