// A conferência e o catálogo usam a posição da seleção sem copiar o texto do campo.
export type PrescriptionEdit = {
  field: HTMLInputElement
  start: number
  end: number
  direction: 'forward' | 'backward' | 'none'
  top: number
}

export function captureEdit(
  field: HTMLInputElement,
  previous: PrescriptionEdit | null,
): PrescriptionEdit {
  const { top, bottom } = field.getBoundingClientRect()
  // Ao buscar o atalho, a pessoa pode ter rolado a ficha antes de sair do campo.
  const lastTop = previous?.field === field ? previous.top : window.innerHeight / 2
  return {
    field,
    start: field.selectionStart ?? 0,
    end: field.selectionEnd ?? 0,
    direction: field.selectionDirection ?? 'none',
    top: top >= 0 && bottom <= window.innerHeight ? top : lastTop,
  }
}

export function resumeEdit({ field, start, end, direction, top }: PrescriptionEdit) {
  if (!field.isConnected || !field.getClientRects().length) return false
  field.focus({ preventScroll: true })
  field.setSelectionRange(start, end, direction)
  const rect = field.getBoundingClientRect()
  const bar = field.closest('.qe-card')?.querySelector('.rx-tools')
  const min = (bar?.getBoundingClientRect().height ?? 0) + 34
  const max = window.innerHeight - rect.height - 16
  const target = Math.min(max, Math.max(min, top))
  window.scrollBy({ top: rect.top - target, behavior: 'instant' })
  return true
}
