/* Documentary renewal workflow. No drug/dose recommendations or stock promises. */
const Renewal = (() => {
  const requested = ['Glifage XR','Sinvastatina','Rosuvastatina','Insulina','Insulina NPH','Clonazepam','Sertralina','Escitalopram','Risperidona','Amitriptilina'];
  const municipal = ['Losartana potássica','Ácido fólico','Pregabalina'];
  const keys = ['name','strength','strengthUnit','dose','doseUnit','frequency','route','schedule','result','newRegimen','useType'];
  const val = (d,k) => String(d[k] || '').trim();
  const select = (name,label,options) => `<label>${label}<select name="${name}"><option value="">Não informado</option>${options.map(x=>`<option>${esc(x)}</option>`).join('')}</select></label>`;
  const input = (name,label,extra='') => `<label>${label}<input name="${name}" autocomplete="off" ${extra}></label>`;
  const groups = ['req','muc'];
  function ids(d,group) {
    return [...new Set(Object.keys(d||{}).map(k=>k.match(new RegExp('^'+group+'_(\\d+)_'))?.[1]).filter(Boolean))].map(Number).sort((a,b)=>a-b);
  }
  function row(group,id) {
    const p=`${group}_${id}_`;
    return `<fieldset class="medicine-row" data-med-group="${group}" data-med-id="${id}"><legend>${group==='req'?'Solicitação':'MUC'} · medicamento ${id}</legend><div class="fields two">${input(p+'name','Medicamento / tipo de insulina','list="renewal-drugs" placeholder="Selecione ou digite o nome"')}${select(p+'useType','Tipo de uso',['Contínuo','Não contínuo'])}${input(p+'strength','Concentração / apresentação','placeholder="Conforme receita ou embalagem"')}${select(p+'strengthUnit','Unidade da concentração',['mg','mcg','mg/mL','mcg/mL','UI/mL','%','g'])}${input(p+'dose','Quantidade','inputmode="decimal" placeholder="Quantidade prescrita"')}${select(p+'doseUnit','Unidade da quantidade',['mcg','mL','UI','comprimido(s)','cápsula(s)','gota(s)','dose(s)'])}${input(p+'frequency','Frequência','list="renewal-frequency" placeholder="Vezes ao dia ou intervalo"')}${input(p+'route','Via de administração','list="renewal-routes"')}${input(p+'schedule','Horários / esquema / observações','placeholder="Ex.: doses diferentes por horário, conforme receita"')}</div>${group==='req'?`<div class="fields two section-extra">${select(p+'result','Resultado da solicitação',['Renovado sem alteração','Renovado com alteração','Não renovado','Aguardando avaliação'])}<label>Nova prescrição / motivo / encaminhamento<textarea name="${p}newRegimen" rows="2" placeholder="Se houve alteração, transcreva o esquema completo renovado"></textarea></label></div>`:''}<button type="button" data-med-reuse="${group==='req'?'muc':'req'}">${group==='req'?'Copiar para MUC e conferir':'Solicitar renovação deste medicamento'}</button><button type="button" class="remove-medicine" aria-label="Remover medicamento ${id} (${group==='req'?'solicitação':'MUC'})">Remover medicamento</button></fieldset>`;
  }
  function groupForm(group,title) {
    const existing=ids(drafts.renewal||{},group);
    return section(title,`<p class="privacy">${group==='req'?'Registre o medicamento e o esquema cuja renovação foi solicitada.':'Registre separadamente os medicamentos em uso (MUC), conforme informação obtida no atendimento.'} Concentração e quantidade são campos diferentes. Nenhuma dose é sugerida.</p><div class="medicine-shortcuts" role="group" aria-label="Atalhos ${title}">${requested.slice(0,4).map(n=>`<button type="button" data-med-add="${group}" data-drug="${esc(n)}">+ ${esc(n)}</button>`).join('')}</div><details class="section-extra"><summary>Buscar outros medicamentos</summary><label>Filtrar nomes<input type="search" data-drug-filter placeholder="Digite parte do nome" autocomplete="off"></label><p class="privacy">Nomes encontrados em registros públicos municipais: não confirmam estoque atual na UBS Dr. Davi Marcos de Lima. Os atalhos acima foram solicitados pela equipe.</p><div class="medicine-shortcuts">${[...new Set([...requested.slice(4),...municipal])].map(n=>`<button type="button" data-med-add="${group}" data-drug="${esc(n)}">+ ${esc(n)}</button>`).join('')}</div><a href="https://saude.lagarto.se.gov.br/lista-de-medicamentos" target="_blank" rel="noopener noreferrer">Consultar lista municipal ↗</a></details><div id="med-${group}">${(existing.length?existing:[1]).map(id=>row(group,id)).join('')}</div><button type="button" data-med-add="${group}">+ Outro medicamento</button>`);
  }
  function form() {
    return `<div class="workspace"><form id="clinical">${groupForm('req','Medicamentos solicitados para renovação')}${groupForm('muc','MUC · medicamentos em uso')}${section('Avaliação e decisão médica',`<div class="fields two">${select('medicalRequested','Avaliação médica solicitada',['Sim','Não'])}${select('medicalDone','Avaliação médica realizada',['Sim','Não'])}${select('renewDoctorTeam','Médico solicitado',['Médico da equipe','Médico de outra equipe por ausência do médico da equipe'])}${input('renewPhysician','Médico responsável / registro')}${input('prescriptionDate','Data da prescrição renovada','type="date"')}</div><p class="privacy">Marque o resultado de cada medicamento. A solicitação, a avaliação e a renovação não são confirmadas automaticamente.</p><button type="button" id="renew-all">Marcar todos os solicitados como renovados sem alteração</button><label class="section-extra">Registro da avaliação / conduta médica<textarea name="renewAssessment" rows="3"></textarea></label>`)}${section('Informações do atendimento',`<div class="fields two">${input('renewReason','Motivo da renovação / contexto')}${input('renewComplaints','Queixas relatadas')}${input('renewAllergies','Alergias informadas')}${select('renewSource','Fonte das informações sobre medicamentos',['Relato do paciente','Relato do acompanhante','Receita apresentada','Receita e relato conferidos'])}</div><label class="section-extra">Outras informações relevantes<textarea name="renewOther" rows="2"></textarea></label>`)}${section('Orientações e retorno',`${chips('renewGuides',['Uso conforme prescrição médica','Conferência da receita e das doses','Não alterar ou interromper medicamentos por conta própria','Seguimento com a equipe de referência','Como acompanhar o pedido de renovação','Apresentação da receita anterior e da lista de medicamentos em uso'])}<label class="section-extra">Outras orientações realizadas<textarea name="renewGuidance" rows="2"></textarea></label><label class="section-extra">Plano de acompanhamento pactuado<textarea name="renewCarePlan" rows="2"></textarea></label><div class="fields two section-extra">${select('followStatus','Retorno',['Orientado','Agendado'])}${input('followDate','Data do retorno','type="date"')}${input('followDetails','Finalidade / horário / local')}</div>`)}</form>${outputPanel()}<datalist id="renewal-drugs">${[...requested,...municipal].map(n=>`<option value="${esc(n)}">`).join('')}</datalist><datalist id="renewal-frequency">${['À noite','Pela manhã','À tarde','Ao deitar','1 vez ao dia','2 vezes ao dia','3 vezes ao dia','4 vezes ao dia','A cada 12 horas','A cada 8 horas','A cada 6 horas','Conforme esquema descrito'].map(n=>`<option value="${n}">`).join('')}</datalist><datalist id="renewal-routes"><option value="Oral"><option value="Subcutânea"><option value="Inalatória"><option value="Tópica"><option value="Intramuscular"></datalist></div>`;
  }
  function mount() {
    const f=document.querySelector('#clinical');
    f.querySelectorAll('[data-drug-filter]').forEach(input=>input.addEventListener('input',()=>{const term=input.value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();input.closest('details').querySelectorAll('[data-drug]').forEach(b=>{b.hidden=!b.dataset.drug.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(term);});}));
    function bind(el) {
      el.querySelector('[data-med-reuse]').onclick=()=>{
        const source=el.dataset.medGroup+'_'+el.dataset.medId+'_', targetGroup=el.querySelector('[data-med-reuse]').dataset.medReuse;
        const values=Object.fromEntries(keys.filter(k=>!['result','newRegimen'].includes(k)).map(k=>[k,el.querySelector(`[name="${source+k}"]`)?.value||'']));
        if(!values.name.trim())return toast('Informe o medicamento antes de copiar.');
        const list=f.querySelector('#med-'+targetGroup), existing=[...list.children];
        const duplicate=existing.find(row=>Object.entries(values).every(([k,v])=>row.querySelector(`[name="${targetGroup}_${row.dataset.medId}_${k}"]`)?.value===v));
        let target=duplicate||existing.find(row=>![...row.querySelectorAll('input,select,textarea')].some(x=>x.value.trim()));
        if(!target){const id=Math.max(0,...existing.map(x=>+x.dataset.medId))+1;list.insertAdjacentHTML('beforeend',row(targetGroup,id));target=list.lastElementChild;bind(target);}
        if(!duplicate)for(const [k,v]of Object.entries(values))target.querySelector(`[name="${targetGroup}_${target.dataset.medId}_${k}"]`).value=v;
        const section=target.closest('section');section.querySelector('.section-body')?.removeAttribute('hidden');section.querySelector('.section-toggle')?.setAttribute('aria-expanded','true');
        target.querySelector('input').focus();target.scrollIntoView({block:'nearest'});Flow.changed();toast(duplicate?'Este medicamento já está registrado. Confira os dados.':'Dados copiados. Confira o esquema; nenhuma renovação foi confirmada.');
      };

      el.querySelector('.remove-medicine').onclick=async()=>{
        const filled=[...el.querySelectorAll('input,select,textarea')].some(x=>x.value.trim());
        if(filled && await Flow.dialog('Remover medicamento?','Os campos deste medicamento serão removidos do registro atual.',[['cancel','Cancelar'],['remove','Remover']])!=='remove')return;
        const next=el.nextElementSibling||el.previousElementSibling;el.remove();(next?.querySelector("input")||f.querySelector("[data-med-add]")).focus();Flow.changed();
      };
    }
    f.querySelectorAll('.medicine-row').forEach(bind);
    f.querySelectorAll('[data-med-add]').forEach(b=>b.onclick=()=>{
      const group=b.dataset.medAdd, list=f.querySelector('#med-'+group);
      const empty=[...list.querySelectorAll('.medicine-row')].find(el=>![...el.querySelectorAll('input,select,textarea')].some(x=>x.value.trim()));
      let el=empty;
      if(!el){const id=Math.max(0,...[...list.children].map(x=>Number(x.dataset.medId)))+1;list.insertAdjacentHTML('beforeend',row(group,id));el=list.lastElementChild;bind(el);}
      const name=el.querySelector('input');name.value=b.dataset.drug||'';name.focus();el.scrollIntoView({block:'nearest'});Flow.changed();
    });
    f.querySelector('#renew-all').onclick=async()=>{
      if(f.elements.medicalRequested.value!=='Sim'||f.elements.medicalDone.value!=='Sim')return toast('Confirme a solicitação e a avaliação médica realizada.');
      const pending=[...f.querySelectorAll('[data-med-group="req"]')].filter(el=>el.querySelector('[name$="_name"]').value.trim()&&!el.querySelector('[name$="_result"]').value);
      if(!pending.length)return toast('Nenhum medicamento sem decisão. As decisões existentes foram preservadas.');
      const names=pending.map(el=>el.querySelector('[name$="_name"]').value).join(', ');
      if(await Flow.dialog('Confirmar renovação em lote?',`Marcar ${pending.length} medicamento(s) sem decisão como renovados sem alteração: ${names}. Decisões já registradas serão preservadas.`,[['cancel','Cancelar'],['apply','Confirmar estes medicamentos']])!=='apply')return;
      if(!f.isConnected)return;
      pending.filter(el=>el.isConnected&&!el.querySelector('[name$="_result"]').value).forEach(el=>el.querySelector('[name$="_result"]').value='Renovado sem alteração');Flow.changed();
    };
  }
  function rows(d,group) {
    return ids(d,group).map(id=>({id,prefix:`${group}_${id}_`,...Object.fromEntries(keys.map(k=>[k,val(d,`${group}_${id}_${k}`)]))})).filter(r=>keys.some(k=>r[k]));
  }
  function describe(r) {
    const units={'comprimido(s)':'cp','cápsula(s)':'cápsula(s)','gota(s)':'gota(s)'};
    const medicine=[r.name,r.strength ? r.strength+(r.strengthUnit?' '+r.strengthUnit:'') : ''].filter(Boolean).join(' ');
    const dose=r.dose ? r.dose+' '+(units[r.doseUnit]||r.doseUnit||'') : '';
    const frequency=r.frequency ? r.frequency.charAt(0).toLowerCase()+r.frequency.slice(1) : '';
    const timing=/^(à noite|pela manhã|à tarde|ao deitar)$/i.test(frequency);
    const regimen=timing ? [dose,frequency].filter(Boolean).join(' ') : [dose,frequency].filter(Boolean).join(', ');
    return [medicine,regimen,r.route?'via '+r.route.toLowerCase():'',r.schedule].filter(Boolean).join(', ');
  }
  function rowIssue(r,d) {
      if(!r.name)return [r.prefix+'name','Informe o nome do medicamento nesta linha.'];
      if(r.strengthUnit&&!r.strength)return [r.prefix+'strength','Informe a concentração ou retire sua unidade.'];
      if(Boolean(r.dose)!==Boolean(r.doseUnit))return [r.prefix+(r.dose?'doseUnit':'dose'),'Informe a quantidade e sua unidade.'];
      if(r.dose && (!/^\d+(?:[.,]\d+)?$/.test(r.dose)||Number(r.dose.replace(',','.'))<=0))return [r.prefix+'dose','Informe uma quantidade maior que zero.'];
      if(r.name.toLowerCase()==='insulina')return [r.prefix+'name','Especifique o tipo de insulina conforme a receita.'];
      if(r.result?.startsWith('Renovado') && (d.medicalRequested!=='Sim'||d.medicalDone!=='Sim'))return ['medicalDone','Confirme a solicitação e a realização da avaliação médica antes de registrar a renovação.'];
      if(r.result==='Renovado sem alteração' && (!r.strength || !r.dose || !r.frequency))return [r.prefix+(!r.strength?'strength':!r.dose?'dose':'frequency'),'Complete concentração, quantidade e frequência conforme a prescrição renovada.'];
      if(r.result==='Renovado com alteração'&&!r.newRegimen)return [r.prefix+'newRegimen','Transcreva a prescrição renovada com a alteração realizada.'];
      return null;
  }
  function compose(d, partial = false) {
    const req=rows(d,'req'),muc=rows(d,'muc');
    if(!partial) {
    if(!req.length)Care.error('req_1_name','Informe ao menos um medicamento solicitado para renovação.');
    for(const r of [...req,...muc]) {
      const issue=rowIssue(r,d);
      if(issue)Care.error(...issue);
    }
    if(d.prescriptionDate && !req.some(r=>r.result.startsWith('Renovado')))Care.error('prescriptionDate','Registre quais medicamentos foram renovados antes de informar a data da prescrição renovada.');
    if(d.prescriptionDate && d.recordDate && d.prescriptionDate>d.recordDate)Care.error('prescriptionDate','A prescrição renovada não pode ter data posterior ao atendimento registrado.');
    }
    // Decisions are recorded individually, preserving different regimens.
    const requestedText=req.map(r=>describe(r)+(r.useType==='Contínuo'?' (de uso contínuo)':r.useType==='Não contínuo'?' (de uso não contínuo)':''));
    const p=[Care.locationOpening(d)+' para solicitar renovação de receituário.'];
    if(req.length)p.push(sentence('Medicamentos solicitados: '+requestedText.join('; '))); 
    if(d.renewReason)p.push(sentence('Motivo informado: '+d.renewReason));
    if(muc.length)p.push(sentence('MUC: '+muc.map(describe).join('; ')));
    if(d.renewSource)p.push(sentence('Fonte das informações: '+d.renewSource.toLowerCase()));
    if(d.renewComplaints)p.push(sentence('Queixas relatadas: '+d.renewComplaints));
    if(d.renewAllergies)p.push(sentence('Alergias informadas: '+d.renewAllergies));
    if(d.renewOther)p.push(sentence(d.renewOther));
    const requests=[],medical=[],guidance=[],followup=[],record=[];
    if(d.medicalRequested==="Não")requests.push("Avaliação médica não solicitada neste atendimento");
    if(d.medicalRequested==="Sim")requests.push(d.renewDoctorTeam==="Médico da equipe"?"Solicitada avaliação do médico da equipe":d.renewDoctorTeam==="Médico de outra equipe por ausência do médico da equipe"?"Solicitada avaliação de médico de outra equipe devido à ausência do médico da equipe":"Solicitada avaliação médica");
    const confirmed=d.medicalDone==="Sim"&&d.medicalRequested==="Sim";
    if(d.medicalDone==="Sim")medical.push("Avaliação médica realizada"+(d.renewPhysician?" por "+d.renewPhysician:""));
    if(d.medicalDone==="Não")medical.push(d.medicalRequested==="Sim"?"Avaliação médica ainda não realizada":"Avaliação médica não realizada");
    if(d.renewAssessment)medical.push("Registro informado da avaliação/conduta médica: "+d.renewAssessment);
    for(const r of req){
      const name=req.filter(x=>x.name===r.name).length>1?describe(r):r.name||"Medicamento não identificado";
      if(r.result.startsWith("Renovado")){
        const incomplete=rowIssue(r,d);
        if(!confirmed||incomplete)medical.push("Resultado de renovação assinalado para "+name+" ("+r.result.toLowerCase()+"); "+(!confirmed?(d.medicalDone==="Sim"?"Solicitação da avaliação médica não confirmada ou divergente neste registro":"Realização da avaliação médica não confirmada neste registro"):"esquema da prescrição incompleto; conferir antes de confirmar a renovação")+(r.newRegimen?": "+r.newRegimen:""));
        else if(r.result==="Renovado sem alteração")medical.push("Prescrição renovada sem alteração do esquema informado: "+describe(r)+(r.newRegimen?"; "+r.newRegimen:""));
        else medical.push("Renovada a prescrição de "+name+" com alteração: "+r.newRegimen);
      }else if(r.result==="Não renovado")medical.push("Não realizada renovação de "+name+(r.newRegimen?": "+r.newRegimen:""));
      else if(r.result==="Aguardando avaliação")requests.push("Solicitação de "+name+" aguardando avaliação médica"+(r.newRegimen?": "+r.newRegimen:""));
      else if(r.newRegimen)record.push("Anotação sobre "+name+" (resultado não informado): "+r.newRegimen);
    }
    const validDate=parseRecordDate(d.prescriptionDate)&&(!d.recordDate||
      (parseRecordDate(d.recordDate)&&d.prescriptionDate<=d.recordDate));
    if(d.prescriptionDate)medical.push((validDate&&confirmed&&req.some(r=>r.result.startsWith("Renovado")&&!rowIssue(r,d))?"Data da prescrição renovada: ":"Data informada para prescrição (a conferir): ")+d.prescriptionDate.split("-").reverse().join("/"));
    const guides=d["c:renewGuides"]||[];
    if(guides.length)guidance.push("Realizadas orientações sobre "+guides.map(x=>x.charAt(0).toLowerCase()+x.slice(1)).join("; "));
    if(d.renewGuidance)guidance.push(d.renewGuidance);
    if(d.renewCarePlan)followup.push("Plano pactuado: "+d.renewCarePlan);
    p.push(...Care.conductBlocks({requests,medical,guidance,followup,record}));
    return p.join('\n\n');
  }
  return {form,mount,compose,rows,describe};
})();

