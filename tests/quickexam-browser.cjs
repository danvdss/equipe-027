// Only synthetic fixtures. No app traffic leaves the intercepted origin.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path");

const cases = [
  ["glicada", "HbA1c", "7,2", "%"],
  ["creat", "Cr", "0,9", "mg/dL"],
  ["hdl", "HDL", "45", "mg/dL"],
  ["ldl", "LDL", "110", "mg/dL"],
  ["trig", "TG", "150", "mg/dL"],
  ["tsh", "TSH", "2,4", ""],
  ["vitamina b12", "Vitamina B12", "0", ""],
  ["t4 livre", "T4L", "1.2", ""],
  ["eas", "urineNotes", "normal", ""],
  ["hemograma", "Hb", "12", "g/dL"],
];
async function open(browser, dir, width) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    reducedMotion: "reduce",
  });
  page.on("pageerror", (e) => {
    throw e;
  });
  await page.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (u.hostname !== "equipe.test") return r.abort();
    return r.fulfill({
      path: path.join(dir, u.pathname.slice(1) || "index.html"),
    });
  });
  await page.goto("http://equipe.test");
  await page.evaluate("logged=true;navigate('lab')");
  await page.locator("[name=labMode]").selectOption("avaliacao");
  await page.locator("#e027-lab").waitFor();
  await page.locator("[name=date]").fill("2026-01-02");
  return page;
}
async function compare(browser, mode) {
  const base = mode === "tradicional";
  const page = await open(
    browser,
    base ? process.env.E027_BASE : process.cwd(),
    1440,
  );
  const search = page.locator("#qe-search");
  if (!base) await search.focus();
  await page.evaluate(() => {
    window.stats = { clicks: 0, keys: 0, submits: 0, pointerClicks: 0 };
    for (const [event, key] of [
      ["click", "clicks"],
      ["keydown", "keys"],
      ["submit", "submits"],
    ])
      document.addEventListener(
        event,
        (e) => {
          stats[key]++;
          if (event === "click" && e.detail) stats.pointerClicks++;
        },
        true,
      );
  });
  const start = performance.now();
  for (const [alias, key, value, unit] of cases) {
    if (base) {
      const field = page.locator(
        '[name="' + (key === "urineNotes" ? key : "lab:" + key) + '"]',
      );
      const group = field.locator("xpath=ancestor::details[1]");
      if ((await group.count()) && !(await group.evaluate((el) => el.open)))
        await group.locator("summary").click();
      const section = field.locator("xpath=ancestor::section[1]");
      if (!(await field.isVisible()) && (await section.count()))
        await section.locator(".section-toggle").click();
      await field.click();
      await field.pressSequentially(
        value + (unit && unit !== "%" ? " " + unit : ""),
      );
      if (alias === "hemograma") {
        const ht = page.locator('[name="lab:Ht"]');
        await ht.click();
        await ht.pressSequentially("38");
      }
    } else {
      const inline = mode === "linha" && alias !== "hemograma";
      assert.ok(
        await search.evaluate((el) => el === document.activeElement),
        "Foco antes de " + alias,
      );
      await page.keyboard.type(alias + (inline ? " " + value : ""));
      await page.keyboard.press("Enter");
      if (!inline) {
        await page.keyboard.type(value);
        await page.keyboard.press("Enter");
        if (alias === "hemograma") {
          await page.keyboard.type("38");
          await page.keyboard.press("Enter");
          await page.keyboard.press("Escape");
        }
      }
      assert.ok(
        await search.evaluate((el) => el === document.activeElement),
        "Foco depois de " + alias,
      );
    }
  }
  const ms = Math.round(performance.now() - start);
  const expectedText = await page.evaluate("compose(Flow.data(),'lab',false)");
  await page.waitForFunction(
    (text) => document.querySelector("#output").value === text,
    expectedText,
  );
  const narrative = await page.locator("#output").inputValue();
  for (const [, key, value, unit] of cases) {
    const expected =
      key === "urineNotes"
        ? "EAS: Observações: normal"
        : key + " " + value + (unit === "%" ? "%" : unit ? " " + unit : "");
    assert.ok(narrative.includes(expected), expected);
  }
  assert.ok(narrative.includes("Ht 38%"));
  const metrics = await page.evaluate(() => stats);
  assert.equal(metrics.submits, 0);
  if (!base) assert.equal(metrics.pointerClicks, 0);
  console.log(JSON.stringify({ mode, ms, ...metrics, exams: cases.length }));
  await page.close();
  return narrative;
}
async function exercise(browser, width) {
  const page = await open(browser, process.cwd(), width),
    search = page.locator("#qe-search");
  const enter = async (text) => {
    await search.fill(text);
    await search.press("Enter");
  };
  const records = page.locator("#qe-records");
  if (width === 1440 && process.env.E027_CATALOG) {
    const inventory = await page.evaluate(() => {
      const form = document.querySelector("#clinical");
      const numeric = [...form.querySelectorAll(".lab-group input")].map(
        (el) => {
          const key = el.name.slice(4);
          const panel = [...form.querySelectorAll(".e027-range")].find(
            (row) => row.dataset.key === key,
          );
          return {
            id: el.name,
            category: el.closest("details").querySelector("summary")
              .textContent,
            label: panel.querySelector("strong").textContent,
            unit: panel.querySelector("[data-e027=unit]").value,
            type: el.type,
          };
        },
      );
      const compounds = [
        ...form.querySelectorAll('[name^="epf"],[name^="urine"]'),
      ].map((el) => ({
        id: el.name,
        label: el.closest("label").firstChild.textContent.trim(),
        type: el.type,
        choices: [...(el.options || el.list?.options || [])]
          .map((option) => option.value)
          .filter(Boolean),
      }));
      return { numeric, compounds };
    });
    require("node:fs").writeFileSync(
      process.env.E027_CATALOG,
      JSON.stringify(inventory, null, 2) + "\n",
    );
  }
  const n = await page.evaluate(`labs.flatMap(([,keys])=>keys).filter(key=>{
    const el=document.querySelector('#qe-search');el.value=key;el.dispatchEvent(new Event('input',{bubbles:true}));
    return document.querySelector('#qe-options [aria-selected=true]')?.textContent.includes(key);
  }).length`);
  assert.equal(n, 91);
  await search.fill("hemo");
  await search.press("Enter");
  assert.equal(await search.isEnabled(), true);
  await search.press("ArrowDown");
  await search.press("Escape");
  assert.equal(await search.getAttribute("aria-expanded"), "false");
  await enter("glicada 7,2");
  assert.match(await records.innerText(), /7,2/);
  await enter("glicada 8");
  await page.getByRole("button", { name: "Nova coleta", exact: true }).click();
  await page.getByLabel("Data da nova coleta").fill("2026-02-02");
  await page.getByLabel("Observação (opcional)").fill("fictícia");
  await page
    .locator("#qe-entry")
    .getByText("Confirmar", { exact: true })
    .click();
  assert.equal(await records.locator(".qe-record").count(), 2);
  await records.getByText("Remover", { exact: true }).first().click();
  await page.locator("#qe-actions").getByText("Desfazer").click();
  assert.equal(await records.locator(".qe-record").count(), 2);
  await page.locator("[name=labMode]").selectOption("solicitacao");
  assert.doesNotMatch(
    await page.evaluate("composeBody(Flow.data(),'lab',true)"),
    /7,2|fictícia/,
  );
  await page.evaluate("navigate('general');navigate('lab')");
  await page.locator("[name=labMode]").selectOption("avaliacao");
  assert.ok((await records.innerText()).includes("02/02/2026"));
  await enter("creat");
  await page.locator("#qe-entry input").first().fill("0,9");
  await page
    .locator("#qe-entry")
    .getByText("Favoritar", { exact: true })
    .click();
  await page.evaluate("navigate('general');navigate('lab')");
  assert.equal(
    await page.locator("#qe-entry input").first().inputValue(),
    "0,9",
  );
  await page.locator("#qe-entry input").first().press("Enter");
  await enter("ldl");
  await page
    .locator("#qe-entry")
    .getByText("Favoritar", { exact: true })
    .click();
  await page.keyboard.press("Escape");
  const shortcuts = page.locator("#quickexam details");
  await shortcuts.locator("summary").click();
  await shortcuts
    .getByLabel("Nome do conjunto de favoritos")
    .fill("Conjunto fictício");
  await shortcuts.getByText("Salvar conjunto").click();
  await shortcuts
    .getByRole("button", { name: "Conjunto fictício", exact: true })
    .click();
  assert.match(
    await page.locator("#quickexam [role=status]").innerText(),
    /já registrado/,
  );
  await page
    .locator("#qe-entry")
    .getByRole("button", { name: "Pular", exact: true })
    .click();
  await page.locator("#qe-entry input").first().fill("99");
  await page.locator("#qe-entry input").first().press("Enter");
  assert.equal(await page.locator('[name="lab:LDL"]').inputValue(), "99");
  assert.equal(
    await shortcuts
      .locator(".qe-actions")
      .filter({ hasText: "Recentes" })
      .locator("button")
      .first()
      .innerText(),
    "LDL",
  );
  assert.equal(
    await shortcuts
      .locator(".qe-actions")
      .filter({ hasText: "Frequentes" })
      .locator("button")
      .first()
      .innerText(),
    "HbA1c",
  );
  await shortcuts.locator("summary").click();
  await enter("epf");
  await page
    .locator("#qe-entry select")
    .first()
    .selectOption("Achados presentes");
  await page
    .locator("#qe-entry")
    .getByText("Confirmar", { exact: true })
    .click();
  assert.match(
    await page.locator("#quickexam [role=status]").innerText(),
    /achado/,
  );
  await page.locator("#qe-entry select").first().selectOption("Inconclusivo");
  await page
    .locator("#qe-entry")
    .getByText("Confirmar", { exact: true })
    .click();
  await enter("epf");
  await page.getByRole("button", { name: "Nova coleta", exact: true }).click();
  await page.locator("#qe-entry input[type=date]").fill("2026-02-03");
  await page
    .locator("#qe-entry select")
    .first()
    .selectOption("Não encontrados na amostra examinada");
  await page
    .locator("#qe-entry")
    .getByText("Confirmar", { exact: true })
    .click();
  const epfExtra = records
    .locator(".qe-record")
    .filter({ hasText: "03/02/2026" });
  await epfExtra.getByText("Editar").click();
  assert.equal(
    await page.locator("#qe-entry select").first().inputValue(),
    "Não encontrados na amostra examinada",
  );
  await page.keyboard.press("Escape");
  await enter("t4 livre");
  await page.locator("#qe-entry input").first().fill("<0.05");
  await page.locator("#qe-entry input").nth(1).fill("ng/dL");
  await page.locator("#qe-entry input").first().press("Enter");
  assert.match(
    await page.evaluate("composeBody(Flow.data(),'lab',false)"),
    /T4L <0.05 ng\/dL/,
  );
  await search.fill("tsh 3");
  for (const flags of [{ isComposing: true }, { repeat: true }])
    await search.dispatchEvent("keydown", {
      key: "Enter",
      bubbles: true,
      ...flags,
    });
  assert.equal(await page.locator('[name="lab:TSH"]').inputValue(), "");
  await search.press("Control+Enter");
  assert.equal(
    await page.locator(".workspace").getAttribute("data-view"),
    "text",
  );
  await page.keyboard.press("Escape");
  const output = page.locator("#output");
  await output.evaluate((el) => {
    el.value = "Revisão manual fictícia";
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await enter("tsh 0");
  await page.waitForTimeout(350);
  assert.equal(await output.inputValue(), "Revisão manual fictícia");
  await search.fill("glicada");
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  );
  if (process.env.E027_SCREENSHOTS)
    await page.locator("#quickexam").screenshot({
      path: path.join(
        process.env.E027_SCREENSHOTS,
        "quickexam-" + width + ".png",
      ),
    });
  if (process.env.E027_AXE) {
    await page.addScriptTag({ path: process.env.E027_AXE });
    const issues = await page.evaluate(async () =>
      (
        await axe.run("#quickexam", {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
        })
      ).violations.map((v) => v.id),
    );
    assert.deepEqual(issues, []);
  }
  const timing = await page.evaluate(() => {
    const input = document.querySelector("#qe-search"),
      samples = [];
    for (let i = 0; i < 100; i++) {
      const start = performance.now();
      input.value = ["creat", "hemo", "glicada 7,2", "tireoide"][i % 4];
      input.dispatchEvent(new Event("input", { bubbles: true }));
      samples.push(performance.now() - start);
    }
    samples.sort((a, b) => a - b);
    return { p95: samples[94], max: samples[99] };
  });
  console.log(JSON.stringify({ width, searchMs: timing }));
  await page.evaluate("drafts={};Flow.reset();render()");
  await page.locator("[name=labMode]").selectOption("avaliacao");
  assert.equal(await page.locator("#qe-records .qe-record").count(), 0);
  assert.doesNotMatch(
    await page.locator("#qe-shortcuts").innerText(),
    /Conjunto fictício/,
  );
  await page.close();
}
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.E027_BROWSER,
  });
  try {
    console.log("Chromium", browser.version());
    let reference;
    const modes = process.env.E027_BASE
      ? ["tradicional", "continuo", "linha"]
      : ["continuo", "linha"];
    for (let i = 0; i < Number(process.env.E027_REPEATS || 1); i++) {
      for (const mode of modes) {
        const record = await compare(browser, mode);
        if (reference) assert.equal(reference, record);
        else reference = record;
      }
      modes.push(modes.shift());
    }
    for (const width of [320, 390, 1440]) await exercise(browser, width);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
