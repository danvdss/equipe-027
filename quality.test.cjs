const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { JSDOM } = require("jsdom");
const wait = () => new Promise((r) => setTimeout(r, 0));
function setup(t) {
  const dom = new JSDOM(fs.readFileSync("index.html", "utf8"), {
    url: "https://example.test/",
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });
  const w = dom.window;
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  w.HTMLDialogElement.prototype.close = function (v) {
    this.returnValue = v || "";
    this.open = false;
    this.dispatchEvent(new w.Event("close"));
  };
  w.navigator.clipboard = {
    writeText: async (s) => {
      w.copied = s;
    },
  };
  for (const file of [
    "care.js",
    "workflow.js",
    "notes.js",
    "prenatal.js",
    "implante.js",
    "diu.js",
    "lab-details.js",
    "shortcuts.js",
    "renewal.js",
    "app.js",
  ])
    vm.runInContext(fs.readFileSync(file, "utf8"), dom.getInternalVMContext(), {
      filename: file,
    });
  t.after(() => w.close());
  const run = (s) => vm.runInContext(s, dom.getInternalVMContext());
  run("logged=true;render()");
  const set = (name, value) => {
    const el = w.document.querySelector(`[name="${name}"]`);
    assert.ok(el, "Field exists: " + name);
    el.value = value;
    el.dispatchEvent(new w.Event("input", { bubbles: true }));
    el.dispatchEvent(new w.Event("change", { bubbles: true }));
    return el;
  };
  const answer = (text) => {
    const b = [...w.document.querySelectorAll("dialog button")].find(
      (b) => b.textContent === text,
    );
    assert.ok(b, "Dialog choice: " + text);
    b.click();
  };
  return { w, run, set, answer };
}
test("laboratory request and evaluation generate distinct documentary records", (t) => {
  const { w, run, set } = setup(t);
  run("navigate('lab')");
  const request = w.document.querySelector("#lab-request-fields");
  const evaluation = w.document.querySelector("#lab-evaluation-fields");
  assert.equal(request.hidden, true);
  set("labMode", "solicitacao");
  assert.equal(request.hidden, false);
  assert.equal(evaluation.hidden, true);
  set("labReason", "Outro motivo");
  set("labOtherReason", "Acompanhamento");
  set("labRequestedExams", "Hemograma");
  set("labMedicalAssessment", "Solicitada");
  const guide = w.document.querySelector('[name="c:labGuides"]');
  guide.checked = true;
  guide.dispatchEvent(new w.Event("change", { bubbles: true }));
  const requested = run("collect(); compose(drafts.lab, 'lab')");
  assert.match(requested, /solicitar exames/);
  assert.match(requested, /Motivo: Acompanhamento/);
  assert.match(requested, /Avaliação médica solicitada/);
  assert.match(requested, /continuidade do cuidado/);
  assert.doesNotMatch(requested, /LAB \(/);
  set("labMode", "avaliacao");
  assert.equal(evaluation.hidden, false);
  assert.equal(request.hidden, true);
  set("date", "2026-11-18");
  set("lab:Hb", "12");
  const evaluated = run("collect(); compose(drafts.lab, 'lab')");
  assert.match(evaluated, /LAB \(18\/11\/2026\): Hb 12/);
  assert.doesNotMatch(evaluated, /Avaliação médica solicitada/);
});
test("documentary validation rejects impossible input but accepts decimal comma", (t) => {
  const { run } = setup(t);
  for (const data of [
    { spo: "140" },
    { pain: "25" },
    { pa: "abc" },
    { returnStatus: "scheduled" },
    { followStatus: "Agendado" },
    { renewDone: "Sim" },
  ])
    assert.throws(() =>
      run(`Care.validate(${JSON.stringify(data)},'general')`),
    );
  assert.doesNotThrow(() =>
    run("Care.validate({spo:'98',temp:'36,5',pa:'120/80'},'general')"),
  );
  assert.equal(run("Care.labValue('5.6 %','%')"), "5.6%");
  assert.equal(run("Care.labValue('Não reagente','%')"), "Não reagente");
});
test("all modules mount and module drafts survive navigation", (t) => {
  const { w, run, set } = setup(t);
  for (const p of [
    "general",
    "has",
    "dm",
    "both",
    "prenatal",
    "implante",
    "diu",
    "lab",
    "rx",
    "history",
  ]) {
    assert.doesNotThrow(() => run(`navigate('${p}')`));
    assert.ok(w.document.querySelector("#workspace-main"));
  }
  run("navigate('general')");
  set("complaint", "Queixa de teste");
  run("navigate('diu');navigate('general')");
  assert.equal(
    w.document.querySelector("[name=complaint]").value,
    "Queixa de teste",
  );
});
test("one editor preserves manual text and copies without mandatory dialogs", async (t) => {
  const { w, run, set, answer } = setup(t);
  run("navigate('general')");set('complaint','Queixa inicial');run('LiveReview.update()');
  const out=w.document.querySelector('#output');out.value+=' Edição manual';out.dispatchEvent(new w.Event('input',{bubbles:true}));
  set('complaint','Queixa revisada');await run('Flow.copyCurrent()');
  assert.match(w.copied,/Edição manual/);assert.equal(w.document.querySelector('dialog[open]'),null);
  const cancel=run('LiveReview.resume()');answer('Manter minha edição');await cancel;
  assert.match(out.value,/Edição manual/);
  const resume=run('LiveReview.resume()');answer('Retomar automático');await resume;
  assert.match(out.value,/Queixa revisada/);assert.doesNotMatch(out.value,/Edição manual/);
  assert.ok(run("history.some(h=>h.text.includes('Edição manual'))"));
  assert.equal(w.document.querySelectorAll('#output').length,1);
  assert.equal(w.document.querySelector('#live-preview').getAttribute('aria-hidden'),'true');
});
test("clear can be undone; new encounter clears all modules and history", async (t) => {
  const { w, run, set, answer } = setup(t);
  run("navigate('general')");
  set("complaint", "Rascunho");
  await run("generate()");
  const p = run("Flow.clear()");
  answer("Limpar módulo");
  await p;
  assert.equal(w.document.querySelector("[name=complaint]").value, "");
  w.document.querySelector("#undo-clear").click();
  await wait();
  assert.equal(w.document.querySelector("[name=complaint]").value, "Rascunho");
  const e = run("Flow.end(false)");
  answer("Iniciar novo atendimento");
  await e;
  assert.equal(run("history.length"), 0);
  assert.equal(run("Object.keys(drafts).length"), 0);
  assert.equal(run("page"), "home");
});
test("lab removal marks generated output stale and percentages are not duplicated", async (t) => {
  const { w, run, set } = setup(t);
  run("navigate('lab')");
  set("labMode","avaliacao");
  set("date", "2026-09-24");
  w.document.querySelector("#addLab").click();
  set("extraName:0", "Teste");
  set("extraValue:0", "3%");
  set("extraUnit:0", "%");
  assert.equal(await run("generate()"), true);
  assert.doesNotMatch(w.document.querySelector("#output").value, /%\s*%/);
  w.document.querySelector(".lab-row button").click();
  assert.equal(w.document.querySelector("#output").dataset.stale, "true");
});
test("DIU does not presume negatives or consent and rejects contradictory procedure", (t) => {
  const { w, run, set } = setup(t);
  run("navigate('diu')");
  assert.equal(w.document.querySelector("[name=consent]").value, "");
  assert.equal(w.document.querySelector("[name=pregnancyTest]").value, "");
  set("mode", "Inserção");
  set("outcome", "Inserção concluída");
  assert.throws(() =>
    run(
      "compose({mode:'Inserção',outcome:'Inserção concluída',plan:'Inserção adiada'},'diu')",
    ),
  );
  const n = run(
    "Care.warnings({mode:'Inserção',outcome:'Inserção concluída'},'diu').length",
  );
  assert.ok(n >= 7);
});
test("validation focuses field, section search and mobile view switch work", async (t) => {
  const { w, run, set } = setup(t);
  run("navigate('general')");
  set("spo", "140");
  assert.equal(await run("generate()"), true);
  assert.match(w.document.querySelector("#live-issues").textContent,/percentual/);
  const search = w.document.querySelector("#form-search");
  search.value = "queixa";
  search.dispatchEvent(new w.Event("input"));
  assert.ok(w.document.querySelector(".search-match"));
  w.document.querySelector("#view-text").click();
  assert.equal(w.document.querySelector(".workspace").dataset.view, "text");
});
test("exclusive clinical states cannot both be selected", (t) => {
  const { w, run } = setup(t);
  run("navigate('general')");
  const a = w.document.querySelector('input[value="Bom estado geral"]'),
    b = w.document.querySelector('input[value="Regular estado geral"]');
  a.click();
  b.click();
  assert.equal(a.checked, false);
  assert.equal(b.checked, true);
});
function rxSetup(t) {
  const dom = new JSDOM(fs.readFileSync("receituario.html", "utf8"), {
    url: "https://example.test/receituario.html",
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });
  const w = dom.window;
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  w.HTMLDialogElement.prototype.close = function (v) {
    this.returnValue = v;
    this.dispatchEvent(new w.Event("close"));
  };
  for (const script of w.document.querySelectorAll("script:not([src])"))
    vm.runInContext(script.textContent, dom.getInternalVMContext());
  vm.runInContext(
    fs.readFileSync("rx-workflow.js", "utf8"),
    dom.getInternalVMContext(),
  );
  t.after(() => w.close());
  return { w, run: (s) => vm.runInContext(s, dom.getInternalVMContext()) };
}
test("prescription calibration export excludes patient data and validates imports atomically", (t) => {
  const { w, run } = rxSetup(t);
  w.document.getElementById("nome").value = "PACIENTE SINTÉTICO";
  w.document.getElementById("f_medicamento1_nome").value = "MEDICAMENTO TESTE";
  const raw = run("RxFlow.calibration()");
  assert.doesNotMatch(JSON.stringify(raw), /PACIENTE|MEDICAMENTO TESTE/);
  assert.doesNotThrow(() =>
    run("RxFlow.applyCalibration(RxFlow.calibration())"),
  );
  assert.throws(() =>
    run(
      "let bad=RxFlow.calibration();bad.fields.nome.left.x=999;RxFlow.applyCalibration(bad)",
    ),
  );
  assert.equal(run("fields.nome.left.x"), 8.4);
  assert.equal(
    w.document.querySelector("[data-rx-view=preview]").textContent,
    "Pré-visualizar",
  );
});
test("prescription clearing is confirmed and undo restores both copies", async (t) => {
  const { w, run } = rxSetup(t);
  w.document.getElementById("nome").value = "Pessoa teste";
  run("fillFromInputs()");
  const p = run("RxFlow.clear()");
  [...w.document.querySelectorAll("dialog button")]
    .find((b) => b.textContent === "Limpar")
    .click();
  await p;
  assert.equal(w.document.getElementById("nome").value, "");
  w.document.getElementById("rx-undo").click();
  await wait();
  assert.equal(w.document.getElementById("nome").value, "Pessoa teste");
  assert.equal(
    run('overlays.nome.right.querySelector(".txt").textContent'),
    "Pessoa teste",
  );
});
test("EPF and EAS start blank, preserve findings and reject conflicting results", async (t) => {
  const { w, run, set } = setup(t);
  run("navigate('lab')");
  set("labMode","avaliacao");
  set("date", "2026-09-24");
  assert.equal(w.document.querySelector("[name=epfStatus]").value, "");
  assert.equal(w.document.querySelector("[name=urine_nitrite]").value, "");
  set("epf_giardia", "Cistos");
  set("epf_histolytica", "Cistos e trofozoítos");
  set("urine_leukocytes", "5–10/campo");
  set("urine_nitrite", "Negativo");
  assert.equal(await run("generate()"), true);
  const out = w.document.querySelector("#output").value;
  assert.match(out, /Giardia duodenalis \(G. lamblia\): Cistos/);
  assert.match(out, /Entamoeba histolytica\/dispar/);
  assert.match(out, /Leucócitos \/ piócitos: 5–10\/campo/);
  assert.match(out, /Nitrito: Negativo/);
  assert.doesNotMatch(
    out,
    /Proteínas:|Hemácias:|diagnóstico|infecção urinária/i,
  );
  set("epfStatus", "Não encontrados na amostra examinada");
  assert.equal(await run("generate()"), true);
  assert.match(w.document.querySelector("#live-issues").textContent,/EPF/);
});
test("EPF and EAS use separate dates and survive navigating away", async (t) => {
  const { w, run, set } = setup(t);
  run("navigate('lab')");
  set("labMode","avaliacao");
  set("date", "2026-09-24");
  set("epfDate", "2026-09-23");
  set("epfStatus", "Não encontrados na amostra examinada");
  set("urineDate", "2026-09-22");
  set("urine_rbc", "10.000/mL");
  run("navigate('general');navigate('lab')");
  assert.equal(w.document.querySelector("[name=urine_rbc]").value, "10.000/mL");
  assert.equal(await run("generate()"), true);
  const out = w.document.querySelector("#output").value;
  assert.match(out, /EPF \(coleta 23\/09\/2026\)/);
  assert.match(out, /EAS \(coleta 22\/09\/2026\)/);
  assert.doesNotMatch(out, /Giardia/);
});
test("team shortcuts use the four supplied URLs and safe new tabs", (t) => {
  const { w } = setup(t);
  const expected = [
    "https://lagarto.mms.inf.br/sispec/login",
    "https://drive.google.com/drive/u/0/mobile/my-drive?hl=pt-br&pli=1",
    "http://departamentos.cardiol.br/sbc-da/2015/calculadoraer2017/etapa1.html",
    "https://sbn.org.br/medicos/utilidades/calculadoras-nefrologicas/ckd-epi-2021/",
  ];
  const links = [...w.document.querySelectorAll(".shortcut-card")];
  assert.equal(links.length, 4);
  links.forEach((link, i) => {
    assert.equal(link.href, expected[i]);
    assert.equal(link.target, "_blank");
    assert.match(link.rel, /noopener/);
    assert.ok(link.querySelector("svg"));
  });
});

test("login fails closed without the authentication provider and includes server auth scripts", async t => {
  const {w,run}=setup(t);
  run("logged=false;login()");
  assert.equal(run('logged'),false);
  assert.match(w.document.querySelector('#app').textContent,/autenticação/);
  assert.ok(w.document.querySelector('script[src*="auth.js"]'));
  assert.ok(w.document.querySelector('script[src*="supabase.min.js"]'));
});

test('renewal keeps request, MUC and medical decision separate without defaults', async t => {
  const {run,w,set}=setup(t);
  run("navigate('renewal')");
  assert.equal(w.document.querySelector('[name=medicalDone]').value,'');
  w.document.querySelector('[data-med-add=req][data-drug="Clonazepam"]').click();
  set('req_1_strength','0.5');set('req_1_strengthUnit','mg');
  set('req_1_dose','1');set('req_1_doseUnit','comprimido(s)');set('req_1_frequency','1 vez ao dia');
  w.document.querySelector('[data-med-add=muc][data-drug="Sinvastatina"]').click();
  run("collect();navigate('general');navigate('renewal')");
  assert.equal(w.document.querySelector('[name=req_1_strength]').value,'0.5');
  assert.equal(w.document.querySelector('[name=muc_1_name]').value,'Sinvastatina');
  let result=run("collect();compose(drafts.renewal,'renewal')");
  assert.match(result,/Medicamentos solicitados: Clonazepam 0.5 mg/);
  assert.match(result,/MUC: Sinvastatina/);
  assert.doesNotMatch(result,/Após avaliação médica|aguardando avaliação médica|renovada a prescrição/);
  set('medicalRequested','Sim');set('medicalDone','Sim');
  w.document.querySelector('#renew-all').click();
  [...w.document.querySelectorAll('dialog button')].find(b=>b.textContent==='Confirmar estes medicamentos').click();await wait();
  result=run("collect();compose(drafts.renewal,'renewal')");
  assert.match(result,/Prescrição renovada sem alteração do esquema informado: Clonazepam/);
  assert.doesNotMatch(result,/renovada a prescrição de Sinvastatina/);
});
test('renewal rejects unsupported decisions, missing dose units and unspecified insulin', t => {
  const {run}=setup(t);
  const call=d=>run(`compose(${JSON.stringify(d)},'renewal')`);
  for(const d of [
    {req_1_name:'Insulina'},
    {req_1_name:'Teste',req_1_dose:'2'},
    {req_1_name:'Teste',req_1_result:'Renovado sem alteração'},
    {req_1_name:'Teste',medicalRequested:'Sim',medicalDone:'Sim',req_1_result:'Renovado com alteração'},
    {req_1_name:'Teste',prescriptionDate:'2026-09-24'}
  ])assert.throws(()=>call(d));
  assert.match(call({req_1_name:'Teste',medicalRequested:'Sim',medicalDone:'Sim',req_1_result:'Renovado com alteração',req_1_newRegimen:'Esquema transcrito da receita'}),/com alteração: Esquema transcrito da receita/);
});
test('metadata preserves decimal medication values and missing evaluation stays unspecified', t => {
  const {run}=setup(t);
  assert.equal(run("Care.renewalText({medicalRequested:'Sim'})"),'Solicitada avaliação médica.');
  const text=run("Care.decorate('Paciente, 25 anos, comparece à unidade para avaliação. Dose 0.5 mg.',{recordSetting:'No domicílio',recordDate:'2026-09-24'},'implante')");
  assert.match(text,/Paciente, 25 anos, recebe atendimento no domicílio/);
  assert.match(text,/0.5 mg/);
  assert.match(text,/Atendimento em 24\/09\/2026/);
});

test('live preview updates while typing without generating history and escapes markup', async t => {
  const {w,run,set}=setup(t);run("navigate('general')");
  set('complaint','Dor relatada <img src=x onerror=alert(1)>');
  await new Promise(r=>setTimeout(r,240));
  assert.match(w.document.querySelector('#live-preview').textContent,/Dor relatada/);
  assert.match(w.document.querySelector('#output').value,/Dor relatada/);
  assert.equal(w.document.querySelector('#live-preview img'),null);
  assert.equal(run('history.length'),0);
  set('complaint','Queixa revisada');
  await run('Flow.copyCurrent()');
  assert.match(w.copied,/Queixa revisada/);
});
test('live conflicts remain selected until explicit correction without blocking copying', async t => {
  const {w,run,set}=setup(t);run("navigate('general')");
  const no=w.document.querySelector('input[value="Sem queixas no momento"]');no.click();
  set('complaint','Dor no braço');
  run('LiveReview.update()');
  assert.equal(no.checked,true);
  assert.match(w.document.querySelector('#live-issues').textContent,/desmarque/);
  assert.match(w.document.querySelector('#live-preview').textContent,/Sem queixas|Dor no braço/);
  await run('Flow.copyCurrent()');assert.match(w.copied,/Dor no braço/);
  [...w.document.querySelectorAll('#live-issues button')].find(b=>b.textContent==='Desmarcar “Sem queixas no momento”').click();
  assert.equal(no.checked,false);
  assert.equal(w.document.querySelectorAll('#live-issues .live-issue').length,0);
  assert.match(w.document.querySelector('#output').value,/Dor no braço/);
});
test('live partial renewal retains incomplete input and manual edits survive subsequent changes', t => {
  const {w,run,set}=setup(t);run("navigate('renewal')");
  set('req_1_name','Sinvastatina');set('req_1_dose','1');run('LiveReview.update()');
  assert.match(w.document.querySelector('#live-preview').textContent,/Sinvastatina/);
  assert.match(w.document.querySelector('#live-issues').textContent,/unidade/);
  set('req_1_doseUnit','comprimido(s)');run('LiveReview.update()');
  const out=w.document.querySelector('#output');out.value+=' Texto manual preservado.';out.dispatchEvent(new w.Event('input',{bubbles:true}));
  set('req_1_frequency','1 vez ao dia');run('LiveReview.update()');
  assert.match(out.value,/Texto manual preservado/);
  assert.equal(w.document.querySelector('#live-preview').textContent.trim(),out.value.trim());
  assert.equal(out.dataset.stale,'true');
});
test('live validation covers EPF contradiction and pending callbacks cannot cross modules', async t => {
  const {w,run,set}=setup(t);run("navigate('lab')");set("labMode","avaliacao");set('date','2026-09-27');
  set('epfStatus','Não encontrados na amostra examinada');set('epf_giardia','Cistos');run('LiveReview.update()');
  assert.match(w.document.querySelector('#live-issues').textContent,/EPF/);
  assert.ok(w.document.querySelectorAll('#live-preview .incoherent').length>=2);
  run("navigate('general')");set('complaint','Apenas geral');run("navigate('renewal')");
  await new Promise(r=>setTimeout(r,240));
  assert.doesNotMatch(w.document.querySelector('#live-preview').textContent,/Apenas geral|Giardia/);
});
test('manual text lexical conflicts are highlighted as possible, not diagnosed', t => {
  const {w,run,set}=setup(t);run("navigate('general')");set('complaint','Dor');run('LiveReview.update()');
  const out=w.document.querySelector('#output');out.value='Paciente sem queixas. Refere dor no braço.';out.dispatchEvent(new w.Event('input',{bubbles:true}));run('LiveReview.update()');
  assert.equal(w.document.querySelectorAll('#live-preview .incoherent').length,2);
  assert.match(w.document.querySelector('#live-issues').textContent,/Possível incoerência/);
});

test('free-text conflicts participate in live review without mistaking explicit negation', t => {
  const {w,run,set}=setup(t);run("navigate('general')");
  set('complaint','Dor no braço');set('observations','Sem queixas no momento');run('LiveReview.update()');
  assert.match(w.document.querySelector('#live-issues').textContent,/Possível incoerência/);
  assert.equal(run("LiveReview.analyzeText('Sem queixas. Não refere dor.').length"),0);
});

test('clearing the last clinical field also clears the automatic output', t => {
  const {w,run,set}=setup(t);run("navigate('general')");set('complaint','Queixa temporária');run('LiveReview.update()');
  assert.match(w.document.querySelector('#output').value,/Queixa temporária/);
  set('complaint','');run('LiveReview.update()');
  assert.equal(w.document.querySelector('#output').value,'');
  assert.doesNotMatch(w.document.querySelector('#live-preview').textContent,/Queixa temporária/);
});


test('renewal follows MUC and Conduta template with explicit use and physician team', t => {
  const {run}=setup(t);
  const d={req_1_name:'Medicamento A',req_1_useType:'Contínuo',muc_1_name:'Medicamento B',medicalRequested:'Sim',renewDoctorTeam:'Médico de outra equipe por ausência do médico da equipe','c:renewGuides':['Uso conforme prescrição médica']};
  const text=run('Renewal.compose('+JSON.stringify(d)+')');
  assert.match(text,/Medicamentos solicitados: Medicamento A \(de uso contínuo\)/);
  assert.match(text,/MUC: Medicamento B/);
  assert.match(text,/Solicitações e encaminhamentos: Solicitada avaliação de médico de outra equipe devido à ausência do médico da equipe/);
  assert.match(text,/Realizadas orientações sobre uso conforme prescrição médica/);
  assert.doesNotMatch(text,/médico renova/);
});


test('renewal uses compact medicine notation without documentary labels', t => {
  const {run}=setup(t);
  assert.equal(run("Renewal.describe({name:'Sertralina',strength:'50',strengthUnit:'mg',dose:'1',doseUnit:'comprimido(s)',frequency:'À noite'})"),'Sertralina 50 mg, 1 cp à noite');
});

test('puericultura starts empty and generates only entered findings with live calculations',t=>{
 const {run,set,w}=setup(t);run("navigate('child')");run('LiveReview.update()');assert.equal(w.document.querySelector('#output').value,'');
 set('pcReason','Acompanhamento de rotina');set('pcBirth','2026-01-01');set('recordDate','2026-01-15');set('pcWeight','4');set('pcLength','50');set('pcFeedDifficulty','Relatada');set('pcFeeding','Aleitamento materno exclusivo');run('LiveReview.update()');
 const text=w.document.querySelector('#output').value;assert.match(text,/2 semanas/);assert.match(text,/16,00 kg\/m²/);assert.match(text,/Dificuldade alimentar: Relatada/);assert.doesNotMatch(text,/Dentro da normalidade|Não reagente|Exame físico:|gráficos: Realizado/);
 set('pcScreen6','Não reagente');set('pcGraph','Realizado neste atendimento');set('pcGuidance','Orientação registrada no teste');run('LiveReview.update()');assert.match(w.document.querySelector('#output').value,/Toxoplasmose IgM: Não reagente/);
 run("navigate('home');navigate('child')");assert.equal(w.document.querySelector('[name=pcWeight]').value,'4');
});
test('puericultura flags inconsistent dates and results without blocking copy',async t=>{
 const {run,set,w}=setup(t);run("navigate('child')");set('pcBirth','2026-01-01');set('recordDate','0200-01-02');set('pcHeelStatus','Não realizado');set('pcScreen0','Dentro da normalidade');run('LiveReview.update()');assert.match(w.document.querySelector('#live-issues').textContent,/ano informado/);assert.match(w.document.querySelector('#live-issues').textContent,/resultados preenchidos/);await run('Flow.copyCurrent()');assert.match(w.copied,/Fenilcetonúria/);
 assert.equal(run("ChildCare.bmi({pcWeight:'0',pcLength:'50'})"),'');assert.equal(run("ChildCare.age({pcBirth:'2026-01-01',recordDate:'2025-12-31'})"),'');
});

test('motor and primitive reflex entries are exclusive, optional and restored in live narrative',t=>{
 const {run,set,w}=setup(t);run("navigate('child')");
 assert.equal(w.document.querySelectorAll('[name^="pcMotor_"]:checked').length,0);
 const choose=(id,value)=>w.document.querySelector(`[name="pcMotor_${id}"][value="${value}"]`).click();
 choose('roll','Presente');choose('moro','Ausente');choose('galant','Não avaliado');
 set('pcMotorSource_roll','Relatado pelo responsável');set('pcMotorNote_moro','Avaliado bilateralmente');run('LiveReview.update()');
 let text=w.document.querySelector('#output').value;
 assert.match(text,/Marcos motores: Rola de prono para supino: Presente — relatado pelo responsável/);
 assert.match(text,/Reflexos primitivos: Moro: Ausente \(Avaliado bilateralmente\)/);
 assert.match(text,/Galant \/ encurvamento do tronco: Não avaliado/);
 assert.doesNotMatch(text,/Preensão palmar:|atraso|desaparecer até|normalidade/);
 choose('roll','Ausente');run('LiveReview.update()');
 assert.equal(w.document.querySelectorAll('[name="pcMotor_roll"]:checked').length,1);
 run("navigate('home');navigate('child')");assert.equal(w.document.querySelector('[name="pcMotor_roll"][value="Ausente"]').checked,true);
});
test('motor loss alert is nonblocking and never inserts a diagnosis',async t=>{
 const {run,set,w}=setup(t);run("navigate('child')");set('pcMotorLoss','Relatada / observada');set('pcMotorLossDetails','Deixou de realizar habilidade previamente relatada');run('LiveReview.update()');
 assert.match(w.document.querySelector('#live-issues').textContent,/requer avaliação profissional/);
 await run('Flow.copyCurrent()');assert.match(w.copied,/Perda de habilidade/);assert.doesNotMatch(w.copied,/diagnóstico|atraso confirmado/);
 assert.equal(run("ChildCare.compose({pcMotor_moro:'',pcMotor_roll:''})"),'');
});

test('cervical collection starts blank and distinguishes sample collection from results',t=>{
 const {run,set,w}=setup(t);run("navigate('cervical')");run('LiveReview.update()');assert.equal(w.document.querySelector('#output').value,'');
 set('cxType','DNA-HPV oncogênico');set('cxStatus','Realizada');set('cxMethod','Coleta pelo profissional');set('cxResultState','Aguardando resultado');run('LiveReview.update()');
 const text=w.document.querySelector('#output').value;assert.match(text,/para teste de DNA-HPV oncogênico/);assert.match(text,/Realizada coleta para DNA-HPV oncogênico/);assert.match(text,/Aguardando resultado/);assert.doesNotMatch(text,/Sem intercorrências|Sem alterações|negativo|Concorda/);
 set('cxKit','Kit informado');run("navigate('home');navigate('cervical')");assert.equal(w.document.querySelector('[name=cxKit]').value,'Kit informado');
});
test('cervical inactive examination and technique fields never leak into narrative',t=>{
 const {run,set,w}=setup(t);run("navigate('cervical')");set('cxType','Citopatológico do colo do útero');set('cxStatus','Realizada');set('cxCytoTechnique','Convencional em lâmina');set('cxExam','Realizado');set('cxAspect','Sem alterações macroscópicas observadas');run('LiveReview.update()');assert.match(w.document.querySelector('#output').value,/Convencional em lâmina/);
 set('cxType','DNA-HPV oncogênico');set('cxExam','Não realizado');run('LiveReview.update()');assert.doesNotMatch(w.document.querySelector('#output').value,/Convencional em lâmina|Sem alterações macroscópicas/);
 set('cxKit','Amostra de teste');set('cxStatus','Não realizada');run('LiveReview.update()');assert.doesNotMatch(w.document.querySelector('#output').value,/Amostra de teste/);
 assert.equal(w.document.querySelector('[name=cxKit]').value,'Amostra de teste');
});
test('cervical documentary alerts are optional and copy is available',async t=>{
 const {run,set,w}=setup(t);run("navigate('cervical')");set('cxType','Citopatológico do colo do útero');set('cxStatus','Realizada');set('cxConsent','Não deseja realizar neste momento');set('cxComplaintState','Sem queixas relatadas');set('cxComplaint','Dor relatada');run('LiveReview.update()');
 assert.match(w.document.querySelector('#live-issues').textContent,/recusa/);assert.match(w.document.querySelector('#live-issues').textContent,/queixa descrita/);await run('Flow.copyCurrent()');assert.match(w.copied,/Dor relatada/);
});

test('interrupted cervical attempt retains adverse events without claiming a sample',t=>{
 const {run}=setup(t);const text=run("Cervical.compose({cxType:'DNA-HPV oncogênico',cxStatus:'Interrompida sem amostra',cxEvent:'Com intercorrências',cxEventDetails:'Dor durante tentativa',cxKit:'Não deve aparecer'})");assert.match(text,/Dor durante tentativa/);assert.doesNotMatch(text,/Não deve aparecer/);
 assert.match(run("Cervical.compose({cxType:'DNA-HPV oncogênico',cxStatus:'Realizada',cxMethod:'Autocoleta recebida'})"),/entrega de material obtido por autocoleta/);
});

test('prenatal trimester exams repeat, preserve drafts and compose only entered results',t=>{
 const {run,set,w}=setup(t);run("navigate('prenatal')");
 const add=(t,k)=>{w.document.querySelector(`[data-pn-picker="${t}"]`).value=k;w.document.querySelector(`[data-pn-add="${t}"]`).click();};
 add(1,'vdrl');add(2,'totg');add(3,'vdrl');add(1,'trHiv');
 set('pnLab_1_1_status','Resultado disponível');set('pnLab_1_1_result','Reagente');set('pnLab_1_1_titer','1:8');set('pnLab_2_1_fast','80');set('pnLab_2_1_one','130');set('pnLab_2_1_two','100');set('pnLab_3_1_titer','1:2');set('pnLab_1_2_result','Não reagente');run('LiveReview.update()');
 const text=w.document.querySelector('#output').value;assert.match(text,/Exames do 1º trimestre/);assert.match(text,/1:8/);assert.match(text,/Após 2 horas \(mg\/dL\): 100/);assert.match(text,/Exames do 3º trimestre/);assert.match(text,/Teste rápido para HIV/);assert.doesNotMatch(text,/diabetes gestacional|diagnóstico de HIV/);
 run("navigate('home');navigate('prenatal')");assert.equal(w.document.querySelector('[name=pnLab_1_1_titer]').value,'1:8');assert.equal(w.document.querySelectorAll('[data-pn-lab]').length,4);
});
test('prenatal exams flag documentary conflicts without blocking copying or inferring cross-test conflict',async t=>{
 const {run,set,w}=setup(t);run("navigate('prenatal')");w.document.querySelector('[data-pn-picker="1"]').value='culture';w.document.querySelector('[data-pn-add="1"]').click();set('pnLab_1_1_status','Não realizado');set('pnLab_1_1_result','Sem crescimento bacteriano');set('pnLab_1_1_organism','Organismo do laudo');run('LiveReview.update()');assert.match(w.document.querySelector('#live-issues').textContent,/microrganismo/);await run('Flow.copyCurrent()');assert.match(w.copied,/Organismo do laudo/);
 assert.equal(run("PrenatalExams.issues({pnLab_1_1_kind:'vdrl',pnLab_1_1_status:'Resultado disponível',pnLab_1_1_result:'Não reagente',pnLab_1_2_kind:'trSyph',pnLab_1_2_status:'Resultado disponível',pnLab_1_2_result:'Reagente'}).length"),0);
 assert.equal(run("PrenatalExams.compose({pnLab_1_1_kind:'totg'})"),'');
});

test("module search and favorites navigate without losing clinical draft", (t)=>{
 const {w,run,set}=setup(t);run("navigate('general')");set('complaint','Rascunho preservado');
 w.document.querySelector('#module-menu').click();const search=w.document.querySelector('#module-search');search.value='pré';search.dispatchEvent(new w.Event('input',{bubbles:true}));
 assert.ok(w.document.querySelector('[data-module=prenatal]'));assert.equal(w.document.querySelector('[data-module=renewal]'),null);
 w.document.querySelector('[data-favorite=prenatal]').click();assert.match(w.localStorage.getItem('equipe027.ui.favorites'),/prenatal/);
 w.document.querySelector('[data-module=prenatal]').click();run("navigate('general')");assert.equal(w.document.querySelector('[name=complaint]').value,'Rascunho preservado');
});
test("expanded editor keeps one text, closes with Escape and restores form access", (t)=>{
 const {w,run,set}=setup(t);run("navigate('general')");set('complaint','Registro de teste');run('LiveReview.update()');
 const out=w.document.querySelector('#output'),before=out.value;w.document.querySelector('#mobile-review').click();
 assert.equal(w.document.querySelector('.workspace').dataset.view,'text');assert.equal(w.document.querySelector('#clinical').inert,true);
 assert.equal(w.document.querySelectorAll('#output').length,1);assert.equal(out.value,before);
 out.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.equal(w.document.querySelector('.workspace').dataset.view,'form');assert.equal(w.document.querySelector('#clinical').inert,false);assert.equal(w.document.body.style.overflow,'');
});
test("prenatal exam search and folded summary preserve results", (t)=>{
 const {w,run,set}=setup(t);run("navigate('prenatal')");const search=w.document.querySelector('[data-pn-search="1"]');search.value='VDRL';search.dispatchEvent(new w.Event('input',{bubbles:true}));
 const picker=w.document.querySelector('[data-pn-picker="1"]');assert.equal(picker.options.length,2);picker.value='vdrl';w.document.querySelector('[data-pn-add="1"]').click();
 set('pnLab_1_1_status','Resultado disponível');set('pnLab_1_1_result','Não reagente');const row=w.document.querySelector('.exam-record');row.open=false;run('LiveReview.update()');
 assert.match(row.querySelector('[data-exam-summary]').textContent,/Não reagente/);assert.match(w.document.querySelector('#output').value,/Não reagente/);
});

test('partial narrative preserves clinical blocks and contradictory choices without global fallback',t=>{
 const {w,run,set}=setup(t);run("navigate('general')");set('complaint','Dor há três dias');set('spo','140');set('observations','Acompanhante relata dificuldade para dormir');const result=run('LiveReview.update()');
 const text=w.document.querySelector('#output').value;assert.match(text,/Refere Dor há três dias/);assert.match(text,/SpO₂ 140%/);assert.match(text,/Acompanhante relata/);assert.doesNotMatch(text,/recordDate|encounterReason|consulta de enfermagem/);assert.ok(result.issues.length);
 const absent=[...w.document.querySelectorAll('input[type=checkbox]')].find(x=>x.value==='Sem queixas no momento');absent.checked=true;run('LiveReview.update()');assert.equal(absent.checked,true);assert.match(w.document.querySelector('#output').value,/Sem queixas no momento/);assert.match(w.document.querySelector('#output').value,/Dor há três dias/);
});
test('MUC reuse copies seven documented fields in one explicit activation and no decision',t=>{
 const {w,run,set}=setup(t);run("navigate('renewal')");const values={name:'Sertralina',strength:'50',strengthUnit:'mg',dose:'1',doseUnit:'comprimido(s)',frequency:'À noite',route:'Oral'};
 for(const[k,v]of Object.entries(values))set('req_1_'+k,v);set('req_1_result','Aguardando avaliação');
 assert.equal(w.document.querySelector('[name=muc_1_name]').value,'');w.document.querySelector('[data-med-reuse=muc]').click();for(const[k,v]of Object.entries(values))assert.equal(w.document.querySelector('[name=muc_1_'+k+']').value,v);
 w.document.querySelector('[data-med-reuse=req]').click();assert.equal(w.document.querySelectorAll('[data-med-group=req]').length,1);assert.equal(w.document.querySelector('[name=req_1_result]').value,'Aguardando avaliação');assert.equal(w.document.querySelector('[name=medicalDone]').value,'');
});
test('manual replacement provides comparison and retains original until explicit approval',async t=>{
 const {w,run,set,answer}=setup(t);run("navigate('general')");set('complaint','Primeiro relato');run('LiveReview.update()');const out=w.document.querySelector('#output');out.value='Minha edição';out.dispatchEvent(new w.Event('input',{bubbles:true}));set('complaint','Relato atualizado');const pending=run('LiveReview.resume()');
 const fields=w.document.querySelectorAll('dialog[open] textarea');assert.equal(fields.length,2);assert.equal(fields[0].value,'Minha edição');assert.match(fields[1].value,/Relato atualizado/);answer('Manter minha edição');await pending;assert.equal(out.value,'Minha edição');
});
test('writing guides stay out of narrative until explicit insertion and preserve existing text',t=>{
 const {w,run,set}=setup(t);run("navigate('general')");set('observations','Texto anterior');const box=w.document.querySelector('.writing-aid');box.querySelector('input').value='Achado fictício';run('LiveReview.update()');assert.doesNotMatch(w.document.querySelector('#output').value,/Achado fictício/);box.querySelector('button').click();run('LiveReview.update()');assert.match(w.document.querySelector('#output').value,/Texto anterior/);assert.match(w.document.querySelector('#output').value,/Achado fictício/);
});
test('prenatal invalid dating retains exams and explicit complaint with no calculated IG',t=>{
 const {run}=setup(t);const text=run(`compose({igMethod:'dum',dum:'2026-10-20',visitDate:'2026-10-08',complaintStatus:'none',pnComplaint:'Náuseas',pnLab_1_1_kind:'vdrl',pnLab_1_1_result:'Não reagente'},'prenatal',true)`);assert.match(text,/Referência de datação a conferir/);assert.match(text,/Náuseas/);assert.match(text,/sem queixas/);assert.match(text,/VDRL/);assert.doesNotMatch(text,/Idade gestacional de/);
});

test('received self-collected sample never implies collection by the professional',t=>{const {run}=setup(t);const text=run(`compose({cxType:'DNA-HPV oncogênico',cxMethod:'Autocoleta recebida',cxStatus:'Realizada'},'cervical')`);assert.match(text,/Recebida amostra de autocoleta/);assert.doesNotMatch(text,/Realizada coleta para/);});
test('blank renewal has no invented encounter and unconfirmed assessment is not inferred',t=>{const {w,run,set}=setup(t);run("navigate('renewal')");run('LiveReview.update()');assert.equal(w.document.querySelector('#output').value,'');set('req_1_name','Sertralina');set('req_1_result','Renovado sem alteração');run('LiveReview.update()');const text=w.document.querySelector('#output').value;assert.match(text,/Realização da avaliação médica não confirmada/);assert.doesNotMatch(text,/Após avaliação/);});
test('duplicate laboratory and Protege result is advisory and preserves both records',t=>{const{run}=setup(t);const d={protege1Status:'available',protege1Date:'2026-09-01',protege1Result4:'Não reagente',pnLab_1_1_kind:'hbv',pnLab_1_1_date:'2026-09-01',pnLab_1_1_result:'Não reagente'};assert.match(run(`PrenatalExams.issues(${JSON.stringify(d)})`).map(x=>x.message).join(' '),/mesmo resultado/);assert.match(run(`PrenatalExams.compose(${JSON.stringify(d)})`),/HBsAg/);});

test('contextual free text avoids temporal and informant false conflicts',t=>{
 const {run}=setup(t);
 for(const text of ['Febril ontem, afebril hoje.','Responsável relata sem queixas. Refere dor segundo a equipe.','Sem queixas. Não refere dor.','Afebril; nega estar febril.'])assert.equal(run(`LiveReview.analyzeText(${JSON.stringify(text)}).length`),0);
 assert.equal(run("LiveReview.analyzeText('Afebril e febril.').length"),1);
});
test('selective merge preserves untouched manual paragraphs and exact copy',async t=>{
 const {run,w,set}=setup(t);run("navigate('general')");set('complaint','dor inicial');run('LiveReview.update()');
 const out=w.document.querySelector('#output');out.value='Abertura manual.\n\nRelato manual.\n\nPlano manual preservado.';out.dispatchEvent(new w.Event('input',{bubbles:true}));
 set('complaint','dor revisada');await run('LiveReview.mergeBlocks()');
 const select=[...w.document.querySelectorAll('[data-block]')].find(e=>e.closest('section').textContent.includes('dor revisada'));assert.ok(select);assert.equal(select.value,'');select.value='1';w.document.querySelector('[data-apply]').click();
 assert.match(out.value,/Abertura manual/);assert.match(out.value,/dor revisada/);assert.match(out.value,/Plano manual preservado/);assert.doesNotMatch(out.value,/Relato manual/);assert.equal(out.dataset.manual,'true');
 await run('Flow.copyCurrent()');assert.equal(w.copied,out.value);assert.ok(run("history.some(x=>x.text.includes('Relato manual.'))"));
});
test('merge rejects duplicated targets and never applies on cancel',async t=>{
 const {run,w,set}=setup(t);run("navigate('general')");set('complaint','dor');run('LiveReview.update()');const out=w.document.querySelector('#output');out.value='Manual único';out.dispatchEvent(new w.Event('input',{bubbles:true}));
 await run('LiveReview.mergeBlocks()');const selects=[...w.document.querySelectorAll('[data-block]')];assert.ok(selects.length>=2);selects[0].value='0';selects[1].value='0';w.document.querySelector('[data-apply]').click();assert.match(w.document.querySelector('.block-error').textContent,/apenas um/);assert.equal(out.value,'Manual único');w.document.querySelector('[data-cancel]').click();assert.equal(out.value,'Manual único');
});
test('IME composition and plain editor preserve manual content',async t=>{
 const {run,w,set}=setup(t);run("navigate('general')");set('complaint','dor');run('LiveReview.update()');const out=w.document.querySelector('#output');out.dispatchEvent(new w.Event('compositionstart'));out.value='Digitação em andamento';out.dispatchEvent(new w.InputEvent('input',{bubbles:true,isComposing:true}));await new Promise(r=>setTimeout(r,150));assert.equal(out.value,'Digitação em andamento');out.dispatchEvent(new w.Event('compositionend'));await new Promise(r=>setTimeout(r,150));assert.equal(out.value,'Digitação em andamento');[...w.document.querySelectorAll('.editor-tools button')].find(x=>x.textContent==='Texto sem realce').click();assert.ok(out.closest('.editor-stack').classList.contains('plain-editor'));
});
test('bulk renewal preserves existing decisions and cancel changes nothing',async t=>{
 const {run,w,set,answer}=setup(t);run("navigate('renewal')");set('req_1_name','Sertralina');set('req_1_result','Não renovado');w.document.querySelector('[data-med-add=req][data-drug="Sinvastatina"]').click();set('medicalRequested','Sim');set('medicalDone','Sim');w.document.querySelector('#renew-all').click();answer('Cancelar');await wait();assert.equal(w.document.querySelector('[name=req_2_result]').value,'');w.document.querySelector('#renew-all').click();answer('Confirmar estes medicamentos');await wait();assert.equal(w.document.querySelector('[name=req_1_result]').value,'Não renovado');assert.equal(w.document.querySelector('[name=req_2_result]').value,'Renovado sem alteração');
});

test("keyboard navigation keeps focus inside the selected module and section", (t) => {
  const { w, run } = setup(t);
  run("navigate('general')");
  assert.equal(w.document.activeElement.id, "workspace-main");
  const picker = w.document.querySelector("#section-picker");
  const button = w.document.querySelector('.section-toggle[aria-expanded="false"]');
  const section = button.closest("section");
  const body = w.document.getElementById(button.getAttribute("aria-controls"));
  assert.ok(body.hidden);
  picker.focus();
  picker.value = section.id;
  picker.dispatchEvent(new w.Event("change", { bubbles: true }));
  assert.equal(w.document.activeElement, button);
  assert.equal(button.getAttribute("aria-expanded"), "true");
  assert.equal(body.hidden, false);
});

test("virtual keyboard geometry follows the visible viewport and clears on zoom or blur", (t) => {
  const { w, run } = setup(t);
  run("navigate('general')");
  const field = w.document.querySelector("#form-search");
  Object.defineProperty(w, "visualViewport", { configurable: true, value: {
    height: w.innerHeight - 300, offsetTop: 20, scale: 1
  } });
  field.focus();
  const style = w.document.documentElement.style;
  assert.equal(style.getPropertyValue("--keyboard-bottom"), "280px");
  assert.ok(w.document.body.classList.contains("keyboard-open"));
  w.visualViewport.scale = 2;
  run("updateKeyboard()");
  assert.equal(style.getPropertyValue("--visible-height"), "");
  w.visualViewport.scale = 1;
  field.blur();
  run("updateKeyboard()");
  assert.equal(style.getPropertyValue("--keyboard-bottom"), "");
});

test("switching modules preserves inactive exam fields without mixing the records", (t) => {
  const { run, set, w } = setup(t);
  run("navigate('lab')");
  set("labMode","avaliacao");
  set("lab:Hb", "12,4");
  run("addLab({name:'Exame fictício', value:'5', unit:'u'})");
  set("labMode", "solicitacao");
  set("labRequestedExams", "Exame de teste");
  run("navigate('general'); navigate('lab'); collect()");
  assert.equal(run("drafts.lab.labRequestedExams"), "Exame de teste");
  assert.equal(run("drafts.lab['lab:Hb']"), undefined);
  assert.doesNotMatch(run("compose(drafts.lab,'lab')"), /12,4|Exame fictício/);
  set("labMode", "avaliacao");
  assert.equal(w.document.querySelector('[name="lab:Hb"]').value, "12,4");
  assert.equal(w.document.querySelector('[name^="extraValue:"]').value, "5");
  run("navigate('home'); navigate('lab'); collect()");
  assert.equal(run("drafts.lab.labRequestedExams"), undefined);
  set("labMode", "solicitacao");
  assert.equal(w.document.querySelector('[name="labRequestedExams"]').value, "Exame de teste");
});

test("session reset clears complementary drafts and cancels open clinical reviews", async t => {
  const { w, run } = setup(t);
  run(fs.readFileSync("enhancements.js", "utf8"));
  run("navigate('general')");
  await wait();
  const field = w.document.querySelector("#e027-anamnesis textarea");
  field.value = "Dado fictício da sessão anterior";
  field.dispatchEvent(new w.Event("input", { bubbles: true }));
  assert.ok(w.Equipe027HasExtraDraft());
  const review = run('Flow.dialog("Revisão", "Teste", [["cancel","Cancelar"]], [["Texto","Dado fictício"]])');
  w.document.body.style.overflow = "hidden";
  run("Flow.reset()");
  assert.equal(await review, "cancel");
  assert.equal(w.document.querySelector("body > dialog.review-dialog"), null);
  assert.equal(w.Equipe027HasExtraDraft(), false);
  assert.equal(w.document.body.style.overflow, "");
});

test("lab starts blank and preserves each mode's clinical decisions and manual text", t => {
  const {w,run,set}=setup(t);
  run("navigate('lab')");
  assert.equal(run("LiveReview.update().text"),"");
  assert.ok(w.document.querySelector("#lab-evaluation-fields").hidden);
  set("labMode","solicitacao");
  assert.doesNotMatch(run("LiveReview.update().text"),/rotina|Avaliação médica|Conduta:|Exames solicitados:/i);
  set("labOrdered","Exame fictício A");
  set("labReason","Rotina");
  set("labConduct","Conduta registrada A");
  assert.match(run("LiveReview.update().text"),/Exames solicitados: Exame fictício A/);
  const output=w.document.querySelector("#output");
  output.value="Edição manual A";
  output.dispatchEvent(new w.Event("input",{bubbles:true}));
  set("labMode","avaliacao");
  set("labFindings","Achado transcrito B");
  set("labEvaluationReferral","Não solicitada");
  const evaluated=run("LiveReview.update().text");
  assert.match(evaluated,/Achado transcrito B/);
  assert.match(evaluated,/Avaliação médica não solicitada/);
  assert.doesNotMatch(evaluated,/rotina|Conduta registrada A|Edição manual A|Exame fictício A/);
  run("navigate('home');navigate('lab')");
  set("labMode","solicitacao");
  run("LiveReview.update()");
  assert.equal(w.document.querySelector("#output").value,"Edição manual A");
  assert.equal(w.document.querySelector('[name=labConduct]').value,"Conduta registrada A");
});

test("manual history, templates, dashboard search and exact document preview", t=>{
  const {w,run,set}=setup(t);
  const doc=w.document,click=(root,text)=>{const b=[...root.querySelectorAll("button")].find(b=>b.textContent===text);assert.ok(b,text);b.click();};
  doc.querySelector(".dashboard-search").click();
  const search=doc.querySelector("#module-search");search.value="ferritina";search.oninput();
  assert.equal(doc.querySelectorAll(".module-choice").length,1);
  assert.equal(doc.querySelector(".module-choice button").dataset.module,"lab");
  run("navigate('general')");
  set("complaint","Demanda fictícia");run("LiveReview.update()");
  const out=doc.querySelector("#output"),base=out.value;
  out.value="Texto fictício manual";out.dispatchEvent(new w.Event("input",{bubbles:true}));
  click(doc,"Desfazer edição");assert.equal(out.value,base);
  click(doc,"Refazer edição");assert.equal(out.value,"Texto fictício manual");
  click(doc,"Modelos");let dialog=doc.querySelector(".document-tools");
  click(dialog,"Criar modelo");dialog.querySelector("input").value="Seguimento TO";
  dialog.querySelector("textarea").value="Atividade\nParticipação";
  click(dialog,"Salvar modelo");
  dialog.querySelector("div textarea").value="Conteúdo fictício individual";
  click(dialog,"Acrescentar seções preenchidas");
  assert.match(out.value,/Atividade: Conteúdo fictício individual/);
  assert.doesNotMatch(out.value,/Participação:/);
  assert.equal(w.localStorage.getItem("equipe027.ui.templates.v1"),null);
  click(doc,"Imprimir / exportar");dialog=doc.querySelector(".document-tools");
  assert.equal(dialog.querySelector("pre").textContent,out.value);
  let printed;w.print=()=>{printed=doc.querySelector(".clinical-print").textContent;};
  click(dialog,"Imprimir / salvar PDF");assert.equal(printed,out.value);
  click(dialog,"Fechar");
  assert.equal(doc.querySelector(".clinical-print"),null);
});

for(const moduleId of ["general","has","dm","both","lab","renewal","prenatal","child","occupational","cervical","diu","implante"]){
  test("module review: repeated navigation and exact manual record in "+moduleId,t=>{
    const {w,run}=setup(t);run("navigate('"+moduleId+"')");
    const out=w.document.querySelector("#output");
    if(moduleId==="lab"){
      const mode=w.document.querySelector('[name=labMode]');mode.value="avaliacao";mode.dispatchEvent(new w.Event("change",{bubbles:true}));
    }
    run("LiveReview.update()");
    assert.doesNotMatch(out.value,/undefined|\bNaN\b|\[object Object\]/);
    const expected="Registro fictício\n"+moduleId;
    out.value=expected;out.dispatchEvent(new w.Event("input",{bubbles:true}));
    run("navigate('home');navigate('"+moduleId+"');LiveReview.update()");
    assert.equal(w.document.querySelector("#output").value,expected);
  });
}

test("implant record keeps the expressed decision separate from a request", t => {
  const {run, set, w} = setup(t);
  run("navigate('implante')");
  set("decision", "Prefere outro método");
  run("LiveReview.update()");
  const out = w.document.querySelector("#output");
  assert.match(out.value, /prefere outro método/i);
  assert.doesNotMatch(out.value, /solicita|agendada|assinado/i);
  set("requestReason", "Atualização da solicitação");
  run("LiveReview.update()");
  assert.match(out.value, /Atualização da solicitação/i);
});

test("DIU form distinguishes visit purpose from a performed procedure", t => {
  const {run, set, w} = setup(t);
  run("navigate('diu')");
  set("reason", "Avaliação");
  run("LiveReview.update()");
  const out = w.document.querySelector("#output");
  assert.match(out.value, /avaliação/i);
  assert.doesNotMatch(out.value, /solicitação|inserção/i);
  set("reason", "Solicitação");
  run("LiveReview.update()");
  assert.match(out.value, /solicitação/i);
  set("mode", "Inserção");
  set("reason", "Inserção");
  run("LiveReview.update()");
  assert.doesNotMatch(out.value, /realizada inserção de DIU/i);
  set("outcome", "Inserção concluída");
  run("LiveReview.update()");
  assert.match(out.value, /realizada inserção de DIU/i);
});

test("phase 2: specialized narrative locations require explicit selection and preserve free text", t => {
 const {run}=setup(t);
 const cases=[
  ["lab",{labMode:"solicitacao",labRequestedExams:"Hemograma"}],
  ["lab",{labMode:"avaliacao","lab:Hb":"0",date:"2026-01-02"}],
  ["child",{pcComplaint:"Relato FICTÍCIO",pcHeelReport:"2026-01-02"}],
  ["cervical",{cxType:"DNA-HPV oncogênico",cxStatus:"Realizada",cxMethod:"Autocoleta recebida"}],
  ["renewal",{req_1_name:"Medicamento fictício"}],
  ["diu",{mode:"Avaliação/solicitação"}],
  ["implante",{age:"25"}]
 ];
 for(const [module,data] of cases){
  const render=(setting)=>run(`compose(${JSON.stringify({...data,recordSetting:setting})},${JSON.stringify(module)},true)`);
  assert.doesNotMatch(render(""),/comparece à unidade|no domicílio|à beira do leito/,module);
  assert.doesNotMatch(render("Sem especificar o local"),/comparece à unidade|no domicílio|à beira do leito/,module);
  assert.match(render("Na unidade"),/^Paciente(?:, 25 anos,)? comparece à unidade/,module);
  assert.match(render("No domicílio"),/^Paciente(?:, 25 anos,)? recebe atendimento no domicílio/,module);
  assert.match(render("À beira do leito"),/^Paciente(?:, 25 anos,)? recebe atendimento à beira do leito/,module);
 }
 const data={complaint:"Paciente comparece à unidade para atendimento anterior.",encounterSetting:"home",recordSetting:"No domicílio"};
 assert.match(run(`compose(${JSON.stringify(data)},"general",true)`),/Paciente comparece à unidade para atendimento anterior/);
 const child=run('compose({pcHeelReport:"2026-01-02"},"child",true)');
 assert.match(child,/Data do resultado: 02\/01\/2026/);
});
test("phase 2: location selectors begin blank and survive navigation", t => {
 const {run,w,set}=setup(t);
 for(const id of ["lab","child","cervical","renewal","diu","implante"]){
  run(`navigate("${id}")`);
  const field=w.document.querySelector('[name="recordSetting"]');
  assert.ok(field,id);assert.equal(field.value,"",id);
  assert.equal(field.options[0].textContent,"Não informado",id);
  set("recordSetting","No domicílio");
  run(`navigate("home");navigate("${id}")`);
  assert.equal(w.document.querySelector('[name="recordSetting"]').value,"No domicílio",id);
 }
});

for (const scenario of JSON.parse(fs.readFileSync("docs/tcr/fase-2/corpus-inicial.json","utf8").replace(/^\uFEFF/,""))) {
 test("golden documentary preview "+scenario.id, t=>{
  const {run}=setup(t);
  const actual=run(`compose(${JSON.stringify(scenario.data)},${JSON.stringify(scenario.module)},true)`);
  assert.equal(actual,scenario.expected);
  for(const forbidden of scenario.forbidden) assert.ok(!actual.toLocaleLowerCase("pt-BR").includes(forbidden.toLocaleLowerCase("pt-BR")),scenario.id+": "+forbidden);
 });
 test("golden documentary final "+scenario.id, t=>{
  const {run}=setup(t);
  const generate=()=>run(`compose(${JSON.stringify(scenario.data)},${JSON.stringify(scenario.module)})`);
  if(scenario.finalError) assert.throws(generate,{message:scenario.finalError});
  else assert.equal(generate(),scenario.expected);
 });

}

test("exames preservam orientações de cada modalidade e o rascunho ao navegar", t=>{
  const {run,set,w}=setup(t);
  run("navigate('lab')");set("labMode","solicitacao");
  const request=w.document.querySelector('[data-lab-guidance=solicitacao] input');
  const review=w.document.querySelector('[data-lab-guidance=avaliacao] input');
  request.click();
  assert.ok(run("compose(Flow.data(),'lab',true)").includes(request.value));
  set("labMode","avaliacao");
  assert.ok(request.disabled); assert.ok(!review.disabled);
  assert.ok(!run("compose(Flow.data(),'lab',true)").includes(request.value));
  review.click();run("navigate('general');navigate('lab')");
  set("labMode","solicitacao");
  const text=run("compose(Flow.data(),'lab',true)");
  assert.ok(text.includes(request.value));assert.ok(!text.includes(review.value));
});

test("condutas de acompanhamento, puericultura e pré-natal dependem da seleção", t=>{
  const {run}=setup(t);
  const data={"c:actions":["Registro de pressão arterial apresentado e revisado","Registro de glicemias apresentado e revisado"],carePlan:"Conferir registros no retorno fictício"};
  const compose=page=>run('compose('+JSON.stringify(data)+','+JSON.stringify(page)+',true)');
  assert.match(compose("has"),/medidas de pressão arterial/);assert.doesNotMatch(compose("has"),/registros de glicemia/);
  assert.match(compose("dm"),/registros de glicemia/);assert.doesNotMatch(compose("dm"),/medidas de pressão arterial/);
  assert.match(compose("both"),/Plano pactuado: Conferir registros/);
  assert.match(run("compose({'c:pcCare':['Caderneta da criança revisada com o responsável']},'child')"),/Caderneta da criança revisada/);
  assert.equal(run("compose({},'child')"),"");
  const text=run("Prenatal.compose({referralDetails:'Equipe de referência fictícia','c:pnProcedures':['Encaminhamento realizado']},true)");
  assert.equal((text.match(/Encaminhamento realizado:/g)||[]).length,1);
  assert.match(run("Care.renewalText({medicalDone:'Não',renewDone:'Não',medicalRequested:'Sim'})"),/aguardando avaliação médica/i);
});

test("orientações acompanham a situação da coleta e a etapa contraceptiva",t=>{
  const {run}=setup(t);
  const cx=status=>run("Cervical.compose("+JSON.stringify({cxStatus:status,"c:cxGuides":["Discutida a possibilidade de nova tentativa de coleta","Orientada sobre possíveis desconfortos após a coleta"]})+")");
  assert.doesNotMatch(cx("Não realizada"),/desconfortos após/);
  assert.match(cx("Não realizada"),/nova tentativa/);
  assert.doesNotMatch(cx("Realizada"),/nova tentativa/);
  const diu=outcome=>run("DIU.compose("+JSON.stringify({mode:"Inserção",outcome,"c:diuGuides":["afterInsertion","interrupted","requestFlow"]})+",true)");
  assert.match(diu("Tentativa interrompida"),/próximos passos/);
  assert.doesNotMatch(diu("Tentativa interrompida"),/seguimento após a inserção realizada|acompanhar a solicitação/);
  assert.match(diu("Inserção concluída"),/seguimento após a inserção realizada/);
  assert.doesNotMatch(run("Implante.compose({requestStatus:'Paciente optou por não prosseguir','c:implantActions':['pending']},true)"),/Esclarecido como acompanhar/);
});

test("dados inativos não bastam para documentar atendimento realizado", t=>{
 const {run}=setup(t);
 assert.equal(run("compose({otMode:'Acompanhamento', otContact:'Tentativa de contato anterior'}, 'occupational')"),"");
 assert.throws(()=>run("compose({mode:'Avaliação/solicitação','c:diuGuides':['afterInsertion']},'diu')"),/Preencha ao menos uma informação/);
 assert.match(run("compose({otMode:'Ausência ou atendimento não realizado',otContact:'Tentativa de contato anterior'},'occupational')"),/Contato realizado: Tentativa de contato anterior/);
});

test("seletor de seção acompanha a mudança de modalidade de DIU", t=>{
 const {run,set,w}=setup(t);
 run("navigate('diu')");
 const picker=w.document.querySelector("#section-picker");
 set("mode","Inserção");
 const option=[...picker.options].find(el=>el.textContent==="Registro da inserção");
 assert.ok(option && !option.hidden);
 picker.value=option.value;
 set("mode","Avaliação/solicitação");
 assert.ok(option.hidden);
 assert.equal(picker.value,"");
 set("mode","Inserção");
 assert.equal(option.hidden,false);
});

test("laboratory repeated results require distinct documented dates without erasing preview", t=>{
  const {run}=setup(t);
  const data={labMode:"avaliacao",date:"2026-01-02","lab:Hb":"12","extraName:0":"Hb","extraValue:0":"13"};
  const composeCase=(d,partial=false)=>run("compose("+JSON.stringify(d)+",'lab',"+partial+")");
  assert.throws(()=>composeCase(data),/datas das coletas repetidas/);
  assert.match(composeCase(data,true),/Hb 12.*Hb 13/);
  const different={...data,"extraDate:0":"2026-01-03"};
  assert.match(composeCase(different),/Hb 12.*Hb 13/);
  assert.throws(()=>composeCase({...different,"extraName:1":"Hb","extraValue:1":"14","extraDate:1":"2026-01-03"}),/datas das coletas repetidas/);
  assert.match(composeCase({...different,"extraName:1":"Hb","extraValue:1":"14","extraDate:1":"2026-01-04"}),/Hb 12.*Hb 13.*Hb 14/);
});
test("punctuation-only custom encounter reason is not a documentary opening",t=>{
  const {run}=setup(t);
  for(const reason of ["..."," . . "])assert.throws(()=>run("Notes.opening("+JSON.stringify({encounterReason:"custom",encounterCustom:reason})+",'general')"),/Informe o motivo/);
  assert.match(run("Notes.opening({encounterReason:'custom',encounterCustom:'acompanhamento.'},'general')"),/para acompanhamento\.$/);
});

test("condutas HAS/DM/HAS+DM: aferição, revisão, pedido, decisão, orientação e plano são independentes",t=>{
 const {run}=setup(t);
 const data={"c:actions":["Aferição de pressão arterial realizada","Registro de pressão arterial apresentado e revisado","Glicemia capilar aferida","Avaliação dos pés realizada"],"c:exams":["HbA1c"],medicalRequested:"Sim",medicalDone:"Não",referralStatus:"Planejado",referralDetails:"Serviço fictício", "c:guides":["Uso correto das medicações"],carePlan:"Conferir registros na próxima consulta"};
 const compose=(m,d=data,partial=false)=>run("compose("+JSON.stringify(d)+","+JSON.stringify(m)+","+partial+")");
 for(const m of ["has","dm","both"]){
  const out=compose(m);
  assert.match(out,/Solicitações e encaminhamentos: Solicitada avaliação médica.*Solicitados exames: HbA1c/);
  assert.match(out,/Avaliação e decisão médica: Aguardando avaliação médica/);
  assert.match(out,/Orientações realizadas: Realizadas orientações sobre uso correto/);
  assert.match(out,/Planejamento e acompanhamento: Encaminhamento planejado: Serviço fictício.*Plano pactuado/);
  assert.doesNotMatch(out,/Encaminhamento realizado|Medicamentos renovados/);
  if(m!=="dm")assert.match(out,/Realizada aferição de pressão arterial/);else assert.doesNotMatch(out,/aferição de pressão arterial/);
  if(m!=="has")assert.match(out,/Realizada avaliação dos pés/);else assert.doesNotMatch(out,/avaliação dos pés|aferição de glicemia capilar/);
 }
 const contradictory={...data,renewDone:"Sim",renewedDetails:"Esquema fictício"};
 assert.throws(()=>compose("both",contradictory),/Confirme a avaliação médica/);
 const preview=compose("both",contradictory,true);
 assert.match(preview,/etapas médicas a conferir.*Esquema fictício/);
 assert.doesNotMatch(preview,/Medicamentos renovados conforme/);
 const conflict={...data,"c:returns":["Encaminhamento realizado"]};
 assert.throws(()=>compose("has",conflict),/situações incompatíveis/);
 assert.match(compose("has",conflict,true),/situações divergentes a conferir/);
});
test("pré-natal: não confunde medicamento considerado, exame solicitado, consulta e acompanhamento",t=>{
 const {run}=setup(t);
 const data={"c:pnProcedures":["Caderneta da gestante atualizada","Acompanhamento pré-natal mantido"],"c:pnExams":["1º trimestre"],"c:pnRenew":["Medicamento A"],medicalRequested:"Sim",medicalDone:"Não","c:pnGuides":["Alimentação e hidratação"],returnStatus:"advised",pnCarePlan:"Conferir laudos no retorno"};
 const compose=d=>run("compose("+JSON.stringify(d)+",'prenatal')");
 const text=compose(data);
 assert.match(text,/Procedimentos e ações realizados: Caderneta da gestante atualizada/);
 assert.match(text,/Solicitações e encaminhamentos: Solicitados exames referentes ao 1º trimestre.*Medicamentos considerados para renovação: Medicamento A/);
 assert.match(text,/Avaliação e decisão médica: Aguardando avaliação médica/);
 assert.match(text,/Orientações realizadas: .*Orientado agendamento/);
 assert.match(text,/Planejamento e acompanhamento: Mantido acompanhamento pré-natal.*Conferir laudos/);
 assert.doesNotMatch(text,/Medicamentos renovados conforme|Próxima consulta agendada|Resultados de exames avaliados/);
 const confirmed=compose({...data,medicalDone:"Sim",renewDone:"Sim",renewedDetails:"Medicamento B"});
 assert.match(confirmed,/Medicamentos considerados para renovação: Medicamento A/);
 assert.match(confirmed,/Medicamentos renovados conforme orientação médica: Medicamento B/);
 assert.doesNotMatch(confirmed,/Medicamentos renovados conforme orientação médica: Medicamento A/);
});
test("renovação: resultado individual incompleto ou não confirmado não equivale a prescrição renovada",t=>{
 const {run}=setup(t);
 const data={req_1_name:"Medicamento A",req_1_result:"Renovado com alteração",req_1_newRegimen:"Esquema transcrito",req_2_name:"Medicamento B",req_2_result:"Aguardando avaliação",medicalRequested:"Sim",medicalDone:"Não",renewCarePlan:"Conferir decisão no retorno"};
 const compose=(d,partial=false)=>run("compose("+JSON.stringify(d)+",'renewal',"+partial+")");
 assert.throws(()=>compose(data),/Confirme a solicitação/);
 const preview=compose(data,true);
 assert.match(preview,/Resultado de renovação assinalado para Medicamento A.*Realização da avaliação médica não confirmada.*Esquema transcrito/);
 assert.match(preview,/Solicitação de Medicamento B aguardando avaliação médica/);
 assert.doesNotMatch(preview,/Renovada a prescrição de Medicamento A/);
 const final=compose({...data,medicalDone:"Sim"});
 assert.match(final,/Avaliação e decisão médica: Avaliação médica realizada.*Renovada a prescrição de Medicamento A com alteração: Esquema transcrito/);
 assert.doesNotMatch(final,/Renovada a prescrição de Medicamento B/);
 assert.match(final,/Planejamento e acompanhamento: Plano pactuado/);
 const incomplete=compose({...data,medicalDone:"Sim",req_1_newRegimen:""},true);
 assert.match(incomplete,/esquema da prescrição incompleto/);
 assert.doesNotMatch(incomplete,/Renovada a prescrição de Medicamento A/);
});
test("puericultura: orientação, pedido, decisão registrada e retorno não são procedimentos",t=>{
 const {run}=setup(t);
 const d={pcRequests:"Exame fictício",pcReferralStatus:"Solicitado",pcReferral:"Equipe fictícia",pcMedicalDecision:"Decisão transcrita",pcReturnStatus:"Orientado",pcReturn:"Trazer registro",pcCarePlan:"Rever desenvolvimento","c:pcCare":["Caderneta da criança revisada com o responsável","Discutidas com o responsável as oportunidades de brincar na rotina","Combinado acompanhamento de uma preocupação sobre o desenvolvimento"]};
 const text=run("compose("+JSON.stringify(d)+",'child')");
 assert.match(text,/Procedimentos e ações realizados: Caderneta da criança revisada/);
 assert.match(text,/Solicitações e encaminhamentos: Exame fictício.*Encaminhamento solicitado/);
 assert.match(text,/Avaliação e decisão médica: Decisão transcrita/);
 assert.match(text,/Orientações realizadas: Discutidas com o responsável/);
 assert.match(text,/Planejamento e acompanhamento: Rever desenvolvimento.*Retorno orientado/);
 assert.doesNotMatch(text,/Retorno agendado|Encaminhamento realizado|vacina administrada/i);
 assert.match(run("compose({pcReturnDate:'2026-12-04'},'child')"),/situação não especificada/);
});
test("contracepção: DIU sem realização e Implanon em regulação não equivalem a inserção",t=>{
 const {run}=setup(t);
 const diu={mode:"Inserção",outcome:"Não realizada",plan:"Inserção adiada",referralStatus:"Planejado",referral:"Serviço fictício",medicalDecision:"Avaliação transcrita",requestedExams:"Exame fictício",contraceptiveReturnStatus:"Orientado","c:diuGuides":["afterInsertion","alerts"]};
 const text=run("DIU.compose("+JSON.stringify(diu)+",true)");
 assert.match(text,/Situação do procedimento: Inserção de DIU não realizada/);
 assert.match(text,/Solicitações e encaminhamentos: Exames solicitados: Exame fictício/);
 assert.match(text,/Avaliação e decisão médica: Decisão médica registrada: Avaliação transcrita/);
 assert.match(text,/Planejamento e acompanhamento: Situação: Inserção adiada.*Encaminhamento planejado.*Retorno orientado/);
 assert.doesNotMatch(text,/Realizada inserção|seguimento após a inserção realizada|Procedimentos e ações realizados:/);
 const imp={requestStatus:"Cadastro preenchido; ainda não enviado","c:implantActions":["assessment","medical","pending"],requestedExams:"Exame fictício",bridgePlan:"Plano informado",contraceptiveReturnStatus:"Orientado"};
 const record=run("Implante.compose("+JSON.stringify(imp)+",true)");
 assert.match(record,/Procedimentos e ações realizados: Realizada avaliação clínica para solicitação do implante/);
 assert.match(record,/Solicitações e encaminhamentos: Solicitada avaliação médica.*Cadastro preenchido; ainda não enviado/);
 assert.match(record,/Orientações realizadas: Esclarecido como acompanhar/);
 assert.match(record,/Planejamento e acompanhamento: Plano contraceptivo até avaliação\/inserção: Plano informado.*Retorno orientado/);
 assert.doesNotMatch(record,/Realizada inserção|Avaliação médica realizada|Lido, esclarecido e assinado/);
});
test("novos campos de conduta preservam rascunho e iniciam sem decisões pré-selecionadas",t=>{
 const {run,w,set}=setup(t);
 for(const [module,key,value] of [["has","referralStatus","Planejado"],["dm","referralStatus","Solicitado"],["both","referralStatus","Realizado"],["renewal","renewCarePlan","Plano fictício"],["prenatal","pnCarePlan","Plano fictício"],["child","pcReturnStatus","Orientado"],["diu","contraceptiveReturnStatus","Orientado"],["implante","contraceptiveReturnStatus","Agendado"]]){
  run("navigate("+JSON.stringify(module)+")");
  const el=w.document.querySelector('[name="'+key+'"]');
  assert.ok(el,module);assert.equal(el.value,"",module);
  set(key,value);run("navigate('home');navigate("+JSON.stringify(module)+")");
  assert.equal(w.document.querySelector('[name="'+key+'"]').value,value,module);
 }
});

test("general encounter groups distinguish procedures, requests, guidance and follow-up without changing documentary state", (t) => {
  const {w,run,set}=setup(t);
  run("navigate('general')");
  const form=w.document.querySelector("#clinical");
  const actions=[...form.querySelectorAll('[name="c:actions"]')];
  assert.equal(actions.length,13);
  assert.equal(new Set(actions.map(e=>e.value)).size,13);
  assert.ok(actions.every(e=>!e.checked));
  const choose=value=>{const el=actions.find(e=>e.value===value);assert.ok(el);el.click();return el;};
  const medication=choose("Medicação administrada");
  assert.equal(form.querySelector("#admin-fields").closest("section"),medication.closest("section"));
  assert.equal(form.querySelector("#admin-fields").hidden,false);
  set("adminDrug","Medicamento ficticio");set("adminDose","1 unidade ficticia");
  const exam=choose("Exames solicitados");
  const guidance=choose("Orientação sobre alimentação");
  const follow=choose("Retorno orientado");
  assert.equal(new Set([medication,exam,guidance,follow].map(el=>el.closest("section"))).size,4);
  assert.equal(form.elements.followStatus.closest("section"),follow.closest("section"));
  const text=run("collect();compose(drafts.general,'general')");
  assert.match(text,/Procedimentos e ações realizados: Medicação administrada/);
  assert.match(text,/Solicitações e encaminhamentos: Solicitados exames/);
  assert.match(text,/Orientações realizadas:/);
  assert.match(text,/Orientado retorno/);
  assert.doesNotMatch(text,/Realizada avaliação médica/);
  run("navigate('home');navigate('general')");
  assert.equal(w.document.querySelector('[name="adminDrug"]').value,"Medicamento ficticio");
  assert.equal(w.document.querySelectorAll('[name="c:actions"]:checked').length,4);
});

test('cervical: divergências de histórico e transporte preservam texto, cópia e rascunho',async t=>{
  const {run,set,w}=setup(t);
  run("navigate('cervical')");
  const alerts=()=>{run('LiveReview.update()');return w.document.querySelector('#live-issues').textContent;};
  set('cxType','DNA-HPV oncogênico');
  set('cxPrevious','Nunca realizado');
  set('cxPreviousResult','Transcrição fictícia');
  set('cxCycle','DUM desconhecida');
  set('cxDum','2024-02-29');
  set('cxStatus','Interrompida com amostra obtida');
  set('cxDispatch','Aguardando transporte');
  const dispatch=set('cxDispatchDate','2026-11-05');
  const warning=alerts();
  assert.match(warning,/exame anterior/i);
  assert.match(warning,/DUM desconhecida/);
  assert.match(warning,/data de encaminhamento/i);
  await run('Flow.copyCurrent()');
  assert.match(w.copied,/Transcrição fictícia/);
  assert.match(w.copied,/05\/11\/2026/);
  set('cxStatus','Interrompida sem amostra');
  assert.doesNotMatch(alerts(),/data de encaminhamento/i);
  assert.doesNotMatch(w.document.querySelector('#output').value,/05\/11\/2026/);
  assert.equal(dispatch.value,'2026-11-05');
  set('cxStatus','Realizada');
  set('cxDispatch','Não encaminhada');
  assert.match(alerts(),/data de encaminhamento/i);
  set('cxDispatch','Encaminhada ao laboratório');
  set('cxCycle','Ciclos presentes');
  set('cxPrevious','Realizado');
  assert.equal(alerts(),'');
});

test('cervical: datas impossíveis não geram alertas cronológicos espúrios',t=>{
  const {run}=setup(t);
  const keys=d=>JSON.parse(run('JSON.stringify(Cervical.issues('+JSON.stringify(d)+').map(i=>i.keys))'));
  assert.deepEqual(keys({recordDate:'2025-02-29',cxReturnDate:'2025-02-28'}),[['recordDate']]);
  const sample={cxStatus:'Realizada',recordDate:'2024-02-29',cxDispatchDate:'2024-02-29'};
  assert.deepEqual(keys({...sample,cxDate:'2024-02-30'}),[['cxDate']]);
  assert.deepEqual(keys({...sample,cxDate:'2024-02-29',cxReturnDate:'2024-02-29'}),[]);
  assert.deepEqual(keys({...sample,cxDate:'2024-03-01'}),[['recordDate','cxDate'],['cxDispatchDate','cxDate']]);
  assert.deepEqual(keys({...sample,cxStatus:'Não realizada',cxDate:'2024-02-30',cxDispatchDate:'1899-01-01'}),[]);
  assert.deepEqual(keys({cxPrevious:'Nunca realizado',cxPreviousDate:'2024-01-01'}),[['cxPrevious','cxPreviousDate']]);
});

test('encaminhamento divergente só oferece correção da seleção envolvida e permite desfazer',t=>{
 const {run,w,set}=setup(t);
 const doc=w.document;
 for(const [module,other] of [['general','Exames solicitados'],['has','Retorno orientado'],['dm','Acompanhamento mantido'],['both','Reavaliação orientada'],['prenatal','Caderneta da gestante atualizada']]){
   run("navigate('"+module+"')");
   const pick=v=>doc.querySelector('#clinical input[value="'+v+'"]');
   const unrelated=pick(other), referral=pick('Encaminhamento realizado');
   unrelated.click();referral.click();set('referralStatus','Planejado');
   run('LiveReview.update()');
   const buttons=()=>[...doc.querySelectorAll('#live-issues button')];
   const clear=buttons().filter(b=>b.textContent.startsWith('Desmarcar'));
   assert.deepEqual(clear.map(b=>b.textContent),['Desmarcar “Encaminhamento realizado”'],module);
   const jump=buttons().find(b=>b.textContent==='Ir ao campo: Encaminhamento realizado');
   assert.ok(jump,module);jump.click();assert.equal(doc.activeElement,referral);
   clear[0].click();assert.ok(unrelated.checked&&!referral.checked);
   doc.querySelector('#live-status + button').click();
   assert.ok(unrelated.checked&&referral.checked);
 }
});

test('HAS, DM e atendimento geral preservam orientação e agendamento independentes',t=>{
 const {run}=setup(t);
 for(const module of ['general','has','dm','both']){
   const data={[module==='general'?'c:actions':'c:returns']:['Retorno orientado'],followStatus:'Agendado',followDate:'2026-12-21'};
   const compose=()=>run('compose('+JSON.stringify(data)+',"'+module+'")');
   assert.match(compose(),/Orientado retorno[\s\S]*Retorno agendado para 21\/12\/2026/);
   data.followStatus='Orientado';delete data.followDate;
   assert.equal((compose().match(/Orientado retorno|Retorno orientado/g)||[]).length,1);
 }
});

test('renovação preserva anotação sem desfecho, inclusive na cópia',async t=>{
 const {run,w,set}=setup(t);run("navigate('renewal')");
 set('req_1_name','Item fictício');set('req_1_newRegimen','Relato com 0,5 e <teste>');
 run('LiveReview.update()');await run('Flow.copyCurrent()');
 assert.match(w.copied,/Item fictício.*Relato com 0,5 e <teste>/);
 assert.doesNotMatch(w.copied,/Prescrição renovada|Não realizada renovação/);
 set('req_1_result','Não renovado');run('LiveReview.update()');
 assert.equal(w.document.querySelector('#output').value.split('Relato com').length,2);
});

test('prévia da renovação só confirma data com item completo e cronologia válida',t=>{
 const {run}=setup(t);
 const base={medicalRequested:'Sim',medicalDone:'Sim',req_1_name:'Item A',req_1_result:'Renovado com alteração',req_1_newRegimen:'Texto A',recordDate:'2026-03-01',prescriptionDate:'2026-02-28'};
 const preview=d=>run('compose('+JSON.stringify({...base,...d})+',"renewal",true)');
 for(const change of [{req_1_newRegimen:''},{req_1_dose:'0'},{req_1_doseUnit:'UI'},{req_1_strengthUnit:'mg'},{req_1_name:'Insulina'},{prescriptionDate:'2026-03-02'},{prescriptionDate:'2026-02-29'}]){
   const out=preview(change);
   assert.match(out,/Data informada para prescrição \(a conferir\)/);
   assert.doesNotMatch(out,/Data da prescrição renovada/);
   if(!change.prescriptionDate)assert.doesNotMatch(out,/Renovada a prescrição de/);
 }
 assert.match(preview({req_2_name:'Item B',req_2_result:'Aguardando avaliação'}),/Data da prescrição renovada: 28\/02\/2026/);
});

test('puericultura sinaliza datas incompatíveis com a situação da triagem sem apagar o relato',t=>{
 const {run}=setup(t);
 const issues=d=>JSON.parse(run('JSON.stringify(ChildCare.issues('+JSON.stringify(d)+').map(i=>i.keys))'));
 const dates={pcHeelDate:'2026-01-01',pcHeelReport:'2026-01-02'};
 assert.deepEqual(issues({...dates,pcHeelStatus:'Não realizado'}),[['pcHeelStatus','pcHeelDate','pcHeelReport']]);
 assert.deepEqual(issues({...dates,pcHeelStatus:'Aguardando resultado'}),[['pcHeelStatus','pcHeelReport']]);
 assert.deepEqual(issues({...dates,pcHeelStatus:'Resultado apresentado'}),[]);
 assert.deepEqual(issues({pcHeelStatus:'Aguardando resultado',pcHeelDate:dates.pcHeelDate}),[]);
});

test('pré-natal: prévia parcial respeita a situação do Protege nos dois trimestres',t=>{
 const {run}=setup(t);
 for(const n of [1,3]){
   const key='protege'+n;
   const data={visitDate:'2026-12-13',[key+'Date']:'2026-12-11',[key+'Other']:'Laudo fictício'};
   const preview=status=>run('Prenatal.compose('+JSON.stringify({...data,[key+'Status']:status})+',true)');
   for(const status of ['not','requested'])assert.doesNotMatch(preview(status),/11\/12\/2026|Laudo fictício/);
   for(const status of ['collected','pending']){
     assert.match(preview(status),/coleta em 11\/12\/2026/);
     assert.doesNotMatch(preview(status),/Laudo fictício/);
   }
   assert.match(preview('available'),/coleta em 11\/12\/2026.*Laudo fictício/);
   data[key+'Date']='2026-12-14';
   assert.match(preview('available'),/data de coleta a conferir: 14\/12\/2026.*Laudo fictício/);
 }
});

test('pré-natal: a troca de situação do Protege preserva o rascunho sem copiar dados inativos',async t=>{
 const {run,set,w}=setup(t);run("navigate('prenatal')");
 set('visitDate','2026-12-13');set('protege1Status','available');
 set('protege1Date','2026-12-11');set('protege1Other','Laudo fictício');
 set('protege1Status','requested');set('returnStatus','scheduled');
 run('LiveReview.update()');await run('Flow.copyCurrent()');
 assert.match(w.copied,/coleta solicitada/);assert.doesNotMatch(w.copied,/Laudo fictício|11\/12\/2026/);
 set('protege1Status','available');run('LiveReview.update()');
 assert.match(w.document.querySelector('#output').value,/coleta em 11\/12\/2026.*Laudo fictício/);
});

test('cópia tardia não repõe histórico após novo atendimento ou limpeza',async t=>{
 const {run,w,set,answer}=setup(t);
 for(const action of ['novo','limpar']){
   run("navigate('general')");set('complaint','MARCADOR ANTERIOR');
   let finish;
   w.navigator.clipboard.writeText=()=>new Promise(resolve=>{finish=resolve});
   const pending=run('Flow.copyCurrent()');
   assert.equal(run('history.length'),1);
   if(action==='novo'){
     const end=run('Flow.end(false)');answer('Iniciar novo atendimento');await end;
   }else{
     run("navigate('history')");w.document.querySelector('#clearHistory').click();
     w.document.querySelector('dialog .actions button:last-child').click();await wait();
   }
   run("navigate('dm')");
   assert.equal(run('history.length'),0);
   finish();await pending;
   assert.equal(run('history.length'),0,action);
 }
});

test('falha tardia de cópia não seleciona o texto de outro módulo',async t=>{
 const {run,set,w}=setup(t);run("navigate('general')");set('complaint','Anterior');
 let fail;
 w.navigator.clipboard.writeText=()=>new Promise((_,reject)=>{fail=reject});
 const pending=run('Flow.copyCurrent()');
 run("navigate('has')");set('complaint','Atual');run('LiveReview.update()');
 const out=w.document.querySelector('#output');
 out.setSelectionRange(2,2);fail(Error('Indisponível'));await pending;
 assert.deepEqual([out.selectionStart,out.selectionEnd],[2,2]);
});

test('alterar o formulário conserva erros e descrições de outros controles',t=>{
 const {run,w}=setup(t);run("navigate('lab')");
 const field=w.document.querySelector('#clinical input');
 field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby','ajuda-local');
 run('Flow.changed()');
 assert.equal(field.getAttribute('aria-invalid'),'true');
 assert.equal(field.getAttribute('aria-describedby'),'ajuda-local');
});

test('narrativa preserva autoria, negativas, pontuação e medidas sem repetir o verbo',t=>{
 const {run}=setup(t);
 for(const module of ['general','has','dm','both']){
   for(const [source,expected] of [
     ['refere dor há 2 dias.','Refere dor há 2 dias.'],
     ['Nega dor hoje.','Nega dor hoje.'],
     ['Não refere febre','Não refere febre.'],
     ['Responsável relata melhora de 0,5 ponto.','Responsável relata melhora de 0,5 ponto.'],
     ['Paciente informa que não iniciou o uso.','Paciente informa que não iniciou o uso.'],
     ['dor após caminhada','Refere dor após caminhada.'],
     ['Relata dúvida: retorno amanhã?','Relata dúvida: retorno amanhã?']
   ]){
     const out=run('compose('+JSON.stringify({complaint:source})+',"'+module+'")');
     assert.equal(out.split('\n\n').at(-1),expected);
   }
 }
});

test('pré-natal preserva a fonte de uma queixa já atribuída',t=>{
 const {run}=setup(t);
 const out=run("Prenatal.compose({complaintStatus:'yes',pnComplaint:'Acompanhante relata cansaço.'})");
 assert.match(out,/Acompanhante relata cansaço\./);
 assert.doesNotMatch(out,/Gestante refere: Acompanhante/);
});

test('pagehide remove prévia de impressão, rascunho, histórico e texto manual com cópia pendente',async t=>{
 const {run,w}=setup(t);
 run("navigate('general')");
 const marker='SOMENTE TESTE DE DESLIGAMENTO';
 const doc=w.document,out=doc.querySelector('#output');
 out.value=marker;out.dispatchEvent(new w.Event('input',{bubbles:true}));
 let finish;
 w.navigator.clipboard.writeText=()=>new Promise(resolve=>{finish=resolve});
 const pending=run('Flow.copyCurrent()');
 [...doc.querySelectorAll('button')].find(b=>b.textContent==='Imprimir / exportar').click();
 assert.equal(doc.querySelector('.clinical-print').textContent,marker);
 w.dispatchEvent(new w.Event('pagehide'));
 finish();await pending;
 assert.equal(run('logged'),false);
 assert.equal(run('history.length+Object.keys(drafts).length'),0);
 assert.equal(doc.querySelector('.clinical-print, .document-tools, #output'),null);
 assert.ok(![doc.body.textContent,JSON.stringify(w.localStorage),JSON.stringify(w.sessionStorage)].some(s=>s.includes(marker)));
});

test('jornada de todos os editores: cópia literal, cancelamento, rascunhos, histórico e troca de atendimento',async t=>{
 const {run,w,set,answer}=setup(t);
 const modules=['general','has','dm','both','lab','renewal','prenatal','child','cervical','diu','implante','occupational'];
 const view=()=>w.document.querySelector('#output');
 const marker=id=>'Relato fictício de '+id+' — 0,5 < 1.\n\nSegunda linha: não confirmado.';
 for(const id of modules){
   run('navigate('+JSON.stringify(id)+')');
   if(id==='lab')set('labMode','solicitacao');
   assert.doesNotMatch(view().value,/Relato fictício de/,id);
   view().value=marker(id);
   view().dispatchEvent(new w.Event('input',{bubbles:true}));
   run('LiveReview.update()');
   const resume=run('LiveReview.resume()');
   answer('Manter minha edição');await resume;
   assert.equal(view().value,marker(id),id);
   await run('Flow.copyCurrent()');assert.equal(w.copied,marker(id),id);
 }
 assert.equal(run('history.length'),modules.length);
 run("navigate('home')");
 for(const id of modules){
   run('navigate('+JSON.stringify(id)+')');
   assert.equal(view().value,marker(id),id);
   assert.equal(view().dataset.manual,'true');
 }
 const end=run('Flow.end(false)');answer('Iniciar novo atendimento');await end;
 assert.equal(run('history.length+Object.keys(drafts).length'),0);
 for(const id of modules){
   run('navigate('+JSON.stringify(id)+')');
   assert.doesNotMatch(view().value,/Relato fictício de/,id);
 }
});

function templateFixture(t) {
  const {w,run}=setup(t);
  run("navigate('general')");
  const key="equipe027.ui.templates.v1";
  const click=(root,text)=>{const button=[...root.querySelectorAll("button")].find(b=>b.textContent===text);assert.ok(button,text);button.click();};
  const open=()=>{click(w.document,"Modelos");return w.document.querySelector(".document-tools");};
  const create=(el,name)=>{el.querySelector("input").value=name;click(el,"Salvar modelo");};
  return {w,key,open,create,action:(el,text)=>click(el,text)};
}
test("modelos: remoção confirmada apaga somente o item escolhido e devolve o foco",t=>{
  const {w,key,open,create,action}=templateFixture(t);
  const other={"lab/test":[{name:"Outro",sections:["Nota"]}]};
  w.localStorage.setItem(key,JSON.stringify({...other,"general/":[{name:"Teste",sections:["Nota"]}]}));
  const el=open(), select=el.querySelector("select");
  assert.match(el.textContent,/outras pessoas/i);
  select.value="0";select.dispatchEvent(new w.Event("change"));
  w.confirm=()=>false;action(el,"Excluir modelo");
  assert.match(w.localStorage.getItem(key),/Teste/);
  w.confirm=()=>true;action(el,"Excluir modelo");
  assert.deepEqual(JSON.parse(w.localStorage.getItem(key)),other);
  assert.equal(w.document.activeElement,select);
  assert.equal(select.options.length,1);
});
test("modelos: edição desatualizada não recria o conteúdo apagado em outra aba",t=>{
  const {w,key,open,create}=templateFixture(t);
  w.localStorage.setItem(key,JSON.stringify({"general/":[{name:"Antigo",sections:["Nota"]}]}));
  const el=open();el.querySelector("select").value="0";el.querySelector("select").dispatchEvent(new w.Event("change"));
  w.localStorage.removeItem(key);
  const body=el.querySelector("div textarea");body.value="Nota temporária";
  create(el,"Editado");
  assert.equal(w.localStorage.getItem(key),null);
  assert.equal(body.value,"Nota temporária");
  assert.match(el.querySelector('[role=status]').textContent,/outra aba/);
});
test("modelos: falha ao apagar mantém seleção e avisa sem confirmar exclusão",t=>{
  const {w,key,open,create,action}=templateFixture(t);
  w.localStorage.setItem(key,JSON.stringify({"general/":[{name:"Manter",sections:["Nota"]}]}));
  const el=open();el.querySelector("select").value="0";el.querySelector("select").dispatchEvent(new w.Event("change"));w.confirm=()=>true;
  w.Storage.prototype.removeItem=()=>{throw Error("indisponível")};
  action(el,"Excluir modelo");
  assert.match(el.querySelector('[role=status]').textContent,/não foi possível/i);
  assert.match(w.localStorage.getItem(key),/Manter/);
  assert.equal(el.querySelector("select").value,"0");
});
