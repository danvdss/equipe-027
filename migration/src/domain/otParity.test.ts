// @vitest-environment node
import { runInNewContext } from 'node:vm'
import { it, expect } from 'vitest'
import { sources } from '../../specialty-source.mjs'
import { sections, type Values } from './ot'
import { compose, issues, warnings } from './otRules'

const baseline = runInNewContext(sources().occupational + '\n;({compose,issues,warnings})') as {
  compose: typeof compose
  issues: typeof issues
  warnings: typeof warnings
}
function compare(values: Values) {
  const original = baseline.compose(values)
  // Na ausência, a data identifica a ocorrência, não uma consulta realizada.
  const expected =
    values.otMode === 'Ausência ou atendimento não realizado'
      ? original.replace(/Atendimento em (\d{2}\/\d{2}\/\d{4}\.)$/, 'Data da ocorrência: $1')
      : original
  expect(compose(values)).toBe(expected)
  expect(warnings(values)).toEqual(baseline.warnings(values))
  expect(issues(values)).toEqual(
    baseline.issues(values).map(({ message, keys }) => ({ message, keys })),
  )
}
const modes = sections[0].fields.find((f) => f.key === 'otMode')!.options!
it.each(modes)('compara evolução, pendências e alertas de %s com a referência', (mode) => {
  for (const otFormat of ['SOAP', 'Narrativa']) {
    for (const otObservation of [
      'Observado nesta sessão',
      'Relatado, não observado nesta sessão',
      '',
    ]) {
      compare({
        otMode: mode,
        otFormat,
        otObservation,
        recordDate: '2026-12-20',
        otReturnDate: '2026-12-19',
        otAbsentReason: 'Ausência simulada',
        otAbsentPlan: 'Plano fictício',
        otContact: 'Contato fictício',
        otDemand: 'Exemplo',
        otTask_2_task: 'Tarefa',
        otTask_2_performance: 'Observação',
        'c:otTask_2_help': ['Sem ajuda de outra pessoa', 'Ajuda física total'],
        otDomain0Task: 'Teste',
        otAnalysis: 'Análise',
        otIntervention: 'Intervenção',
        otPlan: 'Plano',
        'c:otInterventions': ['Organização da rotina'],
        otResponse: 'Resposta',
        otTest_3_name: 'Outro',
        otTest_3_other: 'Exemplo',
        otTest_3_r1_type: 'Percentil',
        otTest_3_r1_value: '0',
      })
    }
  }
})
it('mantém o resultado documental e os bloqueios nos limites de seguimento', () => {
  for (const initial of ['', '0', '2', '3', '7', '8', '20', '21'])
    for (const follow of ['', '0', '1', '2', '8']) {
      const values = {
        otTest_1_name: 'M-CHAT-R/F',
        otTest_1_version: '2018',
        otTest_1_age: '24',
        otTest_1_status: 'Completa',
        otTest_1_initial: initial,
        otTest_1_follow: follow,
        otTest_1_algorithm: 'M-CHAT-R/F · Português brasileiro · arquivo oficial 2018',
        otTest_1_followState: 'Concluída',
      }
      // Comparar os fatos com o legado sem habilitar a interpretação da escala.
      const reference = { ...values, otTest_1_algorithm: '' }
      const text = compose(values)
      expect(text).not.toMatch(/rastreio (positivo|negativo|inicial de baixa)|seguimento indicado/i)
      expect(text).toContain('Referência conferida: ' + values.otTest_1_algorithm)
      const documentary = (s: string) =>
        s
          .replace('Referência conferida: ' + values.otTest_1_algorithm + '. ', '')
          .split('Interpretação automática indisponível')[0]
          .trim()
      expect(documentary(text)).toBe(documentary(baseline.compose(reference)))
      expect(warnings(values)).toEqual(baseline.warnings(values))
      expect(issues(values)).toEqual(
        baseline.issues(values).map(({ message, keys }) => ({ message, keys })),
      )
    }
})
