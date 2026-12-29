import { fields } from './sheet'
export const width = 1684,
  height = 1190
export const medications = Object.keys(fields).filter((k) => k.startsWith('medicamento'))
export type Draft = Record<string, string>
export type SheetIssue = { message: string; field?: string }
import { defaults, offsets, type Calibration } from './calibration'
export { defaults, type Calibration }
export function drawSheet(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  form: Draft,
  cal: Calibration = defaults,
  guides = false,
): SheetIssue[] {
  ctx.drawImage(image, 0, 0, width, height)
  if (
    !Object.entries(offsets).every(([k]) => {
      const n = cal[k as keyof typeof offsets]
      return Number.isFinite(n) && (k === 'scale' ? n >= 90 && n <= 105 : Math.abs(n) <= 3)
    })
  )
    return [{ message: 'Confira os limites da calibração.' }]
  const errors: SheetIssue[] = []
  const get = (key: string) => form[key]?.trim() ?? ''
  if (!get('nome')) errors.push({ field: 'nome', message: 'Informe o nome.' })
  if (!get('endereco')) errors.push({ field: 'endereco', message: 'Informe o endereço.' })
  if (!medications.some((key) => get(key) || get(key + 'Pos')))
    errors.push({
      field: medications[0],
      message: 'Inclua ao menos um medicamento.',
    })
  for (const key of medications) {
    if (Boolean(get(key)) !== Boolean(get(key + 'Pos')))
      errors.push({
        field: get(key) ? key + 'Pos' : key,
        message: fields[key].label + (get(key) ? ' requer posologia.' : ' requer nome.'),
      })
  }

  const { style } = cal
  const px = (value: number) => (value * height * cal.scale) / 10000
  ctx.textBaseline = 'top'
  ctx.textAlign = 'left'
  for (const side of ['left', 'right'] as const) {
    const via = side === 'left' ? 'esquerda' : 'direita'
    const blocks: { x: number; y: number; end: number; bottom: number; label: string }[] = []
    for (const [key, f] of Object.entries(fields)) {
      const point = cal.fields[key][side]
      const x = (point.x * width) / 100 + (cal[side === 'left' ? 'leftX' : 'rightX'] * width) / 297
      const y =
        (point.y * height) / 100 + (cal[side === 'left' ? 'leftY' : 'rightY'] * height) / 210
      const med = medications.includes(key)
      const available = (f.maxWidth * width) / 100
      const end = x + available
      let cursor = y
      function line(text: string, size: number, pos = false) {
        const weight = pos ? '400' : med && style.weight === '400' ? '700' : style.weight
        ctx.font = (pos ? 'italic ' : '') + weight + ' ' + size + 'px ' + style.font
        ctx.fillStyle = pos ? '#33453f' : '#111'
        const lines: string[] = []
        let current = ''
        for (const word of text.split(/(\s+)/)) {
          if (style.wrap && current && ctx.measureText(current + word).width > available) {
            lines.push(current.trimEnd())
            current = word.trimStart()
          } else current += word
        }
        if (current) lines.push(current)
        for (const row of lines) {
          const w = ctx.measureText(row).width
          if (w > available) {
            const field = pos ? key + 'Pos' : key
            const label = pos ? 'Posologia ' + (medications.indexOf(key) + 1) : f.label
            const message =
              label +
              ' excede a largura da via ' +
              via +
              '. Confira a quebra de linha e o tamanho do texto.'
            if (!errors.some((issue) => issue.message === message)) errors.push({ field, message })
          } else if (row)
            ctx.fillText(
              row,
              x +
                (available - w) *
                  (style.align === 'right' ? 1 : style.align === 'center' ? 0.5 : 0),
              cursor,
            )
          cursor += size * 1.15
        }
      }
      const primary = get(key),
        secondary = med ? get(key + 'Pos') : ''
      line(primary, px(med ? style.medsize : style.size))
      if (secondary) {
        cursor += (style.posgap * height) / 100
        line(secondary, px(style.medsize * 0.86), true)
      }
      if (guides) {
        ctx.save()
        ctx.strokeStyle = '#176760'
        ctx.lineWidth = 2
        ctx.setLineDash([7, 4])
        ctx.strokeRect(x, y, available, Math.max(cursor - y, px(med ? style.medsize : style.size)))
        ctx.restore()
      }
      if (!primary && !secondary) continue
      if (
        x < (side === 'left' ? 0 : width / 2) ||
        end > (side === 'left' ? width / 2 : width) ||
        y < 0 ||
        cursor > height * 0.91
      )
        errors.push({ field: key, message: f.label + ' ultrapassa o espaço da via ' + via + '.' })
      for (const b of blocks)
        if (
          Math.min(end, b.end) - Math.max(x, b.x) > 1 &&
          Math.min(cursor, b.bottom) - Math.max(y, b.y) > 1
        )
          errors.push({
            field: key,
            message: b.label + ' sobrepõe ' + f.label + ' na via ' + via + '.',
          })
      blocks.push({ x, y, end, bottom: cursor, label: f.label })
    }
    ctx.save()
    ctx.translate(width * (side === 'left' ? 0.25 : 0.75), height / 2)
    ctx.rotate(-Math.PI / 4)
    ctx.font = 'bold 44px sans-serif'
    ctx.fillStyle = 'rgba(148,25,25,.33)'
    ctx.textAlign = 'center'
    ctx.fillText(__DEMO__ ? 'SIMULAÇÃO • SEM VALIDADE' : 'MINUTA PARA REVISÃO', 0, 0)
    ctx.restore()
  }
  return errors
}
