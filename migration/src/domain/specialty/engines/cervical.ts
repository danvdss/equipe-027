import { scalar, selections } from './values'
import type { Values as Data, Issue } from '../index'
import { Care } from './care'

import { Narrative } from './narrative'

import { parseRecordDate, sentence } from './format'

const groups: [string, [string, string, (string | string[])?][]][] = [
  [
    'Atendimento',
    [
      ['cxType', 'Exame solicitado', ['Citopatológico do colo do útero', 'DNA-HPV oncogênico']],
      [
        'cxPurpose',
        'Finalidade',
        [
          'Rastreamento',
          'Repetição de coleta',
          'Seguimento de alteração anterior',
          'Investigação de sintomas',
          'Outra',
        ],
      ],
      ['cxReason', 'Indicação / motivo específico', 'area'],
      [
        'recordSetting',
        'Local do atendimento',
        ['Na unidade', 'No domicílio', 'À beira do leito', 'Sem especificar o local'],
      ],
      ['recordDate', 'Data do atendimento', 'date'],
      ['cxProfessional', 'Profissional responsável / registro', 'text'],
    ],
  ],
  [
    'História e relato',
    [
      [
        'cxComplaintState',
        'Queixas',
        ['Sem queixas relatadas', 'Com queixas relatadas', 'Não investigadas'],
      ],
      ['cxComplaint', 'Queixas / duração', 'area'],
      ['cxDum', 'DUM', 'date'],
      [
        'cxCycle',
        'Contexto menstrual',
        ['Ciclos presentes', 'Menopausa', 'Amenorreia', 'DUM desconhecida'],
      ],
      [
        'cxPregnancy',
        'Gestação informada',
        [
          'Nega gestação',
          'Gestante',
          'Possibilidade de gestação não esclarecida',
          'Não investigada',
        ],
      ],
      ['cxContraception', 'Contracepção em uso', 'text'],
      ['cxPrevious', 'Exame anterior', ['Realizado', 'Nunca realizado', 'Não sabe informar']],
      ['cxPreviousDate', 'Data do exame anterior', 'date'],
      ['cxPreviousResult', 'Exame anterior: tipo, resultado e fonte', 'area'],
      [
        'cxHistory',
        'Antecedentes relevantes: histerectomia, lesões, tratamento, imunossupressão',
        'area',
      ],
      [
        'cxPreparation',
        'Uso vaginal, sangramento ou outras condições que possam interferir',
        'area',
      ],
    ],
  ],
  [
    'Decisão e exame realizado',
    [
      [
        'cxExplanation',
        'Explicação do procedimento',
        ['Realizada; dúvidas esclarecidas', 'Não realizada'],
      ],
      [
        'cxConsent',
        'Concordância da paciente',
        ['Concorda com a coleta', 'Não deseja realizar neste momento', 'Solicitou interrupção'],
      ],
      ['cxExam', 'Exame especular', ['Realizado', 'Não realizado']],
      ['cxExternal', 'Inspeção externa, se realizada', 'area'],
      [
        'cxCervix',
        'Visualização do colo',
        [
          'Visualizado integralmente',
          'Visualizado parcialmente',
          'Não visualizado',
          'Ausente após histerectomia',
        ],
      ],
      [
        'cxAspect',
        'Aspecto do colo',
        ['Sem alterações macroscópicas observadas', 'Com alterações macroscópicas observadas'],
      ],
      [
        'cxSecretions',
        'Secreções observadas',
        ['Sem secreção anormal observada', 'Secreção observada'],
      ],
      ['cxFindings', 'Descrição dos achados / secreções / sangramento', 'area'],
      [
        'cxStatus',
        'Situação da coleta',
        [
          'Realizada',
          'Interrompida com amostra obtida',
          'Interrompida sem amostra',
          'Não realizada',
        ],
      ],
      ['cxNotDone', 'Motivo / dificuldades / decisão compartilhada', 'area'],
    ],
  ],
  [
    'Amostra e procedimento',
    [
      ['cxDate', 'Data da coleta', 'date'],
      ['cxMethod', 'Forma de coleta DNA-HPV', ['Coleta pelo profissional', 'Autocoleta recebida']],
      ['cxSite', 'Local da amostra', ['Colo uterino', 'Vaginal', 'Outro']],
      ['cxSiteOther', 'Especificar local / particularidades', 'text'],
      ['cxCytoTechnique', 'Técnica citopatológica', ['Convencional em lâmina', 'Em meio líquido']],
      [
        'cxCytoAreas',
        'Material citopatológico obtido',
        ['Ectocervical e endocervical', 'Ectocervical', 'Endocervical', 'Vaginal'],
      ],
      ['cxKit', 'Kit / meio / dispositivo utilizado', 'text'],
      ['cxSampleId', 'Identificador da amostra / requisição', 'text'],
      [
        'cxLabel',
        'Identificação e acondicionamento',
        ['Conferidos e realizados', 'Pendência identificada'],
      ],
      [
        'cxDispatch',
        'Encaminhamento da amostra',
        ['Encaminhada ao laboratório', 'Aguardando transporte', 'Não encaminhada'],
      ],
      ['cxLab', 'Laboratório / destino', 'text'],
      ['cxDispatchDate', 'Data do encaminhamento', 'date'],
      ['cxEvent', 'Intercorrências', ['Sem intercorrências observadas', 'Com intercorrências']],
      ['cxEventDetails', 'Intercorrências e medidas adotadas', 'area'],
      ['cxAfter', 'Condições após o procedimento / dor / sangramento', 'area'],
    ],
  ],
  [
    'Orientações e retorno',
    [
      ['cxGuidance', 'Orientações adicionais efetivamente realizadas', 'area'],
      ['cxPlan', 'Avaliação / conduta / encaminhamento', 'area'],
      [
        'cxResultState',
        'Disponibilidade do laudo',
        ['Aguardando resultado', 'Resultado já disponível em atendimento posterior'],
      ],
      ['cxReturnDate', 'Data prevista para retorno', 'date'],
      ['cxReturn', 'Prazo, local e forma de acesso ao resultado', 'text'],
    ],
  ],
]

const val = (d: Data, k: string) => String(d[k] ?? '').trim()

// A história e os achados do atendimento são comuns. Cada exame tem sua própria coleta.
const collectionFields = new Set([
  'cxPurpose',
  'cxReason',
  'cxExplanation',
  'cxConsent',
  'cxStatus',
  'cxNotDone',
  ...groups[3][1].map(([key]) => key),
  ...groups[4][1].map(([key]) => key),
  'c:cxGuides',
])

export function switchCervicalExam(current: Data, saved: Record<string, Data>, next: string) {
  const previous = scalar(current, 'cxType')
  // Na primeira escolha, vincular os campos que a pessoa já começou a preencher.
  if (!previous && !Object.keys(saved).length)
    return { values: { ...current, cxType: next }, saved }
  const visit: Data = {}
  const collection: Data = {}
  for (const [key, value] of Object.entries(current)) {
    if (collectionFields.has(key)) collection[key] = value
    else visit[key] = value
  }
  const remaining = { ...saved, [previous]: collection }
  delete remaining[next]
  return { values: { ...visit, ...saved[next], cxType: next }, saved: remaining }
}

const sampled = (d: Data) =>
  ['Realizada', 'Interrompida com amostra obtida'].includes(scalar(d, 'cxStatus'))

function active(k: string, d: Data) {
  if (['cxEvent', 'cxEventDetails', 'cxAfter'].includes(k))
    return ['Realizada', 'Interrompida com amostra obtida', 'Interrompida sem amostra'].includes(
      scalar(d, 'cxStatus'),
    )
  if (k.startsWith('cxCyto')) return sampled(d) && d.cxType === 'Citopatológico do colo do útero'
  if (k === 'cxMethod') return sampled(d) && d.cxType === 'DNA-HPV oncogênico'
  if (k === 'cxDispatchDate') return sampled(d) && d.cxDispatch === 'Encaminhada ao laboratório'
  if (k === 'cxLab') return sampled(d) && d.cxDispatch !== 'Não encaminhada'
  if (k === 'cxResultState') return !d.cxStatus || sampled(d)
  if (['cxCervix', 'cxAspect', 'cxSecretions', 'cxFindings'].includes(k))
    return d.cxExam === 'Realizado'
  if (groups[3][1].some((x) => x[0] === k)) return sampled(d)
  return true
}

function guideActive(text: string, d: Data) {
  if (text === 'Discutida a possibilidade de nova tentativa de coleta')
    return ['Interrompida sem amostra', 'Não realizada'].includes(scalar(d, 'cxStatus'))
  if (text === 'Orientada sobre possíveis desconfortos após a coleta')
    return sampled(d) || d.cxStatus === 'Interrompida sem amostra'
  return true
}

function compose(d: Data) {
  if (
    !Object.keys(d).some(
      (k) =>
        (k.startsWith('cx') || k === 'c:cxGuides') &&
        (Array.isArray(d[k]) ? d[k].length : val(d, k)),
    )
  )
    return ''
  const intro =
    Care.locationOpening(d) +
    (d.cxType === 'DNA-HPV oncogênico' && d.cxMethod === 'Autocoleta recebida' && sampled(d)
      ? ' para entrega de material obtido por autocoleta para teste de DNA-HPV oncogênico.'
      : d.cxType === 'Citopatológico do colo do útero'
        ? ' para coleta de material para exame citopatológico do colo do útero.'
        : d.cxType === 'DNA-HPV oncogênico'
          ? ' para coleta de material para teste de DNA-HPV oncogênico.'
          : (d.recordSetting === 'Na unidade' ? ' para atendimento' : '') +
            ' relacionado à coleta de exame do colo do útero.')
  const out = [intro]
  groups.forEach(([title, fields]) => {
    const parts = fields
      .filter(([k]) => !['cxType', 'recordSetting'].includes(k) && active(k, d) && val(d, k))
      .map(([k, label, type]) =>
        Narrative.field(
          k,
          label,
          type === 'date' ? val(d, k).split('-').reverse().join('/') : val(d, k),
          d,
        ),
      )
    if (title === 'Orientações e retorno')
      parts.unshift(...selections(d, 'cxGuides').filter((text) => guideActive(text, d)))
    if (parts.length) {
      const heading =
        title === 'Amostra e procedimento' && !sampled(d)
          ? 'Intercorrências e acompanhamento'
          : title === 'Decisão e exame realizado' && d.cxExam !== 'Realizado' && !sampled(d)
            ? 'Decisão e situação da coleta'
            : title
      out.push(heading + ': ' + parts.map(sentence).join(' '))
    }
  })
  return out.join('\n\n')
}

function issues(d: Data) {
  const a: Issue[] = [],
    add = (message: string, keys: string[]) =>
      a.push({ message, keys, values: keys.map((k) => val(d, k)).filter(Boolean) })
  if (d.cxComplaintState === 'Sem queixas relatadas' && val(d, 'cxComplaint'))
    add('Ausência de queixas e queixa descrita: revise o contexto ou a seleção.', [
      'cxComplaintState',
      'cxComplaint',
    ])
  if (sampled(d) && d.cxConsent === 'Não deseja realizar neste momento')
    add('Coleta com amostra registrada e recusa: confira os momentos e a situação da coleta.', [
      'cxStatus',
      'cxConsent',
    ])
  if (d.cxStatus === 'Realizada' && d.cxConsent === 'Solicitou interrupção')
    add(
      'Confira se a coleta foi concluída antes da solicitação de interrupção ou ajuste sua situação.',
      ['cxStatus', 'cxConsent'],
    )
  if (
    active('cxEvent', d) &&
    d.cxEvent === 'Sem intercorrências observadas' &&
    val(d, 'cxEventDetails')
  )
    add('Há descrição de intercorrência com seleção de ausência. Revise.', [
      'cxEvent',
      'cxEventDetails',
    ])
  if (
    d.cxExam === 'Realizado' &&
    ['Não visualizado', 'Ausente após histerectomia'].includes(scalar(d, 'cxCervix')) &&
    val(d, 'cxAspect')
  )
    add('Aspecto do colo preenchido sem colo visualizado. Confira os achados.', [
      'cxCervix',
      'cxAspect',
    ])
  if (
    sampled(d) &&
    d.cxType === 'Citopatológico do colo do útero' &&
    d.cxCytoAreas === 'Vaginal' &&
    d.cxSite === 'Colo uterino'
  )
    add('Local vaginal e colo uterino: confira a origem da amostra.', ['cxCytoAreas', 'cxSite'])
  if (
    sampled(d) &&
    d.cxType === 'DNA-HPV oncogênico' &&
    d.cxMethod === 'Autocoleta recebida' &&
    d.cxSite === 'Colo uterino'
  )
    add('Autocoleta com local cervical: confira o local efetivo registrado.', [
      'cxMethod',
      'cxSite',
    ])
  const previous = ['cxPreviousDate', 'cxPreviousResult'].filter((k) => val(d, k))
  if (d.cxPrevious === 'Nunca realizado' && previous.length)
    add('Há dados de exame anterior apesar da seleção “Nunca realizado”. Confira o histórico.', [
      'cxPrevious',
      ...previous,
    ])
  if (d.cxCycle === 'DUM desconhecida' && val(d, 'cxDum'))
    add('DUM desconhecida com data preenchida. Confira o contexto menstrual.', ['cxCycle', 'cxDum'])
  const dates: Record<string, Date | null> = {}
  for (const k of [
    'recordDate',
    'cxDum',
    'cxPreviousDate',
    'cxDate',
    'cxDispatchDate',
    'cxReturnDate',
  ]) {
    if (!active(k, d) || !val(d, k)) continue
    dates[k] = parseRecordDate(scalar(d, k))
    if (!dates[k]) add('Confira a data informada.', [k])
  }
  for (const k of ['cxDum', 'cxPreviousDate', 'cxDate']) {
    if (dates.recordDate && dates[k] && dates[k] > dates.recordDate)
      add('Data posterior ao atendimento: confira o registro.', ['recordDate', k])
  }
  if (dates.cxReturnDate && dates.recordDate && dates.cxReturnDate < dates.recordDate)
    add('Retorno anterior ao atendimento.', ['cxReturnDate', 'recordDate'])
  if (dates.cxDispatchDate && dates.cxDate && dates.cxDispatchDate < dates.cxDate)
    add('Encaminhamento anterior à coleta.', ['cxDispatchDate', 'cxDate'])
  return a
}

export const Cervical = { compose, issues, active, guideActive }
