// Run from the repository root with Playwright Core, Chromium and Poppler's pdftotext.
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs/promises");
const path = require("node:path");
const { JSDOM } = require("jsdom");
const { chromium } = require("playwright-core");
const corpus = require("../docs/tcr/fase-2/corpus-to-incorporado.json");

const origin = "https://equipe.test";
const clinicalTitle = "Evolução de Terapia Ocupacional";
const occurrenceTitle = "Registro de ausência / não atendimento";
const printNote = "Documento temporário, gerado localmente. Revisar antes de registrar em sistema institucional.";
const normalize = text => text.trim().replace(/\s+/gu, " ");

function pdfText(bytes, ...args) {
  return execFileSync(process.env.E027_PDFTOTEXT || "pdftotext", ["-enc", "UTF-8", ...args, "-", "-"], {
    input: bytes, encoding: "utf8"
  });
}

function printedPages(pdf) {
  const segments = pdfText(pdf, "-layout").split("\f");
  assert.equal(segments.pop(), "", "A extração deve terminar no delimitador da última página.");
  assert.ok(segments.length && segments.every(page => page.trim()), "O documento contém uma página em branco.");
  return segments;
}

async function printFrom(page, button) {
  // The native dialog is outside headless automation. Exercise the real button and
  // capture Chromium's paginated print output from the same document and state.
  const before = await page.evaluate(() => window.printRequests);
  await button.click();
  await page.waitForFunction(count => window.printRequests === count + 1, before);
  return page.pdf({ preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false });
}

async function checkEmbedded(page) {
  await page.goto(origin);
  await page.evaluate(() => {
    Access.verifiedBridgeIdentity = async () => ({ userId: "ficticio-to" });
    logged = true;
    render();
    navigate("occupational");
  });
  const host = page.locator("#ot-embedded-root .projeto-to-host");
  const button = name => host.getByRole("button", { name, exact: true });
  const field = name => host.getByRole("textbox", { name });
  const choose = (name, label) => host.getByRole("combobox", { name, exact: true }).selectOption({ label });
  const preview = () => field("Prévia da evolução").inputValue();
  async function outputs(expected, title) {
    const absent = title === occurrenceTitle;
    assert.equal(await field(absent ? "Prévia da ocorrência" : "Prévia da evolução").inputValue(), expected);
    await button(absent ? "Copiar registro revisado" : "Copiar evolução revisada").click();
    await page.waitForFunction(async text => await navigator.clipboard.readText() === text, expected);
    const pdf = await printFrom(page, button("Imprimir / PDF"));
    const pages = printedPages(pdf);
    assert.equal(pages.length, 1);
    assert.equal(normalize(pages[0]), normalize([title, printNote, expected].join("\n")));
    assert.equal(await page.locator("body > .session-print-sheet").count(), 0);
  }

  await button("Entrar na plataforma").click();
  assert.equal(await button("Copiar evolução revisada").isDisabled(), true);
  const a = corpus.ambulatorial;
  await choose("Contexto de atendimento", "Ambulatorial");
  await choose("Modalidade", "Acompanhamento");
  await field("Demanda e relato").fill(a.demanda);
  await field("Intervenções efetivamente realizadas, uma por linha").fill(a.intervencao);
  await field("Plano ou retorno documentado").fill(a.plano);
  await outputs(a.narrativa, clinicalTitle);
  await choose("Formato", "SOAP");
  assert.equal(await preview(), a.soap);
  await host.getByText(/Revisar e editar trechos da evolução/).click();
  await field("Editar trecho: Intervenções").fill(a.edicao);
  await field("Intervenções efetivamente realizadas, uma por linha").fill("Texto de origem alterado após a revisão.");
  await outputs(a.soapEditado, clinicalTitle);
  await choose("Modalidade", "Ausência / não atendimento");
  assert.equal(await field("Prévia da ocorrência").inputValue(), "Modalidade registrada: Ausência / não atendimento\nContexto: Ambulatorial");
  assert.equal(await field("Editar trecho: Intervenções").count(), 0);
  await choose("Modalidade", "Acompanhamento");
  assert.equal(await preview(), a.soapEditado);

  page.once("dialog", dialog => dialog.accept());
  await button("Nova evolução / Limpar").click();
  const u = corpus.uti;
  await choose("Contexto de atendimento", "Hospitalar");
  await choose("Modalidade", "Acompanhamento");
  await choose("Setor hospitalar", "UTI");
  await field("RASS observado").fill(u.rass);
  await field("Temperatura antes").fill(u.temperaturaAntes);
  await field("Temperatura depois").fill(u.temperaturaDepois);
  await field("Continuidade do cuidado").fill(u.continuidade);
  await outputs(u.narrativa, clinicalTitle);
  await choose("Contexto de atendimento", "Ambulatorial");
  assert.equal(await preview(), "Modalidade registrada: Acompanhamento\nContexto: Ambulatorial");
  await choose("Contexto de atendimento", "Hospitalar");
  assert.equal(await preview(), u.narrativa);

  const f = corpus.ausencia;
  await choose("Modalidade", "Ausência / não atendimento");
  await field("Data da ocorrência").fill(f.data);
  assert.equal(await field("Prévia da ocorrência").inputValue(), f.cabecalho);
  await field("Registro da ocorrência (opcional)").fill(f.ocorrencia);
  await outputs(f.registro, occurrenceTitle);
  await choose("Modalidade", "Acompanhamento");
  await field("Data do atendimento").fill("");
  assert.equal(await preview(), u.narrativa);

  for (const scenario of corpus.outrosSetores) {
    page.once("dialog", dialog => dialog.accept());
    await button("Nova evolução / Limpar").click();
    await choose("Contexto de atendimento", "Hospitalar");
    await choose("Modalidade", "Acompanhamento");
    await choose("Setor hospitalar", scenario.setor);
    for (const [name, value] of Object.entries(scenario.campos)) await field(name).fill(value);
    await outputs(scenario.narrativa, clinicalTitle);
  }
  await page.close();
}

async function checkClinicalEditor(page) {
  await page.goto(origin);
  await page.evaluate(() => { logged = true; render(); navigate("has"); });
  const output = page.locator("#output");
  const open = page.getByRole("button", { name: "Imprimir / exportar" });
  const dialog = page.locator("dialog.document-tools");
  const lines = Array.from({ length: 120 }, (_, i) =>
    "Linha " + String(i + 1).padStart(3, "0") + " · ação fictícia, 0 e 1,5 < 2 & 3 > 1.");
  const text = lines.slice(0, 60).concat([""], lines.slice(60)).join("\n");
  await output.fill(text);
  await open.click();
  assert.equal(await dialog.locator("pre").textContent(), text);
  const download = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "Baixar texto" }).click();
  const file = await download;
  assert.equal(file.suggestedFilename(), "evolucao.txt");
  assert.deepEqual(await fs.readFile(await file.path()), Buffer.from(text, "utf8"));
  const pdf = await printFrom(page, dialog.getByRole("button", { name: "Imprimir / salvar PDF" }));
  const pages = printedPages(pdf);
  assert.ok(pages.length > 1, "O caso deve atravessar pelo menos uma quebra de página.");
  assert.deepEqual(pages.join("\n").split(/\r?\n/).map(s => s.trim()).filter(Boolean), lines);
  await dialog.getByRole("button", { name: "Fechar" }).click();
  await page.locator("body > .clinical-print").waitFor({state: "detached"});
  await output.fill("Segunda revisão fictícia.");
  await open.click();
  const revised = await printFrom(page, dialog.getByRole("button", { name: "Imprimir / salvar PDF" }));
  assert.deepEqual(printedPages(revised).map(normalize), ["Segunda revisão fictícia."]);
  await page.close();
  return pages.length;
}

async function exportPng(page) {
  await page.locator("#export").click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Conferi · exportar PNG" }).click();
  const file = await download;
  assert.equal(file.suggestedFilename(), "receituario.png");
  return (await fs.readFile(await file.path())).toString("base64");
}

async function checkPrescription(page) {
  await page.goto(origin + "/receituario.html");
  await page.locator("#nome").fill("Ensaio");
  const baseline = await exportPng(page);
  const values = {
    nome: "Pessoa Fictícia", endereco: "Endereço de ensaio",
    f_medicamento1_nome: "Item de teste A", f_medicamento1_pos: "Instrução fictícia A",
    f_medicamento8_nome: "Item de teste B", f_medicamento8_pos: "Instrução fictícia B"
  };
  for (const [id, value] of Object.entries(values)) await page.locator("#" + id).fill(value);
  await page.getByText("Configuração e calibração do modelo", { exact: true }).click();
  await page.getByText("Ajuste fino de posição", { exact: true }).click();
  const coordinate = name => page.getByRole("textbox", { name, exact: true });
  const problem = page.locator("dialog");
  const wrongSide = coordinate("Nome · via direita · x");
  const sameLine = coordinate("Endereço · via esquerda · y");
  const originalX = await wrongSide.inputValue();
  const originalY = await sameLine.inputValue();

  await wrongSide.fill(await coordinate("Nome · via esquerda · x").inputValue());
  await page.locator("#print").click();
  assert.match(await problem.locator("p").innerText(), /Nome ultrapassa o espaço da via direita/);
  await problem.getByRole("button", { name: "Revisar" }).click();
  await wrongSide.fill(originalX);
  await sameLine.fill(await coordinate("Nome · via esquerda · y").inputValue());
  await page.locator("#export").click();
  assert.match(await problem.locator("p").innerText(), /Nome sobrepõe Endereço na via esquerda/);
  await problem.getByRole("button", { name: "Revisar" }).click();
  await sameLine.fill(originalY);
  assert.equal(await page.evaluate(() => window.printRequests), 0);
  await page.locator("#print").click();
  await problem.getByRole("button", { name: "Continuar revisando" }).click();
  assert.equal(await page.evaluate(() => window.printRequests), 0);

  await page.locator("#print").click();
  const pdf = await printFrom(page, problem.getByRole("button", { name: "Conferi · imprimir" }));
  const bbox = new JSDOM(pdfText(pdf, "-bbox"), { contentType: "text/xml" });
  const sheets = [...bbox.window.document.querySelectorAll("page")];
  assert.equal(sheets.length, 1);
  const width = Number(sheets[0].getAttribute("width"));
  const height = Number(sheets[0].getAttribute("height"));
  assert.ok(Math.abs(width - 842) < 1 && Math.abs(height - 595) < 1, "Folha A4 paisagem");
  const words = [...sheets[0].querySelectorAll("word")];
  for (const left of [true, false]) {
    const half = words.filter(w => (Number(w.getAttribute("xMin")) < width / 2) === left);
    assert.ok(half.every(w => Number(w.getAttribute("xMax")) <= (left ? width / 2 : width)));
    assert.equal(half.map(w => w.textContent).join(" "), Object.values(values).join(" "));
  }
  bbox.window.close();

  const populated = await exportPng(page);
  // The form is a raster image. Compare two real downloads with the same template.
  // Each populated band must gain ink on both copies; no OCR or font-specific hash.
  const result = await page.evaluate(async images => {
    async function pixels(encoded) {
      const image = new Image();
      image.src = "data:image/png;base64," + encoded;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(image, 0, 0);
      return ctx.getImageData(0, 0, canvas.width, canvas.height);
    }
    const [before, after] = await Promise.all(images.map(pixels));
    if (before.width !== after.width || before.height !== after.height) throw Error("Dimensões distintas");
    const bands = [[0.17, 0.205], [0.205, 0.25], [0.25, 0.34], [0.83, 0.94]];
    const counts = bands.map(([start, end]) => {
      const halves = [0, 0];
      for (let y = Math.ceil(start * after.height); y < end * after.height; y++) {
        for (let x = 0; x < after.width; x++) {
          const i = 4 * (y * after.width + x);
          if (Math.abs(before.data[i] - after.data[i]) > 32) halves[Number(x >= after.width / 2)]++;
        }
      }
      return halves;
    });
    return { width: after.width, height: after.height, counts };
  }, [baseline, populated]);
  assert.deepEqual([result.width, result.height], [3368, 2380]);
  assert.ok(result.counts.flat().every(count => count > 100), JSON.stringify(result));

  // A long name must be reviewed before either output is produced.
  await page.locator("#nome").fill("Nome fictício ".repeat(160));
  for (const action of ["#print", "#export"]) {
    await page.locator(action).click();
    assert.match(await problem.locator("p").innerText(), /Nome ultrapassa|Nome sobrepõe/);
    await problem.getByRole("button", { name: "Revisar" }).click();
  }
  assert.equal(await page.evaluate(() => window.printRequests), 1);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.E027_BROWSER });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
    await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin });
    const errors = [];
    context.on("page", page => page.on("pageerror", error => errors.push(error.message)));
    await context.addInitScript(() => {
      window.printRequests = 0;
      window.print = () => { window.printRequests++; };
    });
    await context.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      return route.fulfill({ path: path.join(process.cwd(), url.pathname.slice(1) || "index.html") });
    });
    await checkEmbedded(await context.newPage());
    console.log("Projeto-TO: ambulatório, edição SOAP, cinco setores hospitalares, ausência, retorno ao rascunho, cópia e PDF.");
    const count = await checkClinicalEditor(await context.newPage());
    console.log("Editor: TXT UTF-8 exato, 120 linhas em " + count + " páginas, reimpressão da revisão.");
    await checkPrescription(await context.newPage());
    console.log("Receituário: duas vias em uma folha A4, calibração, cancelamento e dois downloads PNG 3368 × 2380.");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
