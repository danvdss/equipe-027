function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

export function indexLabel(label: string, group: string) {
  const name = normalize(label)
  // A busca por “menstrual” também deve encontrar a data da última menstruação.
  const keywords = name.includes('menstruacao') ? name + ' menstrual' : name
  return { name, keywords, terms: keywords + ' ' + normalize(group) }
}

// Preserve a ordem da ficha em empates, inclusive em grupos de opções.
export function searchFields<T extends ReturnType<typeof indexLabel>>(entries: T[], query: string) {
  const phrase = normalize(query)
  if (!phrase) return entries
  const words = phrase.split(' ')
  const buckets: T[][] = [[], [], [], []]
  for (const entry of entries) {
    if (
      !words.every((word) =>
        /^\d+$/.test(word) ? entry.terms.split(' ').includes(word) : entry.terms.includes(word),
      )
    )
      continue
    const rank =
      entry.name === phrase
        ? 0
        : entry.name.startsWith(phrase)
          ? 1
          : words.every((word) => entry.keywords.includes(word))
            ? 2
            : 3
    buckets[rank].push(entry)
  }
  return buckets.flat()
}
