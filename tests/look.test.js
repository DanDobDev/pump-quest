/* Checks choosing a look and wearing loot in the real app.  NODE_PATH=$(npm root -g) node tests/look.test.js */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const A=path.join(__dirname,'..'),S=path.join(os.tmpdir(),'pump-quest-shots/');fs.mkdirSync(S,{recursive:true});
const T={html:'text/html',js:'text/javascript',json:'application/json',png:'image/png',css:'text/css',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{const p=q.url.split('?')[0].slice(1)||'index.html';try{const b=fs.readFileSync(path.join(A,p));r.writeHead(200,{'content-type':T[p.split('.').pop()]});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(8129);
const ok=(n,c)=>{console.log((c?'ok   ':'FAIL ')+n);if(!c)process.exitCode=1};
(async()=>{
 const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,serviceWorkers:'block'}),p=await ctx.newPage(),errs=[];p.setDefaultTimeout(5000);
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>/part|hero/.test(m.text())&&errs.push(m.text()));
 const data=()=>p.evaluate(()=>JSON.parse(localStorage['pumpquest:data'])),pic=()=>p.evaluate(()=>document.querySelector('#app .hero canvas').toDataURL()),tab=v=>p.locator(`nav [data-v=${v}]`).click(),wait=t=>p.waitForTimeout(t);
 const item=async n=>{await p.locator(`.slot[aria-label^="${n}"]`).click()},wear=p.locator('[data-a="look.wear"]');
 await p.emulateMedia({reducedMotion:'reduce'}); /* a still hero, so pictures can be compared */
 await p.goto('http://localhost:8129/');await tab('hero');
 ok('no Wear button before anything is earned',(await p.locator('[data-a=more][data-k=loot]').click(),await item('Odd Sock'),await wear.count())===0);
 await p.evaluate(()=>{const day=864e5,now=Date.now();db.workouts=Array.from({length:75},(_,i)=>({id:'w'+i,start:now-(75-i)*2*day,end:now-(75-i)*2*day+36e5,savedAt:now,name:'x',exercises:db.plan.exercises.map(e=>({id:e.id,name:e.name,muscle:e.muscle,load:e.load,step:e.step,sets:[1,2,3].map(()=>({w:20+i/3,r:10,warm:false,t:now-(75-i)*2*day}))}))}));save()});
 await p.reload();await tab('hero');await wait(200);await p.screenshot({path:S+'look-hero.png'});
 let was=await pic();await item('Aegis');ok('body loot waits to be asked',await wear.textContent()==='Wear');await wear.click();ok('wears it',await pic()!==was&&(await data()).extra.look.wear.body==='aegis'&&await wear.textContent()==='Take off');
 await p.screenshot({path:S+'look-wear.png'});await wear.click();ok('takes it off',await pic()===was&&await p.locator('.toast.on,#toast.on').count()===0);ok('small hero beside the button',await p.locator('.wearing canvas').count()===1);
 ok('each item has its own picture',await p.evaluate(()=>new Set([...document.querySelectorAll('.slot[data-k=loot] .ic')].map(i=>i.style.backgroundImage)).size)===33);ok('worn loot is marked',await p.locator('.slot.worn[aria-label$=", worn"]').count()===5);
 await item('Expired Locker Token');ok('relics are not worn',await wear.count()===0);
 await wear.count();await item('Crown');await wear.click();await item('Aegis');await wear.click();
 await p.locator('[data-a="look.choose"]').click();await wait(500);await p.screenshot({path:S+'look-sheet.png'});
 const small=await p.evaluate(()=>[...document.querySelectorAll('.looks button')].filter(b=>{const r=b.getBoundingClientRect();return r.width<44||r.height<44}).length);ok('every choice is big enough to tap',!small);
 was=await pic();for(const m of ['skin:deep','style:curly','hair:grey','face:beard'])await p.locator(`[data-m="${m}"]`).click();
 ok('choices are saved at once',JSON.stringify((await data()).extra.look.look)==='{"skin":"deep","style":"curly","hair":"grey","face":"beard"}');ok('and marked',await p.locator('.looks [aria-pressed=true]').count()===4);
 await p.locator('[data-m=done]').click();ok('focus returns to the button',await p.evaluate(()=>document.activeElement.dataset.a)==='look.choose');ok('hero on the page changed',await pic()!==was&&await p.locator('.sheet').count()===0);
 await p.reload();await tab('hero');ok('look survives reopening',(await data()).extra.look.look.style==='curly');await wait(200);await p.screenshot({path:S+'look-changed.png'});
 await tab('home');await wait(200);await p.screenshot({path:S+'look-camp.png'});
 const keep=(await data()).workouts;await p.evaluate(()=>{db.workouts=[];save();render()});ok('no workouts, no loot worn, choice remembered',await p.locator('.hero canvas').count()===1&&(await data()).extra.look.wear.body==='aegis');
 await p.evaluate(w=>{db.workouts=w;save()},keep);await p.evaluate(()=>{const d=JSON.parse(localStorage['pumpquest:data']);d.extra.look={look:'<img src=x>',wear:{head:'"><b>'}};localStorage['pumpquest:data']=JSON.stringify(d)});
 await p.reload();await tab('hero');ok('damaged choices fall back quietly',await p.locator('.hero canvas').count()===1);
 await p.setViewportSize({width:320,height:568});await p.locator('[data-a="look.choose"]').click();await wait(500);ok('sheet fits a small phone',!await p.evaluate(()=>{const s=document.querySelector('.sheet');return s.scrollWidth>s.clientWidth}));await p.screenshot({path:S+'look-small.png'});
 ok('no errors '+errs,!errs.length);await b.close();srv.close();
})().catch(e=>{console.error(e);process.exit(1)});
