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
const tests={
  'warm-ups never count'(){const x=one(db(wo(0,[[100,5,true],[60,10],[62.5,8]])));assert.equal(x.sessions[0].best.w,60);assert.equal(x.sessions[0].best.s.toFixed(2),'80.00');assert.equal(tr(db(wo(0,[[60,10]]))).kind,'wait')},
  'only warm-ups is not a session'(){assert.equal(C.series(db(wo(0,[[100,5,true]])),at(9)).length,0)},
  'dumbbells: up 5%'(){const d=run([8,9,8,10,11,10].map(r=>[20,r]),{load:'hand'});assert.equal(tr(d).text,'Up 5%.');assert.deepEqual(crowns(one(d)),[2,4,5])},
  'one lucky last day does not move it'(){const d=run([[60,10],[60,10],[60,10],[60,10],[60,10],[70,10]]);assert.equal(tr(d).kind,'steady');assert.deepEqual(crowns(one(d)),[6])},
  'a slip is left off, and never changes the data'(){const d=run([[22.5,10],[22.5,10],[22.5,10],[225,10],[22.5,10],[22.5,11],[22.5,11]],{load:'hand'}),was=JSON.stringify(d),x=one(d);assert.deepEqual(x.sessions.map(s=>s.odd),[false,false,false,true,false,false,false]);assert.equal(tr(d).kind,'steady');assert.deepEqual(crowns(x),[6]);assert.equal(JSON.stringify(d),was)},
  'bodyweight plus added kg'(){const d=run([[0,8],[0,8],[0,8],[5,8],[5,8],[5,8]],{load:'body'});assert.equal(tr(d).text,'Up 7%.');assert.deepEqual(crowns(one(d)),[4])},
  'more reps past 12 are noticed'(){const d=run([12,12,12,15,15,15].map(r=>[10,r]));assert.equal(tr(d).text,'More reps at the same weight (12 to 15).');assert.deepEqual(crowns(one(d)),[4])},
  'down, and down after a break'(){const s=[[60,10],[60,10],[60,10],[50,10],[50,10],[50,10]];assert.equal(tr(run(s)).kind,'down');const d=db(...s.map((x,i)=>wo(i*3+(i>2?20:0),[x])));assert(tr(d).text.includes('after a break'))},
  'six sessions and two weeks first'(){assert.equal(tr(run([[60,10],[60,10]])).text,'4 more sessions to see a trend.');assert(tr(run(Array(6).fill([60,10]),{},2)).text.startsWith('Needs two weeks'))},
  'not done for a month'(){const x=one(run(Array(6).fill([60,10])));assert.equal(C.trend(x.sessions,end(x)+29).kind,'old')},
  'two goes in a day are one session'(){const x=one(db(wo(0,[[60,10]]),wo(0,[[65,10]])));assert.equal(x.sessions.length,1);assert.equal(x.sessions[0].best.w,65)},
  'a changed load type is a separate chart'(){const s=C.series(db(wo(0,[[60,10]]),wo(3,[[30,10]],{load:'hand'})),at(9));assert.equal(s.length,2);assert(s.every(x=>x.twin));assert.deepEqual(s.map(x=>x.planned),[true,false])},
  'newest name wins'(){assert.equal(one(db(wo(0,[[60,10]],{name:'Old'}),wo(3,[[60,10]],{name:'New'}))).name,'New')},
  'no weight logged'(){assert.equal(tr(run([[0,10],[0,10]])).kind,'none')},
  'weeks start on Monday and count days, not workouts'(){const w=C.weeks(db(wo(0,[[60,10]]),wo(0,[[60,10]]),wo(6,[[60,10]]),wo(7,[[60,10]])),'all',at(8));assert.deepEqual(w.map(x=>x.days.size),[2,1]);assert.equal(w[0].sets.chest,3);assert(w[1].now)},
  'weeks survive the clocks changing'(){const w=C.weeks(db(...Array.from({length:40},(_,i)=>wo(i*7,[[60,10]]))),'all',at(39*7));assert.equal(w.length,40);assert(w.every(x=>x.days.size===1))},
  'a wrong phone clock cannot stretch the charts'(){const a=wo(0,[[60,10]]),b=wo(1,[[60,10]]);a.start=5;b.start=7e15;const w=C.weeks(db(a,b),'all',at(1));assert(w.length<270)},
  'ranges'(){const d=db(...Array.from({length:60},(_,i)=>wo(i*7,[[60,10]])));assert.equal(C.weeks(d,'4w',at(59*7)).length,5);assert.equal(C.weeks(d,'3m',at(59*7)).length,14)},
  'years of history draw quickly'(){const d=db(...Array.from({length:900},(_,i)=>({...wo(i*2,[[60,10]]),exercises:Array.from({length:12},(_,j)=>({id:'e'+j,name:'E'+j,muscle:'back',load:'total',sets:Array.from({length:3},()=>({w:40+i%9,r:10,warm:false,t:1}))}))})));C.S.range='all';const t=Date.now(),h=C.html(d,()=>'',at(1800));assert(Date.now()-t<1500);assert(!/NaN|undefined|Infinity/.test(h))},
  'names are escaped'(){const h=C.html(db(wo(0,[[60,10]],{name:'<img src=x>'})),()=>'',at(1));assert(!h.includes('<img'))}
};
let bad=0;for(const [k,f] of Object.entries(tests))try{f();console.log('ok   '+k)}catch(e){bad++;console.log('FAIL '+k+'\n     '+(e.message||e).split('\n').slice(0,8).join('\n     '))}
process.exitCode=bad?1:0;
