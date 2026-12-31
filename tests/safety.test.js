/* Ways a saved workout could get lost or a backup could mislead. NODE_PATH=$(npm root -g) node tests/safety.test.js */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const A=path.join(__dirname,'..'),T={html:'text/html',js:'text/javascript',json:'application/json',png:'image/png',css:'text/css',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{const p=q.url.split('?')[0].replace('/gym/','')||'index.html';try{const b=fs.readFileSync(path.join(A,p));r.writeHead(200,{'content-type':T[p.split('.').pop()]});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(8125);
const U='http://localhost:8125/gym/',KEY='pumpquest:data',DAY=864e5,T0=Date.now()-60*DAY;
const wo=(i,o={})=>({id:'w'+i,start:T0+i*DAY,end:T0+i*DAY+36e5,savedAt:T0+i*DAY+36e5,name:'My workout',exercises:[{id:'bench',name:'Bench press',muscle:'chest',load:'total',step:2.5,sets:[{w:60,r:10,warm:false,t:T0+i*DAY+1e6}]}],...o});
const data=(n,o={},from=0)=>({v:1,plan:{name:'My workout',starter:false,exercises:[{id:'bench',name:'Bench press',muscle:'chest',load:'total',step:2.5,sets:3,reps:10}]},workouts:Array.from({length:n},(_,i)=>wo(from+i)),active:null,lastBackup:null,...o});
const tests={
  async 'restoring twice still undoes to the first data'({p,seed,raw,file,yes,a,ok}){
    await seed(data(10));for(let i=0;i<2;i++){await file(data(2));await yes()}
    ok('restored',(await raw()).workouts.length===2);await a('unrestore').click();ok('says what comes back',(await p.textContent('.sheet')).includes('10 workouts'));await yes();ok('all 10 are back',(await raw()).workouts.length===10)},
  async 'finishing after a wrong restore keeps the undo, and undo keeps the new workout'({p,seed,raw,file,yes,a,ok}){
    await seed(data(10));await file(data(2));ok('warns about workouts in no backup',(await p.textContent('.sheet')).includes('including 10 not in any backup'));await yes();
    await a('start').click();await p.locator('.tickbig').click();await a('finish').click();await yes();await a('go').click();
    await a('unrestore').click();await yes();const d=await raw();ok('10 old and 1 new',d.workouts.length===11&&d.workouts.filter(w=>!w.bk).length===11)},
  async 'a backup holding a workout in progress says so'({p,seed,file,ok}){await seed(data(1));await file(data(2,{active:{...wo(9),end:null}}));ok('mentioned',(await p.textContent('.sheet')).includes('one still in progress'))},
  async 'a page woken by Back reloads'({p,seed,raw,a,ok}){
    await seed(data(3));await p.evaluate(()=>{const d=JSON.parse(localStorage['pumpquest:data']);d.workouts.push({...d.workouts[0],id:'new'});localStorage['pumpquest:data']=JSON.stringify(d)});
    await Promise.all([p.waitForEvent('load'),p.evaluate(()=>{dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))})]);await a('start').click();ok('newer workout survives',(await raw()).workouts.length===4)},
  async 'a failed read is not mistaken for a new phone'({ctx,p,seed,raw,a,ok}){
    await seed(data(5));await p.addInitScript(()=>{if(sessionStorage.once)return;sessionStorage.once=1;Storage.prototype.getItem=function(){throw Error('io')}});
    await p.reload();await a('start').click();ok('nothing saved over it',(await p.evaluate(()=>JSON.parse(localStorage['pumpquest:data']).workouts.length))===5);
    ok('explains',(await p.textContent('main')).includes("couldn't be opened"));await a('reload').click();await a('start').waitFor();ok('reopens',(await raw()).workouts.length===5&&!(await p.textContent('main')).includes("couldn't be opened"))},
  async 'unreadable data is kept, twice over, and can be saved'({p,ok,a,yes}){
    for(const t of ['{one','{two']){await p.evaluate(t=>localStorage['pumpquest:data']=t,t);await p.reload()}
    ok('both kept',await p.evaluate(()=>localStorage['pumpquest:unreadable']+localStorage['pumpquest:unreadable-2'])==='{one{two');
    await a('start').click();await p.reload();await a('go').click();ok('note stays after saving',await a('savebroken').count()===1);
    const [dl]=await Promise.all([p.waitForEvent('download'),a('savebroken').click()]);ok('file holds both',/\{one[^]*\{two/.test(fs.readFileSync(await dl.path(),'utf8')));
    await a('dropbroken').click();await yes();ok('note can be cleared',await a('savebroken').count()===0)},
  async 'unreadable data too big to set aside is never written over'({p,ok,a}){
    await p.evaluate(()=>localStorage['pumpquest:data']='{'+'x'.repeat(3e6));await p.reload();ok('honest',(await p.textContent('main')).includes('no room to set it aside'));
    const len=()=>p.evaluate(()=>localStorage['pumpquest:data'].length);await a('start').click();ok('original untouched',await len()===3e6+1);
    await Promise.all([p.waitForEvent('download'),a('savebroken').click()]);await a('start').click();ok('carries on once a copy is saved',await len()<1e5)},
  async 'one bad workout keeps the original'({p,seed,ok}){const d=data(3);d.workouts[1].start='x';await seed(d);ok('kept',await p.evaluate(()=>db.workouts.length===2&&!!localStorage['pumpquest:unreadable']))},
  async 'the backup count does not trust the clock'({p,seed,ok,raw,a}){
    await seed(data(1,{lastBackup:Date.now()+30*DAY}));ok('future backup date ignored',(await p.textContent('main')).includes('1 workout would be lost'));
    const d=data(2,{lastBackup:T0+1.5*DAY-DAY});await seed(d);ok('old data: earlier ones count as backed up',(await raw())&&await p.evaluate(()=>db.workouts.map(w=>w.bk).join())==='true,false');
    await Promise.all([p.waitForEvent('download'),a('backup').click()]);ok('all backed up',(await p.textContent('main')).includes('Every finished workout is backed up')&&(await raw()).workouts.every(w=>w.bk))},
  async 'copying text is not a backup until it is pasted'({p,seed,ok,raw,a,yes,file}){
    await seed(data(2));await p.evaluate(()=>{navigator.canShare=()=>true;navigator.share=()=>new Promise(()=>{});});
    await a('backup').click();await p.waitForTimeout(3100);await a('backup').click();ok('a stuck share offers the text',await p.locator('#ct').count()===1);
    const text=await p.inputValue('#ct');await p.waitForTimeout(500);await p.locator('[data-m=copy]').click();ok('copying claims nothing',(await raw()).lastBackup===null);
    await p.locator('[data-m=done]').click();ok('confirmed',(await raw()).lastBackup>0&&(await raw()).workouts.every(w=>w.bk));
    await a('paste').click();await p.fill('#pt',text.replace(/"/g,(m,i)=>i%2?'\u201C':'\u201D'));await yes();ok('curled quotes still restore',(await p.textContent('.sheet')).includes('It has 2 workouts'));await yes();ok('restored from text',(await raw()).workouts.length===2)},
  async 'cancelling a share claims nothing'({p,seed,ok,raw,a}){await seed(data(2));await p.evaluate(()=>{navigator.canShare=()=>true;navigator.share=async()=>{throw new DOMException('x','AbortError')}});await a('backup').click();ok('not backed up',(await raw()).lastBackup===null)},
  async 'a backup too big for the phone changes nothing'({p,seed,ok,raw,file,yes}){await seed(data(2));await file({...data(1),extra:{},workouts:Array.from({length:24e3},(_,i)=>wo(i))});await yes();const t=await p.textContent('#toast');ok('says so: '+t,t.includes('too big'));ok('same data, no undo link',(await raw()).workouts.length===2&&await p.locator('[data-a=unrestore]').count()===0&&!(await p.textContent('main')).includes("Saving isn't"))},
  async 'emoji names stay small and survive'({p,seed,ok}){const d=data(1);d.plan.name='Dob’s 💪 day';await seed(d);await p.evaluate(()=>save());ok('plain text only',await p.evaluate(()=>/^[\x00-\x7f]*$/.test(localStorage['pumpquest:data'])));await p.reload();ok('name intact',await p.evaluate(()=>db.plan.name)==='Dob’s 💪 day')},
  async 'a workout keeps its day abroad'({b,seed,ok,p}){const at=Date.UTC(2026,5,7,19);await seed(data(0,{workouts:[wo(1,{start:at,end:at+1,savedAt:at+1})]}));const day=await p.evaluate(()=>{save();return db.workouts[0].day});
    const c=await b.newContext({timezoneId:'Asia/Tokyo'}),q=await c.newPage();await q.goto(U);const s=await p.evaluate(()=>localStorage['pumpquest:data']);await q.evaluate(s=>localStorage['pumpquest:data']=s,s);await q.reload();ok('same day in Tokyo',await q.evaluate(()=>db.workouts[0].day)===day&&day===Date.UTC(2026,5,7)/DAY);await c.close()}
};
(async()=>{
  const b=await chromium.launch(),names=Object.keys(tests).filter(n=>!process.argv[2]||n.includes(process.argv[2]));let bad=0;
  const one=async n=>{const out=[],ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,timezoneId:'Europe/London',acceptDownloads:true}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(8000);
    const ok=(t,c)=>{out.push((c?'  ok   ':'  FAIL ')+t);if(!c)bad++},a=x=>p.locator(`[data-a="${x}"]`).first();
    try{await p.goto(U);await tests[n]({b,ctx,p,ok,a,raw:()=>p.evaluate(()=>JSON.parse(localStorage['pumpquest:data'])),
      seed:async d=>{await p.evaluate(d=>localStorage['pumpquest:data']=d,JSON.stringify(d));await p.reload()},
      file:async d=>{const f=path.join(os.tmpdir(),'pq-'+Math.random().toString(36).slice(2)+'.txt');fs.writeFileSync(f,JSON.stringify(d));await p.setInputFiles('#file',f);await p.waitForSelector('.sheet');fs.unlinkSync(f)},
      yes:async()=>{await p.waitForTimeout(470);await p.locator('[data-m=yes]').click()}});ok('no errors '+errs.join(),!errs.length)}
    catch(e){ok(e.message.split('\n').slice(0,4).join(' '),false)}
    await ctx.close();console.log(n+'\n'+out.join('\n'))};
  /* four at a time */
  const q=[...names];await Promise.all([1,2,3,4].map(async()=>{while(q.length)await one(q.shift())}));
  await b.close();srv.close();console.log(bad?bad+' failed':'All passed');process.exitCode=bad?1:0;
})();
