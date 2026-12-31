/* Checks the progress sums. Run: node tests/charts.test.js */
process.env.TZ='Europe/London';
const C=require('../charts.js'),assert=require('assert');
const DAY=864e5,T0=+new Date(2027,0,4,18);let n=0;
const at=d=>{const x=new Date(T0);x.setDate(x.getDate()+d);return +x};
const wo=(d,sets,o={})=>({id:'w'+n++,start:at(d),end:at(d)+36e5,exercises:[{id:o.id||'x',name:o.name||'Lift',muscle:o.muscle||'chest',load:o.load||'total',sets:sets.map(([w,r,warm])=>({w,r,warm:!!warm,t:at(d)}))}]});
const db=(...workouts)=>({plan:{exercises:[{id:'x',load:'total'}]},workouts});
const run=(sets,o,gap=3)=>db(...sets.map((s,i)=>wo(i*gap,[s],o)));
const one=d=>C.series(d,at(400))[0],end=x=>x.sessions[x.sessions.length-1].day;
const tr=d=>{const x=one(d);return C.trend(x.sessions,end(x))},crowns=x=>x.sessions.map((s,i)=>s.star?i+1:0).filter(Boolean);
const draw=(d,now,store={})=>Object.keys({strength:1,muscles:1,habit:1,records:1,body:1}).map(t=>{C.S.tab=t;C.S.key=null;return C.html({db:d,store,icon:()=>''},now)}).join('')+C.series(d,now).slice(0,2).map(x=>['score','weight','reps','kg'].map(m=>{C.S.key=x.key;C.S.metric=m;return C.html({db:d,store,icon:()=>''},now)}).join('')).join('');
const tests={
  'warm-ups never count'(){const x=one(db(wo(0,[[100,5,true],[60,10],[62.5,8]])));assert.equal(x.sessions[0].best.w,60);assert.equal(x.sessions[0].best.s.toFixed(2),'80.00');assert.equal(tr(db(wo(0,[[60,10]]))).kind,'wait')},
  'only warm-ups is not a session'(){assert.equal(C.series(db(wo(0,[[100,5,true]])),at(9)).length,0)},
  'dumbbells: up 5%'(){const d=run([8,9,8,10,11,10].map(r=>[20,r]),{load:'hand'});assert.equal(tr(d).text,'Strength score up 5%.');assert.deepEqual(crowns(one(d)),[2,4,5])},
  'one lucky last day does not move it'(){const d=run([[60,10],[60,10],[60,10],[60,10],[60,10],[70,10]]);assert.equal(tr(d).kind,'steady');assert.deepEqual(crowns(one(d)),[6])},
  'a slip is left off, and never changes the data'(){const d=run([[22.5,10],[22.5,10],[22.5,10],[225,10],[22.5,10],[22.5,11],[22.5,11]],{load:'hand'}),was=JSON.stringify(d),x=one(d);assert.deepEqual(x.sessions.map(s=>s.odd),[false,false,false,true,false,false,false]);assert.equal(tr(d).kind,'steady');assert.deepEqual(crowns(x),[6]);assert.equal(JSON.stringify(d),was)},
  'bodyweight plus added kg'(){const d=run([[0,8],[0,8],[0,8],[5,8],[5,8],[5,8]],{load:'body'});assert.equal(tr(d).text,'Strength score up 7%.');assert.deepEqual(crowns(one(d)),[4])},
  'more reps past 12 are noticed'(){const d=run([12,12,12,15,15,15].map(r=>[10,r]));assert.equal(tr(d).text,'More reps at the same weight (12 to 15).');assert.deepEqual(crowns(one(d)),[4])},
  'down, and down after a break'(){const s=[[60,10],[60,10],[60,10],[50,10],[50,10],[50,10]];assert.equal(tr(run(s)).kind,'down');const d=db(...s.map((x,i)=>wo(i*3+(i>2?20:0),[x])));assert(tr(d).text.includes('after a break'))},
  'six sessions and two weeks first'(){assert.equal(tr(run([[60,10],[60,10]])).text,'4 more sessions to see a trend.');assert(tr(run(Array(6).fill([60,10]),{},2)).text.startsWith('Needs two weeks'))},
  'not done for a month'(){const x=one(run(Array(6).fill([60,10])));assert.equal(C.trend(x.sessions,end(x)+29).kind,'old')},
  'two goes in a day are one session'(){const x=one(db(wo(0,[[60,10]]),wo(0,[[65,10]])));assert.equal(x.sessions.length,1);assert.equal(x.sessions[0].best.w,65)},
  'a changed load type is a separate chart'(){const s=C.series(db(wo(0,[[60,10]]),wo(3,[[30,10]],{load:'hand'})),at(9));assert.equal(s.length,2);assert(s.every(x=>x.twin));assert.deepEqual(s.map(x=>x.planned),[true,true])},
  'newest name wins'(){assert.equal(one(db(wo(0,[[60,10]],{name:'Old'}),wo(3,[[60,10]],{name:'New'}))).name,'New')},
  'no weight logged'(){assert.equal(tr(run([[0,10],[0,10]])).kind,'none')},
  'weeks start on Monday and count days, not workouts'(){const w=C.weeks(db(wo(0,[[60,10]]),wo(0,[[60,10]]),wo(6,[[60,10]]),wo(7,[[60,10]])),'all',at(8));assert.deepEqual(w.map(x=>x.days.size),[2,1]);assert.equal(w[0].sets.chest,3);assert(w[1].now)},
  'weeks survive the clocks changing'(){const w=C.weeks(db(...Array.from({length:40},(_,i)=>wo(i*7,[[60,10]]))),'all',at(39*7));assert.equal(w.length,40);assert(w.every(x=>x.days.size===1))},
  'a wrong phone clock cannot stretch the charts'(){const a=wo(0,[[60,10]]),b=wo(1,[[60,10]]);a.start=5;b.start=7e15;const w=C.weeks(db(a,b),'all',at(1));assert(w.length<2)},
  'ranges'(){const d=db(...Array.from({length:60},(_,i)=>wo(i*7,[[60,10]])));assert.equal(C.weeks(d,'4w',at(59*7)).length,5);assert.equal(C.weeks(d,'3m',at(59*7)).length,14)},
  'years of history draw quickly'(){const d=db(...Array.from({length:900},(_,i)=>({...wo(i*2,[[60,10]]),exercises:Array.from({length:12},(_,j)=>({id:'e'+j,name:'E'+j,muscle:'back',load:'total',sets:Array.from({length:3},()=>({w:40+i%9,r:10,warm:false,t:1}))}))})));C.S.range='all';const t=Date.now(),h=draw(d,at(1800));assert(Date.now()-t<6000);assert(!/NaN|undefined|Infinity/.test(h))},
  'a lower lift never gets a crown'(){const x=one(run([[100,10],[100,10],[102.5,10],[50,10],[50,10],[52.5,10]]));assert.deepEqual(crowns(x),[3])},
  'fewer reps are not called steady'(){assert.equal(tr(run([30,30,30,15,15,14].map(r=>[10,r]))).kind,'fewer');assert.equal(tr(run([[10,12],[10,12],[10,12],[9,25],[9,25],[9,25]])).kind,'swap')},
  'too short a range says so'(){const x=one(run(Array(20).fill([60,10]),{},7));assert(C.trend(x.sessions.slice(-4),end(x),20).text.includes('longer range'))},
  'last done uses every session'(){const d=run([[60,10],[60,10],[60,10],[600,10]],{},30),x=one(d);assert(x.sessions[3].odd);assert.notEqual(C.trend(x.sessions,end(x)).kind,'old')},
  'changing the load type keeps it in the plan list'(){const d=db(wo(0,[[60,10]]));d.plan.exercises=[{id:'x',load:'hand'}];assert(one(d).planned)},
  'heaviest for the reps'(){const x=one(db(wo(0,[[60,12],[70,8],[80,3]])));assert.deepEqual(C.repBests(x).map(r=>[r.n,r.w]),[[6,70],[8,70],[10,60],[12,60]])},
  'muscle strength: a new exercise cannot fake a drop'(){const a=[];for(let i=0;i<20;i++){a.push(wo(i*3,[[60+i,10]]));if(i>9)a.push(wo(i*3,[[20,10]],{id:'y'}))}const p=C.muscleIndex(C.series(db(...a),at(58)),'chest',-Infinity,at(58)).pts;for(let i=1;i<p.length;i++)assert(p[i].v>=p[i-1].v);assert(p[p.length-1].v>8&&p[p.length-1].v<32)},
  'muscle strength adds up for one exercise'(){const d=run([60,60,60,66,66,66].map(w=>[w,10]),{},7),p=C.muscleIndex(C.series(d,at(36)),'chest',-Infinity,at(36)).pts;assert.equal(p[p.length-1].v.toFixed(1),'10.0')},
  'muscle strength: a break and a comeback add nothing'(){const d=db(...[100,100,100,100,100,100].map((w,i)=>wo(i*3,[[w,10]])),...[80,85,90,95,100,100,100].map((w,i)=>wo(60+i*3,[[w,10]])));const p=C.muscleIndex(C.series(d,at(80)),'chest',-Infinity,at(80)).pts;assert.equal(Math.round(p[p.length-1].v),0)},
  'months count sets on the day they were done'(){const d=db(...Array.from({length:70},(_,i)=>wo(i*3,[[60,10],[60,10]]))),l=C.weeks(d,'all',at(208)),m=C.byMonth(l,C.dayOf(at(208)),(w,x)=>w.split.get(x)?.chest||0);assert(m.slice(1,-1).every(x=>Math.abs(x.v-4.67)<.5),JSON.stringify(m))},
  'no dead end between ranges'(){const x=one(run(Array(4).fill([60,10]),{},9));assert(C.trend(x.sessions.slice(-2),end(x),4).text.startsWith('2 more'))},
  'habits'(){const a=wo(0,[[60,10],[60,5],[60,20]]);a.exercises[0].sets.forEach((s,i)=>s.t+=i*9e4);const h=C.habits(db(a,...Array.from({length:4},(_,i)=>{const w=wo(7*i+7,[[60,10],[60,10],[60,10],[60,10]]);w.exercises[0].sets.forEach((s,j)=>s.t+=j*12e4);return w})),'all',at(40));assert.deepEqual(h.days,[5,0,0,0,0,0,0]);assert.deepEqual(h.hours,[0,0,5,0]);assert.deepEqual(h.reps,[1,0,17,0,1]);assert.equal(h.gap,120);assert.equal(h.mins,60);assert.equal(h.sets,4)},
  'records'(){const d=db(wo(0,[[60,10]]),wo(2,[[62.5,10],[62.5,10]]),wo(3,[[20,10]],{id:'y',load:'hand'})),r=C.records(d,at(4));assert.deepEqual(r.totals,{workouts:3,sets:4,reps:40,kg:600+1250+400});assert.equal(r.feed.length,1);assert.equal(r.feed[0].was,'60 kg × 10');assert.equal(r.busiest.v,2);assert.equal(r.week.v,3)},
  'body: entries are added, changed, removed and tidied'(){let s=C.putBody({},20000,[80,0,0,0,0,0],5);s=C.putBody(s,20001,[79.55,0,100],6);assert.deepEqual(s,{v:1,at:6,rows:[[20000,80],[20001,79.6,0,100]]});s=C.putBody(s,20000,null,7);assert.equal(s.rows.length,1);assert.deepEqual(C.putBody(s,20001,null,8).rows,[]);assert.deepEqual(C.cleanBody(JSON.parse(JSON.stringify(s))),s)},
  'body: a damaged backup is harmless'(){for(const x of [null,5,{rows:'x'},{rows:[null,1,[],['a',2],[20000,'80'],[20000,-5],[20000,1e9],[1.5,80]]},{rows:{}}])assert.deepEqual(C.cleanBody(x),{});assert.deepEqual(C.cleanBody({at:'x',rows:[[20001,80],[20000,79]]}),{v:1,at:0,rows:[[20000,79],[20001,80]]})},
  'body: ten years of daily weight fits, and nothing is dropped when full'(){const rows=Array.from({length:3650},(_,i)=>[17000+i,79.5]);assert(C.putBody({rows},20999,[80]));const full={rows:Array.from({length:3650},(_,i)=>[17000+i,79.5,120.5,100.5,80.5,38.5,58.5])};assert.equal(C.putBody(full,20999,[80]),null)},
  'body: weight line is a 7-day average'(){const l=C.bodyLine({rows:[[20000,80],[20003,82],[20020,84]]},0);assert.deepEqual(l.map(p=>p.avg),[80,81,84])},
  'every tab draws from one workout, and from none'(){for(const r of ['4w','3m','1y','all']){C.S.range=r;for(const d of [db(),db(wo(0,[[60,10]])),db(wo(0,[[0,10]])),run(Array(9).fill([60,10]))]){const h=draw(d,at(30),{rows:[[20800,80]]});assert(h.length>100);assert(!/NaN|undefined|Infinity/.test(h),r)}}},
  'legs and core are told apart, and the saved muscles are untouched'(){
    const o={muscle:'other'},d=db(wo(0,[[100,8],[100,8]],{...o,id:'s',name:'Squat'}),wo(0,[[40,12]],{...o,id:'l',name:'Leg curl'}),wo(1,[[0,12]],{...o,id:'p',name:'Plank',load:'body'}),wo(1,[[50,9]],{...o,id:'m',name:'Sled'}),wo(2,[[25,10],[25,10],[25,10]],{muscle:'arms',id:'t',name:'Triceps pushdown'}),wo(2,[[60,8]],{muscle:'legs',id:'z',name:'Lunge'})),was=JSON.stringify(d);
    assert.deepEqual(C.series(d,at(3)).map(x=>[x.name,x.muscle,x.icon]),[['Squat','legs','legs'],['Leg curl','legs','legs'],['Plank','core','core'],['Sled','other','other'],['Triceps pushdown','arms','triceps'],['Lunge','legs','legs']]);
    const w=C.weeks(d,'all',at(3))[0];assert.deepEqual(w.sets,{other:6,arms:3});assert.deepEqual(w.parts,{legs:4,core:1,other:1,arms:3});assert.deepEqual(w.groups,{quads:3,hamstrings:1,core:1,misc:1,triceps:3});
    C.S.range='all';C.S.tab='muscles';C.S.key=null;const h=C.html({db:d,store:{},icon:()=>''},at(3));for(const x of ['Arms and legs, up close','Quads','Hamstrings','Triceps','Legs','Core','Other'])assert(h.includes(x),x);for(const x of ['Biceps','Glutes','Calves'])assert(!h.includes(x),x);
    assert.equal(JSON.stringify(d),was)},
  'legs have a strength line'(){const d=run([100,100,100,110,110,110].map(w=>[w,8]),{muscle:'other',name:'Squat'},7);C.S.range='all';C.S.tab='strength';C.S.key=null;const h=C.html({db:d,store:{},icon:()=>''},at(36));assert(h.includes('Strength by muscle')&&h.includes('<span>Legs</span>')&&!h.includes('<span>Core</span>'))},
  'never trained legs or core: no sign of them'(){const h=draw(run(Array(9).fill([60,10])),at(30));assert(!/Legs|Core|Quads|Arms and legs, up close/.test(h));assert(h.includes('Chest'))},
  'legs started this week show straight away'(){const d=db(...[0,7,14].map(x=>wo(x,[[60,10]])),wo(21,[[80,8]],{muscle:'other',name:'Squat',id:'s'}));C.S.range='all';C.S.tab='muscles';C.S.key=null;assert(C.html({db:d,store:{},icon:()=>''},at(21)).includes('<h3>Legs</h3>'))},
  'without library.js it works as before'(){const lib=globalThis.PQLibrary;try{globalThis.PQLibrary=undefined;const d=run(Array(9).fill([60,10]),{muscle:'other',name:'Squat'});assert.equal(one(d).muscle,'other');assert.equal(one(d).icon,'other');const h=draw(d,at(30));assert(h.includes('Other')&&!/Legs|Core|Arms and legs, up close|NaN|undefined/.test(h))}finally{globalThis.PQLibrary=lib}},
  'names are escaped'(){const h=draw(db(wo(0,[[60,10]],{name:'<img src=x>'})),at(1));assert(!h.includes('<img'))}
};
let bad=0;for(const [k,f] of Object.entries(tests))try{f();console.log('ok   '+k)}catch(e){bad++;console.log('FAIL '+k+'\n     '+(e.message||e).split('\n').slice(0,8).join('\n     '))}
process.exitCode=bad?1:0;
