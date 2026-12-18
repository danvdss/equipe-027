import { useState } from 'react'

// A frequência acompanha confirmações, sem manter resultados, datas ou texto da busca.
export function useExamUsage() {
  const [usage, setUsage] = useState<Record<string, number>>({})
  const [recent, setRecent] = useState<string[]>([])
  function track(key: string) {
    setUsage((counts) => ({ ...counts, [key]: (counts[key] ?? 0) + 1 }))
    setRecent((keys) => [key, ...keys.filter((item) => item !== key)].slice(0, 5))
  }
  return { usage, recent, track }
}
