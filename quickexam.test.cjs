const test = require("node:test");
const assert = require("node:assert/strict");
const search = require("./quickexam-search.js");
const entries = search.index(
  [
    ["HbA1c", "Hemoglobina glicada", "Glicemia"],
    ["Hb", "Hemoglobina", "Hemograma"],
    ["T4L", "Tiroxina livre", "Tireoide"],
    ["TSH", "Hormônio tireoestimulante", "Tireoide"],
    ["Vitamina B12", "Vitamina B12", "Vitaminas"],
    ["Cr", "Creatinina", "Função renal"],
  ].map(([key, title, group]) => ({ key, title, group })),
);
test("ranking local preserva exatidão, empates, acentos e siglas", () => {
  assert.equal(
    search.search(entries, "HEMOGLOBINA", { HbA1c: 500 })[0].entry.key,
    "Hb",
  );
  for (const q of ["creat", "CREATINÍNA", "creatinin", "creatininna"])
    assert.equal(search.search(entries, q)[0].entry.key, "Cr");
  assert.equal(search.search(entries, "tireoide").length, 2);
  assert.equal(
    search.search(entries, "hemo")[1].rank,
    search.search(entries, "hemo")[0].rank,
  );
  for (const entry of entries)
    assert.equal(search.search(entries, entry.key)[0].entry.key, entry.key);
});
test("nomes com números, comparadores, zero e texto preservam a entrada", () => {
  for (const [q, key, value] of [
    ["t4 livre 1,2", "T4L", "1,2"],
    ["vitamina b12 0", "Vitamina B12", "0"],
    ["creat <0.02 mg/dL", "Cr", "<0.02 mg/dL"],
    ["glicada -1,0", "HbA1c", "-1,0"],
  ]) {
    const hit = search.parse(entries, q);
    assert.equal(hit.hits[0].entry.key, key);
    assert.equal(hit.value, value);
  }
  assert.equal(search.parse(entries, "vitamina b12").value, undefined);
});
