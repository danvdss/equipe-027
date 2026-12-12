/* Gere em pasta externa. Este arquivo nunca altera a aplicação servida. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert');
const root=path.resolve(__dirname,'../../..'),out=path.resolve(process.argv[2]||'Equipe027-Viva.html');
assert(!out.startsWith(root+path.sep),'Escolha um destino externo ao repositório');
const read=n=>fs.readFileSync(path.resolve(root,n),'utf8');
const here=n=>read(path.join(__dirname,n));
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
const font='data:font/woff2;base64,'+fs.readFileSync(path.join(__dirname,'manrope.woff2')).toString('base64');
const tokens=css(here('viva.css').split('body{font-family:')[0].replace('manrope.woff2',font)+'}'+here('quadros.css'));
rx=rx.replace('</head>',()=>tokens+'</head>');
ctl=ctl.replace('</head>',()=>tokens+'</head>');
const to=read('ot-embedded/projeto-to-embedded.js');
let html='<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="referrer" content="no-referrer"><title>Equipe 027 • Demonstração local</title>'+
  ['style.css','design.css','dashboard-cards.css'].map(n=>css(read(n))).join('')+
  css(here('viva.css').replace('manrope.woff2',font))+'</head><body><div id="app"></div><div id="toast" role="status" aria-live="polite"></div>'+
  js('const previewAssets='+JSON.stringify({rx,ctl,to})+';')+js(here('viva.js'));
for(const [,name] of read('index.html').matchAll(/<script src="([^"?]+)/g)){
  if(['supabase.min.js','auth.js'].includes(name))continue;
  let s=read(name);
  if(name==='occupational-portal.js'){
    s=swap(s,'const asset = new URL(url(document.baseURI));','const asset = new URL(URL.createObjectURL(new Blob([previewAssets.to],{type:"text/javascript"})));');
    s=swap(s,'import(asset.href).catch','import(asset.href).finally(()=>URL.revokeObjectURL(asset.href)).catch');
    s=s.replace('if (failedImports) asset.searchParams.set("retry", String(failedImports));','');
  }
  if(name==='app.js'){
    s=s.replace(/function login\(\) \{[^}]*\}/,'function login(){otPortal?.leave(true);Viva.welcome()}')
      .replace(/  occupational: "M12 .*",/,'  occupational: "M3 20C3 7 9 4 21 3c0 14-7 19-16 15M4 19l10-9",')
      .replace(/  child: "M12 .*",/,'  child: "M3 21h18 M6 17V8 M3 10l3-4 3 4 M16 17V4h5v13z M16 8h2 M16 12h2",');
    s=swap(s,'\nlogin();','\nwindow.addEventListener("DOMContentLoaded",()=>{logged=true;render()},{once:true});');
    s=swap(s,'Shortcuts.mount();','Shortcuts.mount(); Viva.mount();');
    s=swap(s,'frame.src = source;','frame.srcdoc = previewAssets.rx;');
    s=swap(s,'src="controlados.html?embedded=1"','');
    s=swap(s,'  syncReceituario();','  if(page==="controlados") document.getElementById("controlados-frame").srcdoc=previewAssets.ctl;\n  syncReceituario();');
    s=swap(s,'<kbd aria-hidden="true">Ctrl K</kbd>','<kbd data-hint="Ctrl K" aria-hidden="true"></kbd>');
    s=s.replaceAll('equipe027.ui.favorites','equipe027.demo.ui.favorites');
  }
  html+=js(s);
}
html+='<!-- '+here('OFL.txt').replaceAll('--','—')+' -->'+'<template id="notices">'+read('THIRD-PARTY-NOTICES.md').replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template></body></html>';
fs.writeFileSync(out,html);
