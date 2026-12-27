import type { ClinicalKind } from './index'

// Cada registro tem data própria, independente da data da consulta.
export const presented = [
  {
    key: 'diaryPa',
    date: 'diaryPaDate',
    label: 'PA do diário · mmHg',
    dateLabel: 'Data do diário',
    source: 'Diário de pressão',
    name: 'PA',
    unit: ' mmHg',
    kind: 'has',
  },
  {
    key: 'reportGlucose',
    date: 'reportGlucoseDate',
    label: 'Glicemia do laudo · mg/dL',
    dateLabel: 'Data do laudo de glicemia',
    source: 'Laudo',
    name: 'glicemia',
    unit: ' mg/dL',
    kind: 'dm',
  },
  {
    key: 'reportA1c',
    date: 'reportA1cDate',
    label: 'HbA1c do laudo · %',
    dateLabel: 'Data do laudo de HbA1c',
    source: 'Laudo',
    name: 'HbA1c',
    unit: '%',
    kind: 'dm',
  },
] as const

export function presentedFor(kind: ClinicalKind) {
  return presented.filter((item) => kind === 'both' || kind === item.kind)
}

export const presentedLabels = Object.fromEntries(
  presented.flatMap(({ key, date, label, dateLabel }) => [
    [key, label],
    [date, dateLabel],
  ]),
)
