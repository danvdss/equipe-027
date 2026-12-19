declare module 'virtual:rx-template' {
  type Point = { x: number; y: number }
  export const fields: Record<
    string,
    { left: Point; right: Point; maxWidth: number; label: string }
  >
  export const background: string
}
declare module 'virtual:controlled' {
  export type Entry = { n: string; l: string; s?: string; i: number }
  export const data: {
    registros: Entry[]
    norma: string
    publicacao: string
    fonte: string
    paginaAnvisa: string
    adendos: Record<string, string>
    contagens: Record<string, number>
  }
  export const TYPE: Record<string, { title: string; subtitle: string }>
  export const RECIPE_OVERRIDES: Record<string, string>
  export function normalize(value: string): string
  export function recipeFor(entry: Entry): string
  export function exceptionFor(entry: Entry): string
  export function matchesEdition(value: unknown): boolean
}
