declare module 'virtual:occupational' {
  type Values = Record<string, string | string[]>
  export function compose(d: Values): string
  export function issues(d: Values): { message: string; keys: string[] }[]
  export function warnings(d: Values): { key: string; text: string }[]
}
