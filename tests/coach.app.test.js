/* Saved workouts, the plan builder and weight tips in Chrome: NODE_PATH=$(npm root -g) node tests/coach.app.test.js */
const {data,wo,run,DAY}=require('./kit');const nx=p=>p.waitForTimeout(470);
const N=Date.now(),sets=(w,rs,t)=>rs.map((r,i)=>({w,r,warm:false,t:t+i*2e5}));
const DOB=[['Incline bench press','chest'],['Bench press','chest'],['Pec deck','chest'],['Lat pulldown','back'],['Narrow grip row','back'],['Pull ups','back','body'],['Shoulder press','shoulders'],['Lateral raise','shoulders','hand'],['Triceps pushdown','arms'],['Dips','arms','body'],['Cable biceps curl','arms'],['Preacher curl','arms']].map(([name,muscle,load='total'],i)=>({id:'e'+i,name,muscle,load,step:2.5}));
const mine=(o={})=>({v:1,plan:{name:'My workout',starter:false,exercises:DOB.map(e=>({...e,sets:3,reps:10}))},workouts:[9,6,3].map((d,k)=>{const t=N-d*DAY;return {id:'d'+k,start:t,end:t+36e5,savedAt:t+36e5,name:'My workout',exercises:DOB.map((e,i)=>({...e,sets:sets(e.load==='body'?0:20+i*5,i===1?[12,12,12]:[10,9,8],t+6e4)}))}}),active:null,lastBackup:null,...o});
const plans=p=>p.evaluate(()=>({now:db.plan.name,others:(db.extra.coach?.others||[]).map(w=>w.name),at:db.extra.coach?.at}));
const goPlan=p=>p.evaluate(()=>acts.go({v:'plan'}));
const build=async(p,a)=>{await goPlan(p);await a('coach.start').click();await nx(p);await a('coach.make').click();await nx(p);await a('coach.accept').click();await nx(p)};
run(8143,{
  async 'nothing changes until you ask'({p,seed,ok,raw,a}){
    const d=mine();await seed(d);const was=await raw();
    for(const v of ['home','plan','hero','quests','history'])await p.evaluate(v=>acts.go({v}),v);
    ok('data untouched',JSON.stringify(await raw())===JSON.stringify(was));ok('no list for one workout',await p.locator('.wks').count()===0);
    await goPlan(p);await a('coach.start').click();await nx(p);await a('coach.make').click();ok('looking at a plan saves nothing',JSON.stringify(await raw())===JSON.stringify(was));
  },
  async 'build, use, undo, go back to my workout'({p,seed,ok,raw,a}){
    await seed(mine());const was=(await raw()).plan;await build(p,a);
    let s=await plans(p);ok('three workouts and mine: '+JSON.stringify(s),s.now==='Chest and shoulders'&&s.others.length===3&&s.others[2]==='My workout');
    ok('mine is identical',await p.evaluate(e=>JSON.stringify(db.extra.coach.others[2].exercises.map(({id,name,sets,reps})=>[id,name,sets,reps]))===e,JSON.stringify(was.exercises.map(({id,name,sets,reps})=>[id,name,sets,reps]))));
    ok('history joins on: '+await p.evaluate(()=>db.plan.exercises.map(e=>e.id)),await p.evaluate(()=>db.plan.exercises[0].id==='e0'));
    await a('toast').click();ok('undo puts everything back',JSON.stringify((await raw()).plan)===JSON.stringify(was)&&(await plans(p)).others.length===0);
    await build(p,a);await p.locator('[data-a="coach.pick"][data-i="3"]').click();s=await plans(p);ok('my workout is up next',s.now==='My workout'&&s.others.length===3);
    await p.reload();ok('and after a restart',(await plans(p)).now==='My workout')},
  async 'finishing takes turns, a set-aside workout stays'({p,seed,ok,a,yes}){
    await seed(mine());await build(p,a);const seen=[];
    const once=async()=>{await p.evaluate(()=>acts.go({v:'home'}));await a('start').click();await nx(p);const w=await p.locator('#fw').inputValue();if(!w)await p.fill('#fw','10');await p.locator('.tickbig').click();await p.waitForTimeout(650);await a('finish').click();await nx(p);await p.locator('[data-m=yes]').click();await nx(p);seen.push(await p.evaluate(()=>db.workouts.at(-1).name))};
    for(let i=0;i<4;i++)await once();ok(seen.join(', '),seen.join()==='Chest and shoulders,Back and arms,Upper body mix,Chest and shoulders');
    await goPlan(p);await p.locator('[data-a="coach.pick"][data-i="3"]').click();await nx(p);await once();ok('mine stays up',(await plans(p)).now==='My workout');
    await p.evaluate(()=>acts.go({v:'home'}));await a('coach.other').click();await nx(p);await p.locator('.sheet [data-m="1"]').click();ok('picked from Camp',(await plans(p)).now==='Back and arms')},
  async 'no switching during a workout'({p,seed,ok,a}){
    await seed(mine());await build(p,a);await p.evaluate(()=>acts.go({v:'home'}));await a('start').click();await goPlan(p);const was=JSON.stringify(await plans(p));
    await p.locator('[data-a="coach.pick"][data-i="2"]').click();await a('coach.drop').click();await a('coach.turns').click();await a('coach.start').click();ok('all refused',JSON.stringify(await plans(p))===was&&await p.locator('.wks').count()===1)},
  async 'weight tip: use, put back, ignore'({p,seed,ok,a,raw}){
    await seed(mine());await p.evaluate(()=>acts.go({v:'home'}));await a('start').click();await nx(p);ok('no tip on the first lift',await p.locator('.tip').count()===0);
    await p.locator('[data-a=ex][data-i="1"]').click();await nx(p);ok('tip: '+await p.textContent('.tip'),(await p.textContent('.tip')).includes('Use 27.5 kg'));ok('numbers are last time’s',await p.locator('#fw').inputValue()==='25');
    await a('coach.use').click();let e=(await raw()).active.exercises[1].sets;ok('used',e.every(s=>s.w===27.5&&s.r===8));await nx(p);await a('coach.use').click();e=(await raw()).active.exercises[1].sets;ok('put back',e.every(s=>s.w===25&&s.r===12));
    await p.locator('.tickbig').click();await nx(p);ok('ignoring it is fine',(await raw()).active.exercises[1].sets[0].w===25);await a('coach.use').click();e=(await raw()).active.exercises[1].sets;ok('a done set is never changed',e[0].w===25&&e[1].w===27.5);
    await goPlan(p);await a('coach.tips').click();await p.evaluate(()=>{acts.resume();ui.ei=1;ui.si=1;render()});ok('tips off',await p.locator('.tip').count()===0)},
  async 'edit, swap, add, delete'({p,seed,ok,a,raw}){
    await seed(mine());await goPlan(p);await a('coach.start').click();await nx(p);await p.locator('[data-k=days][data-v="4"]').click();await p.locator('[data-k=kit][data-v="m"]').click();await a('coach.make').click();
    const t=()=>p.locator('.lift h3').first().textContent(),x=await t();await nx(p);await a('coach.swap').click();ok('swap '+x+' for '+await t(),x!==await t());await nx(p);await a('coach.more').click();
    await a('coach.accept').click();await nx(p);ok('no cables in it',!(await p.evaluate(()=>JSON.stringify([db.plan,db.extra.coach.others.slice(0,3)]))).match(/Cable|Pec deck|pulldown|machine/));
    await p.locator('[data-a=edit][data-i="1"]').click();await nx(p);const id=await p.evaluate(()=>db.plan.exercises[1].id);await p.fill('#xn','Renamed lift');await p.locator('[data-m=save]').click();
    ok('one name everywhere',await p.evaluate(id=>db.extra.coach.others.flatMap(w=>w.exercises).filter(e=>e.id===id).every(e=>e.name==='Renamed lift'),id));
    const n=(await plans(p)).others.length;await a('coach.drop').click();ok('deleted',(await plans(p)).others.length===n-1);await a('toast').click();ok('undone',(await plans(p)).others.length===n);
    await nx(p);await a('coach.add').click();await nx(p);await p.fill('#cn','Leg day');await p.locator('[data-m=yes]').click();ok('added',(await plans(p)).now==='Leg day'&&(await plans(p)).others.length===n+1);
    await p.locator('[data-a=edit][data-i="-1"]').click();await nx(p);await p.fill('#xn','bench press');await p.locator('[data-m=save]').click();ok('re-adding a lift keeps its history',await p.evaluate(()=>db.plan.exercises[0].id==='e1'))},
  async 'built twice'({p,seed,ok,a}){
    await seed(mine());await build(p,a);await build(p,a);let s=await plans(p);ok('kept: '+[s.now,...s.others],s.others.length===6&&new Set([s.now,...s.others]).size===7);
    await goPlan(p);await a('coach.start').click();await nx(p);await a('coach.make').click();await a('coach.wipe').click();await nx(p);await a('coach.accept').click();s=await plans(p);ok('only the newest build replaced, mine kept: '+[s.now,...s.others],s.others.length===6&&s.others.includes('My workout'))},
  async 'undo after another tab has saved'({p,ctx,U,seed,ok,a}){
    await seed(mine());await build(p,a);const q=await ctx.newPage();await q.goto(U);await q.evaluate(()=>{db.lastBackup=5;save()});await p.waitForTimeout(200);if(await a('toast').isVisible())await a('toast').click();
    await q.reload();const s=await plans(q);ok('clean undo, the other tab’s change kept: '+JSON.stringify(s),s.now==='My workout'&&!s.others.length&&await q.evaluate(()=>db.lastBackup===5&&db.plan.exercises.length===12))},
  async 'renamed lifts never share an id'({p,seed,ok,a,raw}){
    const d=mine();d.plan.exercises[1].name='Smith bench';await seed(d);await goPlan(p);await a('coach.start').click();await nx(p);await a('coach.make').click();
    for(let i=0;i<8;i++){await nx(p);await p.locator('[data-a="coach.swap"][data-k="1"]').first().click()}
    await nx(p);await a('coach.accept').click();const n=(await raw()).plan.exercises;await p.reload();ok('none dropped on reload',await p.evaluate(()=>db.plan.exercises.length)===n.length&&new Set(n.map(e=>e.id)).size===n.length);
    await goPlan(p);await a('coach.add').click();await nx(p);await p.locator('[data-m=yes]').click();await p.locator('[data-a=edit][data-i="-1"]').click();await nx(p);await p.fill('#xn','Bench press');await p.locator('[data-m=save]').click();ok('old name gets its own id',await p.evaluate(()=>db.plan.exercises[0].id!=='e1'));
    await nx(p);await p.locator('[data-a=edit][data-i="-1"]').click();await nx(p);await p.fill('#xn','Incline bench press');await p.locator('[data-m=save]').click();await nx(p);await p.locator('[data-a=edit][data-i="1"]').click();await nx(p);await p.fill('#xn','Pec deck');await p.locator('[data-m=save]').click();ok('no double names elsewhere: '+await p.textContent('#xe'),(await p.textContent('#xe')).includes('already has'))},
  async 'finish card uses the workout just done'({p,seed,ok,a}){
    const d=mine({workouts:[]}),B=n=>({id:'e1',name:'Bench press',muscle:'chest',load:'total',step:2.5,sets:3,reps:n});d.plan={name:'A',exercises:[B(12)]};d.extra={coach:{others:[{name:'B',turns:true,built:1,exercises:[B(10)]}],at:1,turns:true,built:1}};await seed(d);
    await a('start').click();await nx(p);await p.evaluate(()=>{db.active.exercises[0].sets.forEach(s=>Object.assign(s,{w:60,r:12,t:Date.now()}));finish()});ok('12s are not the top of 10 to 14',!(await p.textContent('main')).includes('Ready for more'));ok('B is next',(await plans(p)).now==='B')},
  async 'double taps on the way in'({p,seed,ok,a}){
    await seed(mine());const ans=()=>p.evaluate(()=>[...document.querySelectorAll('main [aria-pressed=true]')].map(b=>b.dataset.v).join());
    for(const w of [320,390,430]){await p.setViewportSize({width:w,height:844});await goPlan(p);const tap=async s=>{const l=a(s);await l.scrollIntoViewIfNeeded();const b=await l.boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;await p.touchscreen.tap(x,y);await p.waitForTimeout(130);await p.touchscreen.tap(x,y);await p.waitForTimeout(500)};
      await tap('coach.start');const one=await ans();await a('coach.make').click();await nx(p);await tap('coach.again');ok(w+' '+one,one==='looks,0,3,b,m,d,p,normal'&&await ans()===one)}},
  async 'backup and restore'({p,seed,ok,a,raw,file,yes}){
    await seed(mine());await build(p,a);await p.evaluate(()=>acts.go({v:'home'}));const was=await raw();
    const [dl]=await Promise.all([p.waitForEvent('download'),a('backup').click()]);const b=JSON.parse(require('fs').readFileSync(await dl.path(),'utf8'));
    await seed(mine({workouts:[]}));await file(b);await yes();let d=await raw();ok('all workouts back',JSON.stringify([d.plan,d.extra.coach])===JSON.stringify([was.plan,was.extra.coach]));
    await file(mine({extra:{coach:{others:[{name:5,exercises:[null,{name:'<b>x</b>',sets:1e9,reps:'a'}]},7,{exercises:'no'}],at:99,turns:'yes'}}}));await yes();await goPlan(p);d=await raw();ok('damaged data is tidied',d.extra.coach.others.length===1&&d.extra.coach.others[0].exercises[0].sets===20&&d.extra.coach.at===1);ok('names are escaped',await p.locator('main b b').count()===0)},
  async 'logger works without it'({p,ctx,U,seed,ok,a,raw}){
    await seed(mine());await build(p,a);const was=(await raw()).extra.coach;await ctx.route('**/coach*.js',r=>r.abort());await ctx.route('**/sw.js',r=>r.abort());await p.evaluate(()=>navigator.serviceWorker.getRegistrations().then(r=>Promise.all(r.map(x=>x.unregister()))));await p.reload();ok('gone',await p.evaluate(()=>!window.PQCoach));
    await a('start').click();await nx(p);await p.locator('.tickbig').click();await p.waitForTimeout(650);await a('finish').click();await nx(p);await p.locator('[data-m=yes]').click();const d=await raw();ok('logged, plans kept',d.workouts.length===4&&JSON.stringify(d.extra.coach)===JSON.stringify(was))},
  async 'fits a small phone'({p,seed,ok,a}){
    await seed(mine());const wide=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);const bad=[];
    for(const w of [320,390]){await p.setViewportSize({width:w,height:700});await goPlan(p);if(await wide()>0)bad.push('plan'+w);await a('coach.start').click();await nx(p);if(await wide()>0)bad.push('ask'+w);await a('coach.make').click();await nx(p);if(await wide()>0)bad.push('review'+w);
      if(await p.evaluate(()=>[...document.querySelectorAll('main button')].some(b=>b.getBoundingClientRect().height<44)))bad.push('small button'+w)}
    ok('no sideways scroll, buttons 44 or more '+bad,!bad.length)}
});
