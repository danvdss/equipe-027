import { describe, expect, it } from 'vitest'
import { findModules, laboratory, activeModules } from './modules'

describe('Índice de módulos', () => {
  it('mantém os 14 destinos e limita a navegação às rotas implementadas', () => {
    const modules = findModules('')
    expect(new Set(modules.map((module) => module.name)).size).toBe(14)
    expect(modules.filter((module) => module.path)).toEqual(activeModules)
  })

  it('aceita palavras fora da ordem, acentos omitidos e siglas', () => {
    expect(findModules('  geral   evolucao ')[0]?.name).toBe('Evolução geral')
    expect(findModules('DM has').map((module) => module.name)).toEqual(['Hipertensão + Diabetes'])
    expect(findModules('quickexam')).toEqual([laboratory])
    expect(findModules('nao-encontrado')).toEqual([])
  })
})
