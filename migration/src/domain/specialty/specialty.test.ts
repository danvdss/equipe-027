// @vitest-environment node
import { runInNewContext } from 'node:vm'
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { reviewSpecialty, activeData, sections, exams, type Values, type Kind } from './index'

const read = (name: string) =>
  readFileSync(new URL('../../../../' + name + '.js', import.meta.url), 'utf8')
const app = read('app')
const legacy = runInNewContext(
  [
    app.slice(0, app.indexOf('return {form,mount,compose,issues,age,bmi};')) +
      'return {compose}})();',
    app.slice(app.indexOf('const unique ='), app.indexOf('function toast(')),
    ...['care', 'notes', 'prenatal', 'diu', 'implante'].map(read),
    app.slice(
      app.indexOf('function compose(raw, p,'),
      app.indexOf(
        '  const vals = (k) => d["c:" + k] ?? [];',
        app.indexOf('function compose(raw, p,'),
      ),
    ) + '}\ncompose',
  ].join('\n'),
) as (d: Values, p: Kind, partial?: boolean) => string
it.each([
  ['2023-12-20', '1 dia'],
  ['2023-12-27', '1 semana e 1 dia'],
  ['2024-01-19', '1 mês completo'],
  ['2024-12-19', '12 meses completos'],
  ['2025-12-18', '23 meses completos'],
  ['2025-12-19', '2 anos completos'],
  ['2026-01-19', '2 anos e 1 mês completos'],
  ['2026-02-19', '2 anos e 2 meses completos'],
])('puericultura escreve a idade em %s como %s', (recordDate, age) => {
  const input = { pcBirth: '2023-12-19', recordDate, pcWeight: '10', pcLength: '80' }
  const output = reviewSpecialty('child', input)
  expect(output.text).toContain('Idade calculada: ' + age + '.')
  expect(output.text).not.toContain('(s)')
  expect(output.text.replace(/Idade calculada: [^.]+/, 'Idade')).toBe(
    legacy(input, 'child').replace(/Idade calculada: [^.]+/, 'Idade'),
  )
})

const examples: Record<Kind, Values[]> = {
  prenatal: [
    { igMethod: 'dum', visitDate: '2026-12-19', dum: '2026-10-10' },
    {
      igMethod: 'usg',
      visitDate: '2026-12-19',
      usgDate: '2026-12-12',
      usgWeeks: '10',
      usgDays: '0',
    },
    { complaintStatus: 'yes', pnComplaint: 'Gestante nega dor.' },
    { protege1Status: 'available', protege1Result1: 'Exemplo' },
    {
      'c:pnGuides': ['Uso correto dos medicamentos prescritos'],
      'c:pnExams': ['1º trimestre'],
      returnStatus: 'scheduled',
      returnDate: '2027-01-20',
    },
  ],
  child: [
    { pcBirth: '2025-12-01', recordDate: '2026-12-19', pcWeight: '10', pcLength: '80' },
    {
      pcDevReport: 'Relato fictício',
      pcDevObserved: 'Observação fictícia',
      pcMotor_headProne: 'Presente',
      pcMotorSource_headProne: 'Observado nesta consulta',
    },
    {
      pcMedicalDecision: 'Registro fictício',
      pcConduct: 'Exemplo',
      pcRequests: 'Pedido',
      pcGuidance: 'Orientação',
      pcCarePlan: 'Plano',
    },
  ],
  diu: [
    { mode: 'Avaliação/solicitação', reason: 'Solicitação' },
    { mode: 'Inserção', outcome: 'Não realizada', notCompletedReason: 'Exemplo' },
  ],
  implante: [
    { requestReason: 'Solicitação inicial', motivation: 'Relato de teste' },
    { age: '24', requestStatus: 'Aguardando avaliação profissional' },
  ],
  cervical: [
    { cxType: 'DNA-HPV oncogênico', cxStatus: 'Realizada', cxMethod: 'Autocoleta recebida' },
    { cxStatus: 'Não realizada', cxComplaint: 'Exemplo' },
  ],
}
for (const kind of Object.keys(examples) as Kind[]) {
  it(kind + ' não presume atendimento em branco', () =>
    expect(reviewSpecialty(kind, {}).text).toBe(''),
  )
  examples[kind].forEach((data, i) =>
    it(kind + ' compara a narrativa com o legado ' + i, () => {
      const out = reviewSpecialty(kind, data)
      expect(out.errors).toEqual({})
      expect(out.text).toBeTruthy()
      const original = legacy(data, kind)
      expect(out.text).toBe(
        kind === 'child'
          ? original.replace('12 mês(es) completos', '12 meses completos')
          : original,
      )
    }),
  )
  it(kind + ' percorre cada campo isolado sem falha interna', () => {
    for (const f of sections(kind).flatMap((s) => s.fields)) {
      const data: Values = {
        [f.key]: f.value
          ? [f.value]
          : (f.options?.[0]?.[0] ??
            (f.type === 'date' ? '2026-12-01' : f.type === 'number' ? '1' : 'Exemplo')),
      }
      const out = reviewSpecialty(kind, data)
      for (const error of Object.values(out.errors))
        expect(error, f.key).not.toMatch(
          /not defined|not a function|Cannot read|undefined|null is not/i,
        )
    }
  })
}
it('mantém USG incompleta na prévia e indica o próximo campo sem assumir a DUM', () => {
  const data = {
    igMethod: 'usg',
    visitDate: '2026-12-19',
    dum: '2026-10-10',
    usgDays: '0',
    physicalOther: 'Observação fictícia',
  }
  const result = reviewSpecialty('prenatal', data)
  expect(result.text).toBe('')
  expect(result.errors.usgDate).toMatch(/Complete/)
  expect(result.partial).toContain('Dias na USG: 0')
  expect(result.partial).toContain('Observação fictícia')
  expect(result.partial).not.toMatch(/DUM|Idade gestacional/)
  const dated = { ...data, usgDate: '2026-12-12' }
  expect(reviewSpecialty('prenatal', dated).errors.usgWeeks).toMatch(/Complete/)
  const complete = { ...dated, usgWeeks: '12' }
  expect(reviewSpecialty('prenatal', { ...complete, usgDays: '7' }).errors.usgDays).toMatch(/0 e 6/)
  expect(reviewSpecialty('prenatal', complete).text).toMatch(/13 semanas e 0 dias/)
})
it('recusa datas incompatíveis e preserva a referência ativa', () => {
  expect(
    reviewSpecialty('prenatal', { igMethod: 'dum', visitDate: '2026-01-01', dum: '2026-02-01' })
      .errors._form,
  ).toMatch(/posterior/)
  expect(
    reviewSpecialty('prenatal', {
      igMethod: 'usg',
      usgDate: '2026-01-01',
      visitDate: '2026-01-02',
      usgWeeks: '5',
      usgDays: '7',
    }).text,
  ).toBe('')
  const d = {
    igMethod: 'none',
    dum: '2026-02-01',
    usgDays: '4',
    protege3Status: 'pending',
    protege3Result0: 'OCULTO',
    medicineUse: 'no',
    medicineOther: 'OCULTO',
    returnStatus: 'advised',
    returnDate: '2026-05-10',
  }
  expect(activeData('prenatal', d, [])).toEqual({
    igMethod: 'none',
    protege3Status: 'pending',
    medicineUse: 'no',
    returnStatus: 'advised',
  })
})
it('separa registros repetidos nos três trimestres e compara com o original', () => {
  for (const exam of exams) {
    const labs = ['1', '1', '2', '3'].map((trimester, id) => ({ id, trimester, kind: exam.kind }))
    const input: Values = {},
      raw: Values = {}
    for (const lab of labs) {
      const prefix = 'pnLab_' + lab.trimester + '_' + lab.id
      input[prefix + '_status'] = 'Solicitado'
      raw[prefix + '_kind'] = lab.kind
    }
    const out = reviewSpecialty('prenatal', input, labs)
    expect(out.errors).toEqual({})
    expect(out.text).toBe(legacy({ ...input, ...raw }, 'prenatal'))
  }
})
it('mantém datas, fontes e observações em 24 exames e exclui a linha removida como no original', () => {
  const labs = Array.from({ length: 24 }, (_, n) => ({
    trimester: String((n % 3) + 1),
    kind: 'hemogram',
    id: n + 1,
  }))
  const input: Values = {}
  const raw: Values = {}
  for (const { trimester, id, kind } of labs) {
    const key = 'pnLab_' + trimester + '_' + id
    input[key + '_status'] = 'Resultado disponível'
    input[key + '_date'] = '2026-07-' + String(id).padStart(2, '0')
    input[key + '_source'] = 'Laudo apresentado'
    input[key + '_note'] = 'Exemplo fictício [' + id + ']'
    input[key + '_hb'] = '12'
    raw[key + '_kind'] = kind
  }
  expect(reviewSpecialty('prenatal', input, labs).text).toBe(
    legacy({ ...input, ...raw }, 'prenatal'),
  )
  const remaining = labs.filter((lab) => lab.id !== 17)
  const out = reviewSpecialty('prenatal', input, remaining)
  const keep = Object.fromEntries(
    Object.entries({ ...input, ...raw }).filter(([key]) => !key.startsWith('pnLab_2_17_')),
  )
  expect(out.text).toBe(legacy(keep, 'prenatal'))
  expect(out.text).not.toContain('[17]')
  expect(out.text).toContain('[24]')
})
it('não declara implantação nem reaproveita amostra inativa', () => {
  expect(
    reviewSpecialty('diu', {
      mode: 'Avaliação/solicitação',
      reason: 'Avaliação',
      outcome: 'Inserção concluída',
      lot: 'OCULTO',
    }).text,
  ).not.toMatch(/OCULTO|inserção concluída/i)
  expect(
    reviewSpecialty('cervical', { cxStatus: 'Não realizada', cxKit: 'OCULTO' }).text,
  ).not.toContain('OCULTO')
  expect(
    reviewSpecialty('implante', { requestStatus: 'Inserção agendada' }).errors.insertionDate,
  ).toMatch(/data/)
})
it('Implanon registra a data da inserção agendada separadamente do retorno', () => {
  const request = {
    visitDate: '2026-12-18',
    requestStatus: 'Inserção agendada',
    contraceptiveReturnStatus: 'Agendado',
    returnDate: '2027-02-01',
  }
  const missing = reviewSpecialty('implante', request)
  expect(missing.errors.insertionDate).toMatch(/data da inserção/)
  expect(missing.text).toBe('')
  expect(missing.partial).toContain('Retorno agendado: 01/02/2027')
  expect(missing.partial).not.toContain('Data da inserção agendada: 01/02/2027')
  const both = { ...request, insertionDate: '2027-01-11' }
  const review = reviewSpecialty('implante', both)
  expect(review.errors).toEqual({})
  expect(review.text).toContain('Data da inserção agendada: 11/01/2027')
  expect(review.text).toContain('Retorno agendado: 01/02/2027')
  expect(review.text).not.toMatch(/inserção realizada|implante inserido|consentimento/i)
  expect(reviewSpecialty('implante', { ...both, returnDate: '' }).errors.returnDate).toMatch(
    /retorno/,
  )
  expect(
    reviewSpecialty('implante', { ...both, insertionDate: '2026-12-17' }).errors.insertionDate,
  ).toMatch(/anterior/)
  const deferred = reviewSpecialty('implante', { ...both, requestStatus: 'Aguardando agendamento' })
  expect(deferred.text).toContain('01/02/2027')
  expect(deferred.text).not.toMatch(/11\/01\/2027|Inserção agendada/i)
  expect(
    reviewSpecialty('implante', { ...both, consent: 'Paciente não consentiu neste momento' }).errors
      .consent,
  ).toMatch(/consentimento/)
})

it('DIU aponta o campo que trava a cópia e descarta fatos de etapas ocultas', () => {
  const procedure = { mode: 'Inserção', reason: 'Inserção' }
  expect(reviewSpecialty('diu', { reason: 'Avaliação' }).errors.mode).toMatch(/Selecione/)
  expect(reviewSpecialty('diu', procedure).errors.outcome).toMatch(/concluída/)
  const done = {
    ...procedure,
    outcome: 'Inserção concluída',
    threads: '2',
    lot: 'LOTE-FICTÍCIO',
    'c:diuGuides': ['afterInsertion'],
  }
  expect(
    reviewSpecialty('diu', { ...done, consent: 'Paciente não consentiu' }).errors.consent,
  ).toMatch(/consentimento/)
  const interrupted = reviewSpecialty('diu', { ...done, outcome: 'Tentativa interrompida' })
  expect(interrupted.text).toMatch(/Tentativa de inserção de DIU interrompida/)
  expect(interrupted.text).toContain('LOTE-FICTÍCIO')
  expect(interrupted.text).not.toMatch(/Realizada inserção|Comprimento dos fios/)
  const assessment = reviewSpecialty('diu', { ...done, mode: 'Avaliação/solicitação' })
  expect(assessment.errors.reason).toMatch(/modo Inserção/)
  expect(assessment.partial).not.toMatch(/Realizada inserção|Comprimento dos fios|LOTE-FICTÍCIO/)
})
it('separa a data de envio e o laudo atual do histórico quando não há amostra', () => {
  const input = {
    cxType: 'DNA-HPV oncogênico',
    cxStatus: 'Realizada',
    cxMethod: 'Autocoleta recebida',
    cxSampleId: 'ID-FICTÍCIO',
    cxDate: '2026-12-08',
    cxDispatch: 'Encaminhada ao laboratório',
    cxLab: 'Destino fictício',
    cxDispatchDate: '2026-12-09',
    cxResultState: 'Aguardando resultado',
    cxPreviousResult: 'Registro anterior fictício',
    cxReturnDate: '2027-01-04',
  }
  const sent = reviewSpecialty('cervical', input)
  expect(sent.text).toBe(legacy(input, 'cervical'))
  expect(sent.text).toMatch(
    /Recebida amostra de autocoleta.*ID-FICTÍCIO.*Destino fictício.*09\/12\/2026/s,
  )
  for (const cxDispatch of ['', 'Aguardando transporte', 'Não encaminhada']) {
    const waiting = reviewSpecialty('cervical', { ...input, cxDispatch })
    expect(waiting.text).not.toContain('09/12/2026')
    expect(waiting.text).toContain('ID-FICTÍCIO')
    if (cxDispatch === 'Não encaminhada') expect(waiting.text).not.toContain('Destino fictício')
    expect(waiting.warnings).toEqual([])
  }
  for (const cxStatus of ['Interrompida sem amostra', 'Não realizada']) {
    const result = reviewSpecialty('cervical', { ...input, cxStatus })
    expect(result.text).not.toMatch(
      /autocoleta|ID-FICTÍCIO|Destino fictício|09\/12\/2026|Aguardando resultado/i,
    )
    expect(result.text).toMatch(/Registro anterior fictício.*04\/01\/2027/s)
  }
})
it('sinaliza conflitos na triagem, consentimento e laudo', () => {
  expect(
    reviewSpecialty('child', {
      pcHeelStatus: 'Não realizado',
      pcHeelDate: '2026-10-01',
    }).warnings.join(' '),
  ).toContain('pezinho')
  expect(
    reviewSpecialty('cervical', {
      cxConsent: 'Não deseja realizar neste momento',
      cxStatus: 'Realizada',
    }).warnings.join(' '),
  ).toContain('recusa')
  expect(
    reviewSpecialty(
      'prenatal',
      { pnLab_1_1_status: 'Não realizado', pnLab_1_1_result: 'Reagente' },
      [{ id: 1, kind: 'vdrl', trimester: '1' }],
    ).warnings.join(' '),
  ).toContain('resultado preenchido')
})
it('confere a fonte vacinal sem substituir a declaração nem inferir uma vacina', () => {
  const data = {
    pcVaccineStatus: 'Caderneta não apresentada',
    pcVaccineSource: 'Caderneta conferida',
  }
  const review = reviewSpecialty('child', data)
  expect(review.conflicts).toContainEqual(
    expect.objectContaining({
      keys: ['pcVaccineStatus', 'pcVaccineSource'],
    }),
  )
  expect(review.text).toBe(legacy(data, 'child'))
  expect(review.text).not.toMatch(/Administradas hoje/)
  for (const source of ['', 'Registro eletrônico conferido', 'Relato do responsável'])
    expect(reviewSpecialty('child', { ...data, pcVaccineSource: source }).conflicts).toEqual([])
})
it('DIU aceita vírgula decimal e preserva o rascunho original', () => {
  const data = {
    mode: 'Inserção',
    reason: 'Inserção',
    outcome: 'Inserção concluída',
    hysterometry: '7,5',
    threads: '2,5',
  }
  const normalized = { ...data, hysterometry: '7.5', threads: '2.5' }
  expect(reviewSpecialty('diu', data).text).toBe(legacy(normalized, 'diu'))
  expect(data.threads).toBe('2,5')
})

it.each<[Kind, Values]>([
  [
    'prenatal',
    { igMethod: 'dum', visitDate: '2026-01-02', dum: '2026-01-10', physicalOther: 'Exemplo' },
  ],
  ['implante', { age: '20', menarche: '21', requestReason: 'Solicitação inicial' }],
  ['diu', { mode: 'Inserção', reason: 'Inserção' }],
])('mantém a narrativa parcial do cliente anterior em %s', (kind, values) => {
  const data = activeData(kind, values, [])
  const result = reviewSpecialty(kind, values)
  expect(result.text).toBe('')
  expect(Object.keys(result.errors)).not.toHaveLength(0)
  expect(result.partial).toBeTruthy()
  expect(result.partial).toBe(legacy(data, kind, true))
})
