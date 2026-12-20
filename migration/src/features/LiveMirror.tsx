import { useLayoutEffect, useRef, type RefObject } from 'react'
import type { reviewText } from '../domain/reviewText'
export default function LiveMirror({
  target,
  value,
  issues,
}: {
  target: RefObject<HTMLTextAreaElement | null>
  value: string
  issues: ReturnType<typeof reviewText>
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
  for (const range of issues.flatMap((issue) => issue.ranges).sort((a, b) => a.start - b.start)) {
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
