import { it, expect, vi } from 'vitest'
import { data, TYPE, matchesEdition, recipeFor, exceptionFor } from './controlled'
import { fields } from './sheet'
import { drawSheet, medications, width, height } from './prescription'

it('valida a edição local e rejeita registros ausentes', () => {
  expect(matchesEdition(data)).toBe(true)
  expect(matchesEdition({ ...data, registros: data.registros.slice(1) })).toBe(false)
  expect(
    data.registros.every((r) => TYPE[recipeFor(r)] && typeof exceptionFor(r) === 'string'),
  ).toBe(true)
})
it('mantém duas vias com oito pares, sem cortar o rodapé ou invadir a outra via', () => {
  const fillText = vi.fn()
  const context = {
    fillText,
    measureText: () => ({ width: 20 }),
    drawImage: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    rotate: vi.fn(),
    translate: vi.fn(),
  } as unknown as CanvasRenderingContext2D
  expect(medications).toHaveLength(8)
  const values: Record<string, string> = { nome: 'Nome', endereco: 'Rua' }
  for (const k of medications) {
    values[k] = k
    values[k + 'Pos'] = 'modo ' + k
  }
  expect(drawSheet(context, {} as HTMLImageElement, values)).toEqual([])
  expect(fillText).toHaveBeenCalledTimes(Object.keys(values).length * 2)
  for (const v of Object.values(values))
    expect(fillText.mock.calls.filter((c) => c[0] === v)).toHaveLength(2)
  for (const f of Object.values(fields)) {
    expect(f.left.x + f.maxWidth).toBeLessThan(50)
    expect(f.right.x).toBeGreaterThan(50)
    expect(f.right.x + f.maxWidth).toBeLessThan(100)
    expect(f.left.y).toBe(f.right.y)
    expect((f.left.y * height) / 100 + 78).toBeLessThan(height * 0.91)
  }
  expect(width).toBe(1684)
})
