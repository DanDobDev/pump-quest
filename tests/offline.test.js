/* Updates and opening with no signal. NODE_PATH=$(npm root -g) node tests/offline.test.js */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const A=path.join(__dirname,'..'),OLD='2e6bd9e',T={html:'text/html',js:'text/javascript',json:'application/json',png:'image/png',css:'text/css',woff2:'font/woff2'};
const w=ms=>new Promise(r=>setTimeout(r,ms));const active=p=>p.evaluate(async()=>{for(let i=0;i<80;i++){const r=await navigator.serviceWorker.getRegistration();if(r?.active?.state==='activated')return;await new Promise(r=>setTimeout(r,100))}throw Error('never installed')});
let bad=0;
/* v: 0 is the release before this one, any other number is the current code with that version number */
const run=async(port,name,init,fn)=>{
  const C={v:1,down:false,fail:{},slow:{},...init},out=[],ok=(t,c)=>{out.push((c?'  ok   ':'  FAIL ')+t);if(!c)bad++};
  const srv=http.createServer((q,r)=>{const p=q.url.split('?')[0].replace('/gym/','')||'index.html',v=C.v;if(C.down||C.fail[p]==='drop')return q.socket.destroy();if(C.fail[p]){r.writeHead(C.fail[p]);return r.end()}
    setTimeout(()=>{try{let b=v?fs.readFileSync(path.join(A,p)):execFileSync('git',['show',OLD+':'+p],{cwd:A,stdio:['ignore','pipe','ignore']});if(p==='sw.js'&&v)b=String(b).replace(/pumpquest-\d+/,'pumpquest-9'+v);
      r.writeHead(200,{'content-type':T[p.split('.').pop()],'cache-control':'no-store'});r.end(b)}catch{r.writeHead(404);r.end()}},C.slow[p]||0)}).listen(port);
  const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:390,height:844}}),p=await ctx.newPage(),U=`http://localhost:${port}/gym/`;p.setDefaultTimeout(9000);
  const S={C,p,ok,ready:async()=>{await active(p);await p.reload();await p.waitForFunction(()=>navigator.serviceWorker.controller)},
    look:()=>p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange'))),go:()=>p.goto(U).catch(()=>{}),
    offline:async t=>{C.down=true;await p.reload().catch(()=>{});ok(t,await p.locator('.logo').count().catch(()=>0)===1);C.down=false}};
  try{await S.go();await fn(S)}catch(e){ok(e.message.split('\n').slice(0,3).join(' '),false)}
  await b.close();srv.closeAllConnections();srv.close();console.log(name+'\n'+out.join('\n'))};
const chain=v0=>async({C,p,ok,ready,look,go,offline})=>{
  await ready();const up=p.locator('[data-a=update]');
  C.v=2;await look();await up.waitFor();
  C.v=3;C.slow={'icon.png':1500};await look();await w(400);await up.click();await w(2600);
  if(await up.count()){await up.click();await w(900)}
  C.slow={};await go();await w(500);await go();await w(500);await offline('opens offline after both');
};
const all=[
  ['two releases close together',{},chain()],
  ['two releases close together, starting from the previous release',{v:0},chain()],
  ['offline copy cleared by the phone',{},async({p,ready,go,offline})=>{await ready();await p.evaluate(async()=>{for(const k of await caches.keys())await caches.delete(k)});await go();await w(900);await offline('comes back after one open with signal')}],
  ['first install interrupted',{fail:{'game.js':'drop'}},async({C,p,ok,look,offline})=>{await w(700);ok('usable meanwhile',await p.locator('[data-a=start]').count()===1);C.fail={};await look();await active(p);await offline('retried on return to the app')}],
  ...['art.js','parts.js','hero.js','game.js'].map(f=>['no '+f,{fail:{[f]:404}},async({p,ok})=>{await p.locator('[data-a=start]').click();await p.fill('#fw','20');await w(450);await p.locator('.tickbig').click();ok('still logs',await p.evaluate(()=>JSON.parse(localStorage['pumpquest:data']).active.exercises[0].sets[0].t>0))}])
];
(async()=>{const q=all.map((x,i)=>[8130+i,...x]);await Promise.all([1,2,3].map(async()=>{while(q.length)await run(...q.shift())}));console.log(bad?bad+' failed':'All passed');process.exitCode=bad?1:0})();
