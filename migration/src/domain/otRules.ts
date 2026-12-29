import type { Values } from './ot'
import { katzClasses, totals } from './instruments'
export const absence = 'Ausência ou atendimento não realizado'
function selection(data: Values, key: string) {
  const value = data[key]
  return Array.isArray(value) ? value : []
}
const sentence = (s: string) => {
  s = String(s ?? '')
    .trim()
    .replace(/[.\s]+$/, '')
  return s ? s.charAt(0).toUpperCase() + s.slice(1) + '.' : ''
}
const domains = [
  'Autocuidado / AVD',
  'AIVD',
  'Gestão da saúde',
  'Descanso e sono',
  'Educação',
  'Trabalho',
  'Brincar',
  'Lazer',
  'Participação social',
]
const v = (d: Values, k: string) => String(d[k] ?? '').trim()
const date = (s: string) => (s ? s.split('-').reverse().join('/') : '')
function ids(d: Values, p: string) {
  return [
    ...new Set(
      Object.keys(d)
        .map((k) => k.replace(/^c:/, '').match(new RegExp('^' + p + '_(\\d+)_'))?.[1])
        .filter(Boolean),
    ),
  ]
    .map(Number)
    .sort((a, b) => a - b)
}
function mchat(r: Record<string, string>) {
  const out = { errors: [] as [string, string][], text: '' }
  const num = (s: string, max: number) => s !== '' && /^\d+$/.test(s) && +s <= max
  if (r.initial && !num(r.initial, 20))
    out.errors.push(['initial', 'O escore inicial deve ser inteiro entre 0 e 20.'])
  if (r.age && (!/^\d+(\.\d+)?$/.test(r.age) || +r.age <= 0))
    out.errors.push(['age', 'Confira a idade em meses.'])
  if (r.follow && !num(r.follow, 20))
    out.errors.push(['follow', 'Confira o escore inteiro do seguimento.'])
  if (r.follow && r.initial && +r.follow > +r.initial)
    out.errors.push([
      'follow',
      'O escore do seguimento não pode superar os itens inicialmente pontuados.',
    ])
  if (out.errors.length) return out
  if (!r.initial) return out
  // Registro documental enquanto a autorização para interpretação eletrônica estiver pendente.
  out.text = 'Interpretação automática indisponível.'
  return out
}
export function instrumentStatus(data: Values, id: number) {
  const r = testData(data, id)
  return r.name === 'M-CHAT-R/F' ? mchat(r) : null
}
function testData(d: Values, id: number) {
  const p = `otTest_${id}_`
  return Object.fromEntries(
    Object.entries(d)
      .filter(([k]) => k.startsWith(p))
      .map(([k, val]) => [k.slice(p.length), String(val).trim()]),
  )
}
export function issues(d: Values) {
  const a: { message: string; keys: string[] }[] = []
  const add = (msg: string, keys: string[]) => a.push({ message: msg, keys })
  if (d.otMode === absence) return a // hidden fields retained in draft, excluded from this encounter
  for (const id of ids(d, 'otTask')) {
    const p = `otTask_${id}_`,
      help = selection(d, 'c:' + p + 'help')
    if (
      help.includes('Sem ajuda de outra pessoa') &&
      help.some((x) => ['Ajuda física parcial', 'Ajuda física total'].includes(x))
    )
      add('Ajuda humana incompatível na mesma tarefa e contexto. Revise ou separe os momentos.', [
        'c:' + p + 'help',
      ])
  }
  if (d.otMode === 'Alta/encerramento' && d.otRegular === 'Mantidas' && !d.otDischargeReason)
    add('Explique a manutenção de sessões do mesmo plano após alta.', [
      'otRegular',
      'otDischargeReason',
    ])
  if (d.otReturnDate && d.recordDate && d.otReturnDate < d.recordDate)
    add('Retorno anterior ao atendimento.', ['otReturnDate', 'recordDate'])
  for (const id of ids(d, 'otTest')) {
    const p = `otTest_${id}_`,
      r = testData(d, id)
    if (
      r.status === 'Não aplicado' &&
      (r.initial || r.follow || Object.keys(r).some((k) => /^r\d+_value$/.test(k) && r[k]))
    )
      add('Instrumento não aplicado com resultado registrado. Confira a origem e a situação. ', [
        p + 'status',
      ])
    if (r.status === 'Não aplicado' && r.origin === 'Aplicação presencial nesta sessão')
      add(
        'A origem indica aplicação presencial, mas a situação indica que o instrumento não foi aplicado.',
        [p + 'origin'],
      )
    if (r.date && d.recordDate && r.date > d.recordDate)
      add('Data da aplicação posterior ao atendimento.', [p + 'date'])
    if (r.followDate && r.date && r.followDate < r.date)
      add('Seguimento anterior à aplicação inicial.', [p + 'followDate'])
    if (r.followDate && d.recordDate && r.followDate > d.recordDate)
      add('Seguimento posterior ao atendimento. Confira a data registrada.', [p + 'followDate'])
    if (r.name === 'M-CHAT-R/F') mchat(r).errors.forEach(([k, m]) => add(m, [p + k]))
    for (const key of Object.keys(r).filter((k) => /^r\d+_(type|value)$/.test(k))) {
      const row = key.slice(0, key.lastIndexOf('_') + 1)
      const type = r[row + 'type']
      if (key.endsWith('_type')) {
        if (r.name === 'Katz' && type === 'Percentil')
          add('Katz não utiliza percentil. Confira o tipo no relatório.', [p + key])
        continue
      }
      const value = r[key]
      if (
        r.name === 'Katz' &&
        type === 'Classificação do relatório' &&
        !katzClasses.includes(value)
      )
        add('Confira a classificação de Katz de A a G ou Outro.', [p + key])
      const versions = totals[r.name]
      if (!versions) continue
      if (!type)
        add('Indique se o resultado é total, subdomínio ou outro tipo.', [p + row + 'type'])
      if (type !== 'Bruto') continue
      if (!Object.hasOwn(versions, r.version)) {
        add('Selecione a versão indicada no documento externo.', [p + 'version'])
        continue
      }
      const [min, max] = versions[r.version]
      if (!/^\d+$/.test(value) || +value < min || +value > max)
        add(`Confira o total inteiro de ${min} a ${max} pontos no documento externo.`, [p + key])
    }
    for (const k of Object.keys(r).filter((k) => /^r\d+_type$/.test(k) && r[k] === 'Percentil')) {
      const value = r[k.replace('_type', '_value')]
      if (value && (!/^\d+(?:[.,]\d+)?$/.test(value) || +value.replace(',', '.') > 100))
        add('Percentil deve estar entre 0 e 100.', [p + k.replace('_type', '_value')])
    }
  }
  return a
}
export function compose(d: Values, notes = '') {
  // Montar a seção objetiva pelos campos. Um relato livre também pode conter "O:".
  if (d.otMode === absence) notes = ''
  const contentKeys = Object.keys(d).filter(
    (k) =>
      (k.startsWith('ot') || k.startsWith('c:ot')) &&
      ![
        'otMode',
        'otPerson',
        'otFormat',
        'otLocation',
        'otProfessional',
        'otCrefito',
        'otObservation',
        'otSource',
        'otAbsentReason',
        'otContact',
        'otAbsentPlan',
      ].includes(k),
  )
  if (
    !contentKeys.some((k) => (Array.isArray(d[k]) ? d[k].length : v(d, k))) &&
    d.otMode !== absence &&
    !notes
  )
    return ''
  const who = d.otPerson || 'Paciente',
    mode = v(d, 'otMode'),
    absent = mode === absence,
    S: string[] = [],
    O: string[] = [],
    A: string[] = [],
    P: string[] = []
  const put = (arr: string[], k: string, label: string) => {
    if (v(d, k)) arr.push(sentence((label ? label + ': ' : '') + v(d, k)))
  }
  const opening = absent
    ? 'Atendimento de Terapia Ocupacional não realizado.'
    : mode === 'Orientação a familiar/cuidador'
      ? 'Realizado atendimento de orientação em Terapia Ocupacional.'
      : mode === 'Participação em grupo'
        ? `${who} participa de atendimento grupal de Terapia Ocupacional.`
        : mode === 'Visita domiciliar' || d.otLocation === 'Domicílio'
          ? 'Realizado atendimento domiciliar de Terapia Ocupacional.'
          : `${who} recebe atendimento de Terapia Ocupacional${d.otLocation ? ' em ' + (d.otLocation === 'Outro' ? d.otLocationOther || 'local informado' : v(d, 'otLocation').toLowerCase()) : ''}${mode ? ' — ' + mode.toLowerCase() : ''}.`
  if (absent) {
    put(S, 'otAbsentReason', 'Motivo conhecido')
    put(P, 'otContact', 'Contato realizado')
    put(P, 'otAbsentPlan', 'Conduta')
  } else {
    put(S, 'otParticipants', 'Participantes')
    put(S, 'otSource', 'Fonte do relato')
    put(S, 'otSourceOther', 'Fonte especificada')
    for (const [k, l] of [
      ['otDemand', 'Demanda'],
      ['otPriority', 'Prioridade'],
      ['otReport', 'Relato'],
      ['otHistory', 'História ocupacional'],
      ['otInterests', 'Interesses'],
      ['otRoutine', 'Rotina e papéis'],
      ['otStrengths', 'Potencialidades'],
      ['otBarriers', 'Barreiras'],
    ])
      put(S, k, l)
    for (let i = 0; i < domains.length; i++) {
      const s = [
        v(d, 'otDomain' + i + 'Task'),
        v(d, 'otDomain' + i + 'Context'),
        v(d, 'otDomain' + i + 'Impact'),
      ].filter(Boolean)
      if (s.length) S.push(sentence(domains[i] + ': ' + s.join('; ')))
    }
    for (const id of ids(d, 'otTask')) {
      const p = `otTask_${id}_`,
        help = selection(d, 'c:' + p + 'help')
      const bits = [
        v(d, p + 'task'),
        v(d, p + 'context'),
        v(d, p + 'performance'),
        ...help,
        v(d, p + 'resource'),
      ].filter(Boolean)
      if (bits.length)
        (d.otObservation === 'Relatado, não observado nesta sessão' ? S : O).push(
          sentence(
            (d.otObservation === 'Relatado, não observado nesta sessão'
              ? 'Desempenho relatado, não observado'
              : d.otObservation === 'Observado nesta sessão'
                ? 'Desempenho observado'
                : 'Desempenho registrado (fonte não informada)') +
              ': ' +
              bits.join('; '),
          ),
        )
    }
    for (const [k, l] of [
      ['otGoal', 'Objetivo funcional'],
      ['otAgreement', 'Pactuação'],
      ['otIndicator', 'Indicador'],
      ['otAnalysis', 'Análise profissional'],
      ['otComparison', 'Comparação e referência'],
    ])
      put(A, k, l)
    const selected = selection(d, 'c:otInterventions')
    if (selected.length) P.push(sentence('Intervenções registradas: ' + selected.join('; ')))
    for (const [k, l] of [
      ['otIntervention', 'Procedimento realizado'],
      ['otPurpose', 'Finalidade'],
      ['otAdaptation', 'Estratégia / ajuda'],
      ['otDuration', 'Duração'],
      ['otGuidance', 'Orientações realizadas'],
      ['otRecipient', 'Destinatário'],
      ['otUnderstanding', 'Compreensão verificada'],
      ['otPlan', 'Plano'],
      ['otReferral', 'Articulação / encaminhamento realizado'],
      ['otReturn', 'Retorno'],
      ['otRegular', 'Sessões regulares'],
      ['otDischargeReason', 'Alta / justificativa'],
    ])
      put(P, k, l)
    if (d.otReturnDate) P.push(sentence('Retorno em ' + date(v(d, 'otReturnDate'))))
    put(O, 'otResponse', 'Resposta observada')
    put(O, 'otEvents', 'Intercorrências registradas')
    for (const id of ids(d, 'otTest')) {
      const r = testData(d, id)
      if (!r.name) continue
      const name = r.name === 'Outro' ? r.other || 'Instrumento não identificado' : r.name
      const bits = [
        (r.status === 'Não aplicado'
          ? 'Registro de '
          : r.origin === 'Resultado externo apresentado'
            ? 'Apresentado resultado de '
            : r.origin === 'Aplicação presencial nesta sessão'
              ? 'Aplicação presencial de '
              : 'Registro de ') + name,
        r.version ? 'versão ' + r.version : '',
        r.language,
        r.date ? 'em ' + date(r.date) : '',
        r.informant ? 'informante: ' + r.informant : '',
        r.examiner ? 'aplicador: ' + r.examiner : '',
        r.status === 'Não aplicado'
          ? 'instrumento não aplicado'
          : r.status
            ? 'aplicação ' + r.status.toLowerCase()
            : 'situação da aplicação não informada',
        r.reason,
        r.conditions ? 'limitações: ' + r.conditions : '',
      ]
      for (const [k, l] of [
        ['purpose', 'finalidade'],
        ['procedure', 'procedimento'],
        ['task', 'tarefa'],
        ['response', 'desempenho'],
        ['support', 'ajuda/adaptação'],
        ['time', 'tempo'],
        ['attempts', 'tentativas/acertos'],
        ['difficulty', 'dificuldades'],
      ])
        if (r[k]) bits.push(l + ': ' + r[k])
      for (const n of [
        ...new Set(
          Object.keys(r)
            .map((k) => k.match(/^r(\d+)_/)?.[1])
            .filter(Boolean),
        ),
      ]) {
        const s = ['domain', 'value', 'type', 'unit', 'note']
          .map((k) => r['r' + n + '_' + k])
          .filter(Boolean)
        if (s.length) bits.push(s.join(' — '))
      }
      if (name === 'M-CHAT-R/F') {
        if (r.algorithm) bits.push('referência conferida: ' + r.algorithm)
        if (r.age) bits.push('idade na aplicação: ' + r.age + ' meses')
        if (r.initial) bits.push('escore inicial informado: ' + r.initial)
        if (r.followState) bits.push('seguimento: ' + r.followState.toLowerCase())
        if (r.follow) bits.push('escore de seguimento informado: ' + r.follow)
        if (r.followDate) bits.push('seguimento em ' + date(r.followDate))
        const m = mchat(r)
        if (m.text) bits.push(m.text)
      }
      O.push(bits.filter(Boolean).map(sentence).join(' '))
      if (r.interpretation)
        A.push(sentence(name + ' — interpretação profissional: ' + r.interpretation))
      if (r.impact) A.push(sentence(name + ' — repercussão ocupacional: ' + r.impact))
      if (r.plan) P.push(sentence(name + ' — plano registrado: ' + r.plan))
    }
  }
  if (!absent && !notes && ![S, O, A, P].some((items) => items.length)) return ''
  const performed = P.filter((x) =>
      /^(Intervenções registradas|Procedimento realizado|Finalidade|Estratégia \/ ajuda|Duração|Orientações realizadas|Destinatário|Compreensão verificada|Articulação \/ encaminhamento realizado|Contato realizado):/.test(
        x,
      ),
    ),
    planned = P.filter((x) => !performed.includes(x))
  const response = O.filter((x) => /^(Resposta observada|Intercorrências registradas):/.test(x)),
    observed = O.filter((x) => !response.includes(x))
  const groups: [string, string[]][] =
    d.otFormat === 'SOAP'
      ? [
          ['S', S],
          ['O', notes ? [[notes, O.join(' ')].filter(Boolean).join('\n')] : O],
          ['A', A],
          ['P', P],
        ]
      : [
          ['Relato', S],
          ['Atividade e avaliação', observed],
          ['Sinais e condições de observação', notes ? [notes] : []],
          [absent ? 'Contato' : 'Intervenção', performed],
          ['Resposta à intervenção', response],
          ['Análise profissional', A],
          ['Plano', planned],
        ]
  const blocks = [
    opening,
    ...groups.filter(([, x]) => x.length).map(([l, x]) => l + ': ' + x.join(' ')),
  ]
  if (d.otProfessional || d.otCrefito)
    blocks.push(
      sentence(
        [
          'Profissional: ' + (d.otProfessional || 'não informado'),
          d.otCrefito ? 'CREFITO ' + d.otCrefito : '',
        ]
          .filter(Boolean)
          .join(' — '),
      ),
    )
  if (d.recordDate)
    blocks.push(
      sentence((absent ? 'Data da ocorrência: ' : 'Atendimento em ') + date(v(d, 'recordDate'))),
    )
  return blocks.join('\n\n')
}
export function warnings(d: Values) {
  const result: { key: string; text: string }[] = []
  const need = (key: string, label: string) => {
    if (!v(d, key)) result.push({ key, text: 'Não registrado: ' + label + '.' })
  }
  need('otMode', 'modalidade')
  need('recordDate', 'data do atendimento')
  need('otProfessional', 'profissional')
  need('otCrefito', 'CREFITO')
  if (d.otMode === absence) {
    need('otAbsentPlan', 'conduta para atendimento não realizado')
    return result
  }
  need('otDemand', 'demanda do atendimento')
  need('otPlan', 'plano / próximos passos')
  if (selection(d, 'c:otInterventions').length) {
    need('otIntervention', 'atividade/procedimento realizado')
    need('otPurpose', 'finalidade da intervenção')
    need('otResponse', 'resposta observada')
  }
  for (const id of ids(d, 'otTest')) {
    const r = testData(d, id),
      p = `otTest_${id}_`
    for (const [k, l] of [
      ['name', 'nome do instrumento'],
      ['version', 'versão'],
      ['origin', 'origem'],
      ['status', 'estado da aplicação'],
      ['date', 'data da aplicação'],
    ])
      need(p + k, l)
    if (['Parcial', 'Interrompida'].includes(r.status))
      need(p + 'reason', 'motivo da aplicação incompleta')
  }
  return result
}
