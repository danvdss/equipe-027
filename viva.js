const Viva = (() => {
  const paths = {
    find:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
    moon:'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z',
    sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
    star:'M12 2l3 6 7 1-5 5 1.2 7L12 18l-6.2 3L7 14 2 9l7-1Z',
    plus:'M12 4v16M4 12h16',next:'M4 12h16m-7-7 7 7-7 7',
    leaf:'M3 20C3 7 9 4 21 3c0 14-7 19-16 15M4 19l10-9',
    check:'M4 13l5 5L20 6',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    file:'M5 3h10l4 4v14H5z M9 10h5M9 14h6M9 17h4',
    pulse:'M2 12h5l3-8 4 16 3-8h5'
  };
  const icon=id=>paths[id]?'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg>':uiIcon(id);
  const brand='<span class="v-brand"><svg viewBox="0 0 44 44" aria-hidden="true"><path fill="#06a69d" d="M3 5h8c11 0 17 7 17 18v17h-6C9 40 3 31 3 21Z"/><path fill="#57dcc1" d="M41 5h-7C22 5 16 14 16 26v14h7c11 0 18-9 18-19Z"/><path fill="#007571" d="M22 9Q14 15 16 39h12Q30 16 22 9"/></svg>Equipe <b>027</b></span>';
  function visual(){
    return '<div class="v-art" aria-hidden="true"><div class="v-orbit"></div><div class="v-orbit inner"></div><div class="v-dots"></div>'+
    '<div class="v-window"><div class="v-winbar">'+brand+'<i></i><i></i><i></i></div><div class="v-mock"><aside>'+['home','file','lab','history'].map(icon).join('')+'</aside><div><b>Evolução geral</b><div class="v-tabs"><b>Formulário</b> Texto</div><div class="v-note"><strong>'+icon('file')+' Registro clínico</strong><i></i><i></i><i></i></div><div class="v-chip">'+icon('check')+' Revisar evolução</div></div></div></div>'+
    '<div class="v-float v-f1"><em>'+icon('lab')+'</em><span>Exames laboratoriais<small>'+icon('find')+' Hemoglobina glicada</small></span></div>'+
    '<div class="v-float v-f2"><em>'+icon('file')+'</em><span>Receituário<small>Duas vias · A4</small></span></div><div class="v-float v-f3">'+icon('pulse')+'</div></div>';
  }
  const themeKey='equipe027.ui.theme';
  try {
    if(localStorage.getItem(themeKey)==='light')document.documentElement.classList.remove('v-night');
  } catch { /* Sem armazenamento, mantenha o tema da página. */ }
  function bindTheme(theme){
    const root=document.documentElement;
    const sync=frame=>frame.contentDocument?.documentElement?.classList.toggle('v-night',root.classList.contains('v-night'));
    const frames=()=>document.querySelectorAll('#rx-frame,#controlados-frame');
    for(const frame of frames()) frame.onload=()=>sync(frame);
    function update(){
      frames().forEach(sync);
      const dark=root.classList.contains('v-night');
      theme.innerHTML=icon(dark?'sun':'moon');
      theme.title=dark?'Usar tema claro':'Usar tema escuro';
      theme.setAttribute('aria-label',theme.title);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#10171e':'#f4f9f9');
    }
    theme.onclick=()=>{
      const dark=root.classList.toggle('v-night');
      update();
      try {
        if(dark)localStorage.removeItem(themeKey);
        else localStorage.setItem(themeKey,'light');
      } catch { /* O tema continua disponível nesta página. */ }
    };
    update();
  }
  const groups=[
    ['Todos',[]],['Atendimento',['general','occupational','renewal']],['Exames e documentos',['lab','rx','controlados']],['Saúde da mulher',['prenatal','cervical','diu','implante']],['Infância',['child']],['Condições crônicas',['has','dm','both']]
  ];
  // Gravuras dos módulos. Geometria local, sem fontes, imagens ou IDs globais.
  function plate(id) {
    const ink='#142b39', paper='#eef8f6', shade='#bbd4da', mint='#61d9bc',
      gold='#ffbf68', sky='#77c4f5', coral='#ff897f', lilac='#bbadff', deep='#345268';
    const path=(d,fill='none',stroke=ink,w=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
    const rect=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
    const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
    const turn=(angle,art,x=52,y=48)=>`<g transform="rotate(${angle} ${x} ${y})">${art}</g>`;
    const move=(art,kind='lift')=>`<g class="part ${kind}">${art}</g>`;
    const lines=path('M32 41h26M32 48h21M32 55h25M32 62h12','none',deep,2.4);
    const page=rect(22,13,50,67,5,shade)+rect(19,10,50,67,5,paper);
    const pen=turn(35,rect(69,9,10,53,3,gold)+path('M69 18h10M69 55h10M69 61l5 12 5-12Z',paper)+path('M74 72v-5M66 34V21h3'));
    const pill=(x,y,angle,c)=>turn(angle,rect(x-9,y-20,18,40,9,paper)+path(`M${x-9} ${y}v-11a9 9 0 0 1 18 0v11Z`,c)+path(`M${x-4} ${y-6}v-4`,'none',paper,2.6),x,y);
    const drop=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r})">`+path('M0 -17Q-14 -1 -14 5a14 14 0 0 0 28 0Q14 -1 0 -17Z',coral)+path('M-8 5q0 5 5 7','none',paper,3)+'</g>';
    const tube=(x,y,c)=>rect(x,y,18,55,9,paper)+rect(x+3,y+24,12,28,6,c)+path(`M${x+3} ${y+30}v-7h12v7`,c,'none')+rect(x-2,y-4,22,12,3,c)+path(`M${x+4} ${y+14}h5m-5 5h3`);
    const blocks=(x,y,c)=>path(`M${x} ${y}l16 -8 16 8v20l-16 8 -16 -8Z`,c)+path(`M${x} ${y}l16 8 16 -8m-16 8v20`)+path(`M${x+16} ${y+8}l16 -8v20l-16 8Z`,'#18284035');
    const heart=path('M52 77 17 43C-2 19 30 0 52 24 75 0 106 20 87 43Z',coral);
    const coil=Array.from({length:7},(_,i)=>path('M47 '+(33+4*i)+'h12','none',ink,1.5)).join('');
    const art={
      general:()=>turn(-9,rect(17,12,57,70,7,mint)+rect(22,17,47,59,3,paper)+rect(32,8,27,13,4,deep)+path('M39 14h12','none',paper)+path('M32 30h18','none','#138675',4)+lines)+move(pen,'write'),
      lab:()=>turn(-13,tube(19,23,sky))+turn(7,tube(43,13,mint))+move(turn(18,tube(65,17,coral)),'tilt')+rect(12,49,80,9,3,shade)+rect(17,58,7,21,1,deep)+rect(80,58,7,21,1,deep)+rect(12,77,80,6,2,sky),
      occupational:()=>blocks(17,52,mint)+blocks(51,52,lilac)+move(blocks(34,22,gold),'lift')+dot(30,66,4,paper)+path('M58 70l4 -7 4 10Z',paper),
      rx:()=>turn(-10,page+path('M30 34V19h6a5 5 0 0 1 0 10h-6m6 0 12 10m-1 -10 -9 10','none',deep,2.7)+lines)+move(pill(76,57,39,gold),'tilt'),
      renewal:()=>turn(-8,rect(14,21,63,57,7,paper)+rect(14,17,63,17,5,sky)+path('M27 12v11m35 -11v11','none',deep,5)+path('M26 45h5m9 0h5m9 0h5M26 56h5m9 0h5M26 67h5','none',deep,4))+dot(73,61,23,mint)+move(path('M60 60a13 13 0 0 1 23 -7l3 5m0 -9v9h-9M86 64a13 13 0 0 1 -23 6l-3 -5m0 9v-9h9','none',ink,3),'spin'),
      controlados:()=>turn(-8,rect(18,22,48,58,10,paper)+rect(21,11,42,15,4,coral)+path('M28 16v5m7 -5v5m7 -5v5m7 -5v5m7 -5v5')+rect(18,39,48,22,1,deep)+path('M35 50h14m-7 -7v14','none',paper,4))+move(pill(78,60,32,coral),'lift'),
      has:()=>path('M45 52Q27 83 61 82T80 57','none',sky,4)+dot(43,38,31,deep)+dot(43,38,26,paper)+path('M24 39a19 19 0 0 1 38 0','none','#24868a',4)+path('M56 24q6 6 6 15','none',coral,4)+move(path('M43 38l9 -14','none',ink,3),'needle')+dot(43,38,4,ink)+turn(-24,rect(70,31,21,36,11,mint)+rect(76,22,9,10,2,shade),81,50),
      dm:()=>turn(-11,rect(39,63,14,22,1,paper)+rect(17,10,58,63,15,sky)+rect(24,18,44,31,5,deep)+path('M29 35h7l5 -10 7 17 5 -10h9','none',mint,2.5)+dot(46,60,6,paper))+move(drop(78,62,1.1),'pulse'),
      both:()=>heart+move(path('M14 42h18l6 -11 10 24 9 -18 5 5h16','none',paper,3.6),'trace')+drop(79,63,1.1),
      prenatal:()=>turn(-8,rect(14,14,68,62,5,paper)+rect(20,20,56,41,3,deep)+path('M26 27Q49 48 70 27L59 53Q49 59 37 53Z',lilac)+path('M23 67h18m5 0h8'))+move(turn(10,path('M76 82 59 65C48 51 66 40 76 54 86 40 103 51 93 65Z',coral),76,64),'pulse'),
      child:()=>turn(-11,rect(19,8,24,72,4,gold)+path('M20 17h11m-11 8h6m-6 8h11m-11 8h6m-6 8h11m-11 8h6m-6 8h11'))+rect(40,68,49,11,5,mint)+rect(44,55,41,12,6,sky)+rect(49,42,31,12,6,coral)+move(dot(64,29,12,gold),'lift'),
      cervical:()=>path('M37 23C92 7 104 74 53 74H35v-9h18C89 65 81 22 42 34Z',sky)+rect(18,72,70,10,4,shade)+rect(15,55,44,6,2,deep)+turn(31,rect(26,7,12,13,2,deep)+rect(22,17,20,28,3,paper)+rect(27,45,10,8,1,mint),32,32)+dot(68,39,12,deep)+move(path('M68 31v16m-8 -8h16','none',paper,3),'spin'),
      diu:()=>turn(9,path('M49 62q-1 14 -12 20m18 -20q1 14 12 20','none',sky,2.5)+move(path('M19 25Q21 10 52 18 84 10 85 25L80 29Q74 20 57 25V65H47V25Q30 20 24 29Z',paper)+rect(46,31,14,30,2,gold)+coil,'tilt')),
      implante:()=>turn(-28,rect(11,24,82,43,8,shade)+rect(11,20,82,43,8,paper)+rect(17,26,70,30,6,mint)+move(rect(23,37,58,8,4,paper),'slide'))
    };
    return art[id] ? `<svg viewBox="0 0 104 94" fill="none" stroke="${ink}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" focusable="false"><ellipse cx="52" cy="83" rx="38" ry="4" fill="#071a2b" opacity=".18" stroke="none"/>${art[id]()}</svg>` : icon(id);
  }
  let visibleCards;
  function mount(enteringDashboard){
    visibleCards?.disconnect();
    visibleCards=null;
    const q=s=>app.querySelector(s), home=page==='home';
    document.body.dataset.view=home?'home':'module';
    q('.logo').innerHTML=brand;
    q('.session>span').textContent='TCR em desenvolvimento';
    q('.session').insertAdjacentHTML('afterbegin','<button id="v-theme"></button>');
    bindTheme(q('#v-theme'));
    if (!home) {
      const title = q('.heading h1');
      const badge = document.createElement('span');
      badge.className = 'v-badge';
      badge.setAttribute('aria-hidden','true');
      badge.innerHTML = plate(page);
      const heading = q('.heading');
      const subtitle = heading.querySelector('.eyebrow');
      const group = groups.find(([,ids]) => ids.includes(page));
      subtitle.textContent = group?.[0] || 'Sessão';
      const links = q('.quick-links');
      heading.insertBefore(links, heading.lastElementChild);
      links.querySelector('summary').insertAdjacentHTML('afterbegin',icon('grid'));
      heading.querySelector('[data-nav=home]').insertAdjacentHTML('afterbegin',icon('home'));
      title.prepend(badge);
      return;
    }
    if(enteringDashboard) q('#workspace-main').classList.add('v-arrive');

    q('.logo').insertAdjacentHTML('afterend','<nav class="v-nav" aria-label="Atalhos do painel"><button aria-current="page" data-jump="start">Início</button><button data-jump="all">Módulos</button><button data-jump="fav">Favoritos</button><button data-nav="history">Histórico</button></nav>');
    const intro=q('.intro');
    intro.className='v-hero';
    intro.innerHTML='<div><div class="v-kicker">TCR em desenvolvimento</div><h1>Seu próximo <br><strong>atendimento.</strong></h1><p>Registre a evolução, consulte exames e prepare documentos para revisão.</p><div class="v-actions"><button class="v-go" data-nav="general">'+icon('plus')+' Criar evolução</button></div></div>'+visual();
    const search=q('.dashboard-search');search.innerHTML=icon('find')+' Buscar módulo <kbd>Ctrl K</kbd>';
    q('.v-actions').append(search);
    intro.setAttribute('role','region');
    intro.setAttribute('aria-label','Área de trabalho');
    const fav=q('.favorite-modules'),heading=q('.module-heading'),cards=q('.cards');
    cards.after(q('.quick-links'));
    heading.before(fav);
    heading.innerHTML='<h2>Módulos de atendimento</h2><span>'+cards.childElementCount+' módulos</span>';
    heading.insertAdjacentHTML('afterend','<div class="v-filters" role="group" aria-label="Filtrar módulos">'+groups.map(([name],i)=>'<button aria-pressed="'+(!i)+'">'+name+'</button>').join('')+'</div>');
    const options=[...q('.v-filters').children];
    const buttons=[...cards.children];
    const order=['general','lab','occupational','rx','renewal','controlados','has','dm','both','prenatal','child','cervical','diu','implante'];
    buttons.sort((a,b)=>order.indexOf(a.dataset.nav)-order.indexOf(b.dataset.nav)).forEach((b,i)=>{b.querySelector('.tile-art').innerHTML=plate(b.dataset.nav);b.style.setProperty('--tile-order',i);b.querySelector('.tile-index').textContent=String(i+1).padStart(2,'0');cards.append(b)});
    // No toque não há hover. Animar uma única vez, só ao chegar à área visível.
    if(enteringDashboard && window.IntersectionObserver &&
       matchMedia('(hover:none) and (prefers-reduced-motion:no-preference) and (forced-colors:none)').matches){
      visibleCards=new IntersectionObserver((entries,observer)=>{
        for(const entry of entries){
          if(entry.intersectionRatio<.55) continue;
          observer.unobserve(entry.target);
          entry.target.classList.add('v-seen');
        }
      },{threshold:.55});
      buttons.forEach(button=>visibleCards.observe(button));
    }
    cards.addEventListener('animationend',e=>{
      if(e.target.classList.contains('part'))e.target.closest('button')?.classList.remove('v-seen');
      if(e.animationName==='v-reveal')e.target.classList.remove('v-filtered');
    });
    options.forEach((b,i)=>b.onclick=()=>{
      options.forEach(o=>o.setAttribute('aria-pressed',o===b));
      const set=groups[i][1];
      buttons.forEach(n=>{
        n.hidden=!!i&&!set.includes(n.dataset.nav);
        n.classList.toggle('v-filtered',!n.hidden);
      });
      const count=i?set.length:buttons.length;
      heading.lastChild.textContent=count+(count===1?' módulo':' módulos');
    });
    heading.lastChild.setAttribute('role','status');
    intro.insertAdjacentHTML('afterend','<div class="v-fast">'+[['general','Evolução geral','Atendimento'],['lab','Exames','Busca rápida'],['rx','Receituário','Impressão e PNG'],['occupational','Terapia Ocupacional','Projeto-TO']].map(([id,name,sub])=>'<button data-nav="'+id+'"><em>'+icon(id)+'</em><span>'+name+'<small>'+sub+'</small></span>'+icon('arrow')+'</button>').join('')+'</div>');
    app.insertAdjacentHTML('beforeend','<nav class="v-dock" aria-label="Acesso rápido"><button data-jump="start">'+icon('home')+'Início</button><button data-jump="search">'+icon('find')+'Buscar</button><button data-nav="lab">'+icon('lab')+'Exames</button><button data-jump="fav">'+icon('star')+'Favoritos</button><button data-nav="history">'+icon('history')+'Histórico</button></nav>');
    app.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
      const id=b.dataset.jump;
      if(id==='search'||(id==='fav'&&!fav.querySelector('[data-fav-nav]'))){search.click();return}
      const target=id==='start'?intro:id==='all'?heading:fav;
      target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start'});
    });
  }
  function formTools() {
    const tools=app.querySelector('.form-tools');
    if (!tools) return;
    const examples={
      general:'Queixa, história',lab:'Coleta, laudo',renewal:'Medicamento',
      has:'Pressão',dm:'Glicemia',both:'Glicemia, pressão',child:'Peso, altura',
      occupational:'Atividade',prenatal:'DUM, retorno',cervical:'Coleta',
      diu:'Inserção',implante:'Consentimento'
    };
    tools.querySelector('#form-search').placeholder=(examples[page] || 'Retorno').split(',')[0];
    tools.querySelector('#section-picker option').textContent='Seções';
    for (const [selector,key] of [['#view-form','grid'],['#view-text','file']]){
      tools.querySelector(selector).insertAdjacentHTML('afterbegin',icon(key));
    }
    // Usar o seletor existente para manter a expansão, o foco e a rolagem.
    const chronic=[['Avaliação rápida','Avaliação'],['Exames solicitados','Exames'],['Retorno','Retorno']];
    const targets={
      general:[['Sinais vitais','Sinais vitais'],['Avaliação','Avaliação'],['Procedimentos e ações realizados','Ações']],
      has:chronic, dm:chronic, both:chronic,
      prenatal:[['Idade gestacional','Gestação'],['Exame físico','Exame físico'],['Exames e Protege','Exames']],
      child:[['Triagens neonatais','Triagens'],['Crescimento','Crescimento'],['Vacinação','Vacinas']],
      renewal:[['Medicamentos solicitados para renovação','Solicitação'],['MUC · medicamentos em uso','MUC'],['Avaliação e decisão médica','Avaliação']],
      cervical:[['História e relato','História'],['Amostra e procedimento','Amostra'],['Orientações e retorno','Retorno']],
      occupational:[['Atividade e desempenho','Atividade'],['Intervenção realizada','Intervenção'],['Perfil ocupacional ampliado','Perfil']],
      diu:[['Exame ginecológico','Exame'],['Registro da inserção','Inserção'],['Orientações e retorno','Retorno']],
      implante:[['Solicitação do implante','Solicitação'],['História menstrual e obstétrica','História'],['Conduta e cadastro da solicitação','Conduta']]
    };
    const picker=tools.querySelector('#section-picker');
    const jumps=document.createElement('div');
    jumps.className='v-jumps';
    jumps.setAttribute('role','group');
    jumps.setAttribute('aria-label','Acesso direto às seções');
    for(const [name,label] of targets[page] || []){
      let option=[...picker.options].find(o=>o.textContent===name);
      if(!option) continue;
      const button=document.createElement('button');
      button.type='button';
      button.textContent=label;
      button.title=name;
      button.setAttribute('aria-controls',option.value);
      if(page==='diu' && name==='Registro da inserção'){
        const insertion=option;
        const planning=[...picker.options].find(o=>o.textContent==='Decisão e planejamento');
        const sync=()=>{
          option=insertion.hidden?planning:insertion;
          button.textContent=insertion.hidden?'Decisão':label;
          button.title=option.textContent;
          button.setAttribute('aria-controls',option.value);
        };
        app.querySelector('#clinical').addEventListener('change',sync);
        sync();
      }
      button.onclick=()=>{
        if(option.hidden) return;
        picker.value=option.value;
        picker.dispatchEvent(new Event('change',{bubbles:true}));
      };
      jumps.append(button);
    }
    if(jumps.childElementCount) tools.append(jumps);
    app.querySelectorAll('#clinical .section-toggle').forEach((button,index)=>{
      const marker=document.createElement('span');
      marker.className='v-number';
      marker.setAttribute('aria-hidden','true');
      marker.dataset.number=String(index+1).padStart(2,'0');
      button.prepend(marker);
    });
    for(const [selector,key] of [['#mobile-generate','file'],['#mobile-review','next']]){
      app.querySelector(selector)?.insertAdjacentHTML('afterbegin',icon(key));
    }
  }
  return {mount,bindTheme,brand,visual,formTools};
})();
