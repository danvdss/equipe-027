// Index built from the controls mounted by the existing laboratory module.
const QuickExamSearch = (() => {
  const aliases = {
    HbA1c: ["glicada", "a1c"],
    Cr: ["creat"],
    TG: ["trig", "triglicerides"],
    T4L: ["t4 livre"],
    TGO: ["ast", "tgo/ast"],
    TGP: ["alt", "tgp/alt"],
    "Vitamina D (25-OH)": ["vitamina d", "25 oh vitamina d"],
    EAS: ["urina tipo 1", "urina rotina"],
    EPF: ["parasitologico"],
    Hemograma: ["hemograma completo"],
    Folato: ["acido folico"],
  };
  const normalize = (text) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, " ");
  function near(a, b) {
    if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
    if (a.length > b.length) return near(b, a);
    if (a.length === b.length) {
      const mismatch = [...a].findIndex((letter, i) => letter !== b[i]);
      if (
        mismatch >= 0 &&
        a[mismatch] === b[mismatch + 1] &&
        a[mismatch + 1] === b[mismatch] &&
        a.slice(mismatch + 2) === b.slice(mismatch + 2)
      )
        return true;
    }
    let i = 0,
      j = 0,
      differences = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) {
        i++;
        j++;
        continue;
      }
      if (++differences > 1) return false;
      if (a.length === b.length) i++;
      j++;
    }
    return differences + b.length - j + a.length - i <= 1;
  }
  function index(entries) {
    return entries.map((entry) => {
      const terms = [entry.title, entry.key, ...(aliases[entry.key] || [])].map(
        normalize,
      );
      return {
        ...entry,
        terms,
        words: terms
          .flatMap((term) => term.split(/[^\p{L}\p{N}]+/u))
          .filter(Boolean),
        category: normalize(entry.group),
      };
    });
  }
  function search(entries, query, usage = {}) {
    const q = normalize(query);
    if (!q) return [];
    const hits = [];
    for (const entry of entries) {
      const { terms, words, category } = entry;
      let rank;
      if (q === terms[0]) rank = 0;
      else if (terms.includes(q)) rank = 1;
      else if (
        terms.some((t) => t.startsWith(q)) ||
        words.some((w) => w.startsWith(q))
      )
        rank = 2;
      else if (q.length > 2 && terms.some((t) => t.includes(q))) rank = 3;
      else if (q.length > 2 && category.includes(q)) rank = 4;
      else if (words.some((w) => near(q, w))) rank = 5;
      else continue;
      hits.push({ entry, rank });
    }
    return hits.sort(
      (a, b) =>
        a.rank - b.rank ||
        (usage[b.entry.key] || 0) - (usage[a.entry.key] || 0) ||
        a.entry.title.localeCompare(b.entry.title, "pt-BR"),
    );
  }
  function parse(entries, raw, usage) {
    const text = raw.trim();
    const direct = search(entries, text, usage);
    if (direct.some((hit) => hit.rank < 2)) return { hits: direct };
    // Longest exact name wins, including numeric tokens in the exam name.
    for (const space of [...text.matchAll(/\s+/g)].reverse()) {
      const head = text.slice(0, space.index);
      const value = text.slice(space.index + space[0].length);
      const hits = search(entries, head, usage).filter((hit) => hit.rank < 2);
      if (!hits.length) continue;
      // A partially typed catalog name must remain searchable.
      if (direct.some((hit) => hit.rank <= 2)) break;
      return { hits, value };
    }
    return { hits: direct };
  }
  return { index, search, parse };
})();
if (typeof module !== "undefined") module.exports = QuickExamSearch;
