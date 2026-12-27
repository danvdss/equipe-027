import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import QuickExam from './QuickExam'

function setup() {
  const user = userEvent.setup()
  render(<QuickExam />)
  const search = screen.getByRole('combobox', { name: 'Buscar exame' })
  const output = screen.getByRole('textbox', { name: 'Evolução' })
  const enter = (query: string) => user.type(search, query + '{Enter}')
  return { user, search, output, enter }
}

it('entrega o foco ao resultado no mesmo ciclo de Enter para receber a próxima tecla', () => {
  const { search } = setup()
  fireEvent.change(search, { target: { value: 'glicada' } })
  fireEvent.keyDown(search, { key: 'Enter' })
  expect(screen.getByLabelText('Resultado')).toHaveFocus()
})

it('mantém o rascunho quando a unidade conflita e só registra após correção', async () => {
  const { user, output, search, enter } = setup()
  await enter('creat')
  const field = screen.getByLabelText('Resultado')
  expect(field).toHaveFocus()
  await user.type(field, '0,9 g/L{Enter}')
  expect(await screen.findByRole('alert')).toHaveTextContent('unidades são diferentes')
  expect(field).toHaveValue('0,9 g/L')
  expect(output).toHaveValue('')
  await user.clear(field)
  await user.type(field, '0,9 mg/dL{Enter}')
  expect(output).toHaveProperty('value', expect.stringContaining('Cr 0,9 mg/dL.'))
  expect(search).toHaveFocus()
})

it('bloqueia a mesma coleta, registra datas distintas e desfaz sem alterar o texto manual', async () => {
  const { user, output, enter } = setup()
  fireEvent.change(screen.getByLabelText('Data geral da coleta'), {
    target: { value: '2026-12-01' },
  })
  await enter('glicada 7,2')
  await enter('glicada 8,1')
  await user.click(screen.getByRole('button', { name: 'Nova coleta' }))
  const date = screen.getByLabelText('Data da coleta')
  fireEvent.change(date, { target: { value: '2026-12-01' } })
  await user.click(screen.getByRole('button', { name: 'Adicionar resultado' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('datas distintas')
  expect(output).toHaveProperty('value', expect.stringContaining('HbA1c 7,2%.'))
  fireEvent.change(date, { target: { value: '2026-12-02' } })
  await user.click(screen.getByRole('button', { name: 'Adicionar resultado' }))
  expect(output).toHaveProperty(
    'value',
    expect.stringContaining('HbA1c 7,2% | HbA1c 8,1% · coleta 02/12/2026'),
  )
  await user.clear(output)
  await user.type(output, 'Texto fictício')
  await user.click(screen.getByRole('button', { name: 'Desfazer' }))
  expect(output).toHaveValue('Texto fictício')
  await user.click(screen.getByRole('button', { name: 'Ver texto gerado' }))
  expect(screen.getByText(/LAB \(01\/12\/2026\)/)).not.toHaveTextContent('8,1%')
})

it('protege contra Enter repetido ou com Ctrl durante a busca e preserva a edição cancelada', async () => {
  const { user, search, output, enter } = setup()
  await user.type(search, 'glicada 0')
  fireEvent.keyDown(search, { key: 'Enter', repeat: true })
  await user.keyboard('{Control>}{Enter}{/Control}')
  expect(output).toHaveFocus()
  expect(output).toHaveValue('')
  await user.clear(search)
  await enter('glicada 0')
  await user.click(screen.getByRole('button', { name: /Editar Hemoglobina glicada/i }))
  await user.keyboard('1{Escape}')
  expect(output).toHaveProperty('value', expect.stringContaining('HbA1c 0%.'))
  expect(search).toHaveFocus()
})

it('exige uma data própria para coletas adicionais mesmo se houver data geral', async () => {
  const { user, enter, output } = setup()
  fireEvent.change(screen.getByLabelText('Data geral da coleta'), {
    target: { value: '2026-12-01' },
  })
  await enter('creat')
  await user.type(screen.getByLabelText('Resultado'), '0,9')
  fireEvent.change(screen.getByLabelText('Data da coleta'), { target: { value: '2026-12-02' } })
  await user.click(screen.getByRole('button', { name: 'Adicionar resultado' }))
  await enter('creat 1,0')
  await user.click(screen.getByRole('button', { name: 'Nova coleta' }))
  await user.click(screen.getByRole('button', { name: 'Adicionar resultado' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('datas distintas')
  expect(output).toHaveProperty(
    'value',
    expect.stringContaining('Cr 0,9 mg/dL · coleta 02/12/2026.'),
  )
})

it('inicia o hemograma em ordem, pula sem presumir resultados e mantém o que foi confirmado ao cancelar', async () => {
  const { user, enter, search, output } = setup()
  await enter('hemograma 12')
  expect(screen.getByRole('alert')).toHaveTextContent('informe cada componente')
  expect(output).toHaveValue('')
  await user.clear(search)
  await enter('hemograma')
  expect(screen.getByText(/1 de 13/)).toHaveTextContent('Hemoglobina')
  await user.keyboard('12{Enter}')
  expect(screen.getByText(/2 de 13/)).toHaveTextContent('Hematócrito')
  expect(screen.getByLabelText('Resultado')).toHaveFocus()
  await user.keyboard('{Enter}')
  expect(screen.getByText(/3 de 13/)).toHaveTextContent('Leucócitos')
  await user.keyboard('5100{Enter}')
  await user.keyboard('72{Escape}')
  expect(search).toHaveFocus()
  expect(output).toHaveValue('LAB (data não informada): Hb 12 g/dL | Leuco 5100 /mm3.')
})

it('permite editar um resultado duplicado na sequência antes de avançar', async () => {
  const { user, enter, output } = setup()
  await enter('Hb 11')
  await enter('hemograma completo')
  await user.click(screen.getByRole('button', { name: /Editar registro/ }))
  const result = screen.getByLabelText('Resultado')
  expect(result).toHaveValue('11')
  await user.clear(result)
  await user.type(result, '13{Enter}')
  expect(screen.getByText(/2 de 13/)).toHaveTextContent('Hematócrito')
  expect(output).toHaveValue('LAB (data não informada): Hb 13 g/dL.')
})

it('salva favoritos em ordem de seleção e inicia o conjunto mesmo após desmarcar um favorito', async () => {
  const { user, search, output, enter } = setup()
  await enter('glicada')
  await user.click(screen.getByRole('button', { name: /Favorito · Hemoglobina glicada/ }))
  await user.keyboard('{Escape}')
  await user.type(search, 'creat')
  await user.click(screen.getByRole('button', { name: /Favorito · Creatinina/ }))
  await user.clear(search)
  await user.click(screen.getByText(/Favoritos e atalhos da sessão \(2\)/))
  await user.type(screen.getByLabelText('Nome do conjunto de favoritos'), 'Dupla{Enter}')
  await user.click(screen.getByRole('button', { name: /Desfavoritar Hemoglobina glicada/ }))
  await user.click(screen.getByRole('button', { name: 'Iniciar Dupla' }))
  expect(screen.getByText(/Dupla · 1 de 2/)).toHaveTextContent('Hemoglobina glicada')
  await user.keyboard('7,1{Enter}')
  expect(screen.getByText(/Dupla · 2 de 2/)).toHaveTextContent('Creatinina')
  await user.keyboard('0,8{Enter}')
  expect(search).toHaveFocus()
  expect(output).toHaveValue('LAB (data não informada): Cr 0,8 mg/dL | HbA1c 7,1%.')
  expect(screen.getByRole('group', { name: 'Recentes' })).toHaveTextContent('RecentesCrHbA1c')
  expect(screen.getByRole('group', { name: 'Frequentes' })).toHaveTextContent('FrequentesHbA1cCr')
  await user.click(screen.getByRole('button', { name: 'Excluir Dupla' }))
  expect(screen.queryByRole('button', { name: 'Iniciar Dupla' })).not.toBeInTheDocument()
})

it('percorre os 13 componentes do hemograma por teclado e não pula anotações', async () => {
  const { user, enter, search, output } = setup()
  await enter('hemograma')
  await user.type(screen.getByLabelText('Observação'), 'dado fictício{Enter}')
  expect(await screen.findByRole('alert')).toHaveTextContent('Informe o resultado')
  expect(screen.getByLabelText('Observação')).toHaveValue('dado fictício')
  await user.clear(screen.getByLabelText('Observação'))
  await user.click(screen.getByLabelText('Resultado'))
  for (let i = 1; i <= 13; i++) {
    expect(screen.getByText(new RegExp('· ' + i + ' de 13'))).toBeVisible()
    expect(screen.getByLabelText('Resultado')).toHaveFocus()
    await user.keyboard(i === 13 ? '13,4{Enter}' : '{Enter}')
  }
  expect(search).toHaveFocus()
  expect(output).toHaveValue('LAB (data não informada): RDW 13,4%.')
})

it('descarta favoritos, conjuntos e histórico de uso ao desmontar o módulo', async () => {
  const user = userEvent.setup()
  const view = render(<QuickExam />)
  await user.type(screen.getByRole('combobox', { name: 'Buscar exame' }), 'creat{Enter}')
  await user.click(screen.getByRole('button', { name: /Favorito · Creatinina/ }))
  await user.type(screen.getByLabelText('Resultado'), '0,9{Enter}')
  await user.click(screen.getByText(/Favoritos e atalhos da sessão \(1\)/))
  await user.type(screen.getByLabelText('Nome do conjunto de favoritos'), 'Sessão anterior{Enter}')
  expect(screen.getByRole('button', { name: 'Iniciar Sessão anterior' })).toBeVisible()
  view.unmount()
  render(<QuickExam />)
  await user.click(screen.getByText(/Favoritos e atalhos da sessão \(0\)/))
  expect(screen.queryByText(/Sessão anterior/)).not.toBeInTheDocument()
  expect(screen.queryByText('Recentes')).not.toBeInTheDocument()
  expect(screen.queryByText('Frequentes')).not.toBeInTheDocument()
  expect(screen.getByLabelText('Evolução')).toHaveValue('')
})

it('expande hemograma sem repetir os componentes já incluídos no conjunto', async () => {
  const { user, search } = setup()
  for (const value of ['hemograma', 'hemoglobina']) {
    await user.type(search, value)
    await user.click(
      screen.getByRole('button', {
        name: /^Favorito · Hemoglobina$|^Favorito · Hemograma completo$/,
      }),
    )
    await user.clear(search)
  }
  await user.click(screen.getByText(/Favoritos e atalhos da sessão \(2\)/))
  await user.type(screen.getByLabelText('Nome do conjunto de favoritos'), 'Série{Enter}')
  await user.click(screen.getByRole('button', { name: 'Iniciar Série' }))
  expect(screen.getByText(/Série · 1 de 13/)).toHaveTextContent('Hemoglobina')
})

it('mantém coletas adicionais de EAS e EPF separadas por data na revisão', async () => {
  const { user, output } = setup()
  fireEvent.change(screen.getByLabelText('Data geral da coleta'), {
    target: { value: '2026-12-01' },
  })

  await user.click(screen.getByText('EAS · Sumário de urina'))
  const eas = screen.getByRole('group', { name: 'Sumário de urina' })
  await user.type(within(eas).getByLabelText('Sangue / hemoglobina'), 'Ausente')
  await user.click(screen.getByRole('button', { name: 'Adicionar outra coleta de EAS' }))
  const eas2 = screen.getByRole('group', { name: 'Sumário de urina · coleta 2' })
  fireEvent.change(
    within(eas2).getByLabelText('Data da coleta da urina · coleta 2 (se diferente)'),
    { target: { value: '2026-12-02' } },
  )
  await user.type(within(eas2).getByLabelText('Sangue / hemoglobina'), 'Traços')

  await user.click(screen.getByText('EPF · Parasitológico de fezes'))
  const epf = screen.getByRole('group', { name: 'Parasitológico de fezes' })
  await user.selectOptions(within(epf).getByLabelText('Resultado do EPF'), 'Achados presentes')
  await user.selectOptions(within(epf).getByLabelText('Giardia duodenalis (G. lamblia)'), 'Cistos')
  await user.click(screen.getByRole('button', { name: 'Adicionar outra coleta de EPF' }))
  const epf2 = screen.getByRole('group', { name: 'Parasitológico de fezes · coleta 2' })
  fireEvent.change(within(epf2).getByLabelText('Data da coleta do EPF · coleta 2 (se diferente)'), {
    target: { value: '2026-12-03' },
  })
  await user.selectOptions(within(epf2).getByLabelText('Resultado do EPF'), 'Achados presentes')
  await user.selectOptions(
    within(epf2).getByLabelText('Giardia duodenalis (G. lamblia)'),
    'Trofozoítos',
  )

  await user.click(screen.getByLabelText('Paciente solicitou avaliação dos exames'))
  expect(output).toHaveProperty(
    'value',
    expect.stringContaining(
      'EPF: Achados presentes; Giardia duodenalis (G. lamblia): Cistos | EPF (coleta 03/12/2026): Achados presentes; Giardia duodenalis (G. lamblia): Trofozoítos | EAS: Sangue / hemoglobina: Ausente | EAS (coleta 02/12/2026): Sangue / hemoglobina: Traços',
    ),
  )
})
