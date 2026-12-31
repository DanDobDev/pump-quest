/* Tired thumbs: the right set, the right numbers, the right plan. NODE_PATH=$(npm root -g) node tests/logging.test.js */
const {data,wo,run}=require('./kit');
const ex=(id,name,muscle='chest')=>({id,name,muscle,load:'total',step:2.5}),names=[['bench','Bench press'],['row','Row','back'],['press','Shoulder press','shoulders'],['curl','Curl','arms']];
const four=(done=true)=>{const p=data(0);p.plan.exercises=names.map(n=>({...ex(...n),sets:3,reps:10}));if(done)p.workouts=[wo(1,{exercises:names.map(n=>({...ex(...n),sets:[1,2,3].map(t=>({w:50,r:10,warm:false,t}))}))})];return p};
const T=(p,s)=>p.locator(s).first(),act=async p=>(await p.evaluate(()=>JSON.parse(localStorage['pumpquest:data']).active));
const dbl=async(p,s,gap=150)=>{await T(p,s).scrollIntoViewIfNeeded();const b=await T(p,s).boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;await p.touchscreen.tap(x,y);await p.waitForTimeout(gap);await p.touchscreen.tap(x,y);await p.waitForTimeout(100)};
const nx=p=>p.waitForTimeout(650),ticked=a=>a.exercises.map(e=>e.sets.filter(s=>s.t).length).join();
const whole=p=>p.selectOption('#grp','all'),own=async(p,g)=>{if(!await p.locator('[data-a=addex]').count())await p.locator('[data-k=lib]').click();await p.locator('[data-a=addex]').click()};
run(8126,{
  async 'a double tap that moves the page never ticks or removes a set'({p,seed,a,ok}){
    await seed(four());await dbl(p,'[data-a=start]');ok('start',ticked(await act(p))==='0,0,0,0');await nx(p);
    await dbl(p,'[data-a=pick][data-i="1"]');ok('choosing a set',ticked(await act(p))==='0,0,0,0');await nx(p);
    await dbl(p,'[data-a=addset]');const n=(await act(p));ok('add set',ticked(n)==='0,0,0,0');await nx(p);
    await whole(p);await nx(p);for(const i of [1,2,3,0]){const c=(await act(p)).exercises.map(e=>e.sets.length).join();await dbl(p,`[data-a=ex][data-i="${i}"]`);const d=await act(p);ok('exercise '+(i+1),ticked(d)==='0,0,0,0'&&d.exercises.map(e=>e.sets.length).join()===c&&!await p.locator('.sheet').count());await nx(p)}
    await p.locator('.tickbig').tap();await nx(p);ok('a single tap still works',ticked(await act(p))==='1,0,0,0'||ticked(await act(p)).includes('1'))},
  async 'double tapping Set done or Undo changes nothing else'({p,seed,a,ok}){
    await seed(four());const at=async(x,y)=>{await p.touchscreen.tap(x,y);await p.waitForTimeout(150);await p.touchscreen.tap(x,y);await p.waitForTimeout(100)};
    for(const [w,h] of [[390,844],[320,568]])for(const f of [.1,.5,.9]){
      await p.setViewportSize({width:w,height:h});await p.evaluate(()=>{db.active=null;ui.view='home';save();render('top')});await a('start').click();await nx(p);
      const b=await p.locator('.tickbig').boundingBox();await at(b.x+b.width*f,b.y+b.height/2);let s=(await act(p)).exercises[0].sets;
      ok(`Set done at ${f}, ${w} wide`,ticked(await act(p))==='1,0,0,0'&&s.every(x=>x.w===50&&x.r===10)&&await p.evaluate(()=>ui.si===1&&document.activeElement.tagName!=='INPUT'));
      const u=await a('toast').boundingBox();await at(u.x+u.width/2,u.y+u.height/2);ok('Undo',ticked(await act(p))==='0,0,0,0'&&await p.evaluate(()=>ui.ei===0&&!modalDone&&db.active.exercises.every(e=>e.sets.length===3)))}},
  async 'finish cannot skip the summary'({p,seed,a,ok}){await seed(four());await a('start').click();await nx(p);await p.locator('.tickbig').tap();await nx(p);await a('finish').click();await nx(p);await dbl(p,'[data-m=yes]',120);ok('summary shown',await p.evaluate(()=>ui.view)==='done')},
  async 'comes back to the exercise you were on'({p,seed,a,ok}){
    await seed(four());await a('start').click();await nx(p);await p.selectOption('#grp','biceps');await nx(p);await p.locator('.tickbig').click();
    await p.reload();ok('after reopening',await p.evaluate(()=>[ui.ei,ui.si].join())==='3,1');await a('go').click();await a('resume').click();ok('after Resume',await p.evaluate(()=>[ui.ei,ui.si].join())==='3,1')},
  async 'a skipped set is offered before the next exercise'({p,seed,a,ok}){await seed(four());await a('start').click();await nx(p);await p.locator('[data-a=tick][data-i="2"]').click();ok('back to set 1',await p.evaluate(()=>[ui.ei,ui.si].join())==='0,0')},
  async 'a corrected weight still carries down after reopening'({p,seed,a,ok}){
    await seed(four(false));await a('start').click();await nx(p);await p.fill('#fw','225');await p.locator('.tickbig').click();await p.reload();await nx(p);
    await p.locator('[data-a=tick][data-i="0"]').click();await p.fill('#fw','22.5');await nx(p);await p.locator('.tickbig').click();ok('all 22.5',(await act(p)).exercises[0].sets.every(s=>s.w===22.5));
    await a('addset').click();await nx(p);await p.locator('[data-a=pick][data-i="1"]').click();await nx(p);await p.fill('#fw','25');await p.locator('.tickbig').click();const s=(await act(p)).exercises[0].sets.map(s=>s.w).join();ok('added set follows too: '+s,s==='22.5,25,25,25')},
  async 'undo after an untick puts that set back and touches no other'({p,seed,a,ok}){
    await seed(four());await a('start').click();for(let i=0;i<2;i++){await nx(p);await p.locator('.tickbig').click()}const t=(await act(p)).exercises[0].sets[0].t;
    await nx(p);await p.locator('[data-a=tick][data-i="0"]').click();ok('unticked',ticked(await act(p))==='1,0,0,0');await a('toast').click();const s=(await act(p)).exercises[0].sets;ok('both ticked, same time',s[0].t===t&&s[1].t>0&&!s[2].t)},
  async 'finishing never brings back what you took out of the plan'({p,seed,a,ok,raw,yes}){
    await seed(four());await a('start').click();await nx(p);await p.locator('.tickbig').click();await p.evaluate(()=>{db.plan.exercises.splice(1,1);db.plan.exercises[0].sets=5;save()});await nx(p);
    await a('finish').click();ok('nothing offered',await p.locator('.sheet input').count()===0);await yes();const d=await raw();ok('plan as you left it',d.plan.exercises.map(e=>e.id+e.sets).join()==='bench5,press3,curl3');
    ok('no working notes left in the log',!/"(added|n0|auto)"/.test(JSON.stringify(d.workouts)))},
  async 'new exercises and set counts are separate choices'({p,seed,a,ok,raw,yes}){
    await seed(four());await a('start').click();await nx(p);await p.locator('.tickbig').click();await a('addset').click();
    await own(p);await nx(p);await p.fill('#xn','Cable fly');await p.locator('[data-m=save]').click();await nx(p);await p.fill('#fw','10');await p.locator('.tickbig').click();await nx(p);
    await own(p);await p.fill('#xn','Never done');await nx(p);await p.locator('[data-m=save]').click();await nx(p);await p.reload();
    await a('finish').click();ok('two boxes',await p.locator('.sheet input').count()===2&&await p.locator('[name=added]').isChecked()&&!await p.locator('[name=counts]').isChecked());await yes();
    const d=await raw();ok('only the one you did is added',d.plan.exercises.map(e=>e.name+e.sets).join()==='Bench press3,Row3,Shoulder press3,Curl3,Cable fly3')},
  async 'one muscle group at a time'({p,seed,a,ok}){
    const seen=()=>p.evaluate(()=>[...document.querySelectorAll('.exhead h3')].map(e=>e.textContent).join());
    await seed(four());await a('start').click();await nx(p);ok('starts on the first group',await seen()==='Bench press');
    for(let i=0;i<3;i++){await p.locator('.tickbig').click();await nx(p)}ok('a finished group moves on by itself',await seen()==='Row'&&await p.inputValue('#grp')==='back');
    ok('the list says how far along',(await p.textContent('#grp')).includes('Chest: done'));
    await p.selectOption('#grp','all');ok('whole workout',await seen()==='Bench press,Row,Shoulder press,Curl');
    await p.locator('.tickbig').click();await nx(p);ok('stays on the whole workout',await p.inputValue('#grp')==='all');
    await p.selectOption('#grp','quads');ok('a new group offers its exercises',await seen()===''&&await p.locator('[data-n=Squat]').count()===1);
    await p.selectOption('#grp','chest');await p.selectOption('#grp','back');ok('back where you were',await p.evaluate(()=>ui.ei===1&&ui.si===1));
    await p.reload();ok('reopening keeps the place',await seen()==='Row')},
  async 'adding from the list'({p,seed,a,ok,raw,yes}){
    const d=four();d.workouts.unshift(wo(5,{exercises:[{...ex('mylegs','Leg press','other'),sets:[1,2,3].map(t=>({w:120,r:8,warm:false,t}))}]}));await seed(d);await a('start').click();await nx(p);
    await p.selectOption('#grp','quads');await nx(p);{const t=await p.locator('.choice').first().innerText();if(!t.includes('120'))console.log(JSON.stringify(t))}ok('your own come first, with the last set',/^Leg press\s*Last:\s120\skg\s×\s8/.test((await p.locator('.choice').first().innerText()).replace(/\n/g,' ')));
    await dbl(p,'[data-n="Leg press"]');let w=await act(p);ok('a double tap adds one and ticks nothing',w.exercises.length===5&&ticked(w)==='0,0,0,0,0');ok('same history, weight filled in',w.exercises[4].id==='mylegs'&&await p.inputValue('#fw')==='120');
    await nx(p);await a('toast').click();ok('undo',(await act(p)).exercises.length===4);await nx(p);
    await p.selectOption('#grp','core');await nx(p);await p.locator('.choice').first().click();await nx(p);await p.fill('#fw','5');await p.locator('.tickbig').click();await nx(p);
    await a('finish').click();ok('offers to keep it',await p.locator('[name=added]').isChecked());await yes();const r=await raw();ok('in the plan, old muscle names in the log',r.plan.exercises.length===5&&r.workouts.every(w=>w.exercises.every(e=>['shoulders','chest','back','arms','other'].includes(e.muscle))))},
  async 'filling the plan from the list'({p,seed,a,ok,raw}){
    await seed(four());await p.locator('nav [data-v=plan]').click();await a('library').click();await nx(p);await p.selectOption('#lg','hamstrings');const c=()=>p.locator('.choice').first();
    await c().click();await c().and(p.locator('[aria-pressed=true]')).waitFor();let x=(await raw()).plan.exercises;ok('added',x.length===5&&x[4].muscle==='other');
    await nx(p);await c().click();ok('a later tap takes it out',(await raw()).plan.exercises.length===4);await nx(p);await dbl(p,'.choice >> nth=3');ok('a double tap adds just one',(await raw()).plan.exercises.length===5);await p.locator('[data-m=done]').click();
    await a('more').click();await p.locator('[data-a=down][data-i="0"]').click();ok('order',(await raw()).plan.exercises[0].id==='row')},
  async 'whole workout goes in order and is remembered; removing stays in the group'({p,seed,a,ok}){
    const d=four();d.plan.exercises.splice(2,0,{...ex('fly','Cable fly'),load:'hand',sets:3,reps:10});await seed(d);await a('start').click();await nx(p);
    await a('editlive').click();await nx(p);await p.locator('[data-m=delete]').click();ok('next chest exercise',await p.textContent('.top .who')==='Cable fly');await nx(p);await a('toast').click();await nx(p);
    await p.selectOption('#grp','all');for(let i=0;i<3;i++){await p.locator('.tickbig').click();await nx(p)}ok('in order',await p.textContent('.top .who')==='Row');
    await p.reload();ok('still the whole workout',await p.inputValue('#grp')==='all');
    const r=await p.evaluate(()=>{const t=document.querySelector('.top').getBoundingClientRect(),c=document.querySelector('.cur').getBoundingClientRect();return c.top>=t.bottom-1&&c.bottom<=innerHeight});ok('the set is in view',r)},
  async 'works without the exercise list file'({p,seed,a,ok}){
    await p.addInitScript(()=>Object.defineProperty(window,'PQLibrary',{get:()=>undefined,set(){}}));await seed(four());await a('start').click();await nx(p);await p.locator('.tickbig').click();ok('logs',ticked(await act(p))==='1,0,0,0');
    await p.selectOption('#grp','arms');ok('groups fall back to the five '+await p.textContent('.exhead h3'),(await p.textContent('.exhead h3'))==='Curl')},
  async 'undoing a delete cannot make a duplicate'({p,seed,a,ok,raw}){
    await seed(four());await p.locator('nav [data-v=plan]').click();await a('edit').click();await nx(p);await p.locator('[data-m=delete]').click();
    await p.locator('[data-a=edit][data-i="-1"]').click();await p.fill('#xn','bench press');await nx(p);await p.locator('[data-m=save]').click();if(await a('toast').isVisible())await a('toast').click();
    ok('one bench press',(await raw()).plan.exercises.filter(e=>/bench/i.test(e.name)).length===1)},
  async 'renaming mid-workout cannot copy a name in the plan'({p,seed,a,ok}){
    await seed(four());await a('start').click();await nx(p);await a('editlive').click();await nx(p);await p.locator('[data-m=delete]').click();await nx(p);await a('editlive').click();await p.fill('#xn','Bench press');await nx(p);await p.locator('[data-m=save]').click();ok('refused',(await p.textContent('#xe')).includes('already has'))}
});
