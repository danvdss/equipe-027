# EQUIPE 027

O [Equipe 027 está na Vercel](https://equipe-027.vercel.app/). O [GitHub Pages](https://danvdss.github.io/equipe-027/) serve somente o aviso de mudança. O cliente anterior permanece neste repositório para testes e comparação. As informações de publicação a seguir são históricas.

> **Situação em 18/11/2026:** versão técnica publicada, **homologação institucional pendente**. A entrada atual usa Supabase Auth por usuário e senha; as descrições de credencial compartilhada local abaixo são históricas e não representam o código atual. Consulte [ACCESS.md](ACCESS.md) e [ROADMAP.md](ROADMAP.md) antes do uso assistencial.

**Versão técnica atual: 2026.11.23.** Consulte [ROADMAP.md](ROADMAP.md), planejamento único oficial de desenvolvimento, qualidade e TCR. Editor único, revisão opcional e gráficos inicialmente minimizados. Consulte [REVISAO-2026-10.md](REVISAO-2026-10.md) para mudanças, testes e limites. As seções datadas abaixo registram o histórico e podem descrever comportamentos substituídos.

Ferramenta estática para apoiar registros clínicos multiprofissionais, registros LAB e preencher o receituário de Lagarto/SE.

## Recursos
- [QuickExam](docs/tcr/quickexam/README.md) para registrar exames pelo teclado e revisar a evolução.
- Evolução geral, hipertensão, diabetes, HAS + DM e pré-natal.
- Cálculo da idade gestacional por DUM ou USG.
- Texto editável e cópia para o sistema oficial.
- Receituário em duas vias, impressão e exportação PNG.
- Terapia Ocupacional: contexto hospitalar com escolha entre UTI, Eixo Crítico, Pediatria, Clínica Médica e Clínica Cirúrgica; Katz/MIF conforme o setor; registro de sinais vitais antes e depois da intervenção (FC, FR, SpO₂, PA e temperatura). O texto produzido segue uma evolução clínica narrativa, com parágrafos articulados conforme os exemplos de UTI e Eixo Crítico, preservando fatos informados e a ordem do atendimento. O módulo não infere diagnósticos nem substitui revisão clínica.

## Uso
Abra `index.html` por um servidor HTTP local ou pelo GitHub Pages. O acesso usa nome de usuário e senha validados pelo Supabase Auth através de uma função no servidor.

Os dados preenchidos ficam somente na memória da página e são apagados ao sair ou recarregar. O Supabase é usado exclusivamente para autenticação; os formulários clínicos não são enviados ao banco. Textos e arquivos exportados devem ser revisados pelo profissional.

## Publicação no GitHub Pages
A publicação deve usar GitHub Actions. O fluxo `.github/workflows/quality.yml` verifica sintaxe e executa os testes antes de preparar o artefato e publicar. Em Settings → Pages, selecione GitHub Actions. Todos os recursos usam caminhos relativos.

## Evidências e governança atuais

- [ROADMAP.md](ROADMAP.md): planejamento único.
- [Inventário técnico](docs/tcr/INVENTARIO-TECNICO.md) e [baseline de desempenho](docs/tcr/BASELINE-DESEMPENHO.md): evidências de engenharia.
- [Auditoria complementar](docs/tcr/AUDITORIA-COMPLEMENTAR.md): dependências, histórico, direitos e riscos residuais.
- [Avisos de terceiros](THIRD-PARTY-NOTICES.md): licenças das dependências distribuídas; não atribuem licença ao código próprio.
- ETAPA-01 a ETAPA-06, AUDITORIA-TEXTOS, CRESCIMENTO, REVISAO-2026-10 e HOMOLOGACAO são documentos históricos. ACCESS mantém os limites operacionais; aprovação institucional continua pendente.

## Estrutura
- `index.html`, `style.css`: interface principal.
- `app.js`, `notes.js`, `prenatal.js`: formulários, modelos e cálculos.
- `receituario.html`: modelo de receituário integrado.
- `controlados.html`, `controlados.js`, `controlados.css`, `controlados-dados.json`: catálogo normativo integrado à navegação, sem recarregar a página clínica.
- `docs/tcr/INVENTARIO-TECNICO.md` e `docs/tcr/ESCOPO-E-REQUISITOS.md`: evidências técnicas e proposta de escopo, subordinadas ao ROADMAP.md.
- `html2canvas.min.js`: exportação PNG; licença original incluída no arquivo.

Não envie preenchimentos clínicos nem dados de pacientes ao repositório.

## Solicitação de Implanon

A aba Implanon reúne história menstrual e obstétrica, contracepção, avaliação de possibilidade de gestação, antecedentes, medicamentos, testes rápidos, orientações, consentimento, avaliação de vulnerabilidade e situação da solicitação. A evolução usa apenas os dados informados e não registra inserção nem decide elegibilidade. Pontuação de vulnerabilidade é transcrita com identificação do instrumento local; não há cálculo ou corte presumido.

Referências consultadas em 23/09/2026: Manual do Ministério da Saúde para inserção do implante subdérmico (versão preliminar 2025, disponível na ESPPE) e Nota Técnica Conjunta 419/2025. Links no formulário. Confirmar protocolo municipal vigente.


## Versão 2026.09.24.1

Proteção de edição manual, cópia desatualizada, limpeza reversível na sessão, novo atendimento, validação compartilhada e formulários recolhíveis. Dados clínicos não são persistidos. A validação da redação e dos protocolos pela instituição permanece pendente; não há responsável clínico designado no projeto.

Execute `npm test` para testar modelos e interações em DOM simulado. Testes em aparelhos físicos e impressão real precisam de validação local.

## Revisão 2026.09.24.1

- Confirmação ao limpar, sair e iniciar novo atendimento; desfazer a última limpeza por sessão.
- Comparação antes de substituir edição manual e confirmação para copiar texto desatualizado.
- Validações documentais compartilhadas, pendências explícitas e estados clínicos mutuamente exclusivos.
- Busca de campos, seções recolhíveis, resumo de preenchimento e alternância formulário/texto em telas pequenas.
- Registro de medicação administrada, etapas de avaliação e renovação, barreiras de adesão e retorno.
- Receituário com revisão das duas vias, proteção contra sobreposição, PNG de 3368 × 2380 px e importação/exportação apenas da calibração.
- `npm ci && npm run check && npm test`: testes de interação em DOM simulado. Não substituem testes em aparelhos reais.
- Consulte `ACCESS.md` para a dependência de autenticação e validação institucional.

## Atalhos e exames · 2026.09.24.2

Atalhos com ícones para SISPEC, Drive da equipe, calculadora cardiovascular da SBC e CKD-EPI 2021 da SBN. Links mantidos conforme fornecidos, em nova aba. O atalho do Drive abre “Meu Drive” da conta conectada; não aponta para uma pasta compartilhada específica.

EPF: resultado informado, método, amostras, Giardia duodenalis, E. histolytica/dispar, E. coli, Endolimax nana, Iodamoeba bütschlii, Blastocystis spp. e outros achados. EAS: características físicas, fita reagente e sedimento. Datas específicas opcionais, preservação de unidades, campos inicialmente vazios e bloqueio de resultado negativo com organismos presentes. A transcrição não gera diagnóstico nem recomenda tratamento.

Referências para estrutura e nomenclatura consultadas em 24/09/2026:
- Ministério da Saúde: https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/g/giardiase
- CDC DPDx: https://www.cdc.gov/dpdx/amebiasis/index.html
- HC-UFTM, Urina Tipo 1 / Urinálise, versão 3: https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sudeste/hc-uftm/documentos/procedimentos-e-rotinas-operacionais-padrao/pops/copy_of_POP.HCUFTMUACAP.008UrinaTipo1Urinaliseversao3.pdf

## Autenticação · 2026.09.24.3

E-mail e senha validados pelo Supabase, recuperação de senha, aceite de convite e saída. Tokens apenas em memória, sem localStorage/sessionStorage. A recarga exige novo login e apaga rascunhos. `supabase.min.js` é a distribuição UMD oficial de `@supabase/supabase-js` 2.117.1 (MIT), copiada de node_modules; versão e lockfile fixados. Para atualizar, instalar versão exata, copiar dist/umd/supabase.js e executar testes.

A hospedagem GitHub Pages e os arquivos do repositório continuam públicos. O login não torna os scripts privados. Não há armazenamento remoto de pacientes; qualquer futura API clínica exige autorização no servidor e políticas RLS específicas.

## Acesso compartilhado anterior · 2026.09.24.4 (substituído)

Por solicitação do responsável, foi restaurada a entrada local compartilhada. As credenciais não são exibidas na interface. Os scripts Supabase não são carregados pela página; sua integração anterior permanece no histórico/arquivos para eventual retomada. O projeto e a conta do Supabase não foram excluídos. A hospedagem continua pública e não há autenticação em servidor neste modo.

## Renovação e revisão textual · 2026.09.24.5

A aba Renovação separa medicamentos solicitados e MUC (medicamentos em uso). Cada linha registra nome, concentração/apresentação, quantidade por tomada, unidade, frequência, via e esquema. Atalhos preenchem apenas o nome. Não há sugestão de doses, conversão de unidades ou prescrição automática. Solicitação de avaliação, avaliação realizada e resultado de cada medicamento exigem registro explícito. Alterações de prescrição exigem transcrição do novo esquema. Campos vazios são omitidos da evolução.

Pesquisa em 24/09/2026: portal oficial de Lagarto, lista municipal e registros de estoque indexados (julho/agosto de 2026). Foram encontrados Losartana potássica, Ácido fólico e Pregabalina. Os demais atalhos foram pedidos pela equipe. As páginas detalhadas retornaram erro e **não foi possível confirmar a disponibilidade atual de qualquer item na UBS Dr. Davi Marcos de Lima**; confirmar diretamente com a dispensação local. Nome comercial e formulação não são intercambiados automaticamente.
- https://saude.lagarto.se.gov.br/lista-de-medicamentos
- https://saude.lagarto.se.gov.br/estoque-de-medicamentos?page=6
- https://saude.lagarto.se.gov.br/estoque-de-medicamentos?page=2
- https://saude.lagarto.se.gov.br/unidade-de-atendimento/remume-rename

Revisão de redação: avaliações não preenchidas não geram condutas presumidas; metadados preservam pontos decimais; local do atendimento preserva idade informada; correção de singular/plural da idade gestacional, pontuação e repetições nas orientações e no retorno.

## Prévia em tempo real · 2026.09.27.1

Prévia local atualizada após 180 ms de digitação e imediatamente antes de copiar ou revisar/salvar. Nenhuma chamada externa nem gravação no histórico por tecla. Quando faltam dados exigidos ou existem conflitos, a prévia parcial mostra os campos preenchidos sem produzir uma evolução final válida. Pontos associados são destacados em vermelho e os botões levam aos campos; desmarcar uma opção exige clique explícito. Não há alteração automática de respostas.

Regras documentais: queixa versus ausência de queixa, etapas de avaliação/renovação, gestação e teste registrado, G/P/A, decisão/consentimento e inserção, datas e achados de EPF. As validações existentes continuam ativas. Texto livre editado recebe somente checagens lexicais limitadas, indicadas como possíveis conflitos. Isso não é revisão clínica completa. Edições manuais permanecem separadas da prévia; substituir exige comparação e confirmação. Copiar é bloqueado enquanto houver pontos sinalizados. Em celular/tablet, a prévia recolhível fica visível acima do formulário durante o preenchimento.


## Terapia Ocupacional — 2026.09.27.3

Aba independente com modalidades de atendimento, perfil ocupacional, tarefas e ajuda por contexto, intervenções, texto corrido/SOAP e prévia em tempo real. Mantém edição manual e revisão de conflitos. Campos inativos de ausência não entram no texto. Dados clínicos continuam apenas na memória da sessão.

Permite registrar vários instrumentos (M-CHAT-R/F, COPM, Katz, Lawton e Brody, PEDI-CAT, Perfil Sensorial 2, MoCA e outros), resultados por domínio e origem externa. M-CHAT-R/F valida os escores informados e distingue seguimento pendente, completo e revisão necessária. Não reproduz seus itens ou fluxogramas: publicação eletrônica requer licença dos autores. Fonte verificada: https://www.mchatscreen.com/mchat-rf/ e https://www.mchatscreen.com/mchat-rf/scoring/ (27/09/2026).

Questionários completos não estão habilitados nesta versão. O motor determinístico foi preparado, mas nenhuma licença/versionamento de formulário foi presumida. Katz/Lawton exigem definição e verificação do formulário e direitos; instrumentos comerciais permanecem como registro de aplicação/relatório. Não há inferência diagnóstica nem conversão normativa de escores. Estes limites aparecem na interface.

Validação: testes de integração com dados fictícios, limites do M-CHAT, seguimento, ausência, contexto, troca de abas e preservação manual. Revisão profissional do conteúdo continua necessária antes do registro institucional.


## Autenticação por usuário · 2026.09.27.4

O login local foi removido. O formulário envia usuário e senha à Edge Function `username-login`, que resolve o alias no servidor e submete a senha ao Supabase Auth. Após receber os tokens, o navegador valida a identidade com `getUser`. Falha de rede ou de validação nunca libera a interface. A senha válida é a já cadastrada na conta confirmada do Supabase; a antiga senha local não foi migrada nem inserida em código público. Recuperação continua pelo e-mail da conta. Nenhuma senha da conta foi alterada.

Sessões somente em memória; saída e recarga apagam dados locais. A função usa somente a chave pública/anon, sem privilégios administrativos. Supabase Auth mantém suas próprias políticas de senha e limites de tentativas; o proxy propaga 429. O limite de origem CORS não substitui autenticação. A conta compartilhada não oferece autoria individual. Repositório e interface permanecem públicos, e a versão anterior do login pode continuar no histórico Git. Nenhum dado clínico é enviado ao serviço de autenticação.

A função deve ser implantada com `verify_jwt=false`, pois é o ponto de entrada antes da sessão; a autenticação é feita dentro dela pelo endpoint oficial de senha do Supabase. Não existe emissão própria de JWT, comparação de senha local ou chave de serviço no cliente.

## Editor único · 2026.09.29.1

Substitui o fluxo anterior de prévia e resultado separados. Texto automático e editável no mesmo campo; copiar usa o texto visível e guarda uma cópia no histórico temporário. Alertas vermelhos são sugestões e não bloqueiam cópia. Edição manual é preservada; retomar automático exige confirmação e mantém a versão anterior no histórico. Em falha de composição, os dados aparecem como registro parcial, sem resultados clínicos inferidos. No celular o editor compacto fica no fluxo normal; Ctrl/Cmd+Enter copia. Verificações locais: 37 testes em DOM simulado e sintaxe; aparelhos físicos e impressão real não homologados nesta revisão.


## Visual escuro · 2026.09.29.2
Tema grafite com acentos verde-água, azul e lavanda. Login, navegação, módulos, editor, alertas e controles do receituário seguem a mesma paleta; papel e exportação conservam fundo branco. Ícone próprio de Terapia Ocupacional, movimentos curtos sem bloqueio, respeito a movimento reduzido e campos com contraste para leitura. Sem bibliotecas adicionais ou mudança em autenticação e composição clínica.

## Renovação · 2026.09.29.3
Modelo com solicitação de renovação de receituário, MUC e Conduta. Tipo de uso contínuo/não contínuo por medicamento e escolha explícita entre médico da equipe e médico de outra equipe por ausência. Medicamentos em formato compacto, por exemplo “Sertralina 50 mg, 1 cp à noite”, somente a partir do preenchimento. Renovação e orientações continuam dependentes do registro do profissional; não são presumidas. 39 testes passaram.

## Puericultura · 2026.10.01.1
Aba independente com identificação, nascimento/pré-natal, triagens do pezinho por doença e outras triagens, vacinação por fonte/data, antropometria, alimentação, desenvolvimento, exame físico e conduta/retorno. Campos vazios não geram negativas ou exames normais. Idade cronológica e IMC aritmético calculados, sem classificação nutricional ou diagnóstico. Idade corrigida e curvas/percentis não são calculados. Gráficos registrados apenas mediante escolha explícita; a plataforma não desenha curvas. Alertas documentais opcionais para datas, unidades e respostas conflitantes; edição manual e cópia continuam disponíveis. Dados do exemplo não são pré-preenchidos. Fonte estrutural consultada em 01/10/2026: https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-crianca/caderneta .

### Puericultura: desenvolvimento motor e reflexos (2026.10.01.2)

- 21 marcos organizados nas referências de 2–24 meses de Zubler et al., Pediatrics (2022), tabela 6: https://doi.org/10.1542/peds.2021-052138. Idades de vigilância (maioria ≥75%), não datas exatas de aquisição ou limites diagnósticos. Observação livre de 0–2 meses.
- Janelas OMS (percentis 1–99) identificadas separadamente: https://cdn.who.int/media/docs/default-source/child-growth/child-growth-standards/indicators/motor-development-milestones/mm_windows_table.pdf.
- Oito reflexos: Moro, preensões palmar e plantar, busca, sucção reflexa, marcha automática, RTCA e Galant. Futagi et al., International Journal of Pediatrics (2012), https://doi.org/10.1155/2012/191562, embasa Moro e preensões. Material didático da FCM–Unicamp complementa os demais, explicitamente identificado como fonte acadêmica, não artigo: https://www.fcm.unicamp.br/fcm/neuropediatria-conteudo-didatico/exame-neurologico/reflexos-primitivos.
- Variação em prematuros contextualizada por Olhweiler et al., Arq Neuropsiquiatr (2005): https://www.scielo.br/j/anp/a/nMyVy6WXGgNyrTSFg7cY5cK/?lang=pt. Não extrapola a coorte para prazos individuais.
- Presente/Ausente/Não avaliado são opções mutuamente exclusivas, sem padrão marcado. Fonte e observações por item; somente dados preenchidos entram na evolução. Nenhuma ausência produz diagnóstico ou classificação automática.
- Habilidades adquiridas não têm desaparecimento esperado. Perda registrada gera alerta opcional e não bloqueia cópia. Idade corrigida é informada pelo profissional, não inferida.
- Verificação: 43 testes aprovados e checagem sintática. Referências consultadas em 01/10/2026.

### Citopatológico / DNA-HPV · 2026.10.01.3

Aba de registro da coleta com tipo de exame, finalidade, história menstrual e exame anterior, concordância, inspeção/exame especular, situação da coleta, técnica, amostra, encaminhamento, intercorrências, orientações e retorno. Seleções inicialmente vazias; nenhuma normalidade, realização ou resultado é presumido. A coleta interrompida sem amostra preserva registro de intercorrências. Autocoleta recebida usa início próprio. Campos inativos não entram na evolução e permanecem no rascunho temporário. Alertas são opcionais e não bloqueiam cópia.

Modelo autoral de evolução baseado na requisição do INCA e nas Linhas de Cuidado do Ministério da Saúde, não um texto nacional oficial. Diretrizes de DNA-HPV de 2025 orientam a distinção entre citologia e teste molecular. Sem algoritmo de elegibilidade, periodicidade ou decisão clínica; adequabilidade e resultado dependem do laboratório. Referências consultadas em 01/10/2026:
- https://www.inca.gov.br/publicacoes/formularios/requisicao-de-exame-citopatologico-colo-do-utero
- https://linhasdecuidado.saude.gov.br/portal/cancer-do-colo-do-utero/unidade-de-atencao-primaria/vigilancia-em-saude/tecnica-exame-citopatologico
- https://www.gov.br/saude/pt-br/assuntos/pcdt/r/rastreamento-cancer-do-colo-do-utero/view

47 testes em DOM simulado aprovados; checagem sintática aprovada. Inspeção visual autenticada não realizada nesta revisão.

### Pré-natal: exames por trimestre · 2026.10.08.1

Registros repetíveis no 1º, 2º e 3º trimestres, com situação, datas da coleta e laudo, fonte, resultados e conduta livre. Inclui hemograma, ABO/Rh, glicemia, VDRL com titulação, Coombs indireto, TOTG 75 g (jejum/1 h/2 h), EAS, urocultura com antibiograma, ultrassonografia, toxoplasmose, sorologias, HTLV, eletroforese de hemoglobina, cultura para estreptococo B e outro exame. Testes rápidos de sífilis, HIV, hepatite B e C identificados separadamente das sorologias e do Protege.

Somente dados preenchidos entram na evolução automática; nenhum resultado vem marcado. O trimestre organiza o registro, sem prescrever calendário de exames. Ultrassons documentados aqui não alteram a fonte de datação da gestação. Alertas de datas e incoerências documentais são opcionais e não bloqueiam cópia; diferenças entre VDRL e teste treponêmico não são tratadas como contradição. Sem interpretação diagnóstica automática.

Referências estruturais consultadas em 08/10/2026:
- https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/g/gravidez/exames-e-vacinas
- https://www.gov.br/aids/pt-br/assuntos/transmissao-vertical
- https://portaldeboaspraticas.iff.fiocruz.br/atencao-mulher/principais-questoes-sobre-exames-de-rotina-do-pre-natal/

49 testes em DOM simulado aprovados, incluindo registros repetidos, três medidas do TOTG, restauração do rascunho e alertas opcionais. Checagem sintática aprovada. Inspeção visual autenticada não realizada nesta revisão.

### Design e praticidade · 2026.10.08.2

Navegação com busca de módulos e favoritos (somente os identificadores dos módulos persistem neste dispositivo). Página inicial compacta; paleta grafite/verde-água com superfícies, ícones e botões padronizados. Formulários começam com as duas primeiras seções abertas; demais seções podem ser expandidas e mostram contagem de campos preenchidos. Limpeza separada das ações de copiar e editar.

Editor único expansível com retorno à posição do formulário, Escape para fechar, foco contido e fundo inativo. No celular, acesso pela barra inferior; no computador, largura ajustável nas opções do texto. Alertas opcionais mantidos com acesso ao campo correspondente. Exames de pré-natal têm busca e cartões recolhíveis com data, situação e resumo dos resultados, sem apagar os dados.

Removidas 111 declarações CSS incondicionais sobrescritas por regras equivalentes posteriores. Autenticação e conteúdo clínico preservados. 52 testes passaram, incluindo navegação/favoritos, rascunhos, editor único, Escape e resumo de exames. Visualização local bloqueada pela política do navegador; sem homologação visual autenticada ou em aparelhos físicos nesta revisão.


### Redação e preenchimento · 2026.10.08.3

Aberturas neutras, narrativa por blocos, recuperação documental parcial sem descarte dos blocos válidos, comparação antes de substituir edição manual, exames compactos com fontes/datas, modelos de coleta sem confundir autocoleta, roteiros opcionais e reaproveitamento explícito entre solicitação e MUC. Alertas e cópia continuam opcionais. 60 testes aprovados; sete preenchimentos foram substituídos por uma ativação no cenário simulado de cópia de medicamentos, sem medição de tempo real. Exemplos, auditoria por módulo e limitações em [AUDITORIA-TEXTOS.md](AUDITORIA-TEXTOS.md).

### Gráficos de crescimento · 2026.10.09.1

Painel compacto na puericultura com atualização local em tempo real e expansão dos gráficos de peso, comprimento/altura, IMC e perímetro cefálico por idade e sexo. Referência assistencial do Ministério da Saúde e tabelas numéricas oficiais da OMS. Sem diagnóstico, conversão automática de medidas ou confirmação de preenchimento da caderneta. Fontes, metodologia e limites em [CRESCIMENTO.md](CRESCIMENTO.md).

