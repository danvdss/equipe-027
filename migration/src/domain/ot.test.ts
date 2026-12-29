import { it, expect } from 'vitest'
import { reviewOT, absence, sections } from './ot'
import { defaults, drawSheet } from './prescription'
const modes = sections[0].fields.find((f) => f.key === 'otMode')!.options!
it.each(modes)('separa a modalidade %s', (mode) => {
  const text = reviewOT({
    otMode: mode,
    otDemand: 'Demanda fictícia',
    otAbsentReason: 'Motivo fictício',
    stage00: 'Teste pré',
    stage10: 'Teste pós',
  }).text
  expect(text.includes('Motivo fictício')).toBe(mode === absence)
  for (const x of ['Demanda fictícia', 'Teste pré', 'Teste pós'])
    expect(text.includes(x)).toBe(mode !== absence)
})
it('preserva o zero e distingue origem, resultados, análise e plano', () => {
  const out = reviewOT({
    otFormat: 'SOAP',
    otTest_1_name: 'Katz',
    otTest_1_origin: 'Resultado externo apresentado',
    otTest_1_r1_value: '0',
    otTest_1_r1_type: 'Bruto',
    otTest_1_r2_value: 'segundo resultado',
    otTest_1_interpretation: 'Análise fictícia',
    otTest_1_plan: 'Plano fictício',
  })
  expect(out.errors).toEqual({})
  expect(out.text).toMatch(
    /O: Apresentado resultado de Katz.*0.*Bruto.*Segundo resultado.*A: .*Análise fictícia.*P: .*Plano fictício/is,
  )
})
it.each([
  ['Katz', '', 'Percentil', '30', false],
  ['Katz', '', 'Classificação do relatório', 'G', true],
  ['Katz', '', 'Classificação do relatório', 'Outro', true],
  ['Katz', '', 'Classificação do relatório', 'H', false],
  ['Lawton e Brody', 'Freitas e Miranda', 'Bruto', '9', true],
  ['Lawton e Brody', 'Freitas e Miranda', 'Bruto', '8', false],
  ['Lawton e Brody', 'Freitas e Miranda', 'Bruto', '28', false],
  ['Lawton e Brody', 'Freitas e Miranda', 'Subdomínio', '2', true],
  ['MoCA', '', 'Bruto', '12', false],
  ['MoCA', '30 pontos', 'Bruto', '30', true],
  ['MoCA', '30 pontos', 'Bruto', '31', false],
  ['MoCA', '22 pontos', 'Bruto', '23', false],
  ['MoCA', '15 pontos', 'Bruto', '16', false],
  ['MoCA', '15 pontos', 'Bruto', '0', true],
])('confere o resultado externo %s %s %s %s', (name, version, type, value, valid) => {
  const out = reviewOT({
    otTest_3_name: name,
    otTest_3_version: version,
    otTest_3_origin: 'Resultado externo apresentado',
    otTest_3_r2_type: type,
    otTest_3_r2_value: value,
  })
  expect(Object.keys(out.errors).length === 0).toBe(valid)
})
it('exclui campos inativos e não presume uma sessão', () => {
  expect(reviewOT({}).text).toBe('')
  expect(
    reviewOT({
      otLocationOther: 'oculto',
      otSourceOther: 'oculto',
      otTest_1_name: 'Katz',
      otTest_1_initial: 'oculto',
    }).text,
  ).not.toContain('oculto')
})
it('separa ajuda por tarefa', () => {
  const d = {
    'c:otTask_1_help': ['Sem ajuda de outra pessoa'],
    'c:otTask_2_help': ['Ajuda física total'],
  }
  expect(reviewOT(d).errors).toEqual({})
  expect(Object.keys(reviewOT({ 'c:otTask_1_help': Object.values(d).flat() }).errors)).toHaveLength(
    1,
  )
})
it('valida datas, percentil e origem do instrumento', () => {
  const { errors } = reviewOT({
    recordDate: '2026-12-19',
    otReturnDate: '2026-11-19',
    otTest_5_date: '2027-01-01',
    otTest_5_r1_type: 'Percentil',
    otTest_5_r1_value: '101',
  })
  expect(Object.keys(errors).sort()).toEqual([
    'otReturnDate',
    'otTest_5_date',
    'otTest_5_name',
    'otTest_5_r1_value',
  ])
})
it('preserva o escore informado sem interpretar uma edição divergente ou de idioma incompatível', () => {
  const base = {
    otTest_1_name: 'M-CHAT-R/F',
    otTest_1_status: 'Completa',
    otTest_1_initial: '8',
    otTest_1_age: '24',
    otTest_1_algorithm: 'M-CHAT-R/F · Português brasileiro · arquivo oficial 2018',
  }
  for (const fields of [
    { otTest_1_version: '2019', otTest_1_language: 'Português brasileiro' },
    { otTest_1_version: '2018', otTest_1_language: 'Português brasileiro' },
    { otTest_1_version: '2018', otTest_1_language: 'Inglês' },
  ]) {
    const { text } = reviewOT({ ...base, ...fields })
    expect(text).toContain('Escore inicial informado: 8')
    expect(text).toContain('indisponível')
    expect(text).not.toMatch(/rastreio positivo|seguimento dispensável/i)
  }
})
it('não interpreta rastreio sem referência conferida', () => {
  expect(
    reviewOT({ otTest_1_name: 'M-CHAT-R/F', otTest_1_status: 'Completa', otTest_1_initial: '8' })
      .text,
  ).toContain('indisponível')
})
it('calibra as duas vias de forma independente e bloqueia valores fora de faixa', () => {
  const points: number[][] = []
  const ctx = {
    drawImage() {},
    save() {},
    restore() {},
    translate() {},
    rotate() {},
    measureText: () => ({ width: 24 }),
    fillText: (s: string, x: number, y: number) => {
      if (s === 'Teste') points.push([x, y])
    },
  } as unknown as CanvasRenderingContext2D
  const draw = (c = defaults) =>
    drawSheet(
      ctx,
      {} as HTMLImageElement,
      { nome: 'Teste', endereco: 'Rua', medicamento1: 'Exemplo', medicamento1Pos: 'Posologia' },
      c,
    )
  expect(draw()).toEqual([])
  expect(draw({ ...defaults, rightY: 2, leftX: -1 })).toEqual([])
  expect(points[2][0] - points[0][0]).toBeCloseTo(-1684 / 297)
  expect(points[3][1] - points[1][1]).toBeCloseTo((2 * 1190) / 210)
  expect(points[2][1]).toBe(points[0][1])
  expect(points[3][0]).toBe(points[1][0])
  expect(draw({ ...defaults, rightY: 4 })).toHaveLength(1)
})
it('mantém o texto livre intacto mesmo com marcadores SOAP digitados pelo autor', () => {
  const otReport = 'Texto original\nO: trecho do relato\nA: ainda relato'
  const { text } = reviewOT({
    otFormat: 'SOAP',
    otReport,
    stage00: 'Pré fictício',
    stage10: 'Pós fictício',
    otPlan: 'Próximo passo',
  })
  expect(text).toContain(otReport)
  expect(text).toMatch(/ainda relato\.\n\nO: Sinais.*Pré fictício\n.*Pós fictício\n\nP: Plano/s)
})
it('separa medidas do plano, da assinatura e da ausência', () => {
  const values = {
    stage00: 'Antes A',
    stage10: 'Depois B',
    recordDate: '2026-12-20',
    otProfessional: 'Equipe fictícia',
    otPlan: 'Reavaliar',
  }
  expect(reviewOT(values).text).toMatch(/Antes A.*Depois B.*Plano:.*Reavaliar.*Equipe fictícia/s)
  const missing = reviewOT({ ...values, otMode: absence })
  expect(missing.text).toContain('Data da ocorrência: 20/12/2026')
  expect(missing.text).not.toMatch(/Atendimento em|Antes A|Depois B|Reavaliar/)
})
it('não atribui aplicação a instrumento não aplicado e confere o seguimento', () => {
  const r = reviewOT({
    recordDate: '2026-12-20',
    otTest_1_name: 'M-CHAT-R/F',
    otTest_1_origin: 'Aplicação presencial nesta sessão',
    otTest_1_status: 'Não aplicado',
    otTest_1_follow: '0',
    otTest_1_followDate: '2026-12-22',
  })
  expect(r.errors).toHaveProperty('otTest_1_status')
  expect(r.errors).toHaveProperty('otTest_1_origin')
  expect(r.errors).toHaveProperty('otTest_1_followDate')
  expect(r.text).not.toContain('Aplicação presencial de')
})
