function parseRecordDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null
  const d = new Date(s + 'T12:00:00Z')
  return !isNaN(d) && d.toISOString().slice(0, 10) === s && +s.slice(0, 4) >= 1900 ? d : null
}

const unique = (a) => [...new Set(a)]
const join = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a.at(-1))
const sentence = (s) => {
  s = String(s ?? '')
    .trim()
    .replace(/[.\s]+$/, '')
  return s ? s.charAt(0).toUpperCase() + s.slice(1) + '.' : ''
}

export { parseRecordDate, unique, join, sentence }
