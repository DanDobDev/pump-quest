/* Checks the pond, campfire, roads and trophy hall: first the rules, then the screens in Chrome.
   NODE_PATH=$(npm root -g) node tests/extras.test.js */
process.env.TZ='Europe/London';
const assert=require('assert'),X=require('../extras.js'),D=require('../extras-data.js'),http=require('http'),fs=require('fs'),path=require('path');
let bad=0;const ok=(n,c)=>{console.log((c?'ok   ':'FAIL ')+n);if(!c){bad++;process.exitCode=1}};
const at=(d,h=18)=>+new Date(2027,0,d,h),wo=(d,h)=>({id:'w'+d+(h||''),start:at(d,h),end:at(d,h)+36e5,exercises:[{id:'bench',name:'Bench',muscle:'chest',load:'total',step:2.5,sets:[0,1,2].map(j=>({w:20+d,r:10,warm:false,t:at(d,h)+j*1e5}))}]});
const db=(w,active=null)=>({workouts:w,active,extra:{}});
{ // rules
  const d=db([wo(4)],{...wo(6),end:null});d.active.exercises[0].sets[2].warm=true;
  ok('one cast per ticked working set',X.casts(d)===2);
  X.land(d,D.FISH[0],1);ok('a catch uses a cast',X.casts(d)===1&&d.extra.extras.fish.boot[0]===1);
  d.active.exercises[0].sets.forEach(s=>s.t=null);ok('unticking never goes below zero',X.casts(d)===0&&X.land(d,D.FISH[0],1)===null);
  d.active.exercises[0].sets=Array.from({length:60},()=>({w:1,r:5,warm:false,t:5}));ok('casts are capped',X.casts(d)===19);
  const f=db([wo(4)]);ok('no campfire on a workout day',X.camp(f,at(4,22))===null);ok('no campfire before the first workout',X.camp(db([]),at(5))===null);
  ok('one stew a day',X.cook(f,at(5))&&!X.cook(f,at(5,23))&&X.camp(f,at(5)).cooked);
  f.active={...wo(6),end:null};ok('lunch gives two casts',X.casts(f)===5);f.workouts.push(wo(6));f.active={...wo(7),end:null};ok('lunch is eaten once',X.casts(f)===3);
  const m=db([wo(4)],{...wo(5,20),end:null});m.active=null;X.cook(m,at(5,9));m.workouts.push(wo(5,20));m.active={...wo(5,22),end:null};ok('one stew, one lunch, even the same day',X.casts(m)===3);
  f.active=null;for(let i=0;i<40;i++)X.cook(f,at(20+i));ok('stories end after the last visitor',f.extra.extras.stews.length===24&&X.camp(f,at(90)).visitor===null);
  const r=db([wo(4)]);ok('first fork after one workout',X.road(r,1).fork.id==='f1'&&!X.road(r,0).fork);
  ok('bad choices refused',!X.choose(r,1,'f2',0)&&!X.choose(r,1,'f1',2)&&!X.choose(r,1,'f1',NaN));
  X.choose(r,1,'f1',1);ok('walks for three workouts',X.road(r,3).on.left===1&&X.road(r,1).on.left===3&&!X.road(r,3).fork&&X.road(r,4).arrived.keep.id===D.FORKS[0].roads[1].keep.id&&X.road(r,4).fork.id==='f2');
  for(let i=1;i<12;i++)X.choose(r,99,D.FORKS[i].id,0);ok('all roads walked',X.road(r,99).walked.length===12&&!X.road(r,99).fork&&!X.road(r,99).on);
  for(const x of [null,1,'x',[],{fish:[],bait:7,stews:{},roads:'1',shelf:5},{fish:{boot:'9',__proto__:3,constructor:[4]},stews:[NaN,-1,1e99,5,5],roads:[1,0,'0'],shelf:[1,'a','a','b','c','d']}]){const c=X.clean(x);assert(c.fish&&c.roads.length<=2&&c.shelf.length<=3);X.road({workouts:[],extra:{extras:c}},5)}
  ok('damaged data is tidied',true);
  ok('locked fish stay locked',!Array.from({length:3000},(_,i)=>X.hook(null,(i%100)/100,i/3000)).some(f=>f.level));
  const seen=new Set();for(let i=0;i<20000;i++)seen.add(X.hook({arms:{level:99},back:{level:99},chest:{level:99},shoulders:{level:99}},Math.random(),Math.random()).id);ok('every fish can be caught',seen.size===20);
}
const {chromium}=require('playwright'),A=path.join(__dirname,'..'),S=path.join(require('os').tmpdir(),'pump-quest-shots/');fs.mkdirSync(S,{recursive:true});
const T={html:'text/html',js:'text/javascript',json:'application/json',png:'image/png',css:'text/css',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{const p=q.url.split('?')[0].replace('/gym/','')||'index.html';try{const b=fs.readFileSync(path.join(A,p));r.writeHead(200,{'content-type':T[p.split('.').pop()]});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(8142);
(async()=>{
  const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,serviceWorkers:'block'}),p=await ctx.newPage(),errs=[];
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>/part|error/i.test(m.type()+m.text())&&m.type()!=='log'&&errs.push(m.text()));
  const shot=n=>p.screenshot({path:S+'x-'+n+'.png',fullPage:/hall|quests/.test(n)}),store=()=>p.evaluate(()=>JSON.parse(localStorage['pumpquest:data']).extra.extras);
  await p.goto('http://localhost:8142/gym/');
  /* four workouts, the last one two days ago */
  await p.evaluate(()=>{const n=Date.now(),H=864e5;db.workouts=[9,7,4,2].map((d,i)=>({id:'h'+i,start:n-d*H,end:n-d*H+36e5,savedAt:n-d*H,name:'My workout',exercises:db.plan.exercises.map(e=>({...e,sets:[0,1,2].map(j=>({w:e.load==='body'?0:20+i*2.5,r:10+(e.load==='body'?i:0),warm:false,t:n-d*H+j*1e5}))}))}));db.extra={};save();render()});
  const visit=()=>p.locator('[data-p="village.main"]').click();await visit();await p.locator('[data-a="extras.cook"]').scrollIntoViewIfNeeded();await shot('camp');await p.locator('[data-a="extras.cook"]').click();ok('stew saved',(await store()).stews.length===1);await shot('camp2');await p.locator('[data-a=go]').first().click();
  await p.locator('nav [data-v=quests]').click();await shot('quests');await p.locator('[data-a="extras.road"][data-i="1"]').click();ok('road saved, next fork offered',(await store()).roads[0]===1&&await p.locator('[data-id=f2]').count()===2);
  await p.locator('[data-id=f2][data-i="0"]').click();await shot('quests2');
  await p.locator('nav [data-v=home]').click();await p.locator('[data-a=start]').click();await p.waitForTimeout(450);ok('no pond before a set is done',await p.locator('[data-a="extras.pond"]').count()===0);
  await p.locator('.tickbig').click();await p.waitForTimeout(700);await p.locator('[data-a="extras.pond"]').click();await p.waitForTimeout(500);
  const before=await p.evaluate(()=>JSON.stringify(db.active));
  await p.locator('.water').click();await p.waitForTimeout(400);await p.locator('.water').click();ok('too soon costs nothing',(await p.textContent('.say')).includes('Too soon')&&(await p.textContent('.left')).startsWith('3'));
  await p.waitForTimeout(550);await p.locator('.water').click();await shot('wait');await p.waitForSelector('.water[data-s=bite]',{timeout:6000});await shot('bite');await p.locator('.water').click();await p.waitForTimeout(800);await shot('haul');
  ok('catch saved',Object.keys((await store()).fish).length===1&&(await p.textContent('.left')).startsWith('2'));
  {const box=await p.locator('.pond [data-m=close]').boundingBox();await p.waitForTimeout(100);for(const g of [90,0]){await p.touchscreen.tap(box.x+box.width-40,box.y+30);if(g)await p.waitForTimeout(g)}await p.waitForTimeout(500)}
  ok('a double tap back changes no set',before===await p.evaluate(()=>JSON.stringify(db.active)));
  ok('one tap back, set untouched',await p.locator('.pond').count()===0&&await p.locator('.tickbig').count()===1&&before===await p.evaluate(()=>JSON.stringify(db.active)));
  await shot('rest');await p.waitForTimeout(700);await p.locator('.tickbig').click();ok('logs on as normal',await p.evaluate(()=>db.active.exercises[0].sets.filter(s=>s.t).length)===2);
  await p.locator('[data-a="extras.pond"]').click();await p.waitForTimeout(500);await p.locator('.water').click();await p.keyboard.press('Escape');await p.waitForTimeout(5200);ok('closing mid-cast is quiet',await p.locator('.pond').count()===0);
  await p.locator('[data-a=finish]').click();await p.waitForTimeout(500);await p.locator('[data-m=yes]').click();await p.waitForTimeout(400);
  await p.locator('[data-a=go]').first().click();await p.locator('nav [data-v=hero]').click();await p.locator('[data-p="extras.hall"]').click();
  for(const k of ['foe:','best:','fish:','keep:']){const l=p.locator(`.shelf [data-id^="${k}"]:not([aria-label^="Something"])`).first();if(await l.count()){await l.click();await p.locator('[data-a="extras.show"]').click()}}
  ok('three on display',(await store()).shelf.length===3&&await p.locator('.hall button').count()===3);await shot('hall');
  for(const w of [390,320]){await p.setViewportSize({width:w,height:667});for(const v of ['hall','quests']){if(v==='quests'){await p.locator('[data-a=go]').first().click();await p.locator('nav [data-v=quests]').click()}ok(`${v} fits ${w}`,!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))}
    if(w===390){await p.locator('nav [data-v=hero]').click();await p.locator('[data-p="extras.hall"]').click()}}
  await p.evaluate(()=>{db.extra.extras.roads=[1];render()});await p.waitForTimeout(700);await p.evaluate(()=>{const b=()=>document.querySelector('[data-a="extras.road"]').click();b();try{b()}catch{}});ok('a double tap picks one road',(await store()).roads.length===2);
  {await p.locator('nav [data-v=home]').click();await p.locator('[data-a=start]').click();await p.waitForTimeout(450);if(!await p.inputValue('#fw'))await p.fill('#fw','20');await p.locator('.tickbig').click();await p.waitForTimeout(700);await p.locator('[data-a="extras.pond"]').click();
    await p.evaluate(()=>{db.active.start-=7*36e5;db.active.exercises.forEach(e=>e.sets.forEach(s=>{if(s.t)s.t-=7*36e5}));save();document.dispatchEvent(new Event('visibilitychange'))});
    ok('back hours later: asks about the workout, not the pond',(await p.textContent('.sheet')).includes('Still on this workout'));await p.waitForTimeout(500);await p.locator('[data-m=no]').click();await p.locator('[data-a=discard]').click();await p.waitForTimeout(500);await p.locator('[data-m=yes]').click()}
  const kept=JSON.stringify(await store());await p.reload();ok('survives reopening',JSON.stringify(await p.evaluate(()=>db.extra.extras))===kept);
  await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('full')}});const n=await p.evaluate(()=>db.extra.extras.stews.length);await p.evaluate(()=>{db.workouts.pop();db.extra.extras.stews=[];render()});await p.locator('nav [data-v=home]').click();await visit();await p.locator('[data-a="extras.cook"]').click();ok('full phone: nothing pretends to be saved',await p.evaluate(()=>db.extra.extras.stews.length)===0);
  ok('no errors '+errs.filter(e=>!/full/.test(e)),!errs.filter(e=>!/full/.test(e)).length);
  await b.close();srv.close();console.log(bad?bad+' failed':'All passed');
})().catch(e=>{console.error(e);process.exit(1)});
