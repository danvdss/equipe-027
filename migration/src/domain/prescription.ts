import { fields } from 'virtual:rx-template'
export const width = 1684,
  height = 1190
export const medications = Object.keys(fields).filter((k) => k.startsWith('medicamento'))
export type Draft = Record<string, string>
export const defaults = { leftX: 0, leftY: 0, rightX: 0, rightY: 0, scale: 100 }
export type Calibration = typeof defaults
export function drawSheet(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  form: Draft,
  cal: Calibration = defaults,
) {
  ctx.drawImage(image, 0, 0, width, height)
  if (
    !Object.entries(defaults).every(([k]) => {
      const n = cal[k as keyof Calibration]
      return Number.isFinite(n) && (k === 'scale' ? n >= 90 && n <= 105 : Math.abs(n) <= 3)
    })
  )
    return ['Confira os limites da calibração.']
  const errors = new Set<string>()
  const get = (key: string) => form[key]?.trim() ?? ''
  if (!get('nome') || !get('endereco')) errors.add('Complete o nome e o endereço fictícios.')
  if (!medications.some((key) => get(key))) errors.add('Inclua ao menos um medicamento fictício.')
  for (const key of medications) {
    if (Boolean(get(key)) !== Boolean(get(key + 'Pos')))
      errors.add(fields[key].label + ' requer nome e posologia.')
  }
  ctx.textBaseline = 'top'
  for (const side of ['left', 'right'] as const) {
    for (const [key, f] of Object.entries(fields)) {
      const x =
          (f[side].x * width) / 100 + (cal[side === 'left' ? 'leftX' : 'rightX'] * width) / 297,
        y = (f[side].y * height) / 100 + (cal[side === 'left' ? 'leftY' : 'rightY'] * height) / 210
      const med = medications.includes(key)
      function line(text: string, offset: number, font: string) {
        ctx.font = font.replace(/[\d.]+px/, (v) => (parseFloat(v) * cal.scale) / 100 + 'px')
        ctx.fillStyle = offset ? '#33453f' : '#111'
        const end = Math.min(
          (side === 'left' ? 0.48 : 0.968) * width,
          x + (f.maxWidth * width) / 100,
        )
        if (ctx.measureText(text).width > end - x) {
          errors.add(f.label + ' excede a largura da via. Encurte o texto antes de exportar.')
          return
        }
        ctx.fillText(text, x, y + offset)
      }
      line(
        get(key),
        0,
        med ? 'bold 24.395px "Times New Roman",serif' : '28.56px "Times New Roman",serif',
      )
      if (med) line(get(key + 'Pos'), 53, 'italic 20.98px "Times New Roman",serif')
    }
    ctx.save()
    ctx.translate(width * (side === 'left' ? 0.25 : 0.75), height / 2)
    ctx.rotate(-Math.PI / 4)
    ctx.font = 'bold 44px sans-serif'
    ctx.fillStyle = 'rgba(148,25,25,.33)'
    ctx.textAlign = 'center'
    ctx.fillText('SIMULAÇÃO • SEM VALIDADE', 0, 0)
    ctx.restore()
  }
  return [...errors]
}
