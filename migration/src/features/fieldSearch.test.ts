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
