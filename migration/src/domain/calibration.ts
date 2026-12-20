import { z } from 'zod'
import { fields } from './sheet'
export const fonts = {
  "'Times New Roman',Times,serif": 'Times New Roman',
  'Arial,Helvetica,sans-serif': 'Arial',
  'Georgia,serif': 'Georgia',
  'Verdana,Geneva,sans-serif': 'Verdana',
}
export const weights = { '400': 'Normal', '600': 'Semi-negrito', '700': 'Negrito' }
export const alignments = { left: 'Esquerda', center: 'Centro', right: 'Direita' }
export const sizes = {
  size: ['Identificação', 1, 4, 0.1],
  medsize: ['Medicamentos', 1, 3.5, 0.05],
  posgap: ['Distância até a posologia', 1.2, 4, 0.1],
} as const
const point = z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) })
const position = z.object({ left: point, right: point })
const style = z.object({
  font: z.enum(Object.keys(fonts)),
  weight: z.enum(Object.keys(weights)),
  align: z.enum(['left', 'center', 'right']),
  size: z.number().min(1).max(4),
  medsize: z.number().min(1).max(3.5),
  posgap: z.number().min(1.2).max(4),
  wrap: z.boolean(),
})
const adjustment = z.number().min(-3).max(3)
export const offsets = { leftX: 0, leftY: 0, rightX: 0, rightY: 0, scale: 100 }
const corrections = z.object({
  leftX: adjustment,
  leftY: adjustment,
  rightX: adjustment,
  rightY: adjustment,
  scale: z.number().min(90).max(105),
})
const layout = z.object({
  format: z.literal('equipe027-layout'),
  version: z.literal(1),
  fields: z.record(z.string(), position),
  style,
  adjustments: corrections.optional(),
})
export type Calibration = typeof offsets & {
  style: z.infer<typeof style>
  fields: Record<string, z.infer<typeof position>>
}
export const defaults: Calibration = {
  ...offsets,
  style: {
    font: Object.keys(fonts)[0],
    weight: '400',
    align: 'left',
    size: 2.4,
    medsize: 2.05,
    posgap: 2.1,
    wrap: true,
  },
  fields: Object.fromEntries(
    Object.entries(fields).map(([k, { left, right }]) => [
      k,
      { left: { ...left }, right: { ...right } },
    ]),
  ),
}
export function readLayout(input: unknown): Calibration {
  const parsed = layout.safeParse(input)
  if (!parsed.success || Object.keys(fields).some((k) => !parsed.data.fields[k]))
    throw Error('Arquivo de calibração incompatível. Confira a versão, as posições e o estilo.')
  const data = parsed.data
  return {
    ...(data.adjustments ?? offsets),
    style: data.style,
    fields: Object.fromEntries(Object.keys(fields).map((k) => [k, data.fields[k]])),
  }
}
export function writeLayout(cal: Calibration) {
  const { style, fields: positions } = cal
  // Reconstrói apenas posições e opções visuais. Não serializar o rascunho.
  const clean = readLayout({
    format: 'equipe027-layout',
    version: 1,
    style,
    fields: positions,
    adjustments: cal,
  })
  const { fields: points, style: appearance, ...adjustments } = clean
  return JSON.stringify(
    { format: 'equipe027-layout', version: 1, fields: points, style: appearance, adjustments },
    null,
    2,
  )
}
