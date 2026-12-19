import { fields } from 'virtual:rx-template'
export const width = 1684,
  height = 1190
export const medications = Object.keys(fields).filter((k) => k.startsWith('medicamento'))
export type Draft = Record<string, string>
export function drawSheet(ctx: CanvasRenderingContext2D, image: HTMLImageElement, form: Draft) {
  ctx.drawImage(image, 0, 0, width, height)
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
      const x = (f[side].x * width) / 100,
        y = (f[side].y * height) / 100
      const med = medications.includes(key)
      function line(text: string, offset: number, font: string) {
        ctx.font = font
        ctx.fillStyle = offset ? '#33453f' : '#111'
        if (ctx.measureText(text).width > (f.maxWidth * width) / 100) {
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
