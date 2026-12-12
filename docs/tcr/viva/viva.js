/* Interface exclusiva da demonstração estática, sem contas e sem rede. */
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
  function welcome(){
    document.body.dataset.view='welcome';
    app.innerHTML='<main class="v-start">'+brand+'<div class="v-hero"><div><div class="v-kicker">Atenção primária à saúde</div><h1>Um espaço para <strong>toda a equipe.</strong></h1><p>Organize evoluções, exames e documentos em um só lugar.</p><button class="v-go" id="explorar">Explorar demonstração '+icon('next')+'</button><p class="v-tip">Ambiente local sem login. Use apenas dados fictícios. Ao fechar a aba, os rascunhos são apagados.</p></div>'+visual()+'</div></main>';
    document.getElementById('explorar').onclick=()=>{logged=true;page='home';render();document.getElementById('workspace-main').focus()};
    window.scrollTo(0,0);
  }
  const groups=[
    ['Todos',[]],['Atendimento',['general','occupational','renewal']],['Exames e documentos',['lab','rx','controlados']],['Saúde da mulher',['prenatal','cervical','diu','implante']],['Infância',['child']],['Condições crônicas',['has','dm','both']]
  ];
  function mount(){
    const q=s=>app.querySelector(s), home=page==='home';
    document.body.dataset.view=home?'home':'module';
    q('.logo').innerHTML=brand;
    q('.session>span').textContent='Demonstração · Dados fictícios';
    q('.session').insertAdjacentHTML('afterbegin','<button id="v-theme"></button>');
    const theme=q('#v-theme');
    function syncFrame(frame){
      frame.contentDocument?.documentElement?.classList.toggle('v-night',document.documentElement.classList.contains('v-night'));
    }
    for(const frame of document.querySelectorAll('#rx-frame,#controlados-frame')){
      frame.onload=()=>syncFrame(frame);
      syncFrame(frame);
    }
    function update(){
      document.querySelectorAll('#rx-frame,#controlados-frame').forEach(syncFrame);
      const dark=document.documentElement.classList.contains('v-night');
      theme.innerHTML=icon(dark?'sun':'moon');
      theme.title=dark?'Usar tema claro':'Usar tema escuro';
      theme.setAttribute('aria-label',theme.title);
    }
    theme.onclick=()=>{document.documentElement.classList.toggle('v-night');update()};
    update();
    q('.top').insertAdjacentHTML('afterend','<div class="v-notice">Demonstração · Use apenas dados fictícios</div>');
    if(!home)return;
    q('.logo').insertAdjacentHTML('afterend','<nav class="v-nav" aria-label="Atalhos do painel"><button aria-current="page" data-jump="start">Início</button><button data-jump="all">Módulos</button><button data-jump="fav">Favoritos</button><button data-nav="history">Histórico</button></nav>');
    const intro=q('.intro');
    intro.className='v-hero';
    intro.innerHTML='<div><div class="v-kicker">Área de trabalho</div><h1>Seu próximo<br><strong>atendimento.</strong></h1><p>Registre a evolução, consulte exames e prepare documentos para revisão.</p><div class="v-actions"><button class="v-go" data-nav="general">'+icon('plus')+' Criar evolução</button></div></div>'+visual();
    const search=q('.dashboard-search');search.innerHTML=icon('find')+' Buscar módulo <kbd>Ctrl K</kbd>';
    q('.v-actions').append(search);
    const fav=q('.favorite-modules'),heading=q('.module-heading'),cards=q('.cards');
    cards.after(q('.quick-links'));
    heading.before(fav);
    heading.innerHTML='<h2>Módulos de atendimento</h2><span>14 módulos</span>';
    heading.insertAdjacentHTML('afterend','<div class="v-filters" role="group" aria-label="Filtrar módulos">'+groups.map(([name],i)=>'<button aria-pressed="'+(!i)+'">'+name+'</button>').join('')+'</div>');
    const options=[...q('.v-filters').children];
    const buttons=[...cards.children];
    const order=['general','lab','occupational','rx','renewal','controlados','has','dm','both','prenatal','child','cervical','diu','implante'];
    buttons.sort((a,b)=>order.indexOf(a.dataset.nav)-order.indexOf(b.dataset.nav)).forEach((b,i)=>{b.style.setProperty('--tile-order',i);cards.append(b)});
    options.forEach((b,i)=>b.onclick=()=>{
      options.forEach(o=>o.setAttribute('aria-pressed',o===b));
      const set=groups[i][1];
      buttons.forEach(n=>n.hidden=!!i&&!set.includes(n.dataset.nav));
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
  return {mount,welcome};
})();
