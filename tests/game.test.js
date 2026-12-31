/* Checks the game rules. Run: node tests/game.test.js */
process.env.TZ='Europe/London';
const G=require('../game.js'),assert=require('assert');
const PLAN=[['incline','chest'],['bench','chest'],['pec','chest'],['lat','back'],['row','back'],['pullup','back','body'],['press','shoulders'],['lateral','shoulders','hand'],['push','arms'],['dips','arms','body'],['curl','arms'],['preacher','arms']];
let n=0;const D=(y,m,d,h=18)=>+new Date(y,m-1,d,h);
const wo=(t,f=()=>({}),plan=PLAN)=>({id:'w'+n++,start:t,end:t+36e5,exercises:plan.map(([id,muscle,load='total'],i)=>({id,name:id,muscle,load,sets:[0,1,2].map(j=>({w:load==='body'?0:20,r:10,warm:false,t:t+(i*3+j)*1e5,...f(id,j)}))}))});
const db=(w,active=null)=>({workouts:w,active});
const tests={
  'empty log works everywhere'(){const d=db([]),s=G.state(d);assert.equal(s.level,1);assert.equal(s.badges.length,20);assert.equal(G.quests(d).length,3);assert(G.foe(d).hp>0);assert.equal(G.loot(d).length,36);assert.equal(G.map(d).here,0);assert.equal(G.summary(d,'x'),null)},
  'first workout: XP, no personal bests'(){const w=wo(D(2027,1,4)),s=G.summary(db([w]),w.id);assert.equal(s.pbs.length,0);assert.deepEqual(s.skills.map(x=>x.xp),[90,90,90,96]);assert.equal(s.loot.length,1)},
  'warm-ups earn nothing'(){const w=wo(D(2027,1,4),()=>({warm:true}));assert.equal(G.summary(db([w]),w.id).xp,0);assert.equal(G.state(db([w])).workouts,0)},
  'best counts once per exercise'(){const a=wo(D(2027,1,4)),b=wo(D(2027,1,5),(id,j)=>id==='bench'?{w:22.5+j}:{}),s=G.summary(db([a,b]),b.id);assert.equal(s.pbs.length,1);assert.equal(s.pbs[0].w,24.5);assert.equal(s.skills.find(x=>x.skill==='chest').xp,120)},
  'more reps past 12 is a best, lighter weight is not'(){const p=[PLAN[7]],a=wo(D(2027,1,4),()=>({w:8,r:15}),p),b=wo(D(2027,1,6),()=>({w:8,r:16}),p),c=wo(D(2027,1,8),()=>({w:7,r:30}),p);const d=db([a,b,c]);assert.equal(G.summary(d,b.id).pbs.length,1);assert.equal(G.summary(d,c.id).pbs.length,0)},
  'bodyweight reps and added weight count'(){const p=[PLAN[5]],a=wo(D(2027,1,4),()=>({r:8}),p),b=wo(D(2027,1,6),()=>({r:9}),p),c=wo(D(2027,1,8),()=>({w:5,r:9}),p),d=db([a,b,c]);assert.equal(G.summary(d,b.id).pbs.length,1);assert.equal(G.summary(d,c.id).pbs.length,1)},
  'a changed load type starts a new record'(){const a=wo(D(2027,1,4),()=>({}),[['x','chest','hand']]),b=wo(D(2027,1,6),()=>({w:30}),[['x','chest','total']]);assert.equal(G.summary(db([a,b]),b.id).pbs.length,0)},
  'an 800 kg slip does not block later bests'(){const p=[PLAN[1]],mk=(d,w)=>wo(D(2027,1,d),()=>({w}),p),l=[mk(4,60),mk(6,800),mk(8,62.5)];assert.equal(G.summary(db(l),l[1].id).pbs.length,0);assert.equal(G.summary(db(l),l[2].id).pbs.length,1);
    const k=[mk(4,800),mk(6,60),mk(8,60),mk(10,62.5)];assert.equal(G.summary(db(k),k[3].id).pbs.length,1)},
  'a real best survives light weeks'(){const p=[PLAN[1]],l=[100,100,45,45,60,100].map((w,i)=>wo(D(2027,1,4+i*2),()=>({w}),p));assert.deepEqual(l.map(w=>G.summary(db(l),w.id).pbs.length),[0,0,0,0,0,0])},
  'a second slip weeks later is still a slip'(){const p=[PLAN[1]],l=[60,600,60,60,60,60,600].map((w,i)=>wo(D(2027,1,4+i*2),()=>({w}),p));assert(l.every(w=>!G.summary(db(l),w.id).pbs.length));const k=[60,130,130].map((w,i)=>wo(D(2027,1,4+i*2),()=>({w}),p));assert.equal(G.summary(db(k),k[2].id).pbs.length,1)},
  'a stored day beats the phone clock'(){const l=[4,6,8].map(d=>wo(D(2027,1,d,20))),far=l.map(w=>({...w,day:Math.round(w.start/864e5-.5),start:w.start+9*36e5}));
    const a=G.state(db(l),D(2027,1,9)),b=G.state(db(far),D(2027,1,9));assert.equal(a.xp,b.xp);assert.equal(a.streak.weeks,1);assert.equal(b.streak.weeks,1);
    const sun={...wo(D(2027,1,11,3)),day:Date.UTC(2027,0,10)/864e5};assert.equal(G.foe(db(l,sun),sun.start).hp,G.foe(db([...l,sun]),D(2027,1,10,21)).hp)},
  'boss needs three days, then falls'(){const l=[4,5,6].map(d=>wo(D(2027,1,d)));assert(!G.foe(db(l.slice(0,2)),D(2027,1,5,21)).beaten);assert(G.foe(db(l),D(2027,1,6,21)).beaten);const x=[8,12,16,20].map(h=>wo(D(2027,1,4,h)));assert(!G.foe(db(x),D(2027,1,4,22)).beaten);assert(G.foe(db(x),D(2027,1,4,22)).guard);assert.notEqual(G.foe(db(l),D(2027,1,11)).id,G.foe(db(l),D(2027,1,6)).id)},
  'shorter workouts still beat the boss'(){const full=[4,6,8].map(d=>wo(D(2027,1,d))),short=[11,13,15].map(d=>wo(D(2027,1,d),undefined,PLAN.slice(0,10)));assert(G.foe(db([...full,...short]),D(2027,1,15,21)).beaten)},
  'streak: weekly, forgiving once, across new year and clock change'(){const wk=s=>[0,2,4].map(i=>wo(D(2026,12,21+s*7+i)));const two=[...wk(0),...wk(1)];assert.equal(G.state(db(two),D(2027,1,1,21)).streak.weeks,2);assert.equal(G.state(db(two),D(2027,1,6)).streak.weeks,2);assert.equal(G.state(db(two),D(2027,1,13)).streak.weeks,2);assert.equal(G.state(db(two),D(2027,1,20)).streak.weeks,0);
    const spring=[...Array(20)].flatMap((_,i)=>wk(i));assert.equal(G.state(db(spring),D(2027,5,7)).streak.weeks,20)},
  'day five of a week earns no set XP'(){const l=[4,5,6,7,8].map(d=>wo(D(2027,1,d)));assert(G.summary(db(l),l[3].id).xp>0);assert.equal(G.summary(db(l),l[4].id).xp,0)},
  'set rewards add up to the workout total'(){
    const prev=[wo(D(2027,1,4)),wo(D(2027,1,6))],a=wo(D(2027,1,8),(id,j)=>id==='bench'?{w:25}:id==='row'?{r:9+j}:{}),ticks=a.exercises.map(e=>e.sets.map(s=>s.t));
    a.exercises.forEach(e=>e.sets.forEach(s=>s.t=null));const d=db(prev,a);let xp=0,dmg=0,pb=0;
    a.exercises.forEach((e,i)=>e.sets.forEach((s,j)=>{s.t=ticks[i][j];const r=G.setReward(d,i,j);xp+=r.xp;dmg+=r.foe.damage;pb+=!!r.pb}));
    const s=G.summary(db([...prev,a]),a.id);assert.equal(xp,s.xp);assert.equal(dmg,s.foe.damage);assert.equal(pb,s.pbs.length);assert.equal(pb,2)},
  'a level-up on any set is announced once'(){const a=wo(D(2027,1,4));a.exercises.forEach(e=>e.sets.forEach(s=>s.t=null));const d=db([],a);let lv={};a.exercises.forEach((e,i)=>e.sets.forEach((s,j)=>{s.t=D(2027,1,4)+i*10+j;const r=G.setReward(d,i,j);if(r.levelUp){assert.equal(r.levelUp.from,lv[e.muscle]||1);lv[e.muscle]=r.levelUp.to}}));const s=G.state(d,D(2027,1,4),{live:true});for(const m in lv)assert.equal(lv[m],s.skills[m].level)},
  'ghost and untick'(){const p=wo(D(2027,1,4)),a=wo(D(2027,1,6),(id,j)=>({r:9+j}));const d=db([p],a);assert.deepEqual([0,1,2].map(j=>G.setReward(d,1,j).ghost),['behind','match','beat']);a.exercises[1].sets[0].t=null;assert.equal(G.setReward(d,1,0).xp,0)},
  'inputs are never changed, and "other" is handled'(){const a=wo(D(2027,1,4),undefined,[['x','other'],['y','legs']]),d=db([a],wo(D(2027,1,6))),j=JSON.stringify(d);G.state(d);G.foe(d);G.quests(d);G.loot(d);G.map(d);G.setReward(d,0,0);G.summary(d,a.id);assert.equal(JSON.stringify(d),j);assert.equal(G.summary(d,a.id).xp,60);assert.equal(G.summary(d,a.id).skills.length,0)},
  'a heavy single never pays, and does not block a fair best'(){const p=[PLAN[1]],mk=(d,w,r)=>wo(D(2027,1,d),()=>({w,r}),p),l=[mk(4,80,8),mk(6,100,1),mk(8,82.5,7)];assert.equal(G.summary(db(l),l[1].id).pbs.length,0);assert.equal(G.summary(db(l),l[2].id).pbs.length,1);
    const o=[wo(D(2026,12,28),()=>({w:80,r:8}),p),wo(D(2026,12,30),()=>({w:100,r:1}),p)];assert.equal(G.summary(db(o),o[1].id).pbs.length,1)},
  'heavy low-rep sets still prove an old best was real'(){const p=[PLAN[1]],l=[wo(D(2027,1,4),()=>({w:100,r:6}),p),...[6,8].map(d=>wo(D(2027,1,d),(id,j)=>j<2?{w:40,r:10}:{w:115,r:3},p)),wo(D(2027,1,11),()=>({w:45,r:10}),p)];assert.equal(G.state(db(l)).bests[0].w,100);assert.equal(G.summary(db(l),l[3].id).pbs.length,0)},
  'so do whole workouts of heavy low-rep sets'(){const p=[PLAN[1]],l=[[4,60,10],[6,100,10],[8,40,10],[11,100,3],[13,40,10]].map(([d,w,r])=>wo(D(2027,1,d),()=>({w,r}),p));assert.equal(G.state(db(l)).bests[0].w,100)},
  'only low-rep sets so far: no crash, later 6-rep sets start the record'(){const p=[PLAN[1]],mk=(d,w,r)=>wo(D(2027,1,d),()=>({w,r}),p),l=[mk(4,100,3),mk(6,80,8),mk(8,85,8)];assert.equal(G.state(db(l.slice(0,1))).bests.length,0);assert.equal(G.trophies(db(l.slice(0,1))).bests.length,0);assert.equal(G.summary(db(l),l[1].id).pbs.length,0);assert.equal(G.summary(db(l),l[2].id).pbs.length,1);
    const q=[PLAN[5]],a=wo(D(2027,1,4),()=>({r:3}),q),b=wo(D(2027,1,6),()=>({r:4}),q);assert.equal(G.summary(db([a,b]),b.id).pbs.length,1)},
  'laps and trophies'(){const l=[];for(let i=0;i<11;i++)for(const k of [0,2,4])l.push(wo(D(2027,1,4+i*7+k)));assert.equal(G.foe(db(l.slice(0,30)),l[29].end).lap,0);assert.equal(G.foe(db(l),l[32].end).lap,1);const t=G.trophies(db(l));assert.equal(t.count,33);assert.equal(t.foes.length,10);assert.equal(t.foes[0].times,2)},
  'text fits a phone'(){const d=db([]);[...G.loot(d).map(x=>x.text),...G.map(d).places.map(x=>x.line),...G.state(d).badges.map(b=>b.desc)].forEach(t=>assert(t.length<=70,t))},
  'two years stays fast'(){const l=[];for(let i=0;i<104;i++)for(const k of [0,2,4])l.push(wo(D(2027,1,4+i*7+k),(id,j)=>id==='pullup'||id==='dips'?{r:8+Math.floor(i/6)}:{w:20+Math.floor(i/4)*1}));
    const a=wo(D(2028,12,31)),t=process.hrtime.bigint();for(let i=0;i<10;i++)G.setReward(db(l,a),0,0);const ms=Number(process.hrtime.bigint()-t)/1e7;console.log('  one set reward after 2 years: '+ms.toFixed(1)+' ms');assert(ms<60);
    for(const w of [2,3,6,9,24,39,78,150,312]){const s=G.state(db(l.slice(0,w)),l[w-1].end);console.log(`  after ${w} workouts: hero ${s.level} (${s.rank}), `+Object.values(s.skills).map(x=>x.name+' '+x.level).join(', ')+`, bosses ${s.bossesBeaten}, badges ${s.badges.filter(b=>b.got).length}, loot ${G.loot(db(l.slice(0,w))).filter(x=>x.got).length}`)}}
};
let bad=0;for(const [k,f] of Object.entries(tests)){try{f();console.log('ok   '+k)}catch(e){bad++;console.log('FAIL '+k+'\n'+e.stack.split('\n').slice(0,9).join('\n'))}}
console.log(bad?bad+' failed':'All '+Object.keys(tests).length+' passed');process.exit(bad?1:0);
