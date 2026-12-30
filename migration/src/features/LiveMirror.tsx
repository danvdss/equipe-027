import { useLayoutEffect, useRef, type RefObject } from 'react'
import type { TextRange } from '../domain/reviewText'

function matchField(layer: HTMLSpanElement, field: HTMLTextAreaElement) {
  const style = getComputedStyle(field)
  Object.assign(layer.style, {
    width: field.clientWidth + 'px',
    height: field.clientHeight + 'px',
    left: field.clientLeft + 'px',
    top: field.clientTop + 'px',
    font: style.font,
    lineHeight: style.lineHeight,
    letterSpacing: style.letterSpacing,
    padding: style.padding,
    textAlign: style.textAlign,
  })
}

// setSelectionRange não revela o cursor. Medir com a largura atual, sem mudar o valor do editor.
export function revealSelection(
  field: HTMLTextAreaElement,
  start: number,
  end: number,
  direction?: HTMLTextAreaElement['selectionDirection'],
) {
  field.focus({ preventScroll: true })
  field.setSelectionRange(start, end, direction)
  field.scrollIntoView({ block: 'nearest' })
  if (!field.parentElement || field.scrollHeight <= field.clientHeight) return
  const layer = document.createElement('span')
  layer.className = 'live-mirror'
  layer.style.visibility = 'hidden'
  layer.style.display = 'block'
  matchField(layer, field)
  const text = document.createTextNode(field.value + '\u200b')
  layer.append(text)
  field.parentElement.append(layer)
  try {
    const point = document.createRange()
    point.setStart(text, direction === 'backward' ? field.selectionStart : field.selectionEnd)
    point.collapse(true)
    const caret = point.getBoundingClientRect()
    field.scrollTop =
      caret.top - layer.getBoundingClientRect().top - (field.clientHeight - caret.height) / 2
  } finally {
    layer.remove()
  }
}

export default function LiveMirror({
  target,
  value,
  ranges,
}: {
  target: RefObject<HTMLTextAreaElement | null>
  value: string
  ranges: TextRange[]
}) {
  const mirror = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const field = target.current,
      layer = mirror.current
    if (!field || !layer) return
    function align() {
      if (!field || !layer) return
      layer.scrollTop = field.scrollTop
      layer.scrollLeft = field.scrollLeft
    }
    function resize() {
      if (!field || !layer) return
      matchField(layer, field)
      align()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(field)
    field.addEventListener('scroll', align)
    return () => {
      observer.disconnect()
      field.removeEventListener('scroll', align)
    }
  }, [target, value])
  const pieces = []
  let start = 0
  for (const range of ranges) {
    if (range.start < start) continue
    pieces.push(
      value.slice(start, range.start),
      <mark key={range.start}>{value.slice(range.start, range.end)}</mark>,
    )
    start = range.end
  }
  return (
    <span aria-hidden="true" ref={mirror} className="live-mirror">
      {pieces}
      {value.slice(start)}
      {'\n'}
    </span>
  )
}
