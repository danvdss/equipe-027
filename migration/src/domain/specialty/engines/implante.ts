import { scalar, selections } from './values'
import type { Values as Data } from '../index'
import { Care } from './care'

import { Narrative } from './narrative'

const triage = [
  ['breast', 'Câncer de mama pessoal', 'câncer de mama pessoal'],
  ['cervix', 'Câncer de colo do útero pessoal', 'câncer de colo do útero pessoal'],
  ['liver', 'Doença hepática grave ou tumor hepático', 'doença hepática grave ou tumor hepático'],
  ['thrombosis', 'Trombose / tromboembolismo', 'trombose ou tromboembolismo'],
  [
    'bleeding',
    'Sangramento genital sem causa esclarecida',
    'sangramento genital sem causa esclarecida',
  ],
  [
    'allergy',
    'Alergia ao etonogestrel ou componentes do implante',
    'alergia ao etonogestrel ou componentes do implante',
  ],
]

const tests = [
  ['hiv', 'HIV'],
  ['syphilis', 'Sífilis'],
  ['hb', 'Hepatite B (HBsAg)'],
  ['hc', 'Hepatite C (anti-HCV)'],
]

const guides: Record<string, string> = {
  choice: 'opções contraceptivas e escolha livre e informada',
  effect: 'eficácia e duração do implante conforme orientação vigente',
  bleeding:
    'possíveis alterações do padrão de sangramento, inclusive amenorreia, sangramento irregular ou prolongado',
  effects: 'possíveis efeitos adversos e necessidade de reavaliação se houver incômodo',
  removal: 'possibilidade de retirada a pedido e retorno da fertilidade após remoção',
  sti: 'ausência de proteção do implante contra IST e uso de preservativos',
  bridge:
    'contracepção até a inserção e eventual necessidade de proteção adicional conforme avaliação profissional',
  alerts: 'sinais de alerta e quando procurar atendimento',
  process: 'fluxo local da solicitação, inserção por profissional habilitado e acompanhamento',
}

const actions: Record<string, string> = {
  preference: 'Registrada a preferência expressa pela pessoa após discussão das opções',
  pending: 'Esclarecido como acompanhar a solicitação do implante',
  assessment: 'Realizada avaliação clínica para solicitação do implante',
  medical: 'Solicitada avaliação médica',
  referral: 'Realizado encaminhamento para avaliação por profissional habilitado',
  exams: 'Solicitados exames conforme indicação clínica',
  counsel: 'Realizado aconselhamento em planejamento reprodutivo',
  support: 'Articulado apoio da equipe/rede de cuidado conforme necessidade identificada',
}

const v = (d: Data, k: string) => String(d[k] ?? '').trim()

const choices = selections

const fmt = (x: string) => x.split('-').reverse().join('/')

const finish = (x: string) => (x ? x.replace(/[.\s]+$/, '') + '.' : '')

function activeAction(key: string, status: string) {
  if (key !== 'pending') return true
  return [
    'Cadastro preenchido; ainda não enviado',
    'Solicitação enviada / inserida na regulação',
    'Aguardando avaliação profissional',
    'Aguardando agendamento',
    'Inserção agendada',
    'Solicitação adiada para investigação',
  ].includes(status)
}

function validate(d: Data) {
  const ranges = {
    age: 120,
    menarche: 120,
    sexarche: 120,
    interval: 365,
    duration: 90,
    g: 40,
    p: 40,
    a: 40,
  }
  for (const [k, max] of Object.entries(ranges))
    if (v(d, k) && (!/^\d+$/.test(v(d, k)) || +d[k] > max))
      Care.error(k, 'Confira os valores numéricos do questionário.')
  for (const k of ['menarche', 'sexarche'])
    if (v(d, k) && v(d, 'age') && +d[k] > +d.age)
      Care.error(k, 'Menarca e sexarca não podem ser posteriores à idade informada.')
  if (
    (v(d, 'g') && v(d, 'p') && +d.p > +d.g) ||
    (v(d, 'g') && v(d, 'a') && +d.a > +d.g) ||
    (['g', 'p', 'a'].every((k) => v(d, k)) && +d.p + +d.a > +d.g)
  )
    Care.error('g', 'Confira G/P/A: partos e abortamentos não podem exceder as gestações.')
  for (const k of [
    'visitDate',
    'dum',
    'lastDose',
    'eventDate',
    'unprotectedDate',
    'pregnancyTestDate',
    'cytologyDate',
    'returnDate',
    ...tests.map(([k]) => k + 'Date'),
  ]) {
    if (!v(d, k)) continue
    const n = Date.parse(d[k] + 'T00:00:00Z')
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(scalar(d, k)) ||
      !Number.isFinite(n) ||
      new Date(n).toISOString().slice(0, 10) !== d[k]
    )
      Care.error(k, 'Confira as datas preenchidas.')
    if (v(d, 'visitDate') && k !== 'returnDate' && d[k] > d.visitDate)
      Care.error(k, 'Datas de antecedentes e exames não podem ser posteriores ao atendimento.')
  }
  if (v(d, 'returnDate') && v(d, 'visitDate') && d.returnDate < d.visitDate)
    Care.error('returnDate', 'O retorno não pode ser anterior ao atendimento.')
  if (
    d.pregnancyTest === 'Positivo' &&
    d.pregnancyAssessment === 'Razoável certeza de ausência de gestação'
  )
    Care.error(
      'pregnancyAssessment',
      'Revise a conclusão sobre gestação: foi informado teste positivo.',
    )
  if (
    d.pregnancyAssessment === 'Razoável certeza de ausência de gestação' &&
    !v(d, 'pregnancyBasis')
  )
    Care.error('pregnancyBasis', 'Registre a fundamentação da avaliação de ausência de gestação.')
  if (
    d.scoreStatus === 'Realizado conforme protocolo local' &&
    v(d, 'scoreValue') &&
    !v(d, 'scoreProtocol')
  )
    Care.error(
      'scoreProtocol',
      'Informe o instrumento / protocolo associado à pontuação de vulnerabilidade.',
    )
  if (d.contraceptiveReturnStatus === 'Agendado' && !v(d, 'returnDate'))
    Care.error('returnDate', 'Informe a data do retorno agendado.')
  if (d.requestStatus === 'Inserção agendada') {
    if (!v(d, 'insertionDate')) Care.error('insertionDate', 'Informe a data da inserção agendada.')
    if (v(d, 'visitDate') && d.insertionDate < d.visitDate)
      Care.error('insertionDate', 'A inserção agendada não pode ser anterior ao atendimento.')
  }
  if (
    (['Paciente não consentiu neste momento'].includes(scalar(d, 'consent')) &&
      d.requestStatus === 'Inserção agendada') ||
    (['Não deseja prosseguir no momento', 'Prefere outro método'].includes(scalar(d, 'decision')) &&
      d.requestStatus === 'Inserção agendada')
  )
    Care.error(
      d.consent === 'Paciente não consentiu neste momento' ? 'consent' : 'decision',
      'Revise o agendamento e a decisão / consentimento registrados.',
    )
}

function compose(d: Data, partial = false) {
  if (!partial) validate(d)
  const groups: string[] = []
  const push = (a: string[]) => {
    if (a.length) groups.push(a.map(finish).join(' '))
  }
  const item = (a: string[], k: string, label: string) => {
    if (v(d, k)) a.push(Narrative.field(k, label, v(d, k), d))
  }
  const date = (a: string[], k: string, label: string) => {
    if (v(d, k)) a.push(label + ': ' + fmt(scalar(d, k)))
  }
  const yn = (a: string[], k: string, yes: string, no: string, unknown: string) => {
    if (d[k] === 'Sim') a.push(yes)
    else if (d[k] === 'Não') a.push(no)
    else if (d[k] === 'Não sabe informar') a.push(unknown)
  }
  const intro = [
    Care.locationOpening(d, 'Paciente' + (v(d, 'age') ? ', ' + d.age + ' anos,' : '')) +
      (d.recordSetting === 'Na unidade' ? ' para atendimento' : '') +
      ' relacionado ao implante contraceptivo subdérmico de etonogestrel (Implanon)',
  ]
  date(intro, 'visitDate', 'Atendimento')
  item(intro, 'unit', 'Unidade/equipe')
  item(intro, 'requestReason', 'Finalidade')
  item(intro, 'motivation', 'Demanda e motivo da escolha')
  push(intro)
  const m: string[] = []
  if (v(d, 'menarche')) m.push('Refere menarca aos ' + d.menarche + ' anos')
  if (v(d, 'sexarche')) m.push('Refere sexarca aos ' + d.sexarche + ' anos')
  item(m, 'cycle', 'Padrão menstrual referido')
  date(m, 'dum', 'DUM')
  if (v(d, 'interval')) m.push('Intervalo menstrual habitual de ' + d.interval + ' dias')
  if (v(d, 'duration')) m.push('Duração habitual do sangramento de ' + d.duration + ' dias')
  item(m, 'flow', 'Fluxo')
  yn(
    m,
    'dysmenorrhea',
    'Refere dismenorreia',
    'Nega dismenorreia',
    'Não sabe informar sobre dismenorreia',
  )
  item(m, 'menstrualNotes', 'Observações menstruais')
  push(m)
  const o: string[] = []
  const gpa = ['g', 'p', 'a'].filter((k) => v(d, k)).map((k) => k.toUpperCase() + d[k])
  if (gpa.length) o.push('Histórico obstétrico referido: ' + gpa.join(' '))
  item(o, 'delivery', 'Via(s) de parto referida(s)')
  yn(
    o,
    'riskPregnancy',
    'Refere gestação de risco prévia',
    'Nega gestação de risco prévia',
    'Não sabe informar sobre gestação de risco prévia',
  )
  yn(
    o,
    'obstetricComplications',
    'Refere intercorrências gestacionais/obstétricas',
    'Nega intercorrências gestacionais/obstétricas',
    'Não sabe informar sobre intercorrências obstétricas',
  )
  item(o, 'obstetricNotes', 'Detalhes obstétricos')
  if (d.postpartum === 'Não') o.push('Nega estar em período pós-parto ou pós-abortamento')
  else if (v(d, 'postpartum')) {
    item(o, 'postpartum', 'Situação atual')
    date(o, 'eventDate', 'Data do evento obstétrico')
  }
  item(o, 'breastfeeding', 'Amamentação')
  push(o)
  const s: string[] = []
  item(s, 'sexualActivity', 'Atividade sexual atual')
  item(s, 'partners', 'Parcerias referidas')
  item(s, 'condom', 'Uso de preservativos')
  yn(
    s,
    'contraception',
    'Refere uso atual de contraceptivo',
    'Nega uso atual de método contraceptivo',
    'Não sabe informar o método contraceptivo',
  )
  if (d.contraception === 'Sim') {
    item(s, 'method', 'Método')
    item(s, 'methodTime', 'Tempo de uso')
    yn(
      s,
      'regularUse',
      'Relata uso regular e correto do método',
      'Relata uso irregular ou incorreto do método',
      'Não sabe informar regularidade do uso',
    )
    date(s, 'lastDose', 'Última dose/aplicação')
    item(s, 'methodNotes', 'Detalhes do uso')
  }
  item(s, 'previousMethods', 'Métodos anteriores')
  yn(
    s,
    'unprotected',
    'Refere relação sem proteção ou falha contraceptiva recente',
    'Nega relação sem proteção ou falha contraceptiva recente',
    'Não sabe informar sobre relação sem proteção ou falha recente',
  )
  if (d.unprotected === 'Sim') date(s, 'unprotectedDate', 'Data da relação/falha mais recente')
  yn(
    s,
    'pregnancySymptoms',
    'Refere atraso menstrual ou sintomas sugestivos de gestação',
    'Nega atraso menstrual e sintomas sugestivos de gestação',
    'Não sabe informar sobre sintomas de gestação',
  )
  item(s, 'pregnancyBasis', 'Fundamentação da avaliação de gestação')
  item(s, 'pregnancyAssessment', 'Avaliação profissional quanto à possibilidade de gestação')
  item(s, 'pregnancyTest', 'Teste de gravidez')
  if (['Negativo', 'Positivo', 'Inconclusivo'].includes(scalar(d, 'pregnancyTest'))) {
    date(s, 'pregnancyTestDate', 'Data do teste de gravidez')
    item(s, 'pregnancyTestType', 'Tipo/valor do teste')
  }
  push(s)
  const h: string[] = []
  for (const [k, , label] of triage) {
    if (d[k] === 'Nega') h.push('Nega ' + label)
    else if (d[k] === 'Refere atual') h.push('Refere ' + label + ' atual')
    else if (d[k] === 'Refere antecedente') h.push('Refere antecedente de ' + label)
    else if (d[k] === 'Não sabe informar') h.push('Não sabe informar sobre ' + label)
  }
  item(h, 'healthDetails', 'Detalhes dos antecedentes')
  item(h, 'familyHistory', 'Histórico familiar')
  item(h, 'otherConditions', 'Outras condições/alergias')
  yn(
    h,
    'meds',
    'Refere uso de medicamentos/fitoterápicos',
    'Nega uso de medicamentos/fitoterápicos',
    'Não sabe informar medicamentos em uso',
  )
  if (d.meds === 'Sim') item(h, 'medList', 'Medicamentos informados')
  item(h, 'interactions', 'Revisão de interações')
  item(h, 'interactionNotes', 'Observações sobre interações')
  push(h)
  const e: string[] = []
  if (d.stiHistory === 'Nega') e.push('Nega histórico de IST')
  else if (d.stiHistory === 'Refere') {
    e.push('Refere histórico de IST')
    item(e, 'stiDetails', 'Detalhes/seguimento de IST')
  } else if (d.stiHistory === 'Não sabe informar') e.push('Não sabe informar histórico de IST')
  date(e, 'cytologyDate', 'Último citopatológico')
  item(e, 'cytologyStatus', 'Situação do citopatológico')
  item(e, 'cytologyResult', 'Resultado/seguimento do citopatológico')
  for (const [k, label] of tests) {
    if (v(d, k) || v(d, k + 'Date'))
      e.push(
        'Teste rápido para ' +
          label +
          ': ' +
          (v(d, k) || 'resultado não informado') +
          (v(d, k + 'Date') ? ' (data: ' + fmt(scalar(d, k + 'Date')) + ')' : ''),
      )
  }
  item(e, 'testNotes', 'Observações e condutas relativas aos testes')
  if (v(d, 'pa')) e.push('PA: ' + d.pa + ' mmHg')
  if (v(d, 'weight')) e.push('Peso: ' + d.weight + ' kg')
  item(e, 'physical', 'Exame físico')
  push(e)
  const c: string[] = []
  const conduct: Record<string, string[]> = {
    performed: [],
    requests: [],
    medical: [],
    guidance: [],
    followup: [],
    record: [],
  }
  const gs = choices(d, 'implantGuides')
    .filter((k) => guides[k])
    .map((k) => guides[k])
  if (gs.length) conduct.guidance.push('Realizadas orientações sobre ' + gs.join('; '))
  item(c, 'decision', 'Decisão da paciente')
  item(c, 'understanding', 'Compreensão')
  item(c, 'questions', 'Dúvidas e orientações adicionais')
  item(c, 'assessment', 'Avaliação e justificativa da conduta')
  item(c, 'consent', 'Termo de consentimento')
  item(c, 'scoreStatus', 'Avaliação de vulnerabilidade')
  if (d.scoreStatus === 'Realizado conforme protocolo local') {
    item(c, 'scoreProtocol', 'Instrumento/protocolo')
    item(c, 'scoreValue', 'Pontuação transcrita')
    item(c, 'scoreNotes', 'Resultado e necessidades de apoio')
  }
  push(c)
  const kinds: Record<string, string> = {
    preference: 'performed',
    pending: 'guidance',
    assessment: 'performed',
    medical: 'requests',
    referral: 'requests',
    exams: 'requests',
    counsel: 'guidance',
    support: 'performed',
  }
  choices(d, 'implantActions')
    .filter((k) => actions[k] && activeAction(k, scalar(d, 'requestStatus')))
    .forEach((k) => conduct[kinds[k]].push(actions[k]))
  if (d.requestStatus) {
    const key = [
      'Cadastro preenchido; ainda não enviado',
      'Solicitação enviada / inserida na regulação',
    ].includes(scalar(d, 'requestStatus'))
      ? 'requests'
      : 'followup'
    conduct[key].push('Situação da solicitação: ' + d.requestStatus)
  }
  if (v(d, 'reference')) conduct.requests.push('Protocolo/serviço de referência: ' + d.reference)
  if (v(d, 'requestedExams')) conduct.requests.push('Exames solicitados: ' + d.requestedExams)
  if (v(d, 'bridgePlan'))
    conduct.followup.push('Plano contraceptivo até avaliação/inserção: ' + d.bridgePlan)
  if (
    d.renewal === 'Avaliação médica solicitada; aguardando definição' &&
    !choices(d, 'implantActions').includes('medical')
  )
    conduct.requests.push(
      'Solicitada avaliação médica para renovação de medicamentos; aguardando definição',
    )
  else if (d.renewal === 'Avaliação médica solicitada; aguardando definição')
    conduct.requests.push('Renovação de medicamentos aguardando definição')
  else if (
    d.renewal === 'Avaliação médica solicitada e realizada; renovação conforme orientação médica'
  ) {
    conduct.requests.push('Solicitada avaliação médica')
    conduct.medical.push(
      'Avaliação médica realizada; medicamentos renovados conforme orientação médica' +
        (v(d, 'renewedMeds') ? ': ' + d.renewedMeds : ''),
    )
  } else if (d.renewal === 'Não')
    conduct.medical.push('Não houve renovação de medicamentos neste atendimento')
  if (v(d, 'medicalDecision'))
    conduct.medical.push('Decisão médica registrada: ' + d.medicalDecision)
  if (v(d, 'conduct')) conduct.record.push(scalar(d, 'conduct'))
  if (d.requestStatus === 'Inserção agendada')
    date(conduct.followup, 'insertionDate', 'Data da inserção agendada')
  if (d.contraceptiveReturnStatus || d.returnDate || d.returnPlace) {
    const status = scalar(d, 'contraceptiveReturnStatus')
      ? 'Retorno ' + scalar(d, 'contraceptiveReturnStatus').toLowerCase()
      : 'Retorno informado (situação não especificada)'
    conduct.followup.push(
      [
        status + (scalar(d, 'returnDate') ? ': ' + fmt(scalar(d, 'returnDate')) : ''),
        v(d, 'returnPlace'),
      ]
        .filter(Boolean)
        .join('; '),
    )
  }
  groups.push(...Care.conductBlocks(conduct))
  const end: string[] = []
  item(end, 'contact', 'Contato informado pela paciente')
  item(end, 'contactPreference', 'Preferência segura de contato')
  item(end, 'professional', 'Profissional responsável')
  push(end)
  if (
    !Object.entries(d).some(
      ([k, x]) =>
        !['output', 'stale'].includes(k) && (Array.isArray(x) ? x.length : String(x ?? '').trim()),
    )
  )
    throw Error('Preencha ao menos uma informação do atendimento.')
  return groups.join('\n\n')
}

export const Implante = { compose, activeAction }
