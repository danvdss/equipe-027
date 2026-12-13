# Fase 2 — inventário inicial e corpus documental

Evidência subordinada ao ROADMAP.md, iniciada em 01/12/2026. A revisão profissional e a cobertura integral permanecem abertas.

## Inventário estático

O script scripts/inventory-text-candidates.cjs indexa literais, fragmentos de template, texto JSX, nós de texto/atributos HTML e valores textuais estruturados de dados locais. Usa AST TypeScript e JSDOM, sem executar o código ou consultar o banco. Registra posições e escopo de origem, candidatos a condição, categoria heurística e espaços para saída esperada, revisão e teste.

Em 13/12/2026, o inventário cobriu 84 arquivos e 13.876 candidatos, dos quais 10.522 do host e 3.354 da origem privada do TO, incluindo candidatos técnicos que podem não aparecer na interface. São candidatos, não 13.876 textos visíveis distintos. A classificação não é exaustiva nem representa conclusão da revisão. A origem do TO no inventário de 01/12/2026 corresponde ao manifesto 98c96dc40a86; o índice privado completo fica local no ZORD, separado do repositório público. Não se exportam literais da origem privada nem itens de instrumentos protegidos.

- candidate-index-host.tsv: índice público de origem e rastreabilidade, sem literal; "—" significa informação ainda não preenchida.
- inventory-summary.json: contagens, hashes normalizados dos arquivos públicos e hash do índice completo, sem símbolos internos privados.
- O índice completo foi gerado duas vezes com SHA-256 idêntico em 13/12/2026, inclusive na exportação TSV do host. O script reproduz ambos os formatos com a origem privada autorizada na revisão do manifesto.

Reprodução a partir da raiz: definir E027_GIT e E027_TS (caminhos para Git e TypeScript instalado na origem autorizada), executar node scripts/inventory-text-candidates.cjs --to-source=../projeto-to-source --out=<diretorio-novo>. O inventário final local foi preservado em evidencias-fase-2-20261201-v2, no diretório de integração do ZORD. Os nomes de campos/escopos indicam candidatos estáticos; texto derivado, condições combinadas, acessibilidade, CSS, exportação, impressão, catálogo e estados dinâmicos exigem cobertura adicional.

## Matriz inicial de variantes e evidências

| Módulo ou área | Origem principal | Evidência nesta sessão | Pendência |
|---|---|---|---|
| Login e navegação | auth.js, app.js, design.css | Feedback semântico, regressão de acesso e navegação | Revisar todos os rótulos e estados |
| Geral, HAS, DM e HAS+DM | notes.js, care.js, app.js | 8 cenários com prévia e composição final, relatos e medidas preservados | Variantes completas, conflitos e revisão profissional |
| Exames | app.js, lab-details.js, quickexam.js, care.js | 2 golden tests, solicitação distinta de avaliação; testes dos 91 exames e QuickExam | Repetições, datas, unidades e todos os laudos |
| Renovação | renewal.js, care.js | 1 golden test; local explícito e pedido sem prescrição presumida | Todas as decisões por medicamento |
| Pré-natal | prenatal.js, notes.js | 1 golden test de relato | Datação, trimestres e demais variantes |
| Puericultura | app.js (ChildCare), growth.js | 1 golden test; data do resultado rotulada corretamente | Curvas, triagens e marcos |
| Citopatológico/DNA-HPV | app.js (Cervical) | 1 golden test de autocoleta recebida | Demais modalidades e situações |
| DIU e Implanon | diu.js, implante.js, care.js | 2 golden tests de abertura; regressão de finalidade | Procedimentos, interrupções e todos os condicionais |
| TO rápido | app.js (Occupational) | 1 golden test de relato/intervenção/resposta | SOAP, ausência, instrumentos e demais modalidades |
| Projeto-TO incorporado | Origem privada identificada no manifesto de cada pacote | Prévia, cópia e PDF no ambulatório, nos cinco setores hospitalares e na ausência. Retorno ao rascunho e edição SOAP | Ampliar as combinações de modalidades e obter revisão profissional |
| Receituário e controlados | receituario.html, rx-workflow.js, controlados.js e dados locais | Duas vias no PDF e no PNG, calibração, cancelamento e navegação no catálogo | Impressora física, outras calibrações e revisão dos textos normativos |

## Corpus inicial

corpus-inicial.json contém 26 cenários fictícios de prévia documental, com entradas, saídas esperadas exatas e afirmações proibidas. quality.test.cjs executa cada cenário em DOM isolado, tanto na prévia quanto na composição final. Para DIU-001, informar somente a modalidade gera uma abertura na prévia e uma mensagem de preenchimento obrigatório na composição final. Em LAB-AVA-002, a prévia conserva o resultado sem data e a composição final pede a data. Nos outros 24 casos, a saída final deve coincidir integralmente com o texto esperado. A cobertura é técnica e limitada aos cenários listados. Valores zero foram usados deliberadamente como casos-limite documentais, não como achados reais ou recomendações. Não congelar a redação como definitiva: alterações futuras devem revisar o gabarito explicitamente, com justificativa e teste.

O GUIA-REDACAO.md é a primeira referência editorial técnica. A conclusão do catálogo textual, revisão por módulo, corpus integral e validação profissional continuam pendentes.


## Fidelidade da saída documental em 03/12/2026

| Cenário fictício | O que o teste confere |
|---|---|
| Ambulatório de TO | Relato, intervenção e plano em narrativa e SOAP. Uma edição manual da intervenção permanece na cópia e no PDF quando o campo de origem muda. |
| UTI | O zero de RASS e as temperaturas de 36,4 e 36,5 °C ficam ligados ao momento informado. A troca para ambulatório oculta esses dados. Voltar ao hospital recupera o rascunho. |
| Eixo Crítico | A frase digitada sobre comunicação e o pedido de interromper a atividade aparecem em seus respectivos trechos. |
| Pediatria | O relato familiar e o apoio observado durante o desenho têm atribuições distintas. |
| Clínica Cirúrgica e Clínica Médica | O primeiro cenário traz uma meta e um seguimento. O segundo descreve a pista verbal durante uma tarefa de higiene e a pausa solicitada. |
| Ausência | A ocorrência opcional usa rascunho próprio. A prévia, a cópia e o PDF exibem a modalidade, a data, o contexto e o texto informado. |
| Editor do Equipe 027 | A prévia e os bytes do TXT coincidem com o texto manual, inclusive acentos, sinais literais e linha vazia. A extração do PDF verifica cada uma das 120 linhas em ordem. Um segundo PDF contém apenas a nova revisão. |
| Receituário | A extração por coordenadas verifica os campos preenchidos em cada metade de uma folha A4 paisagem. Dois downloads PNG são comparados por região para confirmar a renderização dos campos nas duas vias. A conferência inclui um item na última posição, sobreposição na mesma linha, campo fora da via e cancelamento da impressão. |

O [gabarito de TO](corpus-to-incorporado.json) registra entradas e textos esperados. O [teste de navegador](../../../tests/document-fidelity-browser.cjs) usa o cliente compilado, identidade fictícia e recursos locais. A prévia e a cópia são comparadas literalmente. Nas notas de TO em PDF, os espaços e quebras de linha tipográficos são normalizados antes da comparação. No receituário, a extração textual usa o PDF. A comparação do PNG mede diferenças de pixels nas regiões preenchidas.

Para reproduzir a partir da raiz do Equipe 027, execute `node tests/document-fidelity-browser.cjs` com Chromium em `E027_BROWSER`, Playwright Core disponível ao Node e `pdftotext` do Poppler no PATH ou em `E027_PDFTOTEXT`. A verificação da publicação com `npm run smoke:pages` inclui a entrada, o receituário, suas dependências e o pacote de TO com o hash dos bytes publicados.
