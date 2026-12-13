/* Gere em pasta externa. Este arquivo nunca altera a aplicação servida. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert');
const root=path.resolve(__dirname,'../../..'),out=path.resolve(process.argv[2]||'Equipe027-Viva.html');
assert(!out.startsWith(root+path.sep),'Escolha um destino externo ao repositório');
const read=n=>fs.readFileSync(path.resolve(root,n),'utf8');

const js=s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>';
const css=s=>'<style>'+s.replace(/@import url\("theme.css[^"]*"\) screen;/g,()=>read('theme.css'))+'</style>';
function swap(s,a,b){assert(s.includes(a),a);return s.replace(a,()=>b)}
let rx=read('receituario.html')
.replace(/<link rel="stylesheet" href="rx-workflow[^>]+>/,()=>css(read('rx-workflow.css')))
.replace(/<script src="(.*?)\??(?:\?v=[^"]*)?"[^>]*><\/script>/g,(_,n)=>js(read(n.split('?')[0]).replace('location.origin,','location.origin === "null" ? "*" : location.origin,')));
let ctl=read('controlados.html').replace(/<link href="controlados.css[^>]+>/,()=>css(read('controlados.css')))
.replace(/<script src="controlados.js[^>]+><\/script>/,()=>js(read('controlados.js')
.replace('new URLSearchParams(location.search).get("embedded")==="1"','true')
.replace('await fetch("controlados-dados.json",{cache:"no-store"})',()=> 'new Response('+JSON.stringify(read('controlados-dados.json'))+')')));
const font='data:font/woff2;base64,'+fs.readFileSync(path.join(root,'manrope.woff2')).toString('base64');
const palette=css(read('viva-tokens.css').replace('manrope.woff2',font));
const frames=source=>source.replace(/<link rel="stylesheet" href="viva-tokens[^>]+>/,()=>palette)
  .replace(/<link rel="stylesheet" href="quadros[^>]+>/,()=>css(read('quadros.css')));
rx=frames(rx);
ctl=frames(ctl);
// Somente a apresentação estática da entrada. Não importar o cliente nem os handlers de acesso.
const intro=read('auth.js').match(/<main class="login modern-login">[\s\S]*?(?=<section class="login-access")/)[0];
const demoLogin= `function login() {
  otPortal?.leave(true);
  const viva=Viva;
  document.body.dataset.view='access';
  app.innerHTML=\`${intro}
    <section class="login-access">
      <div class="login-card">
        <h1>Acesse sua conta</h1>
        <p class="muted">Prévia local. Use apenas dados fictícios.</p>
        <label>Usuário<input disabled value="Demonstração"></label>
        <label>Senha<input disabled value="••••••••"></label>
        <button type="button" class="primary" id="demo-open">Explorar demonstração</button>
        <p class="login-note">Esta prévia não recebe credenciais. Recuperação de acesso e autenticação estão disponíveis apenas no sistema conectado.</p>
      </div>
    </section></div></div></main>\`;
  Viva.bindTheme(document.getElementById("v-theme"));
  document.getElementById('demo-open').onclick=()=>{
    logged=true;page='home';render();window.scrollTo(0,0);
    document.getElementById('workspace-main').focus({preventScroll:true});
  };
}`;
const to=read('ot-embedded/projeto-to-embedded.js');
let html='<!doctype html><html lang="pt-BR" class="v-night"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="referrer" content="no-referrer"><title>Equipe 027 • Demonstração local</title>'+
  ['style.css','design.css','dashboard-cards.css'].map(n=>css(read(n))).join('')+
  palette+css(read('viva.css'))+'</head><body><div id="app"></div><div id="toast" role="status" aria-live="polite"></div>'+
  js('const previewAssets='+JSON.stringify({rx,ctl,to})+';');
for(const [,name] of read('index.html').matchAll(/<script src="([^"?]+)/g)){
  if(['supabase.min.js','auth.js'].includes(name))continue;
  if(name==='growth.js') html+=js(read('growth-data.js'));
  let s=read(name);
  if(name==='viva.js') s=s.replaceAll('TCR em desenvolvimento','Demonstração · Dados fictícios');
  if(name==='occupational-portal.js'){
    s=swap(s,'const asset = new URL(url(document.baseURI));','const asset = new URL(URL.createObjectURL(new Blob([previewAssets.to],{type:"text/javascript"})));');
    s=swap(s,'import(asset.href).catch','import(asset.href).finally(()=>URL.revokeObjectURL(asset.href)).catch');
    s=s.replace('if (failedImports) asset.searchParams.set("retry", String(failedImports));','');
  }
  if(name==='app.js'){
    s=s.replace(/function login\(\) \{[^}]*\}/,()=>demoLogin);
    s=swap(s,'frame.src = source;','frame.srcdoc = previewAssets.rx;');
    s=swap(s,'src="controlados.html?embedded=1&v=interno"','');
    s=swap(s,'  syncReceituario();','  if(page==="controlados") document.getElementById("controlados-frame").srcdoc=previewAssets.ctl;\n  syncReceituario();');
    s=s.replaceAll('equipe027.ui.favorites','equipe027.demo.ui.favorites');
  }
  html+=js(s);
}
html+='<!-- '+read('MANROPE-OFL.txt').replaceAll('--','—')+' -->'+'<template id="notices">'+read('THIRD-PARTY-NOTICES.md').replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template></body></html>';
assert(!html.includes('supabase.co/functions/') && !html.includes('createClient('));
fs.writeFileSync(out,html);
