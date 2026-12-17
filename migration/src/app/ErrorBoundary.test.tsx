import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { ErrorBoundary, showFailure } from './ErrorBoundary'

it('substitui a tela indisponível sem revelar o erro nem recarregar automaticamente', () => {
  function Failure(): never {
    throw new Error('conteúdo fictício reservado')
  }
  render(
    <ErrorBoundary>
      <Failure />
    </ErrorBoundary>,
    { onCaughtError: () => undefined },
  )
  expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível')
  expect(screen.getByRole('button', { name: 'Recarregar a página' })).toBeEnabled()
  expect(document.body).not.toHaveTextContent('conteúdo fictício reservado')
})

it('informa falha assíncrona sem substituir o formulário', () => {
  render(
    <>
      <div id="failure" role="alert" />
      <input defaultValue="rascunho fictício" />
    </>,
  )
  showFailure()
  expect(screen.getByRole('alert')).toHaveTextContent('Uma ação falhou')
  expect(screen.getByRole('textbox')).toHaveValue('rascunho fictício')
})
