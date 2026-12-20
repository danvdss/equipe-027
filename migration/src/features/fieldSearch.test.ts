import { it, expect } from 'vitest'
import { indexLabel, searchFields } from './fieldSearch'

const fields = ['Data da consulta', 'Resultado do exame', 'Exame anterior', 'Exame'].map((label) =>
  indexLabel(label, 'Exame físico'),
)
it('prioriza nome exato, início, trecho e por fim a seção', () => {
  expect(searchFields(fields, '  EXAME ')).toEqual([...fields].reverse())
})
it('cruza nome e seção sem acentos, sem reordenar a ficha', () => {
  expect(searchFields(fields, 'fisico consulta')).toEqual([fields[0]])
  expect(searchFields(fields, 'físico')).toEqual(fields)
  expect(searchFields(fields, '')).toEqual(fields)
  expect(searchFields(fields, 'consulta anterior')).toEqual([])
})

it('mantém o atalho menstrual da DUM e respeita o nome completo de cada campo', () => {
  const group = 'História menstrual e obstétrica'
  const date = indexLabel('Data da última menstruação (DUM)', group)
  const cycle = indexLabel('Regularidade menstrual', group)
  expect(searchFields([date, cycle], 'menstrual')).toEqual([date, cycle])
  expect(searchFields([date, cycle], 'regularidade menstrual')).toEqual([cycle])
  expect(searchFields([date, cycle], 'DUM')).toEqual([date])
})
it('distingue números de item em grupos repetidos', () => {
  const rows = [10, 1, 11].map((n) => indexLabel('Frequência', 'Solicitação · ' + n))
  expect(searchFields(rows, 'solic 1 frequ')).toEqual([rows[1]])
  expect(searchFields(rows, '10 frequência')).toEqual([rows[0]])
})
