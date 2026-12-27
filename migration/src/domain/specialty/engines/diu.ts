import { scalar, selections } from './values'
import type { Values as Data } from '../index'
import { Care } from './care'
import { Narrative } from './narrative'
const val = (d: Data, k: string) => String(d[k] ?? '').trim()
const yn = ['Sim', 'Não', 'Não sabe informar']
const procedure = (d: Data) => d.mode === 'Inserção'
const attempted = (d: Data) =>
  procedure(d) && ['Inserção concluída', 'Tentativa interrompida'].includes(scalar(d, 'outcome'))
const completed = (d: Data) => procedure(d) && d.outcome === 'Inserção concluída'
type Predicate = (data: Data) => boolean
type DiuField = ReturnType<typeof f>
const f = (
  key: string,
  label: string,
  type = 'text',
  options: string[] = [],
  when: Predicate | null = null,
) => ({
  key,
  label,
  type,
  options,
  when,
})
const sel = (k: string, l: string, o: string[], w?: Predicate) => f(k, l, 'select', o, w)
const area = (k: string, l: string, w?: Predicate) => f(k, l, 'textarea', [], w)
const groups: [string, DiuField[], Predicate?][] = [
  [
    'Atendimento',
    [
      sel('mode', 'Tipo de registro', ['Avaliação/solicitação', 'Inserção']),
      f('visitDate', 'Data do atendimento', 'date'),
      sel('reason', 'Motivo do atendimento', ['Avaliação', 'Solicitação', 'Inserção', 'Troca']),
      sel('deviceType', 'Tipo de DIU pretendido / utilizado', [
        'Cobre',
        'Hormonal',
        'Ainda não definido',
      ]),
      area('demand', 'Demanda e motivo da escolha'),
      area('replacement', 'DIU anterior e planejamento da troca', (d) => d.reason === 'Troca'),
    ],
  ],
  [
    'História menstrual e obstétrica',
    [
      f('dum', 'Data da última menstruação (DUM)', 'date'),
      sel('cycle', 'Regularidade menstrual', [
        'Regular',
        'Irregular',
        'Amenorreia',
        'Não sabe informar',
      ]),
      sel('flow', 'Fluxo menstrual referido', [
        'Habitual',
        'Reduzido',
        'Aumentado',
        'Variável',
        'Não sabe informar',
      ]),
      sel('cramps', 'Cólicas menstruais', yn),
      area('menstrualDetails', 'Detalhes da história menstrual'),
      f('g', 'Gestações (G)', 'integer'),
      f('p', 'Partos (P)', 'integer'),
      f('a', 'Abortamentos (A)', 'integer'),
      sel('delivery', 'Vias de parto', ['Vaginal', 'Cesárea', 'Vaginal e cesárea']),
      sel('recentEvent', 'Parto / abortamento recente', ['Não', 'Pós-parto', 'Pós-abortamento']),
      f('eventDate', 'Data do parto / abortamento', 'date', [], (d) =>
        ['Pós-parto', 'Pós-abortamento'].includes(scalar(d, 'recentEvent')),
      ),
      sel('breastfeeding', 'Amamentação', [
        'Não',
        'Sim, exclusiva ou quase exclusiva',
        'Sim, parcial',
      ]),
      area('obstetricDetails', 'Antecedentes e intercorrências obstétricas'),
    ],
  ],
  [
    'Contracepção e possibilidade de gestação',
    [
      sel('contraception', 'Uso atual de contraceptivo', yn),
      f('currentMethod', 'Método atual', 'text', [], (d) => d.contraception === 'Sim'),
      sel('regularUse', 'Uso regular e correto', yn, (d) => d.contraception === 'Sim'),
      area(
        'methodDetails',
        'Tempo de uso, última dose e eventuais falhas',
        (d) => d.contraception === 'Sim',
      ),
      sel('unprotected', 'Relação desprotegida / falha recente', yn),
      f(
        'relationDate',
        'Data da relação / falha mais recente',
        'date',
        [],
        (d) => d.unprotected === 'Sim',
      ),
      area('pregnancyBasis', 'Fundamentação da avaliação da possibilidade de gestação'),
      sel('pregnancyAssessment', 'Avaliação profissional quanto à gestação', [
        'Avaliação pendente',
        'Razoável certeza de ausência de gestação',
        'Não foi possível afastar gestação',
        'Gestação confirmada',
      ]),
      sel('pregnancyTest', 'Teste de gravidez', [
        'Não realizado',
        'Solicitado',
        'Aguardando resultado',
        'Negativo',
        'Positivo',
        'Inconclusivo',
      ]),
      f('testDate', 'Data do teste de gravidez', 'date', [], (d) =>
        ['Negativo', 'Positivo', 'Inconclusivo'].includes(scalar(d, 'pregnancyTest')),
      ),
      f('testType', 'Tipo de teste / valor conforme laudo', 'text', [], (d) =>
        ['Negativo', 'Positivo', 'Inconclusivo'].includes(scalar(d, 'pregnancyTest')),
      ),
    ],
  ],
  [
    'Antecedentes e sintomas',
    [
      ...[
        ['bleeding', 'Sangramento sem causa esclarecida'],
        ['pelvicPain', 'Dor pélvica'],
        ['fever', 'Febre'],
        ['discharge', 'Corrimento'],
        ['sti', 'IST / doença inflamatória pélvica'],
        ['uterine', 'Alterações uterinas'],
      ].map(([k, l]) =>
        sel(k, l, ['Nega', 'Refere atual', 'Refere antecedente', 'Não sabe informar']),
      ),
      area('symptomDetails', 'Detalhes dos sintomas, antecedentes e tratamentos'),
      area('diseases', 'Outras doenças relevantes / cirurgias'),
      area('typeAssessment', 'Avaliação específica para o tipo de DIU escolhido'),
      sel('medicationUse', 'Medicamentos em uso', yn),
      area(
        'medications',
        'Medicamentos, doses e revisão de interações',
        (d) => d.medicationUse === 'Sim',
      ),
      sel('allergy', 'Alergias', ['Nega', 'Refere', 'Não sabe informar']),
      area('allergyDetails', 'Substância e reação referida', (d) => d.allergy === 'Refere'),
    ],
  ],
  [
    'Exame ginecológico',
    [
      sel('speculum', 'Exame especular', ['Realizado', 'Não realizado', 'Recusado']),
      area('cervix', 'Aspecto do colo', (d) => d.speculum === 'Realizado'),
      area('secretions', 'Secreções observadas', (d) => d.speculum === 'Realizado'),
      sel('bimanual', 'Toque bimanual', ['Realizado', 'Não realizado', 'Recusado']),
      sel(
        'uterinePosition',
        'Posição uterina',
        ['Anteversão', 'Retroversão', 'Intermediária', 'Não determinada'],
        (d) => d.bimanual === 'Realizado',
      ),
      sel(
        'mobilizationPain',
        'Dor à mobilização',
        ['Ausente', 'Presente', 'Não avaliada'],
        (d) => d.bimanual === 'Realizado',
      ),
      area(
        'bimanualDetails',
        'Outros achados do toque bimanual',
        (d) => d.bimanual === 'Realizado',
      ),
      area('examDetails', 'Outros achados examinados / motivo de não realização'),
    ],
  ],
  [
    'Decisão e planejamento',
    [
      sel('choice', 'Escolha expressa pela paciente', [
        'Deseja o DIU',
        'Deseja mais tempo para decidir',
        'Prefere outro método',
        'Não deseja prosseguir',
      ]),
      sel('consent', 'Situação do consentimento', [
        'Não abordado',
        'Orientado / entregue para leitura',
        'Preenchido; assinatura pendente',
        'Lido, esclarecido e assinado',
        'Paciente não consentiu',
      ]),
      area('assessment', 'Avaliação profissional e fundamentação da conduta'),
      area('medicalDecision', 'Avaliação / decisão médica registrada (se informada)'),
      sel('plan', 'Situação do planejamento', [
        'Solicitação preenchida',
        'Solicitação encaminhada',
        'Aguardando avaliação',
        'Aguardando agendamento',
        'Inserção programada',
        'Inserção adiada',
        'Encaminhada para outro serviço',
        'Paciente optou por não prosseguir',
      ]),
      area('planReason', 'Motivo / justificativa do planejamento'),
      f(
        'scheduledDate',
        'Data da inserção programada',
        'date',
        [],
        (d) => d.plan === 'Inserção programada',
      ),
      sel('referralStatus', 'Situação do encaminhamento', [
        'Realizado',
        'Solicitado',
        'Planejado',
        'Não realizado',
      ]),
      area('referral', 'Serviço de referência / encaminhamento'),
      area('bridge', 'Plano contraceptivo até a inserção'),
    ],
  ],
  [
    'Registro da inserção',
    [
      sel(
        'outcome',
        'Resultado do atendimento',
        ['Inserção concluída', 'Tentativa interrompida', 'Não realizada'],
        procedure,
      ),
      f('procedureDate', 'Data do procedimento / tentativa', 'date', [], attempted),
      f('professional', 'Profissional responsável / registro', 'text', [], procedure),
      f('model', 'Modelo do dispositivo', 'text', [], attempted),
      f('manufacturer', 'Fabricante', 'text', [], attempted),
      f('lot', 'Lote', 'text', [], attempted),
      f('expiry', 'Validade da embalagem', 'date', [], attempted),
      f('hysterometry', 'Histerometria (cm)', 'decimal', [], attempted),
      sel('analgesia', 'Analgesia / anestesia', ['Utilizada', 'Não utilizada'], attempted),
      area(
        'analgesiaDetails',
        'Medicamento, dose, via e técnica',
        (d) => attempted(d) && d.analgesia === 'Utilizada',
      ),
      f('threads', 'Comprimento dos fios (cm)', 'decimal', [], completed),
      area('technique', 'Registro da técnica realizada', attempted),
      sel(
        'complications',
        'Intercorrências',
        ['Sem intercorrências observadas', 'Com intercorrências'],
        attempted,
      ),
      area(
        'complicationDetails',
        'Intercorrências e medidas adotadas',
        (d) => attempted(d) && d.complications === 'Com intercorrências',
      ),
      area('difficulties', 'Dificuldades / medidas adotadas', attempted),
      area(
        'notCompletedReason',
        'Motivo da interrupção / não realização',
        (d) =>
          procedure(d) &&
          ['Tentativa interrompida', 'Não realizada'].includes(scalar(d, 'outcome')),
      ),
      sel(
        'removal',
        'Retirada do DIU anterior',
        ['Realizada', 'Não realizada'],
        (d) => procedure(d) && d.reason === 'Troca',
      ),
      area(
        'removalDetails',
        'Detalhes da retirada / condição do dispositivo anterior',
        (d) => procedure(d) && d.reason === 'Troca' && d.removal === 'Realizada',
      ),
    ],
    procedure,
  ],
  [
    'Após o procedimento',
    [
      sel(
        'postPain',
        'Dor após o procedimento',
        ['Ausente', 'Presente', 'Não avaliada'],
        attempted,
      ),
      f(
        'painScore',
        'Intensidade de dor (0 a 10)',
        'decimal',
        [],
        (d) => attempted(d) && d.postPain === 'Presente',
      ),
      sel(
        'postBleeding',
        'Sangramento após o procedimento',
        ['Ausente', 'Presente', 'Não avaliado'],
        attempted,
      ),
      area('postDetails', 'Dor, sangramento e medidas adotadas', attempted),
      area('condition', 'Condições da paciente ao término / observação', attempted),
    ],
    attempted,
  ],
  [
    'Orientações e retorno',
    [
      area('otherGuidance', 'Outras orientações efetivamente realizadas'),
      area('conduct', 'Outras condutas (informar se realizadas, solicitadas ou planejadas)'),
      sel('renewal', 'Renovação de medicamentos', [
        'Não houve',
        'Avaliação médica solicitada; aguardando definição',
        'Avaliação médica solicitada e realizada; renovação conforme orientação médica',
      ]),
      area(
        'renewed',
        'Medicamentos renovados',
        (d) =>
          d.renewal ===
          'Avaliação médica solicitada e realizada; renovação conforme orientação médica',
      ),
      area('requestedExams', 'Exames efetivamente solicitados'),
      sel('contraceptiveReturnStatus', 'Situação do retorno', ['Orientado', 'Agendado']),
      f('returnDate', 'Data do retorno', 'date'),
      f('returnPlace', 'Horário / local / finalidade do retorno'),
      area('returnInstructions', 'Orientações de retorno e procura de atendimento'),
    ],
  ],
]
const guides: Record<string, string> = {
  requestFlow: 'como acompanhar a solicitação de inserção',
  afterInsertion: 'seguimento após a inserção realizada',
  interrupted: 'próximos passos após a tentativa interrompida',
  options: 'opções contraceptivas e escolha livre e informada',
  duration: 'eficácia e duração de uso conforme o modelo de DIU escolhido',
  bleeding: 'possíveis alterações do sangramento e cólicas conforme o tipo de DIU',
  risks: 'benefícios, riscos e possíveis intercorrências do procedimento',
  sti: 'ausência de proteção contra IST e uso de preservativos',
  additional:
    'necessidade de proteção contraceptiva adicional conforme o método e a avaliação profissional',
  alerts: 'sinais de alerta e quando procurar atendimento',
  removal: 'possibilidade de retirada a pedido e retorno da fertilidade',
  followup: 'acompanhamento e retorno conforme orientação do serviço',
}
function guideActive(key: string, d: Data) {
  if (key === 'requestFlow') return d.mode === 'Avaliação/solicitação'
  if (key === 'afterInsertion') return completed(d)
  if (key === 'interrupted') return procedure(d) && d.outcome === 'Tentativa interrompida'
  return true
}
const fields = groups.flatMap((g) => g[1])
const active = (field: DiuField, d: Data) => !field.when || field.when(d)
function clean(raw: Data) {
  const d = { ...raw }
  for (const field of fields) if (!active(field, raw)) delete d[field.key]
  return d
}
function validate(raw: Data) {
  const d = clean(raw)
  if (!['Avaliação/solicitação', 'Inserção'].includes(scalar(d, 'mode')))
    Care.error('mode', 'Selecione avaliação/solicitação ou inserção.')
  if (
    !fields.some((x) => x.key !== 'mode' && active(x, d) && val(d, x.key)) &&
    !selections(d, 'diuGuides').some((key) => guides[key] && guideActive(key, d))
  )
    throw Error('Preencha ao menos uma informação do atendimento.')
  for (const x of fields) {
    const v = val(d, x.key)
    if (!v) continue
    if (x.type === 'select' && !x.options.includes(v))
      Care.error(x.key, 'Confira a seleção: ' + x.label + '.')
    if (x.type === 'date') {
      const n = Date.parse(v + 'T00:00:00Z')
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(v) ||
        !Number.isFinite(n) ||
        new Date(n).toISOString().slice(0, 10) !== v
      )
        Care.error(x.key, 'Confira a data: ' + x.label + '.')
    }
    if (
      ['integer', 'decimal'].includes(x.type) &&
      (!Number.isFinite(Number(v)) || Number(v) < 0 || (x.type === 'integer' && !/^\d+$/.test(v)))
    )
      Care.error(x.key, 'Confira o valor: ' + x.label + '.')
  }
  if (
    val(d, 'g') &&
    ((val(d, 'p') && +d.p > +d.g) ||
      (val(d, 'a') && +d.a > +d.g) ||
      (['p', 'a'].every((k) => val(d, k)) && +d.p + +d.a > +d.g))
  )
    Care.error('g', 'Confira G/P/A: partos e abortamentos não podem exceder as gestações.')
  for (const k of ['dum', 'eventDate', 'relationDate', 'testDate', 'procedureDate'])
    if (val(d, k) && val(d, 'visitDate') && d[k] > d.visitDate)
      Care.error(
        k,
        'Datas de antecedentes, exames e procedimento não podem ser posteriores ao atendimento.',
      )
  if (d.contraceptiveReturnStatus === 'Agendado' && !val(d, 'returnDate'))
    Care.error('returnDate', 'Informe a data do retorno agendado.')
  for (const k of ['returnDate', 'scheduledDate'])
    if (val(d, k) && val(d, 'visitDate') && d[k] < d.visitDate)
      Care.error(k, 'Agendamento / retorno não pode ser anterior ao atendimento.')
  if (val(d, 'painScore') && +d.painScore > 10)
    Care.error('painScore', 'A intensidade de dor deve ficar entre 0 e 10.')
  if (
    d.pregnancyTest === 'Positivo' &&
    d.pregnancyAssessment === 'Razoável certeza de ausência de gestação'
  )
    Care.error('pregnancyAssessment', 'Revise o teste positivo e a conclusão sobre gestação.')
  if (
    d.pregnancyAssessment === 'Razoável certeza de ausência de gestação' &&
    !val(d, 'pregnancyBasis')
  )
    Care.error('pregnancyBasis', 'Registre a fundamentação da avaliação de ausência de gestação.')
  if (procedure(d) && !d.outcome)
    Care.error('outcome', 'Informe se a inserção foi concluída, interrompida ou não realizada.')
  if (
    completed(d) &&
    (d.consent === 'Paciente não consentiu' ||
      ['Prefere outro método', 'Não deseja prosseguir'].includes(scalar(d, 'choice')))
  )
    Care.error(
      d.consent === 'Paciente não consentiu' ? 'consent' : 'choice',
      'Revise a inserção concluída e a decisão / consentimento registrados.',
    )
  if (procedure(d) && ['Avaliação', 'Solicitação'].includes(scalar(d, 'reason')))
    Care.error('reason', 'Confira o motivo do atendimento no modo Inserção.')
  if (!procedure(d) && d.reason === 'Inserção')
    Care.error('reason', 'Use o modo Inserção para registrar esse atendimento.')
  if (d.complications === 'Com intercorrências' && !val(d, 'complicationDetails'))
    Care.error('complicationDetails', 'Descreva as intercorrências e as medidas adotadas.')
  return d
}
function compose(raw: Data, partial = false) {
  const d = partial ? clean(raw) : validate(raw),
    paragraphs = []
  const date = (v: string) => v.split('-').reverse().join('/')
  const sentence = (s: string) => s.replace(/[.\s]+$/, '') + '.'
  paragraphs.push(
    Care.locationOpening(d) +
      (d.recordSetting === 'Na unidade' ? ' para atendimento' : '') +
      ' relacionado ao dispositivo intrauterino (DIU).',
  )
  const conduct: Record<string, string[]> = {
    procedureStatus: [],
    performed: [],
    requests: [],
    medical: [],
    guidance: [],
    followup: [],
    record: [],
  }
  groups.forEach(([title, fs, when], i) => {
    if (when && !when(d)) return
    const parts = []
    if (i === 1) {
      const gpa = ['g', 'p', 'a'].filter((k) => val(d, k)).map((k) => k.toUpperCase() + d[k])
      if (gpa.length) parts.push('Histórico obstétrico referido: ' + gpa.join(' '))
    }
    for (const x of fs) {
      if (['mode', 'g', 'p', 'a'].includes(x.key) || !val(d, x.key) || !active(x, d)) continue
      let v = val(d, x.key),
        label = x.label
      if (x.type === 'date') v = date(v)
      if (
        [
          'medicalDecision',
          'referralStatus',
          'referral',
          'plan',
          'planReason',
          'scheduledDate',
          'bridge',
          'otherGuidance',
          'conduct',
          'renewal',
          'renewed',
          'requestedExams',
          'contraceptiveReturnStatus',
          'returnDate',
          'returnPlace',
          'returnInstructions',
        ].includes(x.key)
      ) {
        if (x.key === 'medicalDecision') conduct.medical.push('Decisão médica registrada: ' + v)
        if (x.key === 'plan') {
          const bucket = [
            'Solicitação preenchida',
            'Solicitação encaminhada',
            'Encaminhada para outro serviço',
          ].includes(v)
            ? 'requests'
            : 'followup'
          conduct[bucket].push('Situação: ' + v)
        }
        if (x.key === 'planReason') conduct.followup.push('Justificativa do planejamento: ' + v)
        if (x.key === 'scheduledDate') conduct.followup.push('Data da inserção programada: ' + v)
        if (x.key === 'bridge') conduct.followup.push('Plano contraceptivo até a inserção: ' + v)
        if (x.key === 'otherGuidance' || x.key === 'returnInstructions') conduct.guidance.push(v)
        if (x.key === 'conduct') conduct.record.push(v)
        if (x.key === 'requestedExams') conduct.requests.push('Exames solicitados: ' + v)
        if (x.key === 'renewal') {
          if (v === 'Avaliação médica solicitada; aguardando definição')
            conduct.requests.push(
              'Solicitada avaliação médica para renovação; aguardando definição',
            )
          else if (
            v === 'Avaliação médica solicitada e realizada; renovação conforme orientação médica'
          ) {
            conduct.requests.push('Solicitada avaliação médica')
            conduct.medical.push(
              'Avaliação médica realizada; medicamentos renovados conforme orientação médica' +
                (val(d, 'renewed') ? ': ' + val(d, 'renewed') : ''),
            )
          } else if (v === 'Não houve') conduct.medical.push('Não houve renovação de medicamentos')
        }
        continue
      }
      if (x.key === 'outcome') {
        conduct.procedureStatus.push(
          v === 'Inserção concluída'
            ? 'Realizada inserção de DIU'
            : v === 'Tentativa interrompida'
              ? 'Tentativa de inserção de DIU interrompida; inserção não concluída'
              : 'Inserção de DIU não realizada',
        )
        continue
      }
      if (
        x.key === 'renewal' &&
        v === 'Avaliação médica solicitada e realizada; renovação conforme orientação médica'
      ) {
        parts.push(
          'Solicitada e realizada avaliação médica; medicamentos renovados conforme orientação médica',
        )
        continue
      }
      if (x.key === 'hysterometry') {
        label = 'Histerometria'
        v += ' cm'
      }
      if (x.key === 'threads') {
        label = 'Comprimento dos fios'
        v += ' cm'
      }
      if (x.key === 'painScore') {
        label = 'Intensidade da dor'
        v += '/10'
      }
      const narrative: Record<string, Record<string, string>> = {
        choice: {
          'Deseja o DIU': 'Paciente manifesta desejo de utilizar DIU',
          'Deseja mais tempo para decidir': 'Paciente deseja mais tempo para decidir',
          'Prefere outro método': 'Paciente prefere outro método contraceptivo',
          'Não deseja prosseguir': 'Paciente não deseja prosseguir',
        },
        consent: {
          'Lido, esclarecido e assinado': 'Termo de consentimento lido, esclarecido e assinado',
          'Paciente não consentiu': 'Paciente não consentiu com o procedimento',
        },
        speculum: {
          Realizado: 'Realizado exame especular',
          'Não realizado': 'Exame especular não realizado',
          Recusado: 'Paciente recusou exame especular',
        },
        bimanual: {
          Realizado: 'Realizado toque bimanual',
          'Não realizado': 'Toque bimanual não realizado',
          Recusado: 'Paciente recusou toque bimanual',
        },
      }
      parts.push(narrative[x.key]?.[v] || Narrative.field(x.key, label, v, d))
    }
    if (i === groups.length - 1) {
      const gs = selections(d, 'diuGuides')
        .filter((k) => guides[k] && guideActive(k, d))
        .map((k) => guides[k])
      if (gs.length) conduct.guidance.push('Realizadas orientações sobre ' + gs.join('; '))
    }
    if (parts.length) {
      if (title === 'Registro da inserção' || title === 'Após o procedimento')
        (attempted(d) ? conduct.performed : conduct.procedureStatus).push(...parts)
      else paragraphs.push(parts.map(sentence).join(' '))
    }
  })
  const referral = Care.referralText({
    referralStatus: d.referralStatus,
    referralDetails: d.referral,
  })
  if (referral)
    (d.referralStatus === 'Planejado' ? conduct.followup : conduct.requests).push(referral)
  if (d.contraceptiveReturnStatus || d.returnDate || d.returnPlace)
    conduct.followup.push(
      [
        d.contraceptiveReturnStatus
          ? 'Retorno ' + scalar(d, 'contraceptiveReturnStatus').toLowerCase()
          : 'Retorno informado (situação não especificada)',
        scalar(d, 'returnDate') ? 'data: ' + date(scalar(d, 'returnDate')) : '',
        val(d, 'returnPlace'),
      ]
        .filter(Boolean)
        .join('; '),
    )
  paragraphs.push(...Care.conductBlocks(conduct))
  return paragraphs.join('\n\n')
}

// Preparar os critérios uma vez evita buscas lineares repetidas a cada tecla.
const visibility = new Map<string, Predicate>()
for (const [, fieldsInGroup, applies] of groups) {
  for (const field of fieldsInGroup) {
    visibility.set(field.key, (data) => (!applies || applies(data)) && active(field, data))
  }
}

export const DIU = {
  compose,
  visible: (key: string, data: Data) => visibility.get(key)?.(data) ?? true,
  guideActive,
}
