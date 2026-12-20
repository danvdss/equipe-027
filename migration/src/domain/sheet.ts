import background from './sheet.png?inline'
export { background }
type Point = { x: number; y: number }
export const fields: Record<
  string,
  { left: Point; right: Point; maxWidth: number; label: string }
> = {
  nome: { label: 'Nome', left: { x: 8.4, y: 17.6 }, right: { x: 57.1, y: 17.6 }, maxWidth: 38.4 },
  endereco: {
    label: 'Endereço',
    left: { x: 10.2, y: 20.5 },
    right: { x: 59.0, y: 20.5 },
    maxWidth: 37.0,
  },
  medicamento1: {
    label: 'Medicamento 1',
    left: { x: 4.6, y: 25.5 },
    right: { x: 53.2, y: 25.5 },
    maxWidth: 43,
  },
  medicamento2: {
    label: 'Medicamento 2',
    left: { x: 4.6, y: 33.8 },
    right: { x: 53.2, y: 33.8 },
    maxWidth: 43,
  },
  medicamento3: {
    label: 'Medicamento 3',
    left: { x: 4.6, y: 42.1 },
    right: { x: 53.2, y: 42.1 },
    maxWidth: 43,
  },
  medicamento4: {
    label: 'Medicamento 4',
    left: { x: 4.6, y: 50.4 },
    right: { x: 53.2, y: 50.4 },
    maxWidth: 43,
  },
  medicamento5: {
    label: 'Medicamento 5',
    left: { x: 4.6, y: 58.7 },
    right: { x: 53.2, y: 58.7 },
    maxWidth: 43,
  },
  medicamento6: {
    label: 'Medicamento 6',
    left: { x: 4.6, y: 67.0 },
    right: { x: 53.2, y: 67.0 },
    maxWidth: 43,
  },
  medicamento7: {
    label: 'Medicamento 7',
    left: { x: 4.6, y: 75.3 },
    right: { x: 53.2, y: 75.3 },
    maxWidth: 43,
  },
  medicamento8: {
    label: 'Medicamento 8',
    left: { x: 4.6, y: 83.6 },
    right: { x: 53.2, y: 83.6 },
    maxWidth: 43,
  },
}
