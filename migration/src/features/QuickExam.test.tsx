import { fireEvent, render, screen } from '@testing-library/react'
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
