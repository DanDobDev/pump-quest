/* Correcting the log, reading at a glance, keyboard and VoiceOver. NODE_PATH=$(npm root -g) node tests/polish.test.js */
const {data,wo,run,T0,DAY}=require('./kit');
const nx=p=>p.waitForTimeout(500);
run(8127,{
  async 'a slip in a finished workout can be corrected, and undone'({p,seed,a,ok,raw}){
    const d=data(3,{workouts:[wo(1),wo(3,{bk:true,exercises:[{...wo(1).exercises[0],sets:[{w:100,r:10,warm:false,t:5},{w:100,r:10,warm:false,t:6}]}]}),wo(5,{exercises:[{...wo(1).exercises[0],sets:[{w:62.5,r:10,warm:false,t:7}]}]})]});await seed(d);
    const best=()=>p.evaluate(()=>PQGame.state(db).bests[0].w);ok('typo is the best',await best()===100);
    await p.locator('nav [data-v=history]').click();await p.locator('[data-a=open][data-id=w3]').click();await a('editlog').click();await nx(p);
    await p.fill('[data-w="0"]','');await p.locator('[data-m=yes]').click();ok('empty refused',(await p.textContent('#xe')).includes('needs a number'));
    await p.fill('[data-w="0"]','62,5');await p.fill('[data-r="1"]','0');await p.locator('[data-m=yes]').click();const w=(await raw()).workouts[1];
    ok('saved, and needs backing up again',w.exercises[0].sets.length===1&&w.exercises[0].sets[0].w===62.5&&w.bk===false);ok('best follows',await best()===62.5);
    await a('toast').click();ok('undone',(await raw()).workouts[1].exercises[0].sets.length===2);
    await a('editlog').click();await nx(p);for(const i of [0,1])await p.fill(`[data-r="${i}"]`,'0');await p.locator('[data-m=yes]').click();ok('cannot empty a workout',(await p.textContent('#xe')).includes('delete the workout'))},
  async 'sheets hold the keyboard focus and have a name'({p,seed,ok}){
    await seed(data(1));await p.locator('nav [data-v=plan]').click();await p.locator('[data-a=edit]').first().click();ok('named',await p.locator('.sheet').getAttribute('aria-label')==='Edit exercise');
    for(let i=0;i<12;i++)await p.keyboard.press('Tab');ok('focus stays out of the page behind',!await p.evaluate(()=>!!document.activeElement.closest('main,nav')));await p.keyboard.press('Escape');ok('page usable again',!await p.evaluate(()=>document.querySelector('#app').inert))},
  async 'keyboard focus survives a redraw'({p,seed,a,ok}){
    await seed(data(1));const at=()=>p.evaluate(()=>[document.activeElement.dataset.a,document.activeElement.className].join(' '));
    await a('start').focus();await p.keyboard.press('Enter');ok('start: '+await at(),(await at()).includes('tickbig'));await nx(p);await p.waitForTimeout(200);await p.keyboard.press('Enter');ok('tick: '+await at(),(await at()).includes('tickbig'));
    await a('warm').focus();await p.keyboard.press('Enter');ok('warm-up',(await at()).startsWith('warm'));ok('spoken',await p.evaluate(()=>document.querySelector('#say').textContent.length>0))},
  async 'nothing covers the numbers'({p,seed,a,ok}){
    const d=data(4);await seed(d);for(const [w,h] of [[390,844],[320,568],[430,932]]){await p.setViewportSize({width:w,height:h});await a('start').click().catch(()=>{});await nx(p);await p.waitForTimeout(200);await p.locator('.tickbig').click();await p.waitForSelector('.drop');
      const c=await p.evaluate(()=>{const b=document.querySelector('.drop').getBoundingClientRect(),t=document.querySelector('.top').getBoundingClientRect();return b.right<=innerWidth+1&&b.bottom<=t.bottom+12&&document.documentElement.scrollWidth<=innerWidth});ok('XP stays in the header at '+w,c);
      await p.evaluate(()=>{db.active=null;save();ui.view='home';render()})}
    const f=data(0);await seed(f);await a('start').click();await nx(p);await p.locator('.tickbig').click();const t=await p.locator('#toast').boundingBox();ok('"Enter the weight" sits clear of a keyboard',t.y+t.height<300)},
  async 'body exercises are guessed'({p,ok}){ok('guess',await p.evaluate(()=>['Sit ups','Plank','Hanging leg raise','Cable crunch','Weighted plank','Bench press'].map(n=>guess(n).load).join())==='body,body,body,total,total,total')},
  async 'small and zoomed screens'({p,seed,a,ok}){await seed(data(4));await a('start').click();for(const w of [195,280,320]){await p.setViewportSize({width:w,height:500});ok('header fits at '+w,await p.evaluate(()=>document.querySelector('.top').offsetHeight-(document.querySelector('.rest')?.offsetHeight||0))<100)}}
});
