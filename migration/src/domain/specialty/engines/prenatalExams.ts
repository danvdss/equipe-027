import { scalar } from './values'
import type { Values as Data, Issue } from '../index'
import { sentence } from './format'
const reactive = ['Não reagente', 'Reagente', 'Indeterminado', 'Inválido']
const catalog: Record<string, [string, [string, string, string[]?][]]> = {
  hemogram: [
    'Hemograma',
    [
      ['hb', 'Hemoglobina (g/dL)'],
      ['ht', 'Hematócrito (%)'],
      ['leuc', 'Leucócitos (/mm³)'],
      ['plat', 'Plaquetas (/mm³)'],
      ['detail', 'Outros parâmetros e unidades'],
    ],
  ],
  blood: [
    'Tipagem ABO / Rh',
    [
      ['abo', 'Grupo ABO', ['A', 'B', 'AB', 'O']],
      ['rh', 'Fator Rh', ['Positivo', 'Negativo', 'Indeterminado']],
    ],
  ],
  glucose: ['Glicemia de jejum', [['value', 'Glicemia (mg/dL)']]],
  vdrl: [
    'VDRL',
    [
      ['result', 'Resultado', reactive],
      ['titer', 'Titulação conforme laudo (ex.: 1:8)'],
    ],
  ],
  coombs: [
    'Coombs indireto / pesquisa de anticorpos irregulares',
    [
      ['result', 'Resultado', ['Negativo', 'Positivo', 'Indeterminado']],
      ['antibody', 'Anticorpo identificado / título conforme laudo'],
    ],
  ],
  totg: [
    'TOTG 75 g',
    [
      ['fast', 'Jejum (mg/dL)'],
      ['one', 'Após 1 hora (mg/dL)'],
      ['two', 'Após 2 horas (mg/dL)'],
      ['conditions', 'Condições / interrupção / observações'],
    ],
  ],
  eas: [
    'EAS / sumário de urina',
    [
      ['density', 'Densidade'],
      ['ph', 'pH'],
      ['protein', 'Proteínas (resultado e unidade)'],
      ['glucose', 'Glicose (resultado e unidade)'],
      ['nitrite', 'Nitrito', ['Negativo', 'Positivo']],
      ['leuco', 'Leucócitos (valor e unidade)'],
      ['red', 'Hemácias (valor e unidade)'],
      ['bacteria', 'Bactérias / sedimento / outros achados'],
    ],
  ],
  culture: [
    'Urocultura',
    [
      [
        'result',
        'Resultado',
        [
          'Sem crescimento bacteriano',
          'Com crescimento bacteriano',
          'Flora mista / possível contaminação',
          'Inconclusivo',
        ],
      ],
      ['organism', 'Microrganismo(s)'],
      ['count', 'Contagem (UFC/mL)'],
      ['antibiogram', 'Antibiograma conforme laudo'],
    ],
  ],
  usg: [
    'Ultrassonografia',
    [
      [
        'type',
        'Tipo',
        [
          'Obstétrica',
          'Transvaginal',
          'Morfológica do 1º trimestre',
          'Morfológica do 2º trimestre',
          'Obstétrica com Doppler',
          'Outra',
        ],
      ],
      ['weeks', 'IG no laudo: semanas'],
      ['days', 'IG no laudo: dias (0–6)'],
      ['fetuses', 'Número de fetos'],
      ['bcf', 'BCF (bpm)'],
      ['weight', 'Peso fetal estimado (g)'],
      ['percentile', 'Percentil e curva de referência'],
      ['placenta', 'Placenta'],
      ['fluid', 'Líquido amniótico / medida e unidade'],
      ['findings', 'Biometria, Doppler, conclusão e demais achados'],
    ],
  ],
  trSyph: [
    'Teste rápido para sífilis (treponêmico)',
    [
      ['result', 'Resultado', reactive],
      ['kit', 'Kit / lote / identificação, se registrado'],
    ],
  ],
  trHiv: [
    'Teste rápido para HIV',
    [
      ['result', 'Resultado', reactive],
      ['stage', 'Etapa / teste 1 ou 2 / identificação do kit'],
    ],
  ],
  trB: [
    'Teste rápido para hepatite B (HBsAg)',
    [
      ['result', 'Resultado', reactive],
      ['kit', 'Kit / lote / identificação, se registrado'],
    ],
  ],
  trC: [
    'Teste rápido para hepatite C (anti-HCV)',
    [
      ['result', 'Resultado', reactive],
      ['kit', 'Kit / lote / identificação, se registrado'],
    ],
  ],
  toxo: [
    'Toxoplasmose IgG / IgM',
    [
      ['igg', 'IgG', reactive],
      ['igm', 'IgM', reactive],
      ['values', 'Valores, unidades e referência do laboratório'],
      ['avidity', 'Avidez de IgG, quando realizada'],
    ],
  ],
  hiv: [
    'HIV laboratorial',
    [
      ['result', 'Resultado conforme laudo'],
      ['method', 'Método / etapa do algoritmo'],
    ],
  ],
  hbv: ['HBsAg laboratorial', [['result', 'Resultado', reactive]]],
  hcv: ['Anti-HCV laboratorial', [['result', 'Resultado', reactive]]],
  htlv: ['HTLV I/II', [['result', 'Resultado', reactive]]],
  electro: ['Eletroforese de hemoglobina', [['result', 'Resultado conforme laudo']]],
  gbs: [
    'Cultura para estreptococo do grupo B',
    [
      ['result', 'Resultado', ['Negativo', 'Positivo', 'Inconclusivo']],
      ['site', 'Local da coleta'],
    ],
  ],
  other: [
    'Outro exame',
    [
      ['name', 'Nome do exame'],
      ['result', 'Resultado, unidade e referência'],
    ],
  ],
}
const value = (d: Data, k: string) => String(d[k] ?? '').trim()
function records(d: Data) {
  return [
    ...new Set(
      Object.keys(d)
        .map((k) => k.match(/^(pnLab_[123]_\d+)_/)?.[1])
        .filter((k) => k !== undefined),
    ),
  ].sort((a, b) => +a.split('_')[1] - +b.split('_')[1] || +a.split('_')[2] - +b.split('_')[2])
}
function compose(d: Data) {
  const by: Record<string, string[]> = {}
  for (const p of records(d)) {
    const c = catalog[scalar(d, p + '_kind')]
    if (!c) continue
    const status = value(d, p + '_status'),
      date = value(d, p + '_date'),
      report = value(d, p + '_report'),
      source = value(d, p + '_source')
    const bits = c[1]
      .filter(([k]) => value(d, p + '_' + k))
      .map(([k, l]) => (k === 'result' ? '' : l + ': ') + value(d, p + '_' + k))
    if (!bits.length && !status && !date && !report && !source && !value(d, p + '_note')) continue
    const context = [
      date ? 'coleta / realização em ' + date.split('-').reverse().join('/') : '',
      report ? 'laudo em ' + report.split('-').reverse().join('/') : '',
      source ? 'fonte: ' + source.toLowerCase() : '',
    ].filter(Boolean)
    let text = c[0] + (context.length ? ' (' + context.join('; ') + ')' : '')
    if (status && !(status === 'Resultado disponível' && bits.length))
      bits.unshift(status.toLowerCase())
    if (value(d, p + '_note')) bits.push('Observações / conduta: ' + value(d, p + '_note'))
    text += bits.length ? ': ' + bits.join('; ') : ''
    ;(by[p.split('_')[1]] ??= []).push(text)
  }
  return Object.entries(by)
    .map(([t, rows]) => `Exames do ${t}º trimestre: ` + rows.map(sentence).join(' '))
    .join('\n\n')
}
function issues(d: Data) {
  const out: Issue[] = []
  const add = (message: string, keys: string[]) =>
    out.push({ message, keys, values: keys.map((k) => value(d, k)).filter(Boolean) })
  for (const p of records(d)) {
    const kind = scalar(d, p + '_kind'),
      c = catalog[kind]
    if (!c) continue
    const trimester = p.split('_')[1],
      index = new Map([
        ['hbv', 4],
        ['hcv', 5],
        ['htlv', 6],
      ]).get(kind),
      protege = 'protege' + trimester
    if (
      index !== undefined &&
      d[protege + 'Status'] === 'available' &&
      value(d, p + '_date') &&
      d[p + '_date'] === d[protege + 'Date'] &&
      value(d, p + '_result') &&
      value(d, p + '_result').toLowerCase() === value(d, protege + 'Result' + index).toLowerCase()
    )
      add(
        c[0] +
          ': mesmo resultado e data também registrados no Protege. Confira se é a mesma coleta antes de remover a repetição.',
        [p + '_result', protege + 'Result' + index],
      )
    const k = (x: string) => p + '_' + x,
      results = c[1]
        .filter(
          ([key]) =>
            !['name', 'kit', 'stage', 'method', 'site', 'type'].includes(key) && value(d, k(key)),
        )
        .map(([key]) => k(key))
    if (
      results.length &&
      ['Solicitado', 'Coletado / realizado, aguardando resultado', 'Não realizado'].includes(
        scalar(d, k('status')),
      )
    )
      add(
        c[0] +
          ': resultado preenchido com situação pendente ou não realizada. Confira a situação e a data.',
        [k('status'), ...results],
      )
    if (results.length && !d[k('status')])
      add(c[0] + ': informe a situação do resultado para contextualizar o registro.', [k('status')])
    for (const key of ['date', 'report']) {
      const s = value(d, k(key))
      if (!s) continue
      const dt = new Date(s + 'T12:00:00Z')
      if (
        Number.isNaN(dt.getTime()) ||
        dt.toISOString().slice(0, 10) !== s ||
        +s.slice(0, 4) < 1900
      )
        add('Confira a data do exame.', [k(key)])
      else if (d.visitDate && s > d.visitDate)
        add('Exame ou laudo com data posterior à consulta. Confira o registro.', [
          k(key),
          'visitDate',
        ])
    }
    if (d[k('report')] && d[k('date')] && d[k('report')] < d[k('date')])
      add('Laudo anterior à coleta / realização.', [k('date'), k('report')])
    if (
      kind === 'culture' &&
      d[k('result')] === 'Sem crescimento bacteriano' &&
      value(d, k('organism'))
    )
      add('Urocultura sem crescimento com microrganismo descrito. Revise.', [
        k('result'),
        k('organism'),
      ])
    if (kind === 'vdrl' && d[k('result')] === 'Não reagente' && value(d, k('titer')))
      add('VDRL não reagente com titulação registrada. Confira o laudo.', [k('result'), k('titer')])
    if (
      kind === 'usg' &&
      value(d, k('days')) &&
      (!/^\d+$/.test(scalar(d, k('days'))) || +scalar(d, k('days')) > 6)
    )
      add('Na idade gestacional da USG, informe dias entre 0 e 6.', [k('days')])
  }
  return out
}

export const PrenatalExams = { compose, issues }
