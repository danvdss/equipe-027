/* Local documentary preview. Never changes clinical answers or calls a server. */
const LiveReview = (() => {
  let timer;
  const q = s => document.querySelector(s);
  function entries() {
    return [...(q('#clinical')?.querySelectorAll('input,select,textarea') || [])]
      .filter(x => !(page === "occupational" && (x.closest("[data-session][hidden]") || x.closest("section[hidden]"))) && !(page === 'cervical' && x.closest('[data-cx-field][hidden]')) && x.type!=='hidden' && x.name && !x.disabled && x.value.trim() && (!['checkbox','radio'].includes(x.type) || x.checked))
      .map(x => ({el:x,key:x.name.split(':').slice(0,2).join(':'),value:x.value.trim(),label:[...(x.closest('label')?.childNodes||[])].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ') || x.name}));
  }
  function inspect(d, p) {
    const issues=p==='occupational'?Occupational.issues(d):p==='child'?ChildCare.issues(d):p==='cervical'?Cervical.issues(d):p==='prenatal'?PrenatalExams.issues(d):[];
    const add=(message,keys,values=[])=>issues.push({message,keys,values});
    const states=[...(d['c:state']||[]),...(d['c:evaluation']||[])];
    if(states.includes('Sem queixas no momento') && (d.complaint || states.some(v=>['Queixa principal','Refere queixas','Apresenta queixa'].includes(v))))
      add('Há registro de ausência de queixas e de queixa presente. Confira o relato e desmarque a opção incompatível ou revise a queixa.', ['c:state','c:evaluation','complaint'],['Sem queixas no momento','Queixa principal','Refere queixas','Apresenta queixa',d.complaint].filter(Boolean));
    for(const pair of [['Bom estado geral','Regular estado geral'],['Deambulando','Restrito ao leito']])
      if(pair.every(v=>states.includes(v)))add('Foram selecionados estados incompatíveis. Mantenha apenas o que foi observado.', ['c:state','c:evaluation'],pair);
    if(d.complaintStatus==='none' && d.pnComplaint)add('Ausência de queixas e queixa descrita: revise a seleção ou a descrição.', ['complaintStatus','pnComplaint']);
    if(d.pregnancyTest==='Positivo' && d.pregnancyAssessment==='Razoável certeza de ausência de gestação')add('Teste positivo e conclusão de ausência de gestação: revise os dois registros.', ['pregnancyTest','pregnancyAssessment']);
    if(d.renewDone==='Sim' && d.medicalDone!=='Sim')add('A renovação está confirmada sem avaliação médica realizada. Confira a avaliação ou altere a situação da renovação.', ['renewDone','medicalDone']);
    if(d.medicalRequested==='Não' && d.medicalDone==='Sim')add('A solicitação e a realização da avaliação médica estão incompatíveis. Revise essas etapas.', ['medicalRequested','medicalDone']);
    if(d.referralStatus && d.referralStatus!=="Realizado"){
      const groups=['c:actions','c:returns','c:pnProcedures'].filter(k=>d[k]?.includes('Encaminhamento realizado'));
      if(groups.length)add("Confira as situações incompatíveis do encaminhamento.",["referralStatus",...groups],[d.referralStatus,"Encaminhamento realizado"]);
    }
    if(d.g && ((d.p && +d.p>+d.g)||(d.a && +d.a>+d.g)||(d.p&&d.a&&+d.p + +d.a > +d.g)))add('G/P/A incompatíveis: confira os números de gestações, partos e abortamentos.', ['g','p','a']);
    if(d.outcome==='Inserção concluída') {
      if(['Inserção adiada','Paciente optou por não prosseguir'].includes(d.plan))add('A inserção concluída contradiz o planejamento informado. Revise o resultado ou o planejamento.', ['outcome','plan']);
      if(d.consent==='Paciente não consentiu' || ['Prefere outro método','Não deseja prosseguir'].includes(d.choice))add('A inserção concluída está incompatível com a decisão ou o consentimento. Confira o registro do atendimento.', ['outcome','consent','choice']);
    }
    if(d.requestStatus==='Inserção agendada' && (d.consent==='Paciente não consentiu neste momento'||['Não deseja prosseguir no momento','Prefere outro método'].includes(d.decision)))add('Agendamento incompatível com a decisão ou o consentimento registrados. Revise os campos.', ['requestStatus','consent','decision']);
    for(const key of ['menarche','sexarche'])if(d[key]&&d.age&&+d[key]>+d.age)add('O antecedente não pode ter idade maior que a idade atual informada. Confira os valores.', [key,'age']);
    const encounter=d.visitDate||d.recordDate;
    for(const key of ['returnDate','scheduledDate','followDate'])if(d[key]&&encounter&&d[key]<encounter)add('A data de retorno ou agendamento é anterior ao atendimento. Confira ambas as datas.', [key,d.visitDate?'visitDate':'recordDate']);
    const found=Object.keys(d).filter(k=>k.startsWith('epf_')&&d[k]);
    if(d.epfStatus==='Não encontrados na amostra examinada' && (found.length||d.epfOther))add('O EPF está negativo, mas há organismos registrados. Confira o laudo e revise o resultado ou os achados.', ['epfStatus',...found,'epfOther']);
    if(p==='renewal')for(const r of Renewal.rows(d,'req')) {
      if(r.result.startsWith('Renovado') && (d.medicalDone!=='Sim'||d.medicalRequested!=='Sim'))add('Renovação de '+r.name+' sem confirmação das etapas médicas. Revise a avaliação ou o resultado deste medicamento.',[r.prefix+'result','medicalRequested','medicalDone']);
    }
    return issues;
  }
  function focusField(field) {
    if(!field)return;
    Flow.view('form');
    for(let n=field;n&&n!==q('#clinical');n=n.parentElement){if(n.tagName==='DETAILS')n.open=true;if(n.classList?.contains('section-body'))n.hidden=false;}
    field.closest('section')?.querySelector('.section-toggle')?.setAttribute('aria-expanded','true');
    field.focus();field.scrollIntoView({block:'center'});
  }
  function analyzeText(text) {
    // Conservative checks within a single context. No semantic/clinical validation claim.
    const issues=[];
    const contextual=/(?:ontem|anterior|antes|após|depois|durante|hoje|familiar|responsável|acompanhante|documento|laudo|relatad[oa]|observad[oa])|\d{1,2}[/:-]\d{1,2}/i;
    for(const part of text.matchAll(/[^\n]+/g)){
      const sentence=part[0];
      if(contextual.test(sentence))continue;
      for(const [a,b] of [[/\bsem queixas(?: no momento)?/i,/\b(?:refere|apresenta) (?:como queixa principal|queixas?|dor\b)[^;,.!?\n]*/i],[/\bafebril\b/i,/\bfebril\b/i]]){
        const left=sentence.match(a),right=sentence.match(b);
        if(left&&right&&!/(?:não|nega|negou|sem)\s*(?:(?:estar|ser)\s*)?$/i.test(sentence.slice(Math.max(0,right.index-15),right.index)))issues.push({message:'Possível incoerência no mesmo trecho: “'+left[0]+'” e “'+right[0]+'”. Confira o contexto.',keys:[],values:[left[0],right[0]],ranges:[{start:part.index+left.index,end:part.index+left.index+left[0].length},{start:part.index+right.index,end:part.index+right.index+right[0].length}]});
      }
    }
    return issues;
  }
  function painted(text,terms,ranges=[]) {
    if(ranges.length){let html="",start=0;for(const r of ranges.sort((a,b)=>a.start-b.start)){if(r.start<start)continue;html+=esc(text.slice(start,r.start))+'<mark class="incoherent">'+esc(text.slice(r.start,r.end))+'</mark>';start=r.end;}return html+esc(text.slice(start));}
    const clean=[...new Set(terms.filter(Boolean))].sort((a,b)=>b.length-a.length);
    if(!clean.length)return esc(text);
    const re=new RegExp(clean.map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'gi');
    let html='',start=0;
    for(const m of text.matchAll(re)){html+=esc(text.slice(start,m.index))+'<mark class="incoherent">'+esc(m[0])+'</mark>';start=m.index+m[0].length;}
    return html+esc(text.slice(start));
  }
  function update() {
    clearTimeout(timer);
    const form=q('#clinical'),box=q('#live-preview'),out=q('#output');
    if(!form||!box)return {issues:[]};
    const d=Care.normalize(Flow.data()), rows=entries(), issues=inspect(d,page);
    let text='',failure;
    try{text=compose(d,page);}catch(e){failure=e;try{text=compose(d,page,true);}catch{}}
    const meaningful=rows.some(r=>!['recordDate','recordSetting','visitDate','encounterSetting','encounterReason','mode','igMethod','usgDays'].includes(r.key));
    if(failure && meaningful && !issues.some(i=>i.message===failure.message))issues.push({message:failure.message,keys:failure.field?[failure.field]:[],values:[]});
    if(text)for(const issue of analyzeText(text)){
      issue.keys=[...new Set(rows.filter(r=>issue.values.some(v=>r.value.toLowerCase().includes(v.toLowerCase())||v.toLowerCase().includes(r.value.toLowerCase()))).map(r=>r.key))];
      issues.push(issue);
    }
    const partial=!!failure;
    if (failure) {
      // Keep incomplete answers visible; do not invent a clinical conclusion.
      if(!text) text = meaningful ? Narrative.fallback(rows) : ''; 
    }
    if(failure&&!meaningful)text='';
    const manual=out.dataset.manual==='true';
    if(!manual) {
      const top=out.scrollTop,left=out.scrollLeft,start=out.selectionStart,end=out.selectionEnd;
      if(out.value!==text){out.value=text;out.setSelectionRange(Math.min(start,text.length),Math.min(end,text.length));out.scrollTop=top;out.scrollLeft=left;}out.dataset.baseline=text;out.dataset.stale='false';
    } else out.dataset.stale=String(text!==out.dataset.baseline);
    const manualIssues=manual?analyzeText(out.value):[];
    issues.push(...manualIssues);
    const seen=new Set();for(let i=issues.length-1;i>=0;i--){const id=issues[i].message+'|'+issues[i].keys.join('|');if(seen.has(id))issues.splice(i,1);else seen.add(id);}
    const terms=issues.flatMap(i=>i.values?.length?i.values:rows.filter(r=>i.keys.includes(r.key)).map(r=>r.value));
    box.innerHTML=painted(out.value,manual?[]:terms,manualIssues.flatMap(i=>i.ranges||[]))+'\n';
    box.scrollTop=out.scrollTop;box.scrollLeft=out.scrollLeft;
    const mode=q('#editor-mode'), status=q('#live-status');
    const stale=out.dataset.stale==='true';
    const editorState=manual?(stale?'stale':'manual'):partial&&meaningful?'partial':'auto';
    const modeText=manual?'Edição manual':'Automático';
    if(mode.textContent!==modeText)mode.textContent=modeText;
    mode.dataset.state=editorState;
    status.dataset.state=editorState;
    q('#live-heading').textContent=issues.length ? issues.length+' ponto(s) para revisar — opcional' : 'Nenhum conflito identificado pelas regras disponíveis';
    q('#review-details').hidden=!issues.length;
    q('#live-issues').replaceChildren();
    form.querySelectorAll('.live-conflict').forEach(el=>el.classList.remove('live-conflict'));
    for(const issue of issues) {
      const item=document.createElement('div');item.className='live-issue';
      const message=document.createElement('p');message.textContent='Revisar: '+issue.message;item.append(message);
      for(const key of issue.keys){
        const fields=[...form.elements].filter(x=>(x.name===key||x.name.startsWith(key+':'))&&!x.disabled&&x.type!=='hidden');
        for(const field of fields){
          const choice=field.type==='checkbox'||field.type==='radio';
          if(choice&&(!field.checked||(issue.values.length&&!issue.values.includes(field.value))))continue;
          const label=field.closest('label');
          label?.classList.add('live-conflict');
          const b=document.createElement('button');
          b.type='button';
          b.textContent='Ir ao campo: '+(choice?field.value:rows.find(r=>r.el===field)?.label||label?.childNodes[0]?.textContent||key);
          b.onclick=()=>focusField(field);
          item.append(b);
        }
      }
      const candidates=rows.filter(r=>issue.keys.includes(r.key)&&r.el.type==='checkbox'&&(!issue.values.length||issue.values.includes(r.value)));
      for(const r of candidates){
        const b=document.createElement('button');
        b.type='button';
        b.textContent='Desmarcar “'+r.value+'”';
        b.onclick=()=>{
          r.el.checked=false;
          r.el.dispatchEvent(new Event('change',{bubbles:true}));
          update();
          const undo=document.createElement('button');
          undo.type='button';
          undo.textContent='Desfazer: '+r.value;
          undo.onclick=()=>{
            if(r.el.isConnected){
              r.el.checked=true;
              r.el.dispatchEvent(new Event('change',{bubbles:true}));
              update();
            }
            undo.remove();
            const details=q('#review-details');
            if(!details.hidden)details.open=true;
            (details.hidden?out:q('#live-heading')).focus();
          };
          status.after(undo);
          undo.focus();
        };
        item.append(b);
      }
      q('#live-issues').append(item);
    }
    const message=manual ? (stale?'Formulário alterado. Sua edição foi preservada; use Retomar automático se desejar.':'Sua edição está preservada.') : editorState==='partial'?'Texto parcial: confira os campos indicados. Você pode continuar e copiar.':out.value.trim()?'Atualizado · revise antes de copiar.':'Preencha o formulário ou escreva no texto.';
    // Do not reannounce an unchanged status on every keystroke.
    if(status.textContent!==message)status.textContent=message;
    EditorTools.sync(out);
    Flow.updateStatus();
    return {issues,manualIssues,text,partial};
  }
  function schedule(e){if(e?.isComposing||q('#output')?.dataset.composing==='true')return;const form=q('#clinical');clearTimeout(timer);timer=setTimeout(()=>{if(q('#clinical')===form)update();},120);}
  async function resume(){
    const out=q('#output');
    if(out.dataset.manual==='true') {
      const candidate=update().text;
      const choice=await Flow.dialog('Retomar atualização automática?', 'Sua edição manual será substituída pelo texto dos campos. Uma cópia ficará no histórico desta sessão.', [['cancel','Manter minha edição'],['replace','Retomar automático']],[['Sua edição atual',out.value],['Texto atualizado dos campos',candidate]]);
      if(choice!=='replace')return;
      if(out.value.trim())saveHistory(out.value);
    }
    out.dataset.manual='false';update();collect();
  }
  async function mergeBlocks(){
    const out=q('#output');if(out.dataset.manual!=='true'){toast('O texto já acompanha os campos automaticamente.');return;}
    const original=out.value, candidate=update().text;
    const current=original.split(/\n\s*\n/).filter(Boolean), blocks=candidate.split(/\n\s*\n/).filter(Boolean);
    if(!blocks.length){toast('Preencha os campos para comparar os trechos.');return;}
    const dialog=document.createElement('dialog');dialog.className='review-dialog block-review';dialog.setAttribute('aria-labelledby','block-review-title');
    dialog.innerHTML='<h2 id="block-review-title">Atualizar trechos da evolução</h2><p>Escolha o destino de cada trecho dos campos. Nada vem selecionado. O restante da sua edição será preservado.</p><div class="current-blocks"></div><div class="candidate-blocks"></div><p class="block-error" role="status"></p><div class="actions"><button type="button" data-cancel>Cancelar</button><button type="button" class="primary" data-apply>Aplicar seleção</button></div>';
    const summary=document.createElement('details');summary.innerHTML='<summary>Conferir parágrafos atuais</summary>';current.forEach((text,i)=>{const p=document.createElement('p');p.textContent=(i+1)+'. '+text;summary.append(p);});dialog.querySelector('.current-blocks').append(summary);
    blocks.forEach((text,i)=>{const row=document.createElement('section');row.className='block-choice';const p=document.createElement('p');p.id="block-description-"+i;p.textContent=text;const label=document.createElement('label');label.textContent='Destino do trecho '+(i+1);const sel=document.createElement('select');sel.setAttribute("aria-describedby",p.id);sel.dataset.block=String(i);sel.add(new Option('Manter sem aplicar',''));sel.add(new Option('Acrescentar ao final','append'));current.forEach((text,n)=>sel.add(new Option('Substituir parágrafo '+(n+1)+': '+text.slice(0,70),String(n))));label.append(sel);row.append(p,label);dialog.querySelector('.candidate-blocks').append(row);});
    const close=()=>dialog.close();dialog.querySelector('[data-cancel]').onclick=close;
    dialog.querySelector('[data-apply]').onclick=()=>{
      if(!out.isConnected||out.value!==original||update().text!==candidate){dialog.querySelector('.block-error').textContent='O texto ou formulário mudou. Feche e abra a comparação novamente.';return;}
      const selected=[...dialog.querySelectorAll('[data-block]')].filter(x=>x.value);if(!selected.length){dialog.querySelector('.block-error').textContent='Escolha ao menos um destino.';return;}
      const targets=selected.filter(x=>x.value!=='append').map(x=>x.value);if(new Set(targets).size!==targets.length){dialog.querySelector('.block-error').textContent='Escolha apenas um trecho para substituir cada parágrafo.';return;}
      const result=current.slice();selected.forEach(x=>{if(x.value==='append')result.push(blocks[+x.dataset.block]);else result[+x.value]=blocks[+x.dataset.block];});
      saveHistory(original);out.value=result.join('\n\n');out.dataset.baseline=candidate;out.dataset.manual='true';out.dispatchEvent(new Event('input',{bubbles:true}));update();collect();close();toast('Trechos aplicados. A versão anterior está no histórico da sessão.');
    };
    dialog.addEventListener('close',()=>{dialog.remove();out.focus({preventScroll:true});},{once:true});document.body.append(dialog);dialog.showModal();
  }
  function mount(){
    const out=q('#output');
    out.addEventListener('input',schedule);
    out.addEventListener('compositionstart',()=>{out.dataset.composing='true';clearTimeout(timer);});
    out.addEventListener('compositionend',()=>{delete out.dataset.composing;schedule();});
    const tools=document.createElement('div');tools.className='editor-tools';
    const merge=document.createElement('button');merge.type='button';merge.textContent='Atualizar trechos';merge.onclick=mergeBlocks;
    const plain=document.createElement('button');plain.type='button';plain.textContent='Texto sem realce';plain.setAttribute('aria-pressed','false');plain.onclick=()=>{const active=out.closest('.editor-stack').classList.toggle('plain-editor');plain.setAttribute('aria-pressed',String(active));plain.textContent=active?'Ativar realce':'Texto sem realce';};
    tools.append(merge,plain);q('#live-status').after(tools);
    out.addEventListener('scroll',()=>{q('#live-preview').scrollTop=out.scrollTop;q('#live-preview').scrollLeft=out.scrollLeft;});
    update();
    EditorTools.mount(out,tools);
  }
  return {mount,update,schedule,inspect,analyzeText,resume,mergeBlocks};
})();
const Flow = (() => {
  let undo = null,
    rxDirty = false,
    busy = false,
    initial = "";
  const q = (s) => document.querySelector(s),
    clone = (v) => JSON.parse(JSON.stringify(v));
  function dialog(title, message, buttons, comparison) {
    return new Promise((resolve) => {
      const el = document.createElement("dialog");
      el.className = "review-dialog";
      el.setAttribute("aria-labelledby", "dialog-title");
      el.setAttribute("aria-describedby", "dialog-message");
      const h = document.createElement("h2");
      h.id = "dialog-title";
      h.textContent = title;
      const p = document.createElement("p");
      p.id = "dialog-message";
      p.textContent = message;
      el.append(h, p);
      if (comparison) {
        const cols = document.createElement("div");
        cols.className = "compare-texts";
        for (const [label, text] of comparison) {
          const l = document.createElement("label");
          l.textContent = label;
          const t = document.createElement("textarea");
          t.readOnly = true;
          t.value = text;
          l.append(t);
          cols.append(l);
        }
        el.append(cols);
      }
      const actions = document.createElement("div");
      actions.className = "actions";
      for (const [id, label] of buttons) {
        const b = document.createElement("button");
        b.textContent = label;
        b.onclick = () => el.close(id);
        actions.append(b);
      }
      el.append(actions);
      document.body.append(el);
      el.addEventListener(
        "close",
        () => {
          const answer = el.returnValue;
          el.remove();
          resolve(answer);
        },
        { once: true },
      );
      el.showModal();
    });
  }
  function data() {
    const d = {};
    const form = q("#clinical");
    if (!form) return d;
    new FormData(form).forEach((v, k) => {
      if (k.startsWith("c:"))
        (d[k.split(":").slice(0, 2).join(":")] ??= []).push(v);
      else d[k] = v;
    });
    return d;
  }
  function snapshot() {
    return JSON.stringify(data());
  }
  function state() {
    const out = q("#output");
    return out
      ? {
          output: out.value,
          stale: out.dataset.stale === "true",
          manual: out.dataset.manual === "true",
        }
      : {};
  }
  function changed() {
    const out = q("#output");
    if (out?.value.trim()) out.dataset.stale = "true";
    updateStatus();
    summaries();
    LiveReview.schedule();
  }
  function updateStatus() {
    const s = q("#output-status");
    if (s) {
      const count=q("#output").value.length;
      const text=count===1?"1 caractere":count+" caracteres";
      if(s.textContent!==text)s.textContent=text;
    }
  }
  async function generate() {
    LiveReview.update();
    const text=q('#output').value;
    if(!text.trim()){toast('Preencha um campo ou escreva no texto.');return false;}
    collect();saveHistory(text);toast('Texto guardado no histórico desta sessão.');return true;
  }
  async function copyCurrent() {
    LiveReview.update();
    const text=q('#output').value;
    if(!text.trim())return toast('Preencha um campo ou escreva no texto.');
    collect();saveHistory(text);await copy(text);
  }
  async function clear() {
    collect();
    if (!Care.meaningful(drafts[page]) && snapshot() === initial) return;
    const current = page;
    if (
      (await dialog(
        "Limpar este módulo?",
        "O preenchimento e o texto serão removidos. Você poderá desfazer durante esta sessão.",
        [
          ["no", "Cancelar"],
          ["yes", "Limpar módulo"],
        ],
      )) !== "yes"
    )
      return;
    undo = { page: current, draft: clone(drafts[current]) };
    EditorTools.clear(current);
    delete drafts[current];
    render();
    toast("Módulo limpo. Use Desfazer limpeza para recuperar.");
  }
  async function undoClear() {
    if (!undo) return;
    collect();
    if (
      Care.meaningful(drafts[undo.page]) &&
      (await dialog(
        "Recuperar preenchimento anterior?",
        "Isso substituirá o rascunho atual deste módulo.",
        [
          ["no", "Cancelar"],
          ["yes", "Recuperar"],
        ],
      )) !== "yes"
    )
      return;
    drafts[undo.page] = undo.draft;
    page = undo.page;
    undo = null;
    render();
  }
  function hasData() {
    collect();
    return Boolean(
      rxDirty ||
      history.length > 0 ||
      (typeof OccupationalPortal !== "undefined" && OccupationalPortal.hasUnsavedChanges()) ||
      !!undo ||
      Object.values(drafts).some(Care.meaningful) ||
      (typeof window.Equipe027HasExtraDraft === "function" && window.Equipe027HasExtraDraft()) ||
      (q("#clinical") && snapshot() !== initial)
    );
  }
  async function end(logout = false) {
    if (
      hasData() &&
      (await dialog(
        logout ? "Encerrar sessão?" : "Iniciar novo atendimento?",
        "Serão apagados todos os módulos, textos, histórico e dados do receituário desta sessão. Cópias e arquivos já exportados permanecem fora da plataforma.",
        [
          ["no", "Cancelar"],
          ["yes", logout ? "Sair e apagar" : "Iniciar novo atendimento"],
        ],
      )) !== "yes"
    )
      return;
    if (logout && typeof Access !== "undefined") {
      await Access.signOut();
      return;
    }
    reset();
    drafts = {};
    history = [];
    extraCount = 0;
    destroyReceituario();
    page = "home";
    if (logout) {
      logged = false;
      login();
    } else render();
  }
  function reveal(el) {
    let node = el;
    while (node && node !== q("#clinical")) {
      if (node.tagName === "DETAILS") node.open = true;
      if (node.classList?.contains("section-body")) node.hidden = false;
      node = node.parentElement;
    }
    const section = el.closest("section");
    section
      ?.querySelector(".section-toggle")
      ?.setAttribute("aria-expanded", "true");
  }
  const reviewTriggers = new WeakMap();
  function view(v) {
    const work=q('.workspace');if(!work)return;
    const opening=v==='text';
    if(opening && work.dataset.view!=='text' && document.activeElement?.matches('#view-text,#mobile-review,#expand-editor,#mobile-generate,#qe-actions button,#qe-search')){
      reviewTriggers.set(work,document.activeElement);
    }
    document.body.style.overflow=opening?'hidden':'';
    const panel=q('.result');if(opening){panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Evolução do atendimento');}else{panel.removeAttribute('role');panel.removeAttribute('aria-modal');panel.removeAttribute('aria-label');}
    work.querySelectorAll(':scope > :not(.result)').forEach(el=>el.inert=opening);
    document.querySelectorAll('.top,.main-nav,.mobile-nav,.mobile-actions,.heading').forEach(el=>el.inert=opening);
    if(opening&&work.dataset.view!=='text'){
      work.dataset.returnScroll=String(window.scrollY);
    }
    work.dataset.view=v;
    q('#view-form')?.setAttribute('aria-pressed',String(!opening));
    q('#view-text')?.setAttribute('aria-pressed',String(opening));
    const b=q('#expand-editor');if(b){b.textContent=opening?'Voltar ao formulário':'Expandir evolução';b.setAttribute('aria-expanded',String(opening));}
    if(opening)q('#output')?.focus({preventScroll:true});
    else {
      window.scrollTo(0,Number(work.dataset.returnScroll||0));
      const trigger=reviewTriggers.get(work);
      reviewTriggers.delete(work);
      const fallback=window.innerWidth<900?q('#mobile-review'):q('#expand-editor');
      (trigger?.getClientRects().length ? trigger : fallback)?.focus({preventScroll:true});
    }
  }
  function addFields() {
    const form = q("#clinical");
    if (!form || form.querySelector("[name=recordDate]")) return;
    const today = new Date();
    const local = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");
    const group = document.createElement("section");
    group.className = "panel";
    group.innerHTML =
      '<h2>Identificação do atendimento</h2><div class="fields two">' +
      (form.elements.visitDate || page === "lab"
        ? ""
        : `<label>Data do atendimento<input type="date" name="recordDate" value="${local}"></label>`) +
      (form.elements.professional
        ? ""
        : `<label>Profissional responsável / registro<input name="recordProfessional" autocomplete="off"></label>`) +
      (!form.elements.encounterSetting
        ? `<label>Local do atendimento<select name="recordSetting"><option value="">Não informado</option><option>Na unidade</option><option>No domicílio</option><option>À beira do leito</option><option>Sem especificar o local</option></select></label>`
        : "") +
      "</div>";
    if (page !== "lab") form.prepend(group);
    if (["general", "has", "dm", "both", "prenatal"].includes(page)) {
      const panel = document.createElement("section");
      panel.className = "panel";
      panel.innerHTML =
        '<h2>Avaliação médica, renovação e encaminhamento</h2><div class="fields two">' +
        [
          ["medicalRequested", "Avaliação médica solicitada"],
          ["medicalDone", "Avaliação médica realizada"],
          ["renewDone", "Renovação efetivada conforme orientação médica"],
        ]
          .map(
            ([k, l]) =>
              `<label>${l}<select name="${k}"><option value="">Não informado</option><option>Sim</option><option>Não</option></select></label>`,
          )
          .join("") +
        '<label class="wide">Medicamentos renovados / orientação médica<textarea name="renewedDetails" rows="2"></textarea></label>' +
        (["has", "dm", "both"].includes(page)
          ? '<label class="wide">Barreiras à adesão relatadas<textarea name="adherenceBarriers" rows="2"></textarea></label>'
          : "") +
        '<label>Situação do encaminhamento<select name="referralStatus"><option value="">Não informado</option><option>Realizado</option><option>Solicitado</option><option>Planejado</option><option>Não realizado</option></select></label><label class="wide">Destino e motivo do encaminhamento<textarea name="referralDetails" rows="2"></textarea></label></div>';
      form.append(panel);
      if (page === "general") {
        const administrationPanel = form.querySelector('[name="c:actions"][value="Medicação administrada"]')?.closest("section") || panel;
        administrationPanel.insertAdjacentHTML(
          "beforeend",
          '<div id="admin-fields" class="fields two section-extra" hidden>' +
            [
              ["adminDrug", "Medicamento administrado"],
              ["adminDose", "Dose"],
              ["adminRoute", "Via"],
              ["adminTime", "Horário"],
            ]
              .map(
                ([k, l]) =>
                  `<label>${l}<input name="${k}" ${k === "adminTime" ? 'type="time"' : ""} autocomplete="off"></label>`,
              )
              .join("") +
            '<label class="wide">Observações da administração<textarea name="adminNotes" rows="2"></textarea></label></div>',
        );
      }
      if (page !== "prenatal") {
        const followupPanel = page === "general" ? form.querySelector('[name="c:actions"][value="Retorno orientado"]')?.closest("section") || panel : panel;
        followupPanel.insertAdjacentHTML(
          "beforeend",
          '<div class="fields two section-extra"><label>Retorno<select name="followStatus"><option value="">Não informado</option><option>Orientado</option><option>Agendado</option></select></label><label>Data do retorno<input type="date" name="followDate"></label><label class="wide">Finalidade / horário / local<input name="followDetails" autocomplete="off"></label></div>',
        );
      }
    }
  }
  function mount() {
    const form = q("#clinical");
    if (!form) return;
    initial = snapshot();
    form.insertAdjacentHTML("beforeend",Care.referencePanel(page));
    const output = q("#output");
    output.dataset.manual = drafts[page]?.manual ? "true" : "false";
    output.dataset.baseline = drafts[page]?.baseline || output.value;
    const status = document.createElement("p");
    status.id = "output-status";
    // The count is descriptive, not a live announcement for each keystroke.
    status.className = "privacy editor-count";
    output.closest(".editor-stack").after(status);
    output.addEventListener("input", () => {
      output.dataset.manual = String(output.value !== output.dataset.baseline);
      updateStatus();
    });
    const sectionCandidates = page === "occupational"
      ? form.querySelectorAll("section.panel")
      : page === "lab"
        ? form.querySelectorAll(":scope > section, :scope > details, #lab-request-fields > section, #lab-evaluation-fields > section, #lab-evaluation-fields > details")
        : form.children;
    const sections = [...sectionCandidates].filter(x => x.matches("section,details"));
    const toolbar = document.createElement("div");
    toolbar.className = "form-tools";
    toolbar.innerHTML =
      '<div class="view-switch"><button type="button" id="view-form" aria-pressed="true">Formulário</button><button type="button" id="view-text" aria-pressed="false">Texto</button></div><label>Buscar campo<input id="form-search" type="search" placeholder="Ex.: DUM, lote, retorno"></label><label>Ir para seção<select id="section-picker"><option value="">Selecione uma seção</option></select></label><p id="search-status" role="status"></p>';
    form.before(toolbar);
    toolbar.style.gridColumn = "1 / -1";
    q("#view-form").onclick = () => view("form");
    q("#view-text").onclick = () => view("text");
    q(".workspace").dataset.view = "form";
    sections.forEach((el, i) => {
      el.id = "form-section-" + i;
      const title = el.querySelector("h2,summary");
      if (!title) return;
      const label = title.textContent;
      const option = document.createElement("option");
      option.value = el.id;
      option.textContent = label;
      q("#section-picker").append(option);
      if (el.tagName === "SECTION" && (page !== "lab" || el.parentElement === form)) {
        const body = document.createElement("div");
        body.className = "section-body";
        body.id = el.id + "-body";
        for (const child of [...el.children])
          if (child !== title) body.append(child);
        el.append(body);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "section-toggle";
        b.setAttribute("aria-controls", body.id);
        b.textContent = label;
        const count = document.createElement("span");
        count.className = "section-count";
        b.append(count);
        title.replaceChildren(b);
        const collapsed = i > 1;
        body.hidden = collapsed;
        b.setAttribute("aria-expanded", String(!collapsed));
        b.onclick = () => {
          body.hidden = !body.hidden;
          b.setAttribute("aria-expanded", String(!body.hidden));
        };
      }
    });
    q("#section-picker").onchange = (e) => {
      const target = document.getElementById(e.target.value);
      if (target) {
        view("form");
        for (let parent=target;parent && parent!==form;parent=parent.parentElement)
          if (parent.tagName === "DETAILS") parent.open = true;
        const b = target.querySelector(".section-body");
        if (b) {
          b.hidden = false;
          target
            .querySelector(".section-toggle")
            .setAttribute("aria-expanded", "true");
        }
        const heading = target.querySelector(".section-toggle, summary, h2");
        const focusTarget = heading?.querySelector(".section-toggle") || heading;
        if (focusTarget?.tagName === "H2") focusTarget.tabIndex = -1;
        focusTarget?.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start" });
      }
    };
    q("#form-search").oninput = (e) => {
      const term = e.target.value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
      form
        .querySelectorAll(".search-match")
        .forEach((x) => x.classList.remove("search-match"));
      if (!term) {
        q("#search-status").textContent = "";
        return;
      }
      let count = 0;
      for (const label of form.querySelectorAll("label")) {
        if (label.closest("[hidden]:not(.section-body)")) continue;
        const text = [...label.childNodes]
          .filter((n) => n.nodeType === 3)
          .map((n) => n.textContent)
          .join(" ")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase();
        if (text.includes(term)) {
          reveal(label);
          label.classList.add("search-match");
          count++;
        }
      }
      q("#search-status").textContent = count
        ? count + " campo(s) destacado(s)."
        : "Nenhum campo disponível encontrado.";
    };
    function refresh() {
      const admin = q("#admin-fields");
      if (admin) {
        const checked = [
          ...form.querySelectorAll('input[name="c:actions"]:checked'),
        ].some((x) => x.value === "Medicação administrada");
        admin.hidden = !checked;
        admin
          .querySelectorAll("input,textarea")
          .forEach((x) => (x.disabled = !checked));
      }
      for (const name of ["renewedDetails", "followDate"]) {
        const el = form.elements[name];
        if (el) {
          const enable =
            name === "renewedDetails"
              ? form.elements.renewDone.value === "Sim"
              : form.elements.followStatus.value === "Agendado";
          el.disabled = !enable;
          el.closest("label").hidden = !enable;
        }
      }
      const picker = q("#section-picker");
      for (const option of picker.options) {
        if (option.value)
          option.hidden = Boolean(document.getElementById(option.value)?.closest("[hidden]"));
      }
      if (picker.selectedOptions[0]?.hidden) picker.value = "";
      summaries();
    }
    form.addEventListener("input", changed);
    form.addEventListener("change", () => {
      refresh();
      changed();
    });
    refresh();
    initial = snapshot();
    const bar = document.createElement("div");
    bar.className = "mobile-actions";
    bar.innerHTML = '<button type="button" id="mobile-generate">Copiar texto</button><button type="button" class="primary" id="mobile-review">Revisar texto</button>';
    q('.workspace').after(bar);
    q('#mobile-generate').onclick = copyCurrent;
    q("#mobile-review").onclick = () => view("text");
    q('#expand-editor').onclick=()=>view(q('.workspace').dataset.view==='text'?'form':'text');
    q('.workspace').addEventListener('keydown',e=>{if(e.key==='Tab'&&q('.workspace').dataset.view==='text'){const nodes=[...q('.result').querySelectorAll('button,textarea,input,select,summary,a[href]')].filter(x=>!x.disabled&&x.getClientRects().length);const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}if(e.key==='Escape'&&q('.workspace').dataset.view==='text'){e.preventDefault();view('form');}});
    const width=document.createElement('label');width.className='editor-width';width.innerHTML='Largura da evolução<input type="range" min="32" max="55" value="40" step="1" aria-label="Largura da evolução">';
    q('.editor-options').append(width);width.querySelector('input').oninput=e=>q('.workspace').style.setProperty('--editor-width',e.target.value+'%');
    form.addEventListener("keydown", async (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        await copyCurrent();
      }
    });
    updateStatus();
    LiveReview.mount();
  }
  function summaries() {
    if (page === "implante") {
      let summary = q("#request-summary");
      if (!summary) {
        summary = document.createElement("p");
        summary.id = "request-summary";
        summary.className = "privacy";
        q(".form-tools")?.append(summary);
      }
      const d = data();
      summary.textContent =
        "Solicitação: " +
        (d.requestStatus || "não informada") +
        " · Consentimento: " +
        (d.consent || "não informado") +
        " · Retorno: " +
        (d.returnDate
          ? d.returnDate.split("-").reverse().join("/")
          : "não informado");
    }
    q("#clinical")
      ?.querySelectorAll("section")
      .forEach((section) => {
        const count = [
          ...section.querySelectorAll("input,textarea,select"),
        ].filter(
          (x) =>
            !x.disabled && x.type !== "hidden" && !!x.name &&
            (x.type === "checkbox" || x.type === "radio"
              ? x.checked
              : !!x.value),
        ).length;
        const badge = section.querySelector(".section-count");
        if (badge) badge.textContent = count ? count + (count === 1 ? " preenchido" : " preenchidos") : "";
      });
  }
  function shell() {
    const target = q(".session");
    if (target) {
      const b = document.createElement("button");
      b.id = "new-encounter";
      b.setAttribute("aria-label", "Novo atendimento");
      b.innerHTML = '<span class="encounter-full">Novo atendimento</span><span class="encounter-short" aria-hidden="true">Novo</span>';
      b.onclick = () => end(false);
      target.prepend(b);
    }
    if (undo) {
      const b = document.createElement("button");
      b.id = "undo-clear";
      b.textContent = "Desfazer limpeza";
      b.onclick = undoClear;
      q("#workspace-main")?.prepend(b);
    }
    const foot = document.createElement("p");
    foot.className = "app-version";
    foot.textContent =
      "EQUIPE 027 · v" +
      Care.version +
      " · Revisão clínica institucional pendente";
    q("#workspace-main")?.append(foot);
  }
  function setRxDirty(value) {
    rxDirty = value;
  }
  function reset() {
    EditorTools.clear();
    document.querySelectorAll("body > .clinical-print").forEach(el=>el.remove());
    window.dispatchEvent(new Event("equipe027:new-encounter"));
    for (const review of document.querySelectorAll("body > dialog.review-dialog")) {
      if (review.open) review.close("cancel");
      review.remove();
    }
    document.body.style.overflow = "";
    undo = null;
    rxDirty = false;
    initial = "";
  }
  return {
    dialog,
    data,
    generate,
    copyCurrent,
    clear,
    end,
    hasData,
    addFields,
    mount,
    shell,
    changed,
    view,
    updateStatus,
    setRxDirty,
    reset,
  };
})();
window.addEventListener("beforeunload", (e) => {
  if (logged && Flow.hasData()) {
    e.preventDefault();
    e.returnValue = "";
  }
});
const updateKeyboard = () => {
  const focused = document.activeElement;
  const typing = focused?.matches(
    "textarea,input:not([type=checkbox]):not([type=radio]):not([type=date]):not([type=time])",
  );
  const viewport = window.visualViewport;
  const keyboardOpen = Boolean(typing && viewport && viewport.scale === 1 &&
    window.innerHeight - viewport.height > 140);
  document.body.classList.toggle("keyboard-open", keyboardOpen);
  const style = document.documentElement.style;
  if (keyboardOpen) {
    const bottom = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
    style.setProperty("--keyboard-bottom", bottom + "px");
    style.setProperty("--visible-height", viewport.height + "px");
  } else {
    style.removeProperty("--keyboard-bottom");
    style.removeProperty("--visible-height");
  }
};
window.visualViewport?.addEventListener("resize", updateKeyboard);
window.visualViewport?.addEventListener("scroll", updateKeyboard);
document.addEventListener("focusin", updateKeyboard);
document.addEventListener("focusout", () => setTimeout(updateKeyboard, 0));

window.addEventListener("message", (e) => {
  const frame = document.querySelector("#rx-frame");
  if (
    e.origin === location.origin &&
    frame &&
    e.source === frame.contentWindow &&
    e.data?.type === "rx-dirty"
  )
    Flow.setRxDirty(e.data.dirty === true);
});


// History is limited to the encounter. Only reusable section labels are stored locally.
const EditorTools = (() => {
  const histories = new Map();
  const temporaryModels = new Map();
  const templateKey = "equipe027.ui.templates.v1";
  const defaults = ["Demanda", "Observações", "Conduta", "Seguimento"];
  function key() { return page + "/" + (document.querySelector('[name="labMode"]')?.value || ""); }
  function clear(module) {
    for (const id of temporaryModels.keys()) if (!module || id.startsWith(module + "/")) temporaryModels.delete(id);
    for (const id of histories.keys()) if (!module || id.startsWith(module + "/")) histories.delete(id);
  }
  function button(parent, label, action) {
    const element = document.createElement("button");
    element.type = "button";
    element.textContent = label;
    element.onclick = action;
    parent.append(element);
    return element;
  }
  function field(parent, title, tag, value="") {
    const label = document.createElement("label");
    label.textContent = title;
    const control = document.createElement(tag);
    control.value = value;
    label.append(control);
    parent.append(label);
    return control;
  }
  function dialog(title) {
    const el = document.createElement("dialog");
    el.className = "review-dialog document-tools";
    el.setAttribute("aria-label",title);
    const heading = document.createElement("h2");
    heading.textContent = title;
    el.append(heading);
    button(el,"Fechar",()=>el.close());
    el.addEventListener("close",()=>el.remove(),{once:true});
    document.body.append(el);
    el.showModal();
    return el;
  }
  function templates(out) {
    const el = dialog("Modelos de " + (titles[page] || "evolução"));
    const warning=document.createElement("p");
    warning.id="template-privacy";
    warning.textContent="Novos modelos e alterações duram só até limpar o módulo, iniciar outro atendimento ou sair desta página. Modelos antigos permanecem no navegador e outras pessoas podem vê-los. Editar um modelo antigo cria uma cópia temporária. Não inclua dados do atendimento.";
    el.append(warning);
    let all, snapshot;
    try { snapshot=localStorage.getItem(templateKey); all=JSON.parse(snapshot??"{}"); }
    catch { all={}; snapshot=undefined; }
    if(!all || typeof all!=="object" || Array.isArray(all))all={};
    const id=key();
    let legacy=Array.isArray(all[id]) ? all[id].filter(m=>m && typeof m.name==="string" && Array.isArray(m.sections) && m.sections.every(s=>typeof s==="string")) : [];
    let models=legacy.concat(temporaryModels.get(id) || []);
    const select=field(el,"Modelo","select");
    const name=field(el,"Nome do modelo","input");
    const headings=field(el,"Seções do modelo (um título por linha, sem dados do atendimento)","textarea");
    const entries=document.createElement("div");
    const status=document.createElement("p");
    status.setAttribute("role","status");
    for(const input of [name,headings])input.setAttribute("aria-describedby",warning.id);
    function currentModels(){
      try {
        if(snapshot===undefined || localStorage.getItem(templateKey)===snapshot)return true;
        status.textContent="Os modelos mudaram em outra aba. Preserve o texto preenchido e reabra Modelos antes de tentar novamente.";
      } catch {
        status.textContent="Não foi possível conferir os modelos neste navegador. Preserve o preenchimento e tente novamente.";
      }
      return false;
    }
    function save(next,index,deleted=false) {
      if(!el.isConnected)return;
      const removed = deleted ? models[Number(select.value)] : null;
      const persisted = removed && legacy.includes(removed);
      try {
        if(!currentModels())return;
        // Só uma exclusão confirmada pode alterar a lista antiga neste aparelho.
        if(persisted){
          const updated={...all};
          const remaining=all[id].filter(item=>item!==removed);
          if(remaining.length)updated[id]=remaining;
          else delete updated[id];
          const value=Object.keys(updated).length?JSON.stringify(updated):null;
          if(value===null)localStorage.removeItem(templateKey);
          else localStorage.setItem(templateKey,value);
          snapshot=value;
          all=updated;
          legacy=legacy.filter(item=>item!==removed);
        }
      } catch {
        status.textContent="Não foi possível alterar os modelos neste navegador. O preenchimento continua disponível nesta janela.";
        return;
      }
      temporaryModels.set(id,next.slice(legacy.length));
      models=next;
      show(index);
      status.textContent=deleted?(persisted?"Modelo excluído deste navegador.":"Modelo temporário excluído."):"Modelo guardado apenas neste atendimento.";
      if(deleted)select.focus();
    }
    function show(index){
      select.replaceChildren(new Option("Modelo inicial","-1"),...models.map((m,i)=>new Option(m.name+(i<legacy.length?" (neste navegador)":" (temporário)"),String(i))));
      select.value=String(index);
      removeModel.disabled=index<0;
      const model=models[index]||{name:"Modelo inicial",sections:defaults};
      name.value=model.name;headings.value=model.sections.join("\n");
      entries.replaceChildren();
      for(const label of model.sections)field(entries,label+" (opcional)","textarea");
    }
    select.onchange=()=>show(Number(select.value));
    function storeModel(create) {
      const sections=[...new Set(headings.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean))];
      if(!sections.length || !name.value.trim()){status.textContent="Informe o nome e ao menos uma seção.";return;}
      const index=create||Number(select.value)<legacy.length?models.length:Number(select.value);
      const next=models.slice();
      next[index]={name:name.value.trim(),sections};
      save(next,index);
    }
    button(el,"Salvar modelo",()=>storeModel(false));
    button(el,"Duplicar",()=>{name.value+=" (cópia)";storeModel(true);});
    button(el,"Criar modelo",()=>{show(-1);name.value="";name.focus();});
    button(el,"Restaurar seções iniciais",()=>{headings.value=defaults.join("\n");storeModel(false);});
    const removeModel=button(el,"Excluir modelo",()=>{
      const index=Number(select.value);
      if(!models[index] || !window.confirm(index<legacy.length?"Excluir o modelo deste navegador e descartar as seções preenchidas?":"Excluir o modelo temporário e descartar as seções preenchidas?"))return;
      save(models.filter((_,i)=>i!==index),-1,true);
    });
    el.append(status,entries);
    button(el,"Acrescentar seções preenchidas",()=>{
      if(!currentModels())return;
      const lines=[...entries.querySelectorAll("textarea")].map((c,i)=>c.value.trim()?headingsForDisplay()[i]+": "+c.value.trim():"").filter(Boolean);
      if(!lines.length){status.textContent="Preencha ao menos uma seção para inserir.";return;}
      out.value+=(out.value?"\n\n":"")+lines.join("\n\n");
      out.dispatchEvent(new Event("input",{bubbles:true}));
      el.close();
    });
    function headingsForDisplay(){return (models[Number(select.value)]?.sections||defaults);}
    show(-1);
  }
  function documentPreview(out) {
    if(!out.value.trim()){toast("Preencha o texto antes de exportar.");return;}
    const text=out.value, el=dialog("Prévia do documento");
    const paper=document.createElement("pre");
    paper.className="clinical-paper";paper.textContent=text;
    el.append(paper);
    const printPage=document.createElement("pre");
    printPage.className="clinical-print";printPage.textContent=text;
    document.body.append(printPage);
    el.addEventListener("close",()=>printPage.remove(),{once:true});
    button(el,"Imprimir / salvar PDF",()=>window.print());
    button(el,"Baixar texto",()=>{
      const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
      const link=document.createElement("a");link.href=url;link.download="evolucao.txt";link.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    });
  }
  function sync(out){
    if(!out.editorHistory)return;
    const id=key();
    if(!histories.has(id))histories.set(id,{past:[],future:[],current:out.value});
    const state=histories.get(id);
    state.current=out.value;
    out.editorHistory.undo.disabled=!state.past.length;
    out.editorHistory.redo.disabled=!state.future.length;
  }
  function mount(out,tools){
    function move(back){
      const state=histories.get(key());
      if(!state)return;
      const from=back?state.past:state.future,to=back?state.future:state.past;
      if(!from.length)return;
      to.push(out.value);out.value=from.pop();out.dataset.manual="true";
      LiveReview.update();collect();out.focus();
    }
    const undo=button(tools,"Desfazer edição",()=>move(true));
    const redo=button(tools,"Refazer edição",()=>move(false));
    out.editorHistory={undo,redo};sync(out);
    function remember(){
      const state=histories.get(key());
      if(!state || state.current===out.value)return;
      state.past.push(state.current);if(state.past.length>80)state.past.shift();
      state.future=[];sync(out);
    }
    out.addEventListener("input",e=>{if(!e.isComposing && out.dataset.composing!=="true")remember();});
    out.addEventListener("compositionend",remember);
    out.addEventListener("keydown",event=>{
      if(event.isComposing || !(event.ctrlKey||event.metaKey) || event.altKey)return;
      const letter=event.key.toLowerCase();
      if(letter!=="z" && letter!=="y")return;
      event.preventDefault();
      move(letter==="z" && !event.shiftKey);
    });
    button(tools,"Modelos",()=>templates(out));
    button(tools,"Imprimir / exportar",()=>documentPreview(out));
  }
  return {mount,sync,clear};
})();
