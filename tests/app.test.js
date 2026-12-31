const {chromium,webkit}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const A=path.join(__dirname,'..'),S=path.join(require('os').tmpdir(),'pump-quest-shots/');fs.mkdirSync(S,{recursive:true});
const T={html:'text/html',js:'text/javascript',json:'application/json',png:'image/png',css:'text/css',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(!p.startsWith('/gym/')){r.writeHead(404);return r.end()}p=p.slice(5)||'index.html';try{const b=fs.readFileSync(path.join(A,p));r.writeHead(200,{'content-type':T[p.split('.').pop()]});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(8123);
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,acceptDownloads:true});
let p=await ctx.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 const U='http://localhost:8123/gym/',shot=n=>p.screenshot({path:S+n+'.png'}),data=()=>p.evaluate(()=>JSON.parse(localStorage['pumpquest:data']));
 const a=(x,i)=>p.locator(`[data-a="${x}"]${i!=null?`[data-i="${i}"]`:''}`).first();
 const ok=(n,c)=>{console.log((c?'ok   ':'FAIL ')+n);if(!c)process.exitCode=1};
 /* fake clock step: every test click is treated as a separate, deliberate tap */
 await p.addInitScript(()=>addEventListener('pointerdown',()=>{if(!window.REAL){ui.tickAt=ui.moved=-1e4;sheetAt=-1e4}},true));
 await p.goto(U);await p.waitForTimeout(600);await shot('1-home');
 await a('go').click();await p.locator('[data-v=plan]').click();await shot('2-plan');await p.locator('[data-v=home]').click();
 await a('start').click();await shot('3-first');
 await p.locator('.tickbig').click();ok('blank weight refused',(await data()).active.exercises[0].sets[0].t===null);
 await p.fill('#fw','22,5');await p.locator('.tickbig').click();
 let d=await data();ok('comma decimal + carry to blank sets',d.active.exercises[0].sets.every(s=>s.w===22.5)&&d.active.exercises[0].sets[0].t);
 await a('toast').click();d=await data();ok('undo tick',!d.active.exercises[0].sets[0].t&&d.active.exercises[0].sets[1].w===null);
 await p.fill('#fw','20');await p.locator('[data-hold=w][data-d="1"]').click();await p.locator('[data-hold=r][data-d="-1"]').click();
 d=await data();ok('+/- step',d.active.exercises[0].sets[0].w===22.5&&d.active.exercises[0].sets[0].r===9);
 await p.locator('.tickbig').click();await p.locator('.tickbig').click();await p.waitForTimeout(500);await shot('4-mid');
 await p.reload();await p.waitForTimeout(300);ok('survives reload mid-workout',await p.locator('.cur').count()===1&&(await data()).active.exercises[0].sets.filter(s=>s.t).length===2);
 await ctx.setOffline(true);await p.reload();ok('opens offline',await p.locator('.cur').count()===1);await ctx.setOffline(false);
 const W=[0,0,10,60,24,50,45,10,25];
 for(let i=0;i<60&&await p.locator('.tickbig').count();i++){if(!await p.inputValue('#fw'))await p.fill('#fw',String([22.5,60,40,50,45,0,30,8,25,0,20,20][(await p.evaluate(()=>ui.ei))]));await p.locator('.tickbig').click()}
 await p.waitForTimeout(400);await shot('5-all-done');await a('finish').click();await shot('6-finish');await p.locator('[data-m=yes]').click();await p.waitForTimeout(1800);await shot('7-done');
 d=await data();ok('saved, active cleared',d.workouts.length===1&&!d.active&&d.workouts[0].exercises.length===12);
 const [dl]=await Promise.all([p.waitForEvent('download'),a('backup').click()]);const f=S+'b.txt';await dl.saveAs(f);ok('backup name '+dl.suggestedFilename(),JSON.parse(fs.readFileSync(f)).workouts.length===1);
 await a('go').click();await p.waitForTimeout(200);await shot('8-home');
 await a('start').click();ok('prefilled from last time',await p.inputValue('#fw')==='22.5'&&await p.inputValue('#fr')==='9');
 await p.locator('[data-hold=w][data-d="1"]').click();await p.locator('.tickbig').click();ok('beat line',(await p.textContent('#toast')).includes('Up on last time'));await shot('9-second');
 await a('addset').click();await a('finish').click();ok('offers plan update',await p.locator('.sheet input[type=checkbox]').count()===1);await p.locator('.sheet input').check();await p.locator('[data-m=yes]').click();
 d=await data();ok('plan updated, partial saved only ticked',d.workouts.length===2&&d.workouts[1].exercises.length===1&&d.plan.exercises.length===12&&d.plan.exercises.reduce((n,e)=>n+e.sets,0)===37);
 await a('go').click();
 await p.locator('[data-v=history]').click();await a('open').click();await shot('10-history');
 await p.locator('[data-v=home]').click();await p.setInputFiles('#file',f);await p.waitForSelector('.sheet');await p.locator('[data-m=yes]').click();ok('restore replaces',(await data()).workouts.length===1);
 await a('unrestore').click();await p.locator('[data-m=yes]').click();ok('undo restore',(await data()).workouts.length===2);
 for(const [n,t] of [['garbage','hello'],['null','null'],['wrong','{"a":1}'],['newer','{"v":9,"plan":{"exercises":[]},"workouts":[]}']]){fs.writeFileSync(S+'x.txt',t);await p.setInputFiles('#file',S+'x.txt');await p.waitForSelector('.sheet');ok('rejects '+n,(await p.textContent('.sheet')).includes('Nothing on your phone'));await p.locator('[data-m=no]').click()}
 fs.writeFileSync(S+'x.txt',JSON.stringify({v:1,plan:{name:'<img src=x onerror=alert(1)>',exercises:[{id:'"><b>',name:'<script>x</script>',muscle:'constructor',sets:1e9}]},workouts:[{id:"'\"><i>",start:1,exercises:[{name:'<b>',sets:[{w:'x',r:5,t:5},null]}]},null]}));
 await p.setInputFiles('#file',S+'x.txt');await p.waitForSelector('.sheet');await p.locator('[data-m=yes]').click();await p.locator('[data-v=history]').click();await a('open').click();await p.locator('[data-v=plan]').click();ok('hostile backup is inert',await p.locator('main img,main script,main i').count()===0);
 await a('edit',0).click();await p.fill('#xn','Cable fly');await shot('11-edit');await p.locator('[data-m=save]').click();
 const over=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);ok('no sideways scroll',!over);
 await p.setViewportSize({width:320,height:568});await p.locator('[data-v=home]').click();await a('start').click();await shot('12-small');ok('no sideways scroll at 320',!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
 await a('discard').click();await p.locator('[data-m=yes]').click();
 // QA regressions
 await p.setViewportSize({width:390,height:667});await p.evaluate(()=>{localStorage.clear()});await p.reload();await a('start').click();await p.waitForTimeout(450);
 await p.fill('#fw','225');await p.evaluate(()=>window.REAL=1);
 await p.locator('.tickbig').tap();await p.waitForTimeout(150);await p.locator('.tickbig').tap();
 ok('double tap logs one set',(await data()).active.exercises[0].sets.filter(s=>s.t).length===1);
 await p.waitForTimeout(700);await a('tick',0).click();await p.fill('#fw','22.5');await p.waitForTimeout(700);await p.locator('.tickbig').click();
 ok('corrected typo carries forward',(await data()).active.exercises[0].sets.every(s=>s.w===22.5));
 await a('pick',0).click();await p.fill('#fw','');await p.fill('#fr','');d=(await data()).active.exercises[0].sets[0];ok('clearing ticked set keeps values',d.w===22.5&&d.r===10);
 await a('finish').tap();await p.locator('[data-m=yes]').tap();ok('double tap cannot skip confirm',!!(await data()).active&&await p.locator('.sheet').count()===1);
 await p.waitForTimeout(500);await p.locator('[data-m=no]').click();await p.evaluate(()=>window.REAL=0);
 await p.locator('[data-k=lib]').click();await a('addex').click();await p.fill('#xn','Dumbbell chin up');ok('guesses type from name',await p.inputValue('#xm')==='back'&&await p.inputValue('#xl')==='body');await shot('13-add');await p.locator('[data-m=save]').click();
 ok('bodyweight ready to tick at 0',await p.inputValue('#fw')==='0');await p.locator('.tickbig').click();await shot('14-body');
 await p.selectOption('#grp','all');await a('ex',0).click();await a('editlive').click();await p.selectOption('#xl','hand');await p.locator('[data-m=save]').click();d=await data();ok('edit exercise mid-workout',d.active.exercises[0].load==='hand'&&d.plan.exercises[0].load==='hand'&&d.active.exercises[0].sets.length===3);
 await a('editlive').click();await p.locator('[data-m=delete]').click();await a('toast').click();ok('remove exercise + undo',(await data()).active.exercises.length===13);
 await p.evaluate(()=>{const D=JSON.parse(localStorage['pumpquest:data']),k=48*36e5;D.active.start-=k;D.active.exercises.forEach(e=>e.sets.forEach(s=>{if(s.t)s.t-=k}));localStorage['pumpquest:data']=JSON.stringify(D)});
 await p.reload();ok('stale workout asks',(await p.textContent('.sheet')).includes('Still on this workout'));await p.waitForTimeout(500);await p.locator('[data-m=yes]').click();d=await data();
 ok('stale workout ends at last set',d.workouts[0].end-d.workouts[0].start<36e5&&d.workouts[0].savedAt>d.workouts[0].end);
 await a('go').click();ok('unbacked counted',(await p.textContent('main')).includes('1 workout would be lost'));await a('start').click();ok('no prefill across load types? same type prefilled',await p.inputValue('#fw')==='22.5');
 // game extras must never get in the way of logging
 await a('discard').click();await p.locator('[data-m=yes]').click();
 for(const v of ['hero','quests','plan','history','home']){await p.locator(`nav [data-v=${v}]`).click();ok('opens '+v,await p.locator('main > *').count()>0&&!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))}
 await p.evaluate(()=>{window.keep=[PQGame,Hero.mount,Hero.growth];const no=()=>{throw Error('test')};window.PQGame=new Proxy({},{get:()=>no});Hero.mount=no;Hero.growth=no;ui.tickAt=-1e4});
 await a('start').click();await p.locator('.tickbig').click();ok('logs even if game code fails',(await data()).active.exercises[0].sets[0].t>0);
 await a('finish').click();await p.locator('[data-m=yes]').click();ok('finishes even if game code fails',(await data()).workouts.length===2&&!(await data()).active&&await a('go').count()===1);
 // extra features: a good one works and saves, a broken one is skipped
 await p.reload();await p.evaluate(()=>{const no=()=>{throw Error('test')};
  PQ.add({id:'bad',slots:{camp:no,hero:no,quests:no,plan:no,log:no,done:no},replace:{history:no},pages:{main:no},acts:{x:no},mount:no,heroOptions:no,clean:no});
  PQ.add({id:'good',slots:{camp:c=>`<button data-a="good.up" data-by="2">n${c.store.n||0}</button><button data-a="page" data-p="good.main" data-arg="7">open</button>`},pages:{main:(c,a)=>`<p>page ${a}</p>`},acts:{up:(d,c)=>{c.save({n:(c.store.n||0)+ +d.by});c.render()}}})});
 for(const v of ['hero','quests','plan','history','home'])await p.locator(`nav [data-v=${v}]`).click();
 await p.locator('[data-a="good.up"]').click();ok('extra feature saves its own data',(await data()).extra.good.n===2&&(await p.textContent('main')).includes('n2'));
 await p.locator('[data-p="good.main"]').click();ok('extra page opens',(await p.textContent('main')).includes('page 7'));await a('go').click();
 await p.reload();ok('data of an unloaded feature is kept',await p.evaluate(()=>{save();return JSON.parse(localStorage['pumpquest:data']).extra.good.n})===2);
 // QA round 2
 await p.reload();await p.evaluate(()=>{const e=db.workouts[0].exercises[0],s=e.sets[0];e.sets=Array.from({length:32},()=>({...s}));save()});await p.reload();ok('more than 30 logged sets survive reopening',(await p.evaluate(()=>db.workouts[0].exercises[0].sets.length))===32);
 await a('start').click();await p.evaluate(()=>{const n=Date.now;Date.now=()=>n()-36e5});await p.fill('#fw','99');await p.locator('.tickbig').click();await p.waitForTimeout(100);
 ok('ticks when the phone clock goes back',(await data()).active.exercises[0].sets.filter(s=>s.t).length===1);ok('reward shown',await p.locator('#fx > *').count()>0);
 await a('toast').click();ok('undo clears its rewards',await p.locator('#fx > *').count()===0);
 await p.evaluate(()=>{const e=db.workouts[0].exercises[0];e.name='W'.repeat(60);db.active=null;save();ui.view='history';ui.open=db.workouts[0].id;render()});ok('unbroken long name wraps',!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
 // damaged storage
 await p.evaluate(()=>localStorage['pumpquest:data']='{oops');await p.reload();ok('damaged storage handled',(await p.textContent('main')).includes("couldn't be read")&&await p.evaluate(()=>localStorage['pumpquest:unreadable'])==='{oops');
 console.log('errors:',errs);await b.close();srv.close();
})().catch(e=>{console.error(e);process.exit(1)});
