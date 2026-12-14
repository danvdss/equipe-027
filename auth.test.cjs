const {test}=require('node:test');
const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const fs=require('node:fs');
const vm=require('node:vm');
const tick=()=>new Promise(r=>setTimeout(r,0));
async function setup(t,overrides={},hash='') {
 const d=new JSDOM('<div id="app"></div>',{url:'https://example.test/'+hash,runScripts:'outside-only'});
 const w=d.window;const calls=[];let callback;
 const auth={
  onAuthStateChange(fn){callback=fn;},getSession:async()=>({data:{session:null},error:null}),
  setSession:async data=>{calls.push(['session',data]);return {error:null};},
  getUser:async()=>({data:{user:{id:'test-user',email_confirmed_at:'2026-01-01'}},error:null}),
  resetPasswordForEmail:async()=>({error:null}),updateUser:async()=>({error:null}),
  signOut:async()=>({error:null}),stopAutoRefresh(){},...overrides
 };
 w.fetch=async(url,options)=>{calls.push(['login-request',JSON.parse(options.body)]);return {ok:true,status:200,json:async()=>({access_token:'synthetic-access',refresh_token:'synthetic-refresh'})};};
 w.supabase={createClient:(url,key,options)=>{calls.push(['options',options]);return {auth};}};
 vm.runInContext('let logged=false,drafts={},history=[],extraCount=0,page="home";const app=document.querySelector("#app");const Flow={reset(){}};function destroyReceituario(){};function render(){app.textContent="Workspace";}',d.getInternalVMContext());
 vm.runInContext(fs.readFileSync('auth.js','utf8'),d.getInternalVMContext());
 const run=s=>vm.runInContext(s,d.getInternalVMContext());
 await run('Access.start()');t.after(()=>w.close());
 const fill=(name,val)=>w.document.querySelector(`[name="${name}"]`).value=val;
 const submit=async()=>{w.document.querySelector('form').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await tick();};
 return {w,run,fill,submit,calls,auth,event:name=>callback(name)};
}
test('auth uses ephemeral sessions and rejects invalid credentials without opening workspace',async t=>{
 const s=await setup(t,{setSession:async()=>({error:{status:400}})});
 assert.equal(s.calls[0][1].auth.persistSession,false);
 s.fill('username','test-user');s.fill('password','synthetic-password');await s.submit();
 assert.equal(s.run('logged'),false);assert.match(s.w.document.querySelector('#error').textContent,/Não foi possível entrar/);
 assert.equal(s.w.document.querySelector('[name=password]').value,'');
 assert.equal(s.w.localStorage.length,0);
});
test('login requires server user validation and confirmed email',async t=>{
 const s=await setup(t,{getUser:async()=>({data:{user:null},error:{status:401}})});
 s.fill('username','test-user');s.fill('password','synthetic-password');await s.submit();
 assert.equal(s.run('logged'),false);
 s.auth.getUser=async()=>({data:{user:{id:'user'}},error:null});await s.submit();assert.equal(s.run('logged'),false);
 s.auth.getUser=async()=>({data:{user:{id:'user',email_confirmed_at:'2026-01-01'}},error:null});await s.submit();
 assert.equal(s.run('logged'),true);
 s.run('drafts={general:{name:"synthetic"}};history=["synthetic"]');s.event('SIGNED_OUT');
 assert.equal(s.run('logged'),false);assert.equal(s.run('Object.keys(drafts).length'),0);assert.equal(s.run('history.length'),0);
});
test('recovery preserves account privacy and handles service errors',async t=>{
 const s=await setup(t);s.w.document.querySelector('#access-secondary').click();s.fill('email','test@example.test');await s.submit();
 assert.match(s.w.document.querySelector('#error').textContent,/Se houver uma conta/);
 s.auth.resetPasswordForEmail=async()=>({error:{status:429}});await s.submit();assert.match(s.w.document.querySelector('#error').textContent,/Muitas tentativas/);
});
test('invite requires valid session; passwords must match and saving signs out',async t=>{
 let updates=0,outs=0;
 const s=await setup(t,{getSession:async()=>({data:{session:{user:{id:'user'}}},error:null}),updateUser:async()=>{updates++;return {error:null};},signOut:async()=>{outs++;return {error:null};}},'#type=invite&access_token=synthetic');
 assert.equal(s.w.location.hash,'');s.fill('password','synthetic-password');s.fill('confirmation','different');await s.submit();assert.equal(updates,0);
 s.fill('confirmation','synthetic-password');await s.submit();assert.equal(updates,1);assert.equal(outs,1);assert.equal(s.run('logged'),false);assert.match(s.w.document.querySelector('#error').textContent,/Senha salva/);
});
test('expired callback never opens password form or workspace',async t=>{
 const s=await setup(t,{},'#error=access_denied&error_code=otp_expired');assert.equal(s.w.location.hash,'');assert.equal(s.w.document.querySelector('[name=confirmation]'),null);assert.equal(s.run('logged'),false);assert.match(s.w.document.querySelector('#error').textContent,/novo link/);
});
test('logout erases clinical drafts even when remote revocation fails',async t=>{
 const s=await setup(t,{signOut:async()=>({error:{status:500}})});s.run('logged=true;drafts={general:{value:"synthetic"}};history=["synthetic"]');await s.run('Access.signOut()');assert.equal(s.run('logged'),false);assert.equal(s.run('history.length'),0);assert.equal(s.run('Object.keys(drafts).length'),0);assert.match(s.w.document.querySelector('#error').textContent,/feche esta aba/);
});

test('callback tokens are removed even when the SDK fails during initialization', async t => {
 const s=await setup(t,{getSession:async()=>{throw new Error('offline');}},'#type=recovery&access_token=synthetic&refresh_token=synthetic');
 assert.equal(s.w.location.hash,'');
 assert.equal(s.run('logged'),false);
});

test('remote sign-out unmounts embedded TO before login HTML replaces the shell', async t => {
 const s=await setup(t);
 const changes=[];
 const app=s.w.document.querySelector('#app');
 app.innerHTML='<section id="embedded-private">Temporary clinical text in memory</section>';
 s.w.OccupationalPortal={leave(force){
   changes.push({force,oldDomPresent:!!app.querySelector('#embedded-private')});
   return true;
 }};
 s.run('logged=true;drafts={occupational:{note:"synthetic"}}');
 s.event('SIGNED_OUT');
 assert.ok(changes.length>=1);
 assert.deepEqual(changes[0],{force:true,oldDomPresent:true});
 assert.equal(s.run('logged'),false);
 assert.equal(s.run('Object.keys(drafts).length'),0);
 assert.equal(app.querySelector('#embedded-private'),null);
 assert.ok(app.querySelector('#login'));
});

test('explicit logout cleans embedded React even if server session revocation fails',async t=>{
 const s=await setup(t,{signOut:async()=>({error:{status:500}})});
 let calls=0;
 s.w.OccupationalPortal={leave(force){assert.equal(force,true);calls++;return true;}};
 s.run('logged=true;drafts={occupational:{note:"synthetic"}}');
 await s.run('Access.signOut()');
 assert.ok(calls>=1);
 assert.equal(s.run('logged'),false);
 assert.equal(s.run('Object.keys(drafts).length'),0);
});

test('rendering an auth screen also prevents a pending portal mount from reappearing', async t=>{
 const s=await setup(t);
 let cleanup=0;
 s.w.OccupationalPortal={leave(force){assert.equal(force,true);cleanup++;return true;}};
 s.run('Access.screen("login","Sessão de teste expirada.")');
 assert.equal(cleanup,1);
 assert.match(s.w.document.querySelector('#error').textContent,/expirada/);
});

test('login feedback distinguishes progress, private recovery success, failure and logout warning', async t => {
 const s=await setup(t);
 const notice=()=>s.w.document.querySelector('#error');
 assert.equal(notice().dataset.state,undefined);
 s.w.document.querySelector('#access-secondary').click();
 s.fill('email','synthetic@example.test');
 let release;
 s.auth.resetPasswordForEmail=()=>new Promise(resolve=>{release=resolve});
 const done=s.submit();
 assert.equal(notice().dataset.state,'loading');
 assert.match(notice().textContent,/Processando/);
 assert.equal(s.w.document.querySelector('button[type=submit]').disabled,true);
 release({error:null});await done;
 assert.equal(notice().dataset.state,'success');
 assert.match(notice().textContent,/Se houver uma conta/);
 s.auth.resetPasswordForEmail=async()=>({error:{status:429}});
 await s.submit();
 assert.equal(notice().dataset.state,'error');
 s.auth.signOut=async()=>({error:{status:503}});
 await s.run('Access.signOut()');
 assert.equal(notice().dataset.state,'warning');
 assert.match(notice().textContent,/feche esta aba/);
 assert.equal(notice().getAttribute('role'),'status');
});

test('identidade de TO iniciada antes da saída não atravessa um novo acesso',async t=>{
 const s=await setup(t);
 s.run('logged=true');
 let finish;
 const valid={data:{user:{id:'ficticio',email_confirmed_at:'2026-01-01'}},error:null};
 s.auth.getUser=()=>new Promise(resolve=>{finish=resolve});
 const old=s.run('Access.verifiedBridgeIdentity()');
 s.event('SIGNED_OUT');
 s.auth.getUser=async()=>valid;
 s.fill('username','usuario');s.fill('password','senha-ficticia');await s.submit();
 assert.equal(s.run('logged'),true);
 finish(valid);
 assert.equal(await old,null);
 assert.equal((await s.run('Access.verifiedBridgeIdentity()')).userId,'ficticio');
});

test('confirmação de acesso atrasada não reabre o painel após saída do provedor',async t=>{
 let finish;
 const s=await setup(t,{getUser:()=>new Promise(resolve=>{finish=resolve})});
 s.fill('username','teste');s.fill('password','senha-ficticia');await s.submit();
 s.event('SIGNED_OUT');
 finish({data:{user:{id:'anterior',email_confirmed_at:'2026-01-01'}},error:null});
 await tick();
 assert.equal(s.run('logged'),false);
 assert.ok(s.w.document.querySelector('#login'));
});

test('sair durante a redefinição invalida o formulário de senha',async t=>{
 const s=await setup(t,{getSession:async()=>({data:{session:{user:{id:'teste'}}},error:null})},'#type=recovery&access_token=exemplo');
 assert.ok(s.w.document.querySelector('[name=confirmation]'));
 s.event('SIGNED_OUT');
 assert.equal(s.w.document.querySelector('[name=confirmation]'),null);
 assert.match(s.w.document.querySelector('#error').textContent,/encerrada/);
});

test('saída pendente impede novo acesso e recuperação até confirmação',async t=>{
 let finish;
 const s=await setup(t,{signOut:()=>new Promise(resolve=>{finish=resolve})});
 const done=s.run('Access.signOut()');
 const form=s.w.document.querySelector('#login');
 assert.equal(form.querySelector('input').disabled,true);
 assert.equal(form.querySelector('#access-secondary').disabled,true);
 await s.submit();
 assert.equal(s.calls.some(([name])=>name==='login-request'),false);
 finish({error:null});await done;
 assert.equal(s.w.document.querySelector('[name=username]').disabled,false);
});

test('falha de saída bloqueia reuso do cliente inclusive por envio programático',async t=>{
 const s=await setup(t,{signOut:async()=>({error:{status:503}})});
 await s.run('Access.signOut()');
 await s.submit();
 assert.equal(s.calls.some(([name])=>name==='login-request'),false);
 assert.equal(s.w.document.querySelector('button[type=submit]').disabled,true);
 assert.match(s.w.document.querySelector('#error').textContent,/feche esta aba/);
});

test('retorno tardio da saída não substitui a tela restaurada pelo navegador',async t=>{
 let finish;
 const s=await setup(t,{signOut:()=>new Promise(resolve=>{finish=resolve})});
 const done=s.run('Access.signOut()');
 s.w.dispatchEvent(new s.w.Event('pagehide'));
 await s.run('Access.start()');
 s.fill('username','nova-conta');
 finish({error:{status:503}});await done;
 assert.equal(s.w.document.querySelector('[name=username]').value,'nova-conta');
});

test('a inicialização trava o formulário e ignora erros de uma página anterior',async t=>{
 const s=await setup(t);
 let fail;
 s.auth.getSession=()=>new Promise((_,reject)=>{fail=reject});
 const first=s.run('Access.start()');
 assert.equal(s.w.document.querySelector('button[type=submit]').disabled,true);
 s.w.dispatchEvent(new s.w.Event('pagehide'));
 s.auth.getSession=async()=>({data:{session:null}});
 await s.run('Access.start()');
 s.fill('username','nova-conta');
 fail(new Error('offline'));await first;
 assert.equal(s.w.document.querySelector('[name=username]').value,'nova-conta');
});

test('fim da sessão na inicialização libera o acesso sem abrir o painel',async t=>{
 const s=await setup(t);
 let finish;
 s.auth.getSession=()=>new Promise(resolve=>{finish=resolve});
 const loading=s.run('Access.start()');
 s.event('SIGNED_OUT');
 finish({data:{session:null}});await loading;
 assert.equal(s.w.document.querySelector('[name=username]').disabled,false);
 assert.equal(s.run('logged'),false);
});
