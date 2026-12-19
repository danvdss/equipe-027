declare module 'virtual:growth' {
  export type Indicator = 'weight' | 'length' | 'bmi' | 'head'
  export interface Measurements {
    days: number | null
    months: number | null
    sex: 'm' | 'f' | null
    range: [number, number]
    preterm: boolean
    reason: string
    values: Record<Indicator, number | null>
  }
  export const types: Record<Indicator, [string, string, string | null, string]>
  export function model(d: Record<string, string | string[] | undefined>): Measurements
  export function rows(m: Measurements, t: Indicator): number[][]
  export function pointIssue(m: Measurements, t: Indicator): string
  export function fmt(n: number | null): string
}
