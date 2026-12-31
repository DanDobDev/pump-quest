/* The rules behind "Build me a plan" and the weight tips. Plain sums: no screens, no network, nothing saved here.
   coach.js draws it; tests/coach.test.js checks every combination of answers. Runs in the browser as PQCoach.

   Rules (Performance Lab):
   - Upper body plans aim for 10 to 18 hard sets a week for each muscle, over at least 2 days. Short sessions and full body plans get fewer, and the app shows the count. ACSM's 2026 guidance is about 10 a week.
   - Reps: 8 to 12 on big lifts, 10 to 14 on small ones. "Get stronger" uses 6 to 8 on the main lifts.
   - Stop with a rep or two left. Going to failure isn't needed.
   - Weight only goes up after every set reaches the top of its range (double progression). */
(function(root){
'use strict';
/* ---------- the exercises ----------
   [pattern, name, muscle, load, step, needs, other names]. needs: any one of b barbell, m machines and cables, d dumbbells, p bars for pull ups and dips; '' nothing */
const LIB=[
  ['inc','Incline bench press','chest','total',2.5,'b',/^incline (bench|barbell)( press)?$/],
  ['inc','Incline dumbbell press','chest','hand',2,'d',/^incline (db|dumbbell) (bench )?press$/],
  ['inc','Incline machine press','chest','total',2.5,'m'],
  ['inc','Feet-up push ups','chest','body',2.5,''],
  ['flat','Bench press','chest','total',2.5,'b',/^(flat |barbell )*bench( press)?$/],
  ['flat','Chest press machine','chest','total',2.5,'m',/^(machine )?chest press$/],
  ['flat','Dumbbell bench press','chest','hand',2,'d',/^(flat )?(db|dumbbell) (bench )?press$/],
  ['flat','Push ups','chest','body',2.5,'',/^(push|press)[ -]?ups?$/],
  ['fly','Pec deck','chest','total',2.5,'m',/^(pec deck|chest fly|pec fly|machine fly|pec deck.*fly)$/],
  ['fly','Cable fly','chest','hand',1.25,'m',/^cable (chest )?(fly|flies|crossover)$/],
  ['fly','Dumbbell fly','chest','hand',1,'d'],
  ['fly','Wide push ups','chest','body',2.5,''],
  ['vert','Lat pulldown','back','total',2.5,'m',/^(wide grip )?lat pull[ -]?downs?$/],
  ['vert','Pull ups','back','body',2.5,'p',/^(wide grip )?pull[ -]?ups?$/],
  ['vert','Dumbbell pullover','back','total',2,'d'],
  ['row','Narrow grip row','back','total',2.5,'m',/^(narrow|close)[ -]grip row|^seated (cable )?row$/],
  ['row','Barbell row','back','total',2.5,'b',/^(bent[ -]over |barbell )+row$/],
  ['row','One-arm dumbbell row','back','hand',2,'d',/^((one|single)[ -]arm |dumbbell |db )+row$/],
  ['row','Wide grip cable row','back','total',2.5,'m'],
  ['row','Chin ups','back','body',2.5,'p',/^chin[ -]?ups?$/],
  ['row','Underhand barbell row','back','total',2.5,'b'],
  ['row','Two-arm dumbbell row','back','hand',2,'d'],
  ['row','Reverse snow angels','back','body',1,''],
  ['row','Supermans','back','body',1,''],
  ['ohp','Shoulder press','shoulders','total',2.5,'bm',/^(shoulder|overhead|military|barbell shoulder|machine shoulder)( press)$/],
  ['ohp','Dumbbell shoulder press','shoulders','hand',2,'d',/^(seated )?(db|dumbbell) (shoulder|overhead) press$/],
  ['ohp','Pike push ups','shoulders','body',2.5,''],
  ['lat','Lateral raise','shoulders','hand',1,'d',/^((side )?lateral|side|(db|dumbbell) lateral) raises?$/],
  ['lat','Cable lateral raise','shoulders','hand',1.25,'m',/^cable (side|lateral) raises?$/],
  ['lat','Barbell front raise','shoulders','total',2.5,'b'],
  ['lat','Shoulder-tap push ups','shoulders','body',1,''],
  ['rear','Face pull','shoulders','total',2.5,'m',/^face ?pulls?$/],
  ['rear','Reverse pec deck','shoulders','total',2.5,'m',/^(reverse pec deck|rear delt (machine|fly))$/],
  ['rear','Rear delt raise','shoulders','hand',1,'d',/^(db |dumbbell )?rear delt (raise|fly|flies)$/],
  ['tri','Triceps pushdown','arms','total',2.5,'m',/^(cable )?triceps? (push|press)[ -]?downs?$/],
  ['tri','Dips','arms','body',2.5,'p',/^(triceps? |parallel bar )?dips?$/],
  ['tri','Overhead dumbbell extension','arms','total',2,'d',/^overhead (triceps? |dumbbell )?extension$/],
  ['tri','Close grip bench press','arms','total',2.5,'b'],
  ['tri','Overhead cable extension','arms','total',2.5,'m'],
  ['tri','Diamond push ups','arms','body',2.5,''],
  ['bi','Cable biceps curl','arms','total',2.5,'m',/^cable (biceps? )?curls?$/],
  ['bi','Preacher curl','arms','total',2.5,'bm',/^preacher curls?$/],
  ['bi','Dumbbell curl','arms','hand',1,'d',/^(db |dumbbell )(biceps? )?curls?$/],
  ['bi','Hammer curl','arms','hand',1,'d',/^hammer curls?$/],
  ['bi','Barbell curl','arms','total',2.5,'b',/^(barbell |ez bar )(biceps? )?curls?$/],
  ['squat','Leg press','other','total',5,'m',/^leg press$/],
  ['squat','Squat','other','total',2.5,'b',/^(back |barbell )?squats?$/],
  ['squat','Goblet squat','other','total',2,'d'],
  ['squat','Bodyweight squat','other','body',2.5,''],
  ['hinge','Romanian deadlift','other','total',2.5,'b',/^(romanian deadlift|rdl)s?$/],
  ['hinge','Dumbbell Romanian deadlift','other','hand',2,'d'],
  ['hinge','Back extension','other','body',2.5,'m',/^back extensions?$/],
  ['hinge','Glute bridge','other','body',2.5,'',/^glute bridges?$/],
  ['quad','Leg extension','other','total',2.5,'m',/^leg extensions?$/],
  ['quad','Dumbbell lunge','other','hand',2,'d'],
  ['quad','Split squat','other','body',2.5,'',/^split squats?$/],
  ['ham','Leg curl','other','total',2.5,'m',/^(seated |lying )?(leg|hamstring) curls?$/],
  ['ham','Single-leg glute bridge','other','body',2.5,''],
  ['calf','Machine calf raise','other','total',5,'m',/^(machine |seated |standing )+calf raises?$/],
  ['calf','Calf raise','other','body',2.5,'',/^calf raises?$/],
  ['core','Cable crunch','other','total',2.5,'m'],
  ['core','Hanging knee raise','other','body',1,'p'],
  ['core','Crunch','other','body',2.5,'',/^crunch(es)?$/]
].map(([p,name,muscle,load,step,kit,also])=>({p,name,muscle,load,step,kit,also}));
const PART={inc:'upper chest',flat:'chest',fly:'chest',vert:'back width',row:'back thickness',ohp:'front of the shoulders',lat:'side of the shoulders',rear:'back of the shoulders',tri:'triceps',bi:'biceps',squat:'legs',hinge:'back of the legs and glutes',quad:'front of the legs',ham:'back of the legs',calf:'calves',core:'stomach'};
const KIN={inc:['flat','fly'],flat:['inc','fly'],fly:['flat','inc'],vert:['row'],row:['vert'],ohp:['lat'],lat:['ohp','rear'],rear:['lat'],tri:[],bi:[],squat:['quad'],quad:['squat'],hinge:['ham'],ham:['hinge'],calf:[],core:[]};
const MAIN=['flat','inc','vert','row','ohp','squat','hinge'],MUSCLES=['shoulders','chest','back','arms','other'];

const GOALS={
  looks:{name:'Bigger upper body',text:'Shoulders, chest, back and arms',rest:'1:30 to 2 minutes',secs:105},
  all:{name:'Bigger all over',text:'The same, with a full share of legs',rest:'1:30 to 2 minutes',secs:105},
  strong:{name:'Get stronger',text:'Heavier main lifts, longer rests',rest:'2 to 3 minutes on the main lifts',secs:140},
  fit:{name:'Stay fit',text:'A bit of everything, shorter sessions',rest:'1 to 1:30 minutes',secs:75}
};
const KIT={b:'Barbell and bench',m:'Machines and cables',d:'Dumbbells',p:'Pull up and dip bars'};
const TIME={short:'Short',normal:'Normal',long:'Long'};
const DEFAULTS={goal:'looks',days:3,kit:'bmdp',time:'normal',legs:false};
function cleanAnswers(x){
  const o=x&&typeof x==='object'?x:{},own=(a,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(a,k);
  return {goal:own(GOALS,o.goal)?o.goal:'looks',days:[2,3,4,5].includes(o.days)?o.days:3,kit:typeof o.kit==='string'?Object.keys(KIT).filter(k=>o.kit.includes(k)).join(''):'bmdp',time:own(TIME,o.time)?o.time:'normal',legs:o.legs===true};
}

/* ---------- the weeks ----------
   Each workout lists pattern + sets, most important first. Legs go last in the upper body plans, so they never tire the rest. */
const WEEKS={
  looks:{
    2:[['Upper body A','inc4 row4 ohp3 lat3 tri3 bi3','squat3 calf2'],['Upper body B','vert4 flat3 lat4 row3 bi3 fly3 tri3','hinge3 quad2']],
    3:[['Chest and shoulders','inc4 flat3 ohp3 lat3 fly3 tri3','squat3 calf2'],['Back and arms','vert4 row4 rear3 bi3 tri3 bi2','hinge3'],['Upper body mix','inc3 row3 lat4 fly3 vert3 bi2 tri3','quad3 ham2']],
    4:[['Chest and back','inc4 vert4 flat3 row3 fly3',''],['Shoulders and arms','ohp3 lat4 rear3 bi3 tri3','squat3 calf2'],['Back and chest','row4 inc4 vert3 fly3',''],['Arms and shoulders','lat3 ohp3 bi4 tri4','hinge3 quad2']],
    5:[['Chest and back','inc3 vert4 flat3 row3',''],['Shoulders and arms','ohp3 lat3 bi3 tri3 rear2','squat3 calf2'],['Back and chest','row3 inc3 fly3 vert3',''],['Arms and shoulders','lat3 ohp3 bi3 tri3','hinge3 quad2'],['Upper body mix','fly3 row3 lat3 bi2 tri2','']]
  },
  all:{
    2:[['Full body A','squat4 inc3 row4 lat3 tri3 flat2 bi2'],['Full body B','hinge3 vert4 flat3 ohp3 bi3 quad3 fly2 tri2']],
    3:[['Full body A','squat3 flat4 row4 lat3 tri3 calf3'],['Full body B','hinge3 inc3 vert4 ohp3 bi3 core2'],['Full body C','quad3 row3 fly3 lat3 ham3 bi2 tri2']],
    4:[['Upper body A','flat4 row4 ohp3 tri3 vert3 bi3 lat2'],['Lower body A','squat4 hinge3 quad3 calf3 core3'],['Upper body B','inc4 vert4 lat4 bi2 fly3 tri2'],['Lower body B','hinge3 squat3 ham3 calf3 core3']],
    5:[['Upper body','flat3 row3 vert3 lat3 bi2 tri2'],['Legs A','squat4 hinge3 quad3 calf3'],['Push','inc4 ohp3 fly3 lat3 tri3'],['Pull','vert4 row3 rear3 bi3'],['Legs B','hinge3 squat3 ham3 calf3 core3']]
  }
};
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
/* The rep range around a target. Change an exercise's target reps in the plan and its range moves with it. */
const range=reps=>{const g=reps<8?1:2;return [Math.max(1,reps-g),reps+g]};
const same=(x,name)=>{const n=String(name).trim().toLowerCase();return x.name.toLowerCase()===n||!!x.also?.test(n)};
const fits=(x,kit)=>!x.kit||[...x.kit].some(k=>kit.includes(k));
/* with real kit to hand, floor exercises are only for calves, stomach and legs that nothing else covers */
const choices=(p,kit)=>{const a=LIB.filter(x=>x.p===p&&fits(x,kit)),real=a.filter(x=>x.kit);return real.length?real:a};

/* mine: exercises the person already does, [{id,name,muscle,load,step}]. Returns workouts of {name, exercises:[{...exercise, sets, reps, p, mine}]} */
function build(answers,mine=[]){
  const a=cleanAnswers(answers),fam=a.goal==='looks'?'looks':'all',used=new Map(),aims=new Map(),missing=new Set();
  const known=x=>mine.find(m=>same(x,m.name));
  const out=WEEKS[fam][a.days].map(([name,main,legs])=>{
    const today=[],slots=(main+(a.legs&&legs?' '+legs:'')).split(' ').map(s=>[s.slice(0,-1),+s.slice(-1)]);
    for(const [want,n] of slots){
      let x=null,p=want;
      for(p of [want,...KIN[want]]){
        x=choices(p,a.kit).filter(x=>!today.some(t=>t.lib===x||(t.id&&t.id===known(x)?.id))).map((x,i)=>({x,s:(known(x)?10:0)-6*(used.get(x)||0)-i*.1})).sort((q,r)=>r.s-q.s)[0]?.x;
        if(x)break;
      }
      if(!x){ /* nothing left to do for it: put the work into one already here, or say it is missing */
        const t=today.find(t=>t.p===want||KIN[want].includes(t.p));if(t)t.sets=Math.min(5,t.sets+1);else missing.add(want);continue}
      used.set(x,(used.get(x)||0)+1);const m=known(x);if(!aims.has(x))aims.set(x,target(x,a,today.length)); /* one target per lift, all week, so sessions compare fairly */
      today.push({lib:x,p:x.p,mine:!!m,...(m?{id:m.id,name:m.name,muscle:m.muscle,load:m.load,step:m.step}:{name:x.name,muscle:x.muscle,load:x.load,step:x.step}),sets:n,reps:aims.get(x)});
    }
    if(a.goal==='fit'){today.forEach(t=>t.sets=Math.max(2,t.sets-1))}
    if(a.time==='short'){while(today.length>5)today.pop();today.forEach(t=>t.sets=Math.max(2,Math.min(3,t.sets)))}
    return {name,exercises:today.map(({lib,...t})=>t)};
  });
  if(a.time==='long')grow(out);
  return {answers:a,workouts:out,missing:[...missing]};
}
function target(x,a,at){
  if(a.goal==='strong'&&at<3&&MAIN.includes(x.p)&&x.kit)return 7;
  if(x.p==='calf'||!x.kit)return 15;
  return a.goal==='fit'||!MAIN.includes(x.p)?12:10;
}
/* Longer sessions: one more set here and there, never past 18 a week for a muscle, 10 in one day, or 26 in one workout */
function grow(ws){
  const size=w=>w.exercises.reduce((n,e)=>n+e.sets,0);
  for(let i=0;i<8;i++)for(const w of ws){const e=w.exercises[i];if(!e||e.sets>=4||size(w)>=26)continue;
    if(weekly(ws)[e.muscle].sets<18&&w.exercises.reduce((n,x)=>n+(x.muscle===e.muscle?x.sets:0),0)<10)e.sets++}
}
/* sets and days a week for each muscle */
function weekly(ws){
  const o={};for(const m of MUSCLES)o[m]={sets:0,days:0};
  for(const w of ws){const seen=new Set();for(const e of w.exercises){const x=o[e.muscle]||o.other;x.sets+=e.sets;seen.add(o[e.muscle]?e.muscle:'other')}for(const m of seen)o[m].days++}
  return o;
}
const minutes=(w,goal)=>Math.round((w.exercises.reduce((n,e)=>n+e.sets,0)*(40+GOALS[goal].secs)+w.exercises.length*60)/300)*5;
/* the next thing that trains the same place, skipping what this workout already has */
function swap(w,i,answers,mine=[]){
  const e=w.exercises[i],a=cleanAnswers(answers),all=[e.p,...KIN[e.p]].flatMap(p=>{const c=LIB.filter(x=>x.p===p&&fits(x,a.kit));return [...c.filter(x=>x.kit),...c.filter(x=>!x.kit)]});
  const from=all.findIndex(x=>same(x,e.name));
  for(let k=1;k<=all.length;k++){
    const x=all[(from+k)%all.length];if(w.exercises.some(o=>same(x,o.name)))continue;
    const m=mine.find(m=>same(x,m.name));if(m&&w.exercises.some(o=>o.id===m.id))continue;
    return {...(m?{id:m.id,name:m.name,muscle:m.muscle,load:m.load,step:m.step}:{name:x.name,muscle:x.muscle,load:x.load,step:x.step}),p:x.p,mine:!!m,sets:e.sets,reps:target(x,a,i)};
  }
  return null;
}

/* ---------- when to add weight ----------
   sessions: the working sets of one exercise, newest first: [{sets:[{w,r}], t}], all with the same meaning of weight.
   Returns null, or {kind:'up'|'back'|'down'|'reps', w, reps, why}. It never changes anything by itself. */
const r2=n=>Math.round(n*100)/100,num=n=>String(r2(n));
function advise(e,sessions,now,nudge=true){
  const last=sessions[0];if(!last||!last.sets.length||/assist/i.test(e.name))return null; /* on an assisted machine, more weight is easier */
  const [lo,hi]=range(e.reps),sets=last.sets,top=Math.max(...sets.map(s=>s.w||0)),at=sets.filter(s=>(s.w||0)===top);
  const snap=w=>Math.max(0,r2(Math.round(w/e.step)*e.step)),less=()=>{const w=snap(top*.9);return w<top?w:r2(Math.max(0,top-e.step))};
  const days=Math.floor((now-last.t)/864e5);
  const drop=top>0?less():0,ok=e.load==='body'||drop>=top*.75; /* a tip never moves a weight by more than a quarter */
  if(days>=21&&days<3650&&top>0){const ago=`It's been ${Math.floor(days/7)} weeks.`;
    return ok?{kind:'back',w:drop,reps:lo,why:ago+' A bit lighter makes the first session back easier.'}:{kind:'reps',w:top,reps:lo,why:ago+' Take the first session easy and stop a few reps early.'}}
  if(at.length>=2&&at.length>=Math.min(sets.length,e.sets)&&at.length===sets.length&&sets.length>=Math.min(e.sets,3)){
    const min=Math.min(...at.map(s=>s.r));
    if(min>=hi){
      if(e.load==='body'&&!top&&!/pull.?up|chin.?up|\bdips?\b/i.test(e.name))return {kind:'reps',w:0,reps:min+2,why:`Every set reached ${min} last time. Aim for a rep or two more, or go slower.`};
      const w=r2(top+e.step);
      /* a big jump for a small weight needs a couple of spare reps first */
      if(e.load!=='body'&&top>0&&e.step/top>.25)return {kind:'reps',w:top,reps:min+1,why:`${num(e.step)} kg is a big jump from ${num(top)} kg. Keep adding reps, or set a smaller step in Edit exercise.`};
      if(e.load!=='body'&&top>0&&e.step/top>.1&&min<hi+2)return {kind:'reps',w:top,reps:hi+2,why:`${num(e.step)} kg is a big jump from ${num(top)} kg. Get every set to ${hi+2} reps first.`};
      return w>999?null:{kind:'up',w,reps:lo,why:`All ${at.length} sets reached ${hi} reps last time.`};
    }
  }
  if(nudge&&ok&&top>0&&sessions[1]){
    const low=s=>{const b=s.sets.filter(x=>(x.w||0)===top);return b.length>=2&&b.length===s.sets.length&&b.filter(x=>x.r<lo).length>b.length/2};
    if(low(last)&&low(sessions[1]))return {kind:'down',w:drop,reps:lo,why:`Most sets were under ${lo} reps two sessions running. A little lighter should get you moving again.`};
  }
  return null;
}

const api={LIB,PART,GOALS,KIT,TIME,DEFAULTS,MUSCLES,cleanAnswers,build,weekly,minutes,swap,range,same,advise,clamp};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PQCoach=api;
})(typeof window!=='undefined'?window:globalThis);
