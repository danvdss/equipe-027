import { scalar } from './values'
import type { Values as Data, Issue } from '../index'
import { Care } from './care'
import { Narrative } from './narrative'
import { parseRecordDate, sentence } from './format'
const screens = [
  'Fenilcetonúria',
  'Hipotireoidismo congênito',
  'Doença falciforme / hemoglobinopatias',
  'Fibrose cística',
  'Hiperplasia adrenal congênita',
  'Deficiência de biotinidase',
  'Toxoplasmose IgM',
]
const v = (d: Data, k: string) => String(d[k] ?? '').trim()
const num = (s: string) =>
  /^\d+(?:[.,]\d+)?$/.test(String(s)) ? Number(String(s).replace(',', '.')) : NaN
const date = parseRecordDate
const fmt = (s: string) => (date(s) ? s.split('-').reverse().join('/') : s)
function age(d: Data) {
  const b = date(v(d, 'pcBirth')),
    a = date(v(d, 'recordDate'))
  if (!b || !a || a < b) return ''
  const days = Math.round((a.getTime() - b.getTime()) / 86400000)
  if (days < 7) return `${days} dia${days === 1 ? '' : 's'}`
  if (days < 28) {
    const w = Math.floor(days / 7),
      r = days % 7
    return `${w} semana${w === 1 ? '' : 's'}` + (r ? ` e ${r} dia${r === 1 ? '' : 's'}` : '')
  }
  const months =
    (a.getUTCFullYear() - b.getUTCFullYear()) * 12 +
    a.getUTCMonth() -
    b.getUTCMonth() -
    (a.getUTCDate() < b.getUTCDate() ? 1 : 0)
  const countMonths = (n: number) => (n === 1 ? '1 mês' : n + ' meses')
  if (months < 24) return months === 1 ? '1 mês completo' : countMonths(months) + ' completos'
  const rest = months % 12
  return Math.floor(months / 12) + ' anos' + (rest ? ' e ' + countMonths(rest) : '') + ' completos'
}
function bmi(d: Data) {
  const w = num(scalar(d, 'pcWeight')),
    h = num(scalar(d, 'pcLength'))
  return w > 0 && h > 0 ? (w / (h / 100) ** 2).toFixed(2).replace('.', ',') : ''
}
// Descriptions summarized for documentation, not a validated screening instrument.
const motorItems = [
  ['headProne', 2, 'Eleva a cabeça em prono'],
  ['limbs', 2, 'Movimenta ambos os braços e pernas'],
  ['headSteady', 4, 'Sustenta a cabeça sem apoio no colo'],
  ['handsMouth', 4, 'Leva mãos à boca'],
  ['forearms', 4, 'Apoia-se nos antebraços em prono'],
  ['roll', 6, 'Rola de prono para supino'],
  ['arms', 6, 'Estende braços em prono'],
  ['tripod', 6, 'Senta apoiando as mãos'],
  ['sitTransition', 9, 'Chega à posição sentada'],
  ['sit', 9, 'Senta sem apoio'],
  ['transfer', 9, 'Transfere objetos entre mãos'],
  ['pullStand', 12, 'Levanta-se com apoio'],
  ['cruise', 12, 'Anda apoiado em móveis'],
  ['pincer', 12, 'Usa pinça polegar–indicador'],
  ['steps', 15, 'Dá passos independentes'],
  ['walk', 18, 'Anda sem apoio'],
  ['scribble', 18, 'Rabisca'],
  ['kick', 24, 'Chuta bola'],
  ['run', 24, 'Corre'],
  ['stairs', 24, 'Sobe degraus, com ou sem ajuda'],
  ['spoon', 24, 'Alimenta-se com colher'],
]
const whoItems = [
  ['assistStand', 'Fica em pé com ajuda', '4,8–11,4'],
  ['crawl', 'Engatinha em quatro apoios', '5,2–13,5'],
  ['stand', 'Fica em pé sem apoio', '6,9–16,9'],
]
const reflexItems = [
  [
    'moro',
    'Moro',
    'Presente ao nascimento a termo; diminui após aproximadamente 3 meses e costuma desaparecer até 6 meses.',
    'Futagi et al. (2012)',
  ],
  [
    'palmar',
    'Preensão palmar',
    'Presente ao nascimento a termo; redução após os primeiros 3 meses e desaparecimento geralmente até 6 meses.',
    'Futagi et al. (2012)',
  ],
  [
    'plantar',
    'Preensão plantar',
    'Presente ao nascimento a termo; redução após os primeiros 6 meses e desaparecimento geralmente até 12 meses.',
    'Futagi et al. (2012)',
  ],
  [
    'rooting',
    'Busca / procura',
    'Presente ao nascimento; a referência didática agrupa sua inibição nos primeiros meses, até 6 meses, sem fixar uma data individual.',
    'FCM–Unicamp',
  ],
  [
    'sucking',
    'Sucção reflexa',
    'Presente ao nascimento; redução do componente reflexo por volta de 2 meses nesta referência. A capacidade de sugar não desaparece.',
    'FCM–Unicamp',
  ],
  [
    'stepping',
    'Marcha automática / reflexa',
    'Presente ao nascimento; desaparecimento por volta de 2 meses nesta referência. Não corresponde à marcha voluntária posterior.',
    'FCM–Unicamp',
  ],
  [
    'atnr',
    'Tônico-cervical assimétrico (RTCA)',
    'Presente ao nascimento; a referência didática agrupa sua inibição nos primeiros meses, até 6 meses, sem fixar uma data individual.',
    'FCM–Unicamp',
  ],
  [
    'galant',
    'Galant / encurvamento do tronco',
    'Presente ao nascimento; a referência didática agrupa sua inibição nos primeiros meses, até 6 meses, sem fixar uma data individual.',
    'FCM–Unicamp',
  ],
]
function motorText(d: Data) {
  const lines: string[] = [],
    put = (k: string, l: string) => {
      if (v(d, k)) lines.push(l + ': ' + v(d, k))
    }
  put('pcMotorAgeBasis', 'Idade de referência adotada')
  if (v(d, 'pcMotorCorrected'))
    lines.push('Idade corrigida informada: ' + d.pcMotorCorrected + ' meses')
  put('pcMotorEarly', 'Observação motora inicial')
  function rows(items: (string | number)[][]) {
    return items
      .map((item) => {
        const id = item[0],
          label = typeof item[1] === 'number' ? item[2] : item[1],
          state = v(d, 'pcMotor_' + id),
          source = v(d, 'pcMotorSource_' + id),
          note = v(d, 'pcMotorNote_' + id)
        if (!state && !source && !note) return ''
        return (
          label +
          ': ' +
          (state || 'situação não informada') +
          (source ? ' — ' + source.toLowerCase() : '') +
          (note ? ' (' + note + ')' : '')
        )
      })
      .filter(Boolean)
  }
  const milestones = rows([...motorItems, ...whoItems]),
    reflexes = rows(reflexItems)
  if (milestones.length) lines.push('Marcos motores: ' + milestones.join('; '))
  if (reflexes.length) lines.push('Reflexos primitivos: ' + reflexes.join('; '))
  put('pcMotorLoss', 'Perda de habilidade previamente adquirida')
  put('pcMotorLossDetails', 'Detalhes da perda')
  put('pcMotorPlan', 'Conduta motora')
  return lines.map(sentence).join(' ')
}
function motorIssues(d: Data) {
  const out: Issue[] = [],
    add = (message: string, keys: string[]) =>
      out.push({ message, keys, values: keys.map((k) => v(d, k)).filter(Boolean) })
  if (d.pcMotorLoss === 'Relatada / observada')
    add(
      'Perda de habilidade registrada: confira início, contexto e conduta; requer avaliação profissional. Este alerta não impede a cópia.',
      ['pcMotorLoss', 'pcMotorLossDetails', 'pcMotorPlan'],
    )
  if (d.pcMotorAgeBasis === 'Corrigida por prematuridade' && !v(d, 'pcMotorCorrected'))
    add('Informe a idade corrigida considerada ou revise a base de idade.', [
      'pcMotorAgeBasis',
      'pcMotorCorrected',
    ])
  if (
    v(d, 'pcMotorCorrected') &&
    (!Number.isFinite(num(scalar(d, 'pcMotorCorrected'))) || num(scalar(d, 'pcMotorCorrected')) < 0)
  )
    add('Confira a idade corrigida informada.', ['pcMotorCorrected'])
  return out
}

function issues(d: Data) {
  const a: Issue[] = [],
    add = (message: string, keys: string[]) =>
      a.push({ message, keys, values: keys.map((k) => v(d, k)).filter(Boolean) })
  for (const k of ['recordDate', 'pcBirth', 'pcHeelDate', 'pcHeelReport', 'pcReturnDate'])
    if (v(d, k) && !date(scalar(d, k))) add('Confira a data e o ano informado.', [k])
  if (
    date(scalar(d, 'pcBirth')) &&
    date(scalar(d, 'recordDate')) &&
    scalar(d, 'pcBirth') > scalar(d, 'recordDate')
  )
    add('Nascimento posterior ao atendimento. Confira as datas.', ['pcBirth', 'recordDate'])
  for (const k of ['pcHeelDate', 'pcHeelReport'])
    if (date(scalar(d, k)) && date(scalar(d, 'pcBirth')) && scalar(d, k) < scalar(d, 'pcBirth'))
      add('Data de triagem anterior ao nascimento.', ['pcBirth', k])
  if (
    date(scalar(d, 'pcHeelReport')) &&
    date(scalar(d, 'pcHeelDate')) &&
    scalar(d, 'pcHeelReport') < scalar(d, 'pcHeelDate')
  )
    add('Resultado anterior à coleta. Confira as datas.', ['pcHeelDate', 'pcHeelReport'])
  for (const k of ['pcHeelDate', 'pcHeelReport'])
    if (
      date(scalar(d, k)) &&
      date(scalar(d, 'recordDate')) &&
      scalar(d, k) > scalar(d, 'recordDate')
    )
      add('Triagem com data posterior ao atendimento. Confira o registro.', ['recordDate', k])
  if (d.pcReturnStatus === 'Agendado' && !v(d, 'pcReturnDate'))
    add('Informe a data do retorno agendado.', ['pcReturnStatus', 'pcReturnDate'])
  if (
    date(scalar(d, 'pcReturnDate')) &&
    date(scalar(d, 'recordDate')) &&
    scalar(d, 'pcReturnDate') < scalar(d, 'recordDate')
  )
    add('Retorno anterior ao atendimento.', ['pcReturnDate', 'recordDate'])
  for (const k of ['pcWeight', 'pcLength', 'pcHead', 'pcChest', 'pcBirthWeight', 'pcBirthLength'])
    if (v(d, k) && !(num(scalar(d, k)) > 0))
      add('A medida deve ser um número maior que zero. Confira a unidade.', [k])
  for (const k of ['pcApgar1', 'pcApgar5', 'pcGestDays', 'pcGestWeeks', 'pcPrenatalVisits'])
    if (
      v(d, k) &&
      (!Number.isInteger(num(scalar(d, k))) ||
        num(scalar(d, k)) < 0 ||
        (['pcApgar1', 'pcApgar5'].includes(k) && num(scalar(d, k)) > 10) ||
        (k === 'pcGestDays' && num(scalar(d, k)) > 6) ||
        (k === 'pcGestWeeks' && (num(scalar(d, k)) < 1 || num(scalar(d, k)) > 45)))
    )
      add('Confira o valor inteiro e a faixa indicada no campo.', [k])
  if (scalar(d, 'pcPrenatal') === 'Não' && num(scalar(d, 'pcPrenatalVisits')) > 0)
    add('Pré-natal não realizado com consultas informadas.', ['pcPrenatal', 'pcPrenatalVisits'])
  const conflictingDates = ['pcHeelDate', 'pcHeelReport'].filter(
    (k) =>
      v(d, k) &&
      (d.pcHeelStatus === 'Não realizado' ||
        (k === 'pcHeelReport' && d.pcHeelStatus === 'Aguardando resultado')),
  )
  if (conflictingDates.length)
    add(
      'Confira a situação do teste do pezinho e as datas informadas para a coleta ou o resultado.',
      ['pcHeelStatus', ...conflictingDates],
    )
  const resultKeys = screens
    .map((_, i) => 'pcScreen' + i)
    .filter((k) => v(d, k) && !['Pendente', 'Não consta no laudo'].includes(scalar(d, k)))
  if (
    ['Não realizado', 'Aguardando resultado'].includes(scalar(d, 'pcHeelStatus')) &&
    resultKeys.length
  )
    add(
      'Situação do teste e resultados preenchidos podem se referir a etapas diferentes. Confira o laudo.',
      ['pcHeelStatus', ...resultKeys],
    )
  if (
    d.pcVaccineStatus === 'Caderneta não apresentada' &&
    d.pcVaccineSource === 'Caderneta conferida'
  )
    add('Caderneta não apresentada e marcada como conferida. Revise a situação e a fonte.', [
      'pcVaccineStatus',
      'pcVaccineSource',
    ])
  if (d.pcVaccineStatus?.includes('conferência') && d.pcVaccineSource === 'Relato do responsável')
    add('Situação definida por conferência com fonte apenas relatada. Confira a fonte.', [
      'pcVaccineStatus',
      'pcVaccineSource',
    ])
  if (d.pcFeeding === 'Aleitamento materno exclusivo' && v(d, 'pcFood'))
    add('Aleitamento exclusivo com outros alimentos ou líquidos descritos: confira o relato.', [
      'pcFeeding',
      'pcFood',
    ])
  return a.concat(motorIssues(d))
}
function compose(d: Data) {
  if (!Object.keys(d).some((k) => k.startsWith('pc') && v(d, k)) && !d['c:pcCare']?.length)
    return ''
  const out = [
    Care.locationOpening(d) +
      ' para consulta de puericultura' +
      (d.pcReason ? ' — ' + d.pcReason : '') +
      '.',
  ]
  const block = (title: string, items: string[]) => {
    const parts = items.filter(Boolean)
    if (parts.length) {
      out.push(title + ': ' + parts.map(sentence).join(' '))
    }
  }
  const f = (k: string, label: string) => (v(d, k) ? Narrative.field(k, label, v(d, k), d) : '')
  const dt = (k: string, label: string) => (v(d, k) ? label + ': ' + fmt(scalar(d, k)) : '')
  const m = (k: string, label: string, unit: string) =>
    v(d, k) ? label + ': ' + v(d, k) + ' ' + unit : ''
  block('Identificação', [
    f('pcName', 'Nome'),
    dt('pcBirth', 'Nascimento'),
    f('pcBirthTime', 'Horário'),
    age(d) ? 'Idade calculada: ' + age(d) : f('pcAgeReported', 'Idade informada'),
    f('pcSex', 'Sexo'),
    f('pcResponsible', 'Responsável'),
    f('pcRelationship', 'Vínculo'),
    dt('recordDate', 'Atendimento'),
    f('pcProfessional', 'Profissional'),
  ])
  block('Relato', [
    f('pcComplaint', 'Queixa / relato'),
    f('pcCordFall', 'Queda do coto umbilical relatada'),
    f('pcSince', 'Intercorrências'),
  ])
  block('Gestação e nascimento', [
    f('pcPrenatal', 'Pré-natal'),
    f('pcPrenatalVisits', 'Consultas'),
    f('pcDelivery', 'Parto'),
    m('pcGestWeeks', 'IG ao nascer', 'semanas'),
    m('pcGestDays', 'Dias adicionais', 'dias'),
    m('pcBirthWeight', 'Peso ao nascer', 'g'),
    m('pcBirthLength', 'Comprimento ao nascer', 'cm'),
    f('pcApgar1', 'Apgar 1º minuto'),
    f('pcApgar5', 'Apgar 5º minuto'),
    f('pcPregnancy', 'Intercorrências gestacionais / perinatais'),
    f('pcNeonatal', 'Período neonatal'),
  ])
  block('Triagens', [
    f('pcHeelStatus', 'Teste do pezinho'),
    dt('pcHeelDate', 'Coleta'),
    dt('pcHeelReport', 'Data do resultado'),
    ...screens.map((n, i) => f('pcScreen' + i, n)),
    f('pcHeelOther', 'Outros resultados'),
    f('pcHeelPlan', 'Conduta da triagem'),
    f('pcHearing', 'Teste da orelhinha'),
    f('pcEye', 'Teste do olhinho'),
    f('pcHeart', 'Teste do coraçãozinho'),
    f('pcOtherScreen', 'Outras triagens'),
  ])
  block('Vacinação', [
    f('pcVaccineStatus', 'Situação'),
    f('pcVaccineSource', 'Fonte'),
    f('pcVaccineHistory', 'Registro apresentado'),
    f('pcVaccinesToday', 'Administradas hoje'),
    f('pcVaccinePlan', 'Planejamento'),
  ])
  block('Crescimento', [
    m('pcWeight', 'Peso', 'kg'),
    m('pcLength', 'Comprimento / estatura', 'cm'),
    f('pcMeasure', 'Medição'),
    m('pcHead', 'Perímetro cefálico', 'cm'),
    m('pcChest', 'Perímetro torácico', 'cm'),
    bmi(d) ? 'IMC calculado: ' + bmi(d) + ' kg/m²' : '',
    f('pcGraph', 'Registro nos gráficos'),
    f('pcGrowth', 'Avaliação do crescimento'),
  ])
  block('Alimentação e rotina', [
    f('pcFeeding', 'Alimentação'),
    f('pcFeedDifficulty', 'Dificuldade alimentar'),
    f('pcFeedDetails', 'Avaliação / relato da alimentação'),
    f('pcFood', 'Outros alimentos / líquidos'),
    f('pcElimination', 'Eliminações'),
    f('pcSleep', 'Sono'),
    f('pcMeds', 'Medicamentos / suplementos'),
    f('pcAllergy', 'Alergias'),
  ])
  block('Desenvolvimento e contexto', [
    f('pcDevReport', 'Relato'),
    f('pcDevObserved', 'Observado nesta consulta'),
    f('pcDevAssessment', 'Avaliação'),
    f('pcPlay', 'Brincar / interação'),
    f('pcSupport', 'Rede de apoio'),
  ])
  if (motorText(d)) out.push(motorText(d))
  block('Exame físico', [
    ...[
      'pcGeneral',
      'pcSkin',
      'pcHeadExam',
      'pcMouth',
      'pcCardio',
      'pcAbdomen',
      'pcGenitals',
      'pcMotor',
      'pcExamOther',
    ].map((k) => v(d, k)),
  ])
  block('Avaliação profissional', [v(d, 'pcAssessment')])
  const selected = d['c:pcCare'] || [],
    performed = [v(d, 'pcConduct')],
    requests = [v(d, 'pcRequests')],
    medical = [v(d, 'pcMedicalDecision')],
    guidance = [v(d, 'pcGuidance')],
    followup = [v(d, 'pcCarePlan')]
  for (const item of selected) {
    if (item === 'Caderneta da criança revisada com o responsável') performed.push(item)
    else if (item === 'Combinado acompanhamento de uma preocupação sobre o desenvolvimento')
      followup.push(item)
    else if (
      [
        'Discutidas com o responsável as oportunidades de brincar na rotina',
        'Orientado o responsável sobre como obter o resultado da triagem',
      ].includes(item)
    )
      guidance.push(item)
  }
  const referral = Care.referralText({
    referralStatus: d.pcReferralStatus,
    referralDetails: d.pcReferral,
  })
  if (referral) (d.pcReferralStatus === 'Planejado' ? followup : requests).push(referral)
  if (d.pcReturnStatus || d.pcReturnDate || d.pcReturn)
    followup.push(
      [
        d.pcReturnStatus
          ? 'Retorno ' + scalar(d, 'pcReturnStatus').toLowerCase()
          : 'Retorno informado (situação não especificada)',
        scalar(d, 'pcReturnDate') ? 'data: ' + fmt(scalar(d, 'pcReturnDate')) : '',
        v(d, 'pcReturn'),
      ]
        .filter(Boolean)
        .join('; '),
    )
  out.push(...Care.conductBlocks({ performed, requests, medical, guidance, followup }))
  return out.join('\n\n')
}

export const ChildCare = { compose, issues, age, bmi }

// As mesmas chaves identificam o item no formulário, na referência e na evolução.
export const motorReferences = new Map<string, string>([
  ...motorItems.map(
    ([id, month]) =>
      [
        'pcMotor_' + id,
        'Idade de referência: ' + month + ' meses · Zubler et al., Pediatrics (2022).',
      ] as const,
  ),
  ...whoItems.map(
    ([id, , window]) =>
      [
        'pcMotor_' + id,
        'Janela observada: ' + window + ' meses · OMS, Acta Paediatrica (2006).',
      ] as const,
  ),
  ...reflexItems.map(
    ([id, , ref, source]) => ['pcMotor_' + id, ref + ' Fonte: ' + source + '.'] as const,
  ),
])
