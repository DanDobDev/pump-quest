/* The Progress screens in a real browser. Run: NODE_PATH=$(npm root -g) node tests/charts.app.test.js
   Leaves screenshots in the temp folder. PORT=8141 by default. */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const A=path.join(__dirname,'..'),PORT=+process.env.PORT||8141,S=path.join(os.tmpdir(),'pump-quest-charts/');fs.mkdirSync(S,{recursive:true});
const T={html:'text/html',js:'text/javascript',json:'application/json',png:'image/png',css:'text/css',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{const p=q.url.split('?')[0].slice(1)||'index.html';try{const b=fs.readFileSync(path.join(A,p));r.writeHead(200,{'content-type':T[p.split('.').pop()]});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(PORT);
const ok=(n,c)=>{console.log((c?'ok   ':'FAIL ')+n);if(!c)process.exitCode=1};
/* 130 days of made-up training with a holiday and one typing slip */
const fill=()=>{const base=[22.5,60,40,50,45,0,30,8,25,0,20,20],now=new Date();now.setHours(18,0,0,0);let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,off=[];
  for(let d=130;d>=1;d--){const wd=new Date(+now-d*864e5).getDay();if((wd===1||wd===3||wd===5||(wd===6&&rnd()<.25))&&!(d>55&&d<74)&&rnd()>.1)off.push(d)}
  db.plan.starter=false;db.workouts=off.map((d,i)=>{const s=+now-d*864e5;return {id:'w'+i,start:s,end:s+42e5,savedAt:s,name:'My workout',exercises:db.plan.exercises.map((e,j)=>({id:e.id,name:e.name,muscle:e.muscle,load:e.load,step:e.step,sets:[0,1,2].map(k=>{const g=Math.floor(i/(8+j%4));return {w:(base[j]+(e.load==='body'?Math.max(0,g-2)*2.5:g*e.step))*(i===30&&j===1?10:1),r:8+((i+j)%(8+j%4))%5-(k===2?1:0)+(j===3?0:1),warm:false,t:s+k*1e5+j*4e5}})}))}});save();render()};
async function run(b,W,H){
  const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,hasTouch:true,isMobile:true,acceptDownloads:true,serviceWorkers:'block'}),p=await c.newPage(),errs=[];
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/^(charts|part)/.test(m.text()))errs.push(m.text())});
  const say=(n,x)=>ok(W+': '+n,x),raw=()=>p.evaluate(()=>localStorage['pumpquest:data']),wide=()=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),a=(x,v)=>p.locator(`[data-a="charts.${x}"]${v?`[data-v="${v}"]`:''}`).first();
  /* every screen at full height, without the bar in the middle */
  const shot=async n=>{await p.evaluate(()=>document.getElementById('nav').style.visibility='hidden');await p.screenshot({path:`${S}${W}-${n}.png`,fullPage:true});await p.evaluate(()=>document.getElementById('nav').style.visibility='')};
  if(!/library\.js/.test(fs.readFileSync(path.join(A,'index.html'),'utf8')))await p.addInitScript({path:path.join(A,'library.js')});
  await p.goto(`http://localhost:${PORT}/`);
  await p.locator('nav [data-v=history]').click();await a('side','charts').click();
  for(const t of ['strength','muscles','habit','records','body'])await a('tab',t).click();
  say('works with nothing logged',!errs.length&&await a('log').count()===1);
  await p.evaluate(fill);const before=await raw();
  for(const r of ['4w','3m','1y','all'])for(const t of ['strength','muscles','habit','records']){await a('tab',t).click();if(await a('range',r).count())await a('range',r).click();if(await wide())say(`${t} ${r} fits the screen`,false)}
  await a('tab','muscles').click();await a('range','3m').click();for(const t of ['strength','muscles','habit','records']){await a('tab',t).click();await shot(t)}
  await a('tab','strength').click();await p.locator('.xrow').nth(1).scrollIntoViewIfNeeded();const y=await p.evaluate(()=>scrollY);await p.locator('.xrow').nth(1).click();await shot('exercise');
  for(const m of ['weight','reps','kg']){await a('metric',m).click();if(await wide())say(m+' fits',false)}await a('metric','score').click();
  const box=await p.locator('.climb').boundingBox(),read=()=>p.locator('#cread0').innerText(),first=await read(),cdp=await c.newCDPSession(p);
  const swipe=async(x0,y0,x1,y1)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y:y0}]});for(let i=1;i<=6;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+(x1-x0)*i/6,y:y0+(y1-y0)*i/6}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(250)};
  await swipe(box.x+80,box.y+150,box.x+84,box.y+30);say('scrolling past a chart leaves it alone',await read()===first);
  await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(100);const b2=await p.locator('.climb').boundingBox();
  await swipe(b2.x+200,b2.y+90,b2.x+110,b2.y+94);const dragged=await read();say('dragging sideways picks a session',dragged!==first);
  await p.touchscreen.tap(b2.x+60,b2.y+90);const tapped=await read();say('tapping picks a session',tapped!==dragged);
  await p.locator('.climb').focus();await p.keyboard.press('End');say('keys move along the line',await read()===first);
  await a('back').click();say('back returns to the same place',Math.abs(await p.evaluate(()=>scrollY)-y)<3);
  /* the same training with leg and core work added, and put back after */
  say('no legs or core until they are trained',!/Legs|Core/.test(await p.evaluate(()=>{const s=PQCharts.S,t=s.tab;s.tab='muscles';render();const x=document.querySelector('main').textContent;s.tab=t;render();return x})));
  await p.evaluate(()=>{db.workouts.forEach((w,i)=>{const add=(id,name,load,kg,n)=>w.exercises.push({id,name,muscle:'other',load,step:2.5,sets:Array.from({length:n},(_,k)=>({w:kg,r:10,warm:false,t:w.start+k*1e5}))});
    if(i%2){add('sq','Squat','total',80+i,3);add('lc','Seated leg curl','total',40+i/2,3);add('cr','Machine calf raise','total',90,4)}else{add('ht','Hip thrust','total',100+i,2);add('cc','Cable crunch','total',30+i/3,3)}if(i%5===0)add('sl','Sled','total',60,2)});render()});
  for(const r of ['4w','3m','1y','all'])for(const t of ['strength','muscles']){await a('tab',t).click();await a('range',r).click();for(const s of await p.locator('details summary').all())await s.click();if(await wide())say(`legs: ${t} ${r} fits the screen`,false);
    const cut=await p.evaluate(()=>[...document.querySelectorAll('.mrow span,.irow span:not(.since)')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.textContent));if(cut.length)say('names fit '+cut,false)}
  await a('range','3m').click();for(const t of ['strength','muscles']){await a('tab',t).click();const m=await p.textContent('main');say('legs and core on '+t,m.includes('Legs')&&m.includes('Core'));await shot('legs-'+t)}
  await p.evaluate(()=>{for(const w of db.workouts)w.exercises=w.exercises.filter(e=>!['sq','lc','cr','ht','cc','sl'].includes(e.id));render()});
  await a('side','list').click();await p.locator('[data-a=open]').nth(2).click();await a('open').scrollIntoViewIfNeeded();await shot('workout');await a('open').click();await a('back').click();
  say('back returns to the opened workout',await p.locator('[data-a=open][aria-expanded=true]').count()===1);
  say('looking changes nothing saved',await raw()===before);
  /* body: the only thing here that saves */
  await a('side','charts').click();await a('tab','body').click();await a('log').click();await p.waitForTimeout(500);
  await p.fill('#b-weight','795');await p.locator('[data-m=save]').click();say('a slip in body weight is refused',(await p.textContent('#b-err')).includes('between'));
  await p.fill('#b-weight','79,5');await p.fill('#b-waist','82');await p.waitForTimeout(100);await shot('body-form');await p.locator('[data-m=save]').click();
  const kept=async()=>JSON.parse(await raw()).extra.charts?.rows||[];say('entry saved',JSON.stringify((await kept())[0].slice(1))==='[79.5,0,0,82]'&&await p.locator('.sheet').count()===0);
  await a('log').click();await p.waitForTimeout(500);await p.fill('#b-arm','38');await p.locator('[data-m=save]').click();say('a second entry that day fills the gaps',JSON.stringify((await kept())[0].slice(1))==='[79.5,0,0,82,38]');
  const day=n=>p.evaluate(n=>new Date((PQStats.dayOf(Date.now())-n)*864e5).toISOString().slice(0,10),n);
  await a('log').click();await p.waitForTimeout(500);await p.fill('#b-day',await day(7));await p.locator('#b-day').blur();await p.fill('#b-thigh','55');await p.locator('[data-m=save]').click();
  say("today's numbers never land on another day",JSON.stringify((await kept()).map(r=>r.slice(1)))==='[[0,0,0,0,0,55],[79.5,0,0,82,38]]');
  await p.waitForTimeout(450);  await p.locator('.xrow[data-a="charts.log"]').last().click();await p.waitForTimeout(500);await p.locator('[data-m=delete]').click();await p.waitForTimeout(500);await p.locator('[data-m=yes]').click();
  const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('[data-a=backup]').click()]),f=S+W+'.txt';await dl.saveAs(f);
  await p.locator('.xrow[data-a="charts.log"]').first().click();await p.waitForTimeout(500);await p.locator('[data-m=delete]').click();await p.waitForTimeout(500);await p.locator('[data-m=yes]').click();say('entry deleted',!(await kept()).length);
  await p.setInputFiles('#file',f);await p.waitForSelector('.sheet');await p.waitForTimeout(500);await p.locator('[data-m=yes]').click();say('entry comes back with the backup',(await kept())[0]?.[1]===79.5&&JSON.parse(await raw()).workouts.length===JSON.parse(before).workouts.length);
  await p.reload();say('entry survives closing the app',(await kept()).length===1);
  await p.evaluate(()=>{const n=PQStats.dayOf(Date.now()),rows=[];for(let i=90;i>=0;i--)if(i%3)rows.push([n-i,+(78+(90-i)*.02+Math.sin(i*2.3)*.7).toFixed(1),...(i%14===1?[118+(90-i)*.02,102,82,37+(90-i)*.012]:[])]);db.extra={...db.extra,charts:PQStats.cleanBody({rows,at:Date.now()})};save()});
  await p.locator('nav [data-v=history]').click();await a('side','charts').click();await a('tab','body').click();await shot('body');say('body charts fit',!await wide());
  await p.evaluate(()=>{window.PQGame=null;render()});await a('tab','strength').click();say('a failure is contained',(await p.textContent('main')).includes('could not be drawn'));
  const real=errs.filter(e=>!/PQGame|null|_replay/.test(e));say('no errors '+real,!real.length);await c.close();
}
(async()=>{const b=await chromium.launch();await Promise.all([run(b,390,844),run(b,320,568)]);await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
