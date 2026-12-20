import type { Values as Data } from '../index'
const labels: Record<string, string> = {
  cxDum: 'DUM',
  cxPreviousResult: 'Exame anterior',
  cxFindings: 'Achados ao exame',
  cxAfter: 'Condições após a coleta',
  cxEventDetails: 'Intercorrências e medidas adotadas',
  cxKit: 'Dispositivo utilizado',
  cxDispatchDate: 'Encaminhamento em',
  pcComplaint: 'Queixa relatada',
  pcDevReport: 'Desenvolvimento relatado',
  pcDevObserved: 'Desenvolvimento observado',
  pcFeedDetails: 'Alimentação: avaliação e relato registrados',
  pcSince: 'Intercorrências relatadas',
  pcPregnancy: 'História gestacional e perinatal',
  pcMeasure: 'Método de medição',
  pregnancyBasis: 'Fundamentação da avaliação de gestação',
  complicationDetails: 'Intercorrências e medidas adotadas',
  otherHistory: 'Outros antecedentes',
}
function field(key: string, label: string, value: string, d: Data = {}) {
  if (key === 'cxStatus') {
    const type =
      d.cxType === 'Citopatológico do colo do útero'
        ? 'citopatológico do colo do útero'
        : d.cxType === 'DNA-HPV oncogênico'
          ? 'DNA-HPV oncogênico'
          : ''
    return value === 'Realizada' && type
      ? (d.cxMethod === 'Autocoleta recebida'
          ? 'Recebida amostra de autocoleta para '
          : 'Realizada coleta para ') + type
      : 'Situação da coleta: ' + value.toLowerCase()
  }
  const phrases: Record<string, Record<string, string>> = {
    cxExam: {
      Realizado: 'Realizado exame especular',
      'Não realizado': 'Exame especular não realizado',
    },
    cxDispatch: {
      'Encaminhada ao laboratório': 'Amostra encaminhada ao laboratório',
      'Aguardando transporte': 'Amostra aguardando transporte',
      'Não encaminhada': 'Amostra não encaminhada',
    },
    cxConsent: {
      'Concorda com a coleta': 'Paciente concorda com a coleta',
      'Não deseja realizar neste momento': 'Paciente não deseja realizar a coleta neste momento',
      'Solicitou interrupção': 'Paciente solicitou interrupção',
    },
    cxEvent: {
      'Sem intercorrências observadas': 'Sem intercorrências observadas',
      'Com intercorrências': 'Registradas intercorrências',
    },
  }
  return (
    phrases[key]?.[value] ||
    (labels[key] || label.replace(/\?\s*$/, '').replace(/\s*\(ex\.:.*\)$/i, '')) + ': ' + value
  )
}

export const Narrative = { field }
