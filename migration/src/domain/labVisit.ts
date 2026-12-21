export type Visit = ReturnType<typeof blankVisit>
export const blankVisit = () => ({
  location: '',
  reason: '',
  other: '',
  referral: '',
  conduct: '',
  guides: [] as string[],
})
export const locations: Record<string, string> = {
  'Na unidade': 'comparece à unidade',
  'No domicílio': 'recebe atendimento no domicílio',
  'À beira do leito': 'recebe atendimento à beira do leito',
}
export const guides = {
  request: [
    'Esclarecido o fluxo para avaliação do pedido de exames',
    'Orientado sobre o agendamento da coleta',
    'Esclarecidas dúvidas sobre o preparo informado pelo serviço de coleta',
  ],
  evaluation: [
    'Laudos apresentados discutidos com a pessoa atendida',
    'Combinada a apresentação dos laudos pendentes',
    'Orientado retorno para reavaliação dos achados discutidos',
  ],
  common: [
    'Orientado retorno à unidade para continuidade do cuidado',
    'Orientado a apresentar os resultados dos exames na unidade',
    'Orientado quanto ao acompanhamento conforme avaliação profissional',
    'Orientado a procurar atendimento em caso de piora ou novos sintomas',
  ],
}
export const started = (visit: Visit) => Object.values(visit).some((v) => v.length > 0)
export function visitErrors(v: Visit, confirmed: boolean): Record<string, string> {
  return confirmed && v.reason === 'Outro motivo' && !v.other.trim()
    ? { v_other: 'Descreva o motivo informado ou altere a seleção do motivo.' }
    : {}
}
type Input =
  | { mode: 'request'; mentioned: string; ordered: string }
  | { mode: 'evaluation'; lab: string; findings: string }
const finish = (s: string) => (/[.!?…]$/.test(s) ? s : s + '.')
export function composeVisit(input: Input, v: Visit, confirmed: boolean) {
  const lines: string[] = []
  if (confirmed) {
    const opening =
      'Paciente ' +
      (locations[v.location] ?? 'recebe atendimento') +
      ' para solicitar ' +
      (input.mode === 'evaluation' ? 'avaliação de ' : '') +
      'exames'
    lines.push(v.reason === 'Rotina' ? opening + ' de rotina.' : opening + '.')
    if (v.reason === 'Outro motivo' && v.other.trim())
      lines[0] += ' ' + finish('Motivo: ' + v.other.trim())
  }
  if (input.mode === 'request') {
    if (input.mentioned.trim()) lines.push(finish('Exames mencionados: ' + input.mentioned.trim()))
    if (input.ordered.trim()) lines.push(finish('Exames solicitados: ' + input.ordered.trim()))
  } else {
    if (input.lab) lines.push(input.lab)
    if (input.findings.trim()) lines.push(finish('Achados documentados: ' + input.findings.trim()))
  }
  if (v.referral === 'Solicitada') lines.push('Avaliação médica solicitada.')
  if (v.referral === 'Não solicitada') lines.push('Avaliação médica não solicitada.')
  const allowed = [...guides.common, ...guides[input.mode]]
  const actions = [...new Set(v.guides.filter((g) => allowed.includes(g)))]
  if (v.conduct.trim()) actions.push(v.conduct.trim())
  if (actions.length) lines.push('Conduta: ' + actions.map(finish).join(' '))
  return lines.join('\n')
}
