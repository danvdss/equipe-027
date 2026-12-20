import { scalar, selections } from './values'
import type { Values as Data } from '../index'
import { ChildCare } from './child'
import { Cervical } from './cervical'
import { PrenatalExams } from './prenatalExams'
export { ChildCare, Cervical }
export { Care } from './care'
export { Prenatal } from './prenatal'
export { DIU } from './diu'
export { Implante } from './implante'
export function inspect(d: Data, p: string) {
  const issues =
    p === 'child'
      ? ChildCare.issues(d)
      : p === 'cervical'
        ? Cervical.issues(d)
        : p === 'prenatal'
          ? PrenatalExams.issues(d)
          : []
  const add = (message: string, keys: string[], values: string[] = []) =>
    issues.push({ message, keys, values })
  const states = [...selections(d, 'state'), ...selections(d, 'evaluation')]
  if (
    states.includes('Sem queixas no momento') &&
    (d.complaint ||
      states.some((v) => ['Queixa principal', 'Refere queixas', 'Apresenta queixa'].includes(v)))
  )
    add(
      'Há registro de ausência de queixas e de queixa presente. Confira o relato e desmarque a opção incompatível ou revise a queixa.',
      ['c:state', 'c:evaluation', 'complaint'],
      [
        'Sem queixas no momento',
        'Queixa principal',
        'Refere queixas',
        'Apresenta queixa',
        scalar(d, 'complaint'),
      ].filter(Boolean),
    )
  for (const pair of [
    ['Bom estado geral', 'Regular estado geral'],
    ['Deambulando', 'Restrito ao leito'],
  ])
    if (pair.every((v) => states.includes(v)))
      add(
        'Foram selecionados estados incompatíveis. Mantenha apenas o que foi observado.',
        ['c:state', 'c:evaluation'],
        pair,
      )
  if (d.complaintStatus === 'none' && d.pnComplaint)
    add('Ausência de queixas e queixa descrita: revise a seleção ou a descrição.', [
      'complaintStatus',
      'pnComplaint',
    ])
  if (
    d.pregnancyTest === 'Positivo' &&
    d.pregnancyAssessment === 'Razoável certeza de ausência de gestação'
  )
    add('Teste positivo e conclusão de ausência de gestação: revise os dois registros.', [
      'pregnancyTest',
      'pregnancyAssessment',
    ])
  if (d.renewDone === 'Sim' && d.medicalDone !== 'Sim')
    add(
      'A renovação está confirmada sem avaliação médica realizada. Confira a avaliação ou altere a situação da renovação.',
      ['renewDone', 'medicalDone'],
    )
  if (d.medicalRequested === 'Não' && d.medicalDone === 'Sim')
    add(
      'A solicitação e a realização da avaliação médica estão incompatíveis. Revise essas etapas.',
      ['medicalRequested', 'medicalDone'],
    )
  if (d.referralStatus && d.referralStatus !== 'Realizado') {
    const groups = ['c:actions', 'c:returns', 'c:pnProcedures'].filter((k) =>
      d[k]?.includes('Encaminhamento realizado'),
    )
    if (groups.length)
      add(
        'Confira as situações incompatíveis do encaminhamento.',
        ['referralStatus', ...groups],
        [scalar(d, 'referralStatus'), 'Encaminhamento realizado'],
      )
  }
  if (d.g && ((d.p && +d.p > +d.g) || (d.a && +d.a > +d.g) || (d.p && d.a && +d.p + +d.a > +d.g)))
    add('G/P/A incompatíveis: confira os números de gestações, partos e abortamentos.', [
      'g',
      'p',
      'a',
    ])
  if (d.outcome === 'Inserção concluída') {
    if (['Inserção adiada', 'Paciente optou por não prosseguir'].includes(scalar(d, 'plan')))
      add(
        'A inserção concluída contradiz o planejamento informado. Revise o resultado ou o planejamento.',
        ['outcome', 'plan'],
      )
    if (
      d.consent === 'Paciente não consentiu' ||
      ['Prefere outro método', 'Não deseja prosseguir'].includes(scalar(d, 'choice'))
    )
      add(
        'A inserção concluída está incompatível com a decisão ou o consentimento. Confira o registro do atendimento.',
        ['outcome', 'consent', 'choice'],
      )
  }
  if (
    d.requestStatus === 'Inserção agendada' &&
    (d.consent === 'Paciente não consentiu neste momento' ||
      ['Não deseja prosseguir no momento', 'Prefere outro método'].includes(scalar(d, 'decision')))
  )
    add(
      'Agendamento incompatível com a decisão ou o consentimento registrados. Revise os campos.',
      ['requestStatus', 'consent', 'decision'],
    )
  for (const key of ['menarche', 'sexarche'])
    if (d[key] && d.age && +d[key] > +d.age)
      add(
        'O antecedente não pode ter idade maior que a idade atual informada. Confira os valores.',
        [key, 'age'],
      )
  const encounter = d.visitDate || d.recordDate
  for (const key of ['returnDate', 'scheduledDate', 'followDate'])
    if (d[key] && encounter && d[key] < encounter)
      add('A data de retorno ou agendamento é anterior ao atendimento. Confira ambas as datas.', [
        key,
        d.visitDate ? 'visitDate' : 'recordDate',
      ])
  const found = Object.keys(d).filter((k) => k.startsWith('epf_') && d[k])
  if (d.epfStatus === 'Não encontrados na amostra examinada' && (found.length || d.epfOther))
    add(
      'O EPF está negativo, mas há organismos registrados. Confira o laudo e revise o resultado ou os achados.',
      ['epfStatus', ...found, 'epfOther'],
    )
  return issues
}
