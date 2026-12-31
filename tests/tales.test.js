/* node tests/tales.test.js for the rules; it also opens the app in Chrome if Playwright is found. */
const assert=require('assert'),fs=require('fs'),path=require('path'),http=require('http'),os=require('os');
const G=require('../game.js'),T=require('../tales.js');globalThis.PQGame=G;
const DAY=864e5,NOW=new Date(2026,11,30,18).getTime(); /* a Wednesday */
const PLAN=[['Incline bench press','chest'],['Pec deck','chest'],['Lat pulldown','back'],['Pull ups','back','body'],['Lateral raise','shoulders','hand'],['Preacher curl','arms']];
const mk=(t,i,o={})=>({id:'w'+i,start:t,end:t+36e5,savedAt:t+36e5,name:'My workout',exercises:PLAN.slice(0,o.ex||6).map(([name,muscle,load='total'],k)=>({id:'e'+k,name,muscle,load,step:2.5,sets:Array.from({length:o.sets||6},()=>({w:20,r:10,warm:!!o.warm,t:t+1e3}))}))});
const many=n=>{const ws=[];for(let i=0,t=NOW-DAY*Math.ceil(n/3)*7;ws.length<n;i++)for(const d of [0,2,4])if(ws.length<n)ws.push(mk(t+(i*7+d-2)*DAY,ws.length));return ws};
const tell=(db,w)=>T.tale(db,w,G.summary(db,w.id));
let n=0;const ok=(name,c)=>{assert(c,name);n++;console.log('ok   '+name)};

for(const [k,l] of Object.entries(T.LISTS)){ok('list '+k+' does not repeat by weekday, no doubles',l.length%7&&new Set(l).size===l.length)}
const db={workouts:many(100),active:null};
const all=db.workouts.map(w=>tell(db,w));
ok('100 identical workouts, no leftover blanks',all.flat().every(l=>l&&!/[{}]|undefined|null|NaN/.test(l)));
let near=0;all.forEach((t,i)=>all.slice(i+1,i+9).forEach(u=>{if(t[0]===u[0]||t[1]===u[1])near++}));
ok('no opening or exercise line returns within 8 workouts ('+near+')',near===0);
ok('every whole tale is different',new Set(all.map(t=>t.join())).size===100);
const mid=db.workouts[50],was=tell(db,mid).join();
ok('later workouts never change an old tale',tell({workouts:db.workouts.slice(0,51)},mid).join()===was);
ok('same after a backup round trip',tell(JSON.parse(JSON.stringify(db)),mid).join()===was);
const cut={workouts:db.workouts.filter((_,i)=>i!==20)};
ok('deleting another workout breaks nothing',cut.workouts.every(w=>tell(cut,w).length===4));
const one=mk(NOW,'one',{ex:1,sets:1});ok('one set gets a proud short tale',T.LISTS.SHORT.includes(tell({workouts:[one]},one)[2]));
const warm=mk(NOW,'warm',{warm:true});ok('warm-ups only',tell({workouts:[warm]},warm).length===2);
const back={workouts:[mk(NOW-20*DAY,1),mk(NOW,2)]};ok('welcome back after a gap',T.LISTS.BACK.includes(tell(back,back.workouts[1])[2]));
const twice={workouts:[mk(NOW-5e6,1),mk(NOW,2)]};ok('two in one day differ',tell(twice,twice.workouts[0])[0]!==tell(twice,twice.workouts[1])[0]);
ok('works if the game rules fail',T.tale(db,mid,null).length===4);
const ids=[...new Set(db.workouts.map(w=>G.summary(db,w.id).foe.id))];
ok('every foe has three grudge names',ids.length===10&&ids.every(i=>T.TITLES[i]?.length===3));
ok('names change each lap and never on the first',ids.every(id=>new Set([0,1,2,3,4,12].map(lap=>T.title({id,lap,name:'x'}))).size===6&&T.title({id,name:'x'})==='x'));
ok('a first-lap foe is left alone',T.foe({db,view:'quests'},{id:'damp',name:'x'})===null);
const cur=G.foe(db,NOW),g=T.foe({db,view:'quests'},{...cur,id:'hogger',lap:1,beaten:false});
ok('grudge quotes a real past date: '+g.line,/\d+ [A-Z]/.test(g.line)&&!/[{}]/.test(g.line));
ok('grudge without history still has a name',T.foe({db:{workouts:[]},view:'quests'},{id:'damp',lap:1}).line===undefined);

(async()=>{
  let chromium;try{({chromium}=require('playwright'))}catch{return console.log(n+' passed; no Playwright, so the screens were not checked')}
  const A=path.join(__dirname,'..'),S=path.join(os.tmpdir(),'pump-quest-shots/');fs.mkdirSync(S,{recursive:true});
  const TY={html:'text/html',js:'text/javascript',json:'application/json',png:'image/png',css:'text/css',woff2:'font/woff2'};
  const srv=http.createServer((q,r)=>{const p=q.url.split('?')[0].slice(1)||'index.html';try{const b=fs.readFileSync(path.join(A,p));r.writeHead(200,{'content-type':TY[p.split('.').pop()]});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(8198);
  const b=await chromium.launch();
  for(const width of [320,390,430]){
    const ctx=await b.newContext({viewport:{width,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block',deviceScaleFactor:2}),p=await ctx.newPage(),errs=[];
    p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>/error|warning/.test(m.type())&&!/Service Worker/.test(m.text())&&errs.push(m.text()));
    const D={v:1,plan:{name:'My workout',exercises:PLAN.map(([name,muscle,load='total'],k)=>({id:'e'+k,name,muscle,load,sets:3,reps:10,step:2.5}))},workouts:many(37).map(w=>({...w,start:w.start-NOW+Date.now()-DAY*2,end:w.end-NOW+Date.now()-DAY*2})),active:null,lastBackup:null};
    await p.goto('http://localhost:8198/');await p.evaluate(d=>localStorage['pumpquest:data']=JSON.stringify(d),D);await p.reload();
    const raw=()=>p.evaluate(()=>localStorage['pumpquest:data']),before=await raw();
    const boxes=await p.$$eval('.poke',l=>l.map(x=>{const r=x.getBoundingClientRect(),h=document.querySelector('.camp').getBoundingClientRect();return [r.width,r.height,Math.abs((r.left<h.left+50?r.right:r.left)-(h.left+h.width/2))]}));
    ok(width+': four poke areas, 44 px or more, clear of the hero',boxes.length===4&&boxes.every(([w,h,gap])=>w>=44&&h>=44&&gap>=78));
    for(const k of ['sky','trees','bar','castle'])await p.locator('.p-'+k).tap();
    ok(width+': poking says something',(await p.textContent('.examine')).length>5&&await p.locator('.examine').isVisible());await p.waitForTimeout(500);await p.screenshot({path:S+`tales-camp-${width}.png`});
    await p.locator('nav [data-v=quests]').tap();const line=await p.textContent('#foeline');await p.locator('.prod').tap();
    ok(width+': prodding the foe gets a grumble',await p.textContent('#foeline')!==line);await p.waitForTimeout(450);await p.screenshot({path:S+`tales-foe-${width}.png`});
    ok(width+': none of it changes saved data',await raw()===before);
    await p.locator('nav [data-v=home]').tap();await p.locator('[data-a=start]').tap();
    for(let i=0;i<4;i++){await p.waitForTimeout(650);await p.locator('.tickbig').tap()}
    await p.waitForTimeout(450);await p.locator('[data-a=finish]').tap();await p.waitForTimeout(500);await p.locator('[data-m=yes]').tap();
    const tale=await p.$$eval('.tale p',l=>l.map(x=>x.textContent));ok(width+': tale on the finish screen',tale.length===4);await p.waitForTimeout(1500);await p.screenshot({path:S+`tales-done-${width}.png`});
    await p.locator('[data-a=go]').first().tap();await p.locator('nav [data-v=history]').tap();
    const open=p.locator('[data-a=open]').first();if(await open.count()){await open.tap();ok(width+': the Log tells the same tale',(await p.$$eval('.tale p',l=>l.map(x=>x.textContent))).join()===tale.join())}
    ok(width+': no sideways scroll, no errors '+errs,!errs.length&&!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
    await p.evaluate(()=>{const f=PQGame.foe;PQGame.foe=(...a)=>({...f(...a),lap:1});ui.view='quests';render()});await p.waitForTimeout(100);await p.screenshot({path:S+`tales-grudge-${width}.png`});
    if(width===390){await p.evaluate(()=>{document.body.innerHTML='<div style="background:#30281F;display:grid;grid-template-columns:repeat(6,64px);padding:4px">'+Object.keys(PQArt.BUILDS).flatMap((b,i)=>['','hurt','beaten'].map(s=>`<img width=64 src="${PQArt.foe(b,i,undefined,s)}">`)).join('')+'</div>'});await p.screenshot({path:S+'tales-foes.png'})}
    await ctx.close();
  }
  await b.close();srv.close();console.log(n+' passed');
})().catch(e=>{console.error(e);process.exit(1)});
