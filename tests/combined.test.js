/* Where the logger, stats, hero and backups meet. NODE_PATH=$(npm root -g) node tests/combined.test.js */
const {data,wo,run,DAY}=require('./kit');const nx=p=>p.waitForTimeout(500);
const set=(w,r=10)=>[{w,r,warm:false,t:5}],one=(i,w,o={})=>wo(i,{exercises:[{...wo(1).exercises[0],sets:set(w)}],...o});
run(8128,{
  async 'correcting a set updates charts, records, hero and foe'({p,seed,a,ok}){
    await seed(data(0,{workouts:[one(20,60),one(56,90),one(58,62.5)]}));
    const all=()=>p.evaluate(()=>JSON.stringify({best:PQGame.state(db).bests[0].w,hero:Hero.growth(db.workouts).chest.size,xp:PQGame.state(db).xp}));const before=await all();
    await p.evaluate(()=>acts.go({v:'history'}));await p.locator('[data-a=open][data-id=w56]').click();await a('editlog').click();await nx(p);await p.fill('[data-w="0"]','61');await p.locator('[data-m=yes]').click();
    const after=await all();ok('game and hero '+before+' '+after,JSON.parse(after).best===62.5&&JSON.parse(after).hero<JSON.parse(before).hero);await nx(p);
    ok('the list',(await p.textContent('main')).includes('61'));await p.locator('[data-a="charts.open"]').first().click();const t=await p.textContent('main');ok('its chart',t.includes('62.5')&&!t.includes('90 kg'));
    await p.locator('[data-a="charts.back"]').click();await p.locator('[data-a="charts.side"][data-v=charts]').click();await p.locator('[data-a="charts.tab"][data-v=records]').click();const r=await p.textContent('main');ok('records',r.includes('62.5')&&!r.includes('90 kg'))},
  async 'restore and undo carry body entries and the hero’s look'({p,seed,raw,file,yes,a,ok}){
    const t=await p.evaluate(()=>dayNo(Date.now())),mine={charts:{rows:[[t-3,80]],at:1},look:{look:{hair:'black'},wear:{head:'none'}}};
    await seed(data(3,{extra:mine}));const was=await p.evaluate(()=>JSON.stringify(db.extra));
    await file(data(1,{extra:{look:{look:{hair:'grey'}}}}));ok('body entry mentioned',(await p.textContent('.sheet')).includes('your 1 body entry'));await yes();ok('look from the file',(await raw()).extra.look.look.hair==='grey');
    await a('unrestore').click();await yes();const d=await raw();ok('all back',d.workouts.length===3&&JSON.stringify(d.extra)===was);
    const [dl]=await Promise.all([p.waitForEvent('download'),a('backup').click()]);const b=JSON.parse(require('fs').readFileSync(await dl.path(),'utf8'));ok('and in the backup file',JSON.stringify(b.extra)===was)},
  async 'locked things are tucked away, one tap from view'({p,seed,a,ok,raw}){
    await seed(data(4));const was=JSON.stringify(await raw()),n=q=>p.locator(q).count(),k=x=>p.locator(`[data-a=more][data-k="${x}"]`);
    await p.evaluate(()=>acts.go({v:'hero'}));const got=await p.evaluate(()=>PQGame.loot(db).filter(l=>l.got).length);
    ok('only found loot shows',await n('[data-k=loot][data-a=item]')===got&&got<36);await k('loot').click();ok('all loot on a tap',await n('[data-k=loot][data-a=item]')===36&&await n('[data-k=badge][data-a=item]')<20);await nx(p);
    await p.locator('[data-k=loot][aria-label$="not earned yet"]').first().click();ok('a locked one can be looked at',(await p.textContent('main')).includes('Not found yet.'));await nx(p);
    await k('loot').click();ok('and away again',await n('[data-k=loot][data-a=item]')===got&&!(await p.textContent('main')).includes('Not found yet.'));await nx(p);
    const b=await k('badge').boundingBox();await p.touchscreen.tap(b.x+9,b.y+9);await p.waitForTimeout(100);await p.touchscreen.tap(b.x+9,b.y+9);await nx(p);ok('a double tap opens once',await n('[data-k=badge][data-a=item]')===20);
    await p.evaluate(()=>acts.go({v:'quests'}));ok('one map: here and next',await n('.trail li')===2&&await p.getByRole('heading',{name:'The road',exact:true}).count()===1&&await n('.forks button')===2);await k('road').click();ok('all places on a tap',await n('.trail li')===10);
    await p.evaluate(()=>acts.go({v:'hero'}));ok('folded again next time',await n('[data-k=loot][data-a=item]')===got);
    await p.evaluate(()=>{ui.open=db.workouts.at(-1).id;ui.head='x';ui.view='done';render('top')});await p.locator('.forked').click();ok('the finish screen leads to the fork',await n('.forks button')===2);ok('nothing saved or changed',JSON.stringify(await raw())===was)},
  async 'a big haul is folded on the finish screen'({p,seed,ok}){
    await seed(data(3));await p.evaluate(()=>{const s=PQGame.summary;PQGame.summary=(...x)=>({...s(...x),quests:Array.from({length:7},(_,i)=>({text:'Q'+i})),pbs:[],loot:[],badges:[]});ui.open=db.workouts.at(-1).id;ui.head='x';ui.view='done';render('top')});
    const r=p.locator('.loots .row');ok('three first',await r.count()===3);await p.locator('[data-k=won]').click();ok('then all',await r.count()===7)},
  async 'a new hero with nothing yet'({p,seed,ok}){
    await seed(data(0));await p.evaluate(()=>acts.go({v:'hero'}));ok('says so',(await p.textContent('main')).includes('None yet. Workouts earn them.')&&await p.locator('[data-a=item]').count()===0);await p.locator('[data-k=badge]').click();ok('can still look',await p.locator('[data-a=item]').count()===20)},
  async 'big saved data is never dropped quietly'({p,seed,ok,raw}){
    const ex=i=>({id:'e'+i,name:'Exercise with quite a long name '+i,muscle:'chest',load:'total',step:2.5,sets:3,reps:10}),others=Array.from({length:60},(_,i)=>({name:'W'+i,turns:false,built:0,exercises:Array.from({length:12},(_,j)=>ex(j))}));
    await seed(data(2,{extra:{coach:{others,at:0},gone:{x:'y'.repeat(9e4)}}}));await p.evaluate(()=>save());const x=(await raw()).extra;ok('all 60 workouts: '+JSON.stringify(x.coach).length,x.coach.others.length===60);ok('and data of a part that is not loaded',x.gone.x.length===9e4)},
  async 'undoing a restore keeps catches and stews made since'({p,seed,raw,file,yes,a,ok}){
    const now=Date.now(),t=await p.evaluate(()=>dayNo(Date.now()));await seed(data(9,{extra:{extras:{fish:{carp:[3,now-9e8]},stews:[t-9],roads:[0]},rest:{on:true,secs:75}}}));
    await file(data(3,{extra:{extras:{fish:{carp:[1,now-9e9],anchor:[1,now-9e9]},stews:[t-20]}}}));await yes();
    await p.evaluate(()=>{const e=db.extra.extras=PQ.parts.find(x=>x.id==='extras').clean(db.extra.extras);e.fish.tin=[1,Date.now()];e.stews.push(dayNo(Date.now()));save()});
    await a('unrestore').click();await yes();const x=(await raw()).extra;
    ok('caught since is kept, the file’s own fish are not '+JSON.stringify(x.extras.fish),x.extras.fish.tin&&!x.extras.fish.anchor&&x.extras.fish.carp[0]===3);
    ok('stews',x.extras.stews.join()===[t-9,t].join());ok('the rest is as before',x.extras.roads.join()==='0'&&x.rest.secs===75)},
  async 'damaged saved data in every part'({p,seed,ok}){
    for(const bad of [5,[],{fish:[],stews:'x',roads:{},bait:7,shelf:[{}]},{fish:{carp:'<b>'},roads:[9,'0'],stews:[-4,1e99,null]}]){await seed(data(5,{extra:{extras:bad,rest:bad,look:bad,charts:{rows:bad}}}));
      let n=0;for(const v of ['home','hero','quests','plan','history']){await p.evaluate(v=>acts.go({v}),v);n+=(await p.textContent('main')).length>60}ok('all screens open: '+JSON.stringify(bad),n===5&&await p.evaluate(()=>db.workouts.length)===5)}},
  async 'deleting the workout behind worn loot'({p,seed,ok,yes,a,raw}){
    await seed(data(0,{workouts:[one(1,60),one(3,60),one(5,60)]}));const id=await p.evaluate(()=>PQGame.loot(db).filter(l=>l.got&&Hero.canWear(l)).pop()?.id);
    await p.evaluate(()=>acts.go({v:'hero'}));const i=await p.evaluate(id=>PQGame.loot(db).findIndex(l=>l.id===id),id);await p.locator(`[data-k=loot][data-i="${i}"]`).click();
    if((await p.textContent('[data-a="look.wear"]'))==='Wear')await a('look.wear').click();ok('worn: '+id,await p.locator('.slot.worn').count()>0);
    for(const w of ['w5','w3','w1']){await p.evaluate(()=>acts.go({v:'history'}));await p.locator(`[data-a=open][data-id=${w}]`).click();await a('del').click();await yes();for(const v of ['hero','home'])await p.evaluate(v=>acts.go({v}),v);await p.waitForTimeout(100)}
    ok('all screens still open',(await raw()).workouts.length===0&&await p.locator('.logo').count()===1)},
  async 'double taps on the new buttons'({p,seed,ok}){
    const t=await p.evaluate(()=>dayNo(Date.now()));await seed(data(12,{extra:{charts:{rows:[[t-3,80],[t-1,81]]}}}));const all=()=>p.evaluate(()=>{const {look,...x}=db.extra;return JSON.stringify([db.workouts,db.plan,x])}),was=await all();let n=0;
    const views=[['hero'],['history'],['history','list'],...['strength','muscles','habit','records','body'].map(x=>['history','charts',x])];
    const open=async([v,side,tab])=>{await p.evaluate(([v,s,t])=>{closeSheet();acts.go({v});const c=(q)=>document.querySelector(q)?.click();if(s)c(`[data-a="charts.side"][data-v="${s}"]`);if(t)c(`[data-a="charts.tab"][data-v="${t}"]`)},[v,side,tab])};
    for(const v of views){await open(v);const c=Math.min(9,await p.locator('main [data-a*="."]').count());
      for(let i=0;i<c;i++){await open(v);const b=p.locator('main [data-a*="."]').nth(i);if(!await b.count())continue;await b.scrollIntoViewIfNeeded();const q=await b.boundingBox();if(!q||q.y+q.height/2>760)continue;const x=q.x+q.width/2,y=q.y+q.height/2;await p.touchscreen.tap(x,y);await p.waitForTimeout(120);await p.touchscreen.tap(x,y);await p.waitForTimeout(40);n++}}
    ok(n+' buttons, no data changed',n>25&&await all()===was)},
  async 'logging with everything loaded'({p,seed,a,ok,raw,yes}){
    await seed(data(4));await a('start').click();await nx(p);for(let i=0;i<3;i++){await p.locator('.tickbig').click();await p.waitForTimeout(650)}await a('finish').click();await yes();ok('saved',(await raw()).workouts.length===5);await nx(p);await a('go').click();
    await p.evaluate(()=>acts.go({v:'history'}));ok('no sideways scroll',!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))}
});
