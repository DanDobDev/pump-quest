/* Give another released commit to start from it instead: node tests/update.test.js 2e6bd9e
   A phone running Sprint 1 with workouts on it takes the update: every saved workout must survive.
   Serves the old release from git, then the current files, at the same address. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const A=path.join(__dirname,'..'),OLD=process.argv[2]||'74b8d42',T={html:'text/html',js:'text/javascript',json:'application/json',png:'image/png',css:'text/css',woff2:'font/woff2'};
let old=true;
const srv=http.createServer((q,r)=>{const p=q.url.split('?')[0].replace('/gym/','')||'index.html';
  try{const b=old?execFileSync('git',['show',OLD+':'+p],{cwd:A,stdio:['ignore','pipe','ignore']}):fs.readFileSync(path.join(A,p));r.writeHead(200,{'content-type':T[p.split('.').pop()]});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(8124);
(async()=>{
  const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
  const ok=(n,c)=>{console.log((c?'ok   ':'FAIL ')+n);if(!c)process.exitCode=1},raw=()=>p.evaluate(()=>localStorage['pumpquest:data']);
  await p.goto('http://localhost:8124/gym/');await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();
  ok('old release running',!(await p.evaluate(()=>caches.keys())).includes(fs.readFileSync(path.join(A,'sw.js'),'utf8').match(/VERSION = '([^']+)/)[1]));
  await p.locator('[data-a=start]').click();await p.fill('#fw','60');await p.locator('.tickbig').click();await p.waitForTimeout(700);await p.locator('.tickbig').click();await p.waitForTimeout(700); /* taps straight after the screen moves are ignored on purpose */
  await p.locator('[data-a=finish]').click();await p.waitForTimeout(500);await p.locator('[data-m=yes]').click();await p.waitForTimeout(500);await p.locator('[data-a=go]').first().click();await p.waitForTimeout(500);
  await p.locator('[data-a=start]').click();await p.waitForTimeout(700);await p.locator('.tickbig').click(); /* and one left in progress */
  const before=await raw();await p.locator('[data-v=home]').first().click();
  old=false;await p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()));
  await p.locator('[data-a=update]').click({timeout:15000});await p.waitForSelector('.top .foe',{timeout:15000});
  ok('update installs and opens mid-workout',true);ok('saved data is identical',await raw()===before);
  await p.locator('.tickbig').click();ok('can carry on logging',JSON.parse(await raw()).active.exercises[0].sets.filter(s=>s.t).length===2);
  await ctx.setOffline(true);await p.reload();ok('new release opens offline, all files',await p.evaluate(async()=>{await document.fonts.load('20px Jersey');return !!window.PQGame&&!!window.PQArt&&typeof Hero==='object'&&document.fonts.check('20px Jersey')&&getComputedStyle(document.querySelector('.top')).position==='sticky'}));
  ok('no errors '+errs,!errs.length);await b.close();srv.close();
})().catch(e=>{console.error(e);process.exit(1)});
