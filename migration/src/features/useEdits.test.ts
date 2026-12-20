import { act, renderHook } from '@testing-library/react'
import { expect, it } from 'vitest'
import { useEdits } from './useEdits'
it('limita o histórico a 80 alterações e apaga a sequência ao recomeçar', () => {
  const { result } = renderHook(() => useEdits(0))
  act(() => {
    for (let n = 1; n <= 85; n++) result.current.edit(n)
  })
  act(() => {
    for (let n = 0; n < 81; n++) result.current.controls.move(true)
  })
  expect(result.current.current).toBe(5)
  expect(result.current.controls.undo).toBe(false)
  act(() => result.current.reset(0))
  expect(result.current.controls.redo).toBe(false)
})
it('desfaz uma composição como uma única operação', () => {
  const { result } = renderHook(() => useEdits(''))
  act(() => {
    result.current.edit('a', true)
    result.current.edit('ã', true)
    result.current.controls.finish()
  })
  act(() => result.current.controls.move(true))
  expect(result.current.current).toBe('')
  act(() => result.current.controls.move(false))
  expect(result.current.current).toBe('ã')
})
