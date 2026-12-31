/* Ways a saved workout could get lost or a backup could mislead. NODE_PATH=$(npm root -g) node tests/safety.test.js */
const fs=require('fs'),{DAY,T0,wo,data,run}=require('./kit');
const tests={
  async 'restoring twice still undoes to the first data'({p,seed,raw,file,yes,a,ok}){
    await seed(data(10));for(let i=0;i<2;i++){await file(data(2));await yes()}
    ok('restored',(await raw()).workouts.length===2);await a('unrestore').click();ok('says what comes back',(await p.textContent('.sheet')).includes('10 workouts'));await yes();ok('all 10 are back',(await raw()).workouts.length===10)},
  async 'finishing after a wrong restore keeps the undo, and undo keeps the new workout'({p,seed,raw,file,yes,a,ok}){
    await seed(data(10));await file(data(2));ok('warns about workouts in no backup',(await p.textContent('.sheet')).includes('including 10 not in any backup'));await yes();
    await a('start').click();await p.waitForTimeout(450);await p.locator('.tickbig').click();await p.waitForTimeout(450);await a('finish').click();await yes();await a('go').click();
    await a('unrestore').click();await yes();const d=await raw();ok('10 old and 1 new',d.workouts.length===11&&d.workouts.filter(w=>!w.bk).length===11)},
  async 'body entries are mentioned, and entries added after a restore survive its undo'({p,seed,raw,file,yes,a,ok}){
    const t=await p.evaluate(()=>dayNo(Date.now()));await seed(data(2,{extra:{charts:{rows:[[t-9,79],[t-2,80]],at:1}}}));await file(data(1,{extra:{charts:{rows:[[t-30,99]]}}}));ok('mentioned',(await p.textContent('.sheet')).includes('your 2 body entries'));await yes();
    await p.evaluate(t=>{db.extra={...db.extra,charts:{rows:[[t-30,99],[t,81]]}};save()},t);await a('unrestore').click();await yes();ok('both kept, the other file dropped',JSON.stringify((await raw()).extra.charts.rows.map(r=>r[1]))==='[79,80,81]')},
  async 'a wrong second restore can be undone'({p,seed,raw,file,yes,a,ok}){
    await seed(data(0));await file(data(20));await yes();await a('start').click();await p.waitForTimeout(450);await p.locator('.tickbig').click();await p.waitForTimeout(450);await a('finish').click();await yes();await p.waitForTimeout(450);await a('go').click();
    await file(data(2,{},40));await yes();await a('unrestore').click();await yes();ok('all 21 are back',(await raw()).workouts.length===21)},
  async 'undoing a restore keeps corrections made since'({p,seed,raw,file,yes,a,ok}){
    await seed(data(3));await file(data(3));await yes();await p.evaluate(()=>{db.workouts=db.workouts.map(w=>w.id==='w1'?{...w,bk:false,exercises:[{...w.exercises[0],sets:[{...w.exercises[0].sets[0],r:7}]}]}:w);save()});
    await a('unrestore').click();await yes();ok('still 7',(await raw()).workouts.find(w=>w.id==='w1').exercises[0].sets[0].r===7)},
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
  async 'a workout keeps its day abroad'({U,b,seed,ok,p}){const at=Date.UTC(2026,5,7,19);await seed(data(0,{workouts:[wo(1,{start:at,end:at+1,savedAt:at+1})]}));const day=await p.evaluate(()=>{save();return db.workouts[0].day});
    const c=await b.newContext({timezoneId:'Asia/Tokyo'}),q=await c.newPage();await q.goto(U);const s=await p.evaluate(()=>localStorage['pumpquest:data']);await q.evaluate(s=>localStorage['pumpquest:data']=s,s);await q.reload();ok('same day in Tokyo',await q.evaluate(()=>db.workouts[0].day)===day&&day===Date.UTC(2026,5,7)/DAY);await c.close()}
};
run(8125,tests);
