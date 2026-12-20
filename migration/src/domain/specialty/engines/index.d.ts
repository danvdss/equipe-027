type Data = Record<string, string | string[]>
type Engine = { compose: (d: Data, partial?: boolean) => string }
export declare const Prenatal: Engine & {
  age: (d: Data) => null | { weeks: number; days: number; method: string }
}
export declare const ChildCare: Engine & { age: (d: Data) => string; bmi: (d: Data) => string }
export declare const DIU: Engine & {
  visible: (key: string, d: Data) => boolean
  guideActive: (v: string, d: Data) => boolean
}
export declare const Implante: Engine & { activeAction: (v: string, status: string) => boolean }
export declare const Cervical: Engine & {
  active: (key: string, d: Data) => boolean
  guideActive: (v: string, d: Data) => boolean
}
export declare function inspect(d: Data, p: string): Array<{ message: string; keys: string[] }>
export declare const Care: {
  normalize: (d: Data) => Data
  validate: (d: Data, p: string) => void
  decorate: (t: string, d: Data, p: string) => string
  warningList: (d: Data, p: string) => Array<{ key: string; text: string }>
}
