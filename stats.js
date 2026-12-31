/* Every sum behind the stats, worked out from the workout log. No screens here, nothing is stored, and the log is never changed.
   charts.js draws what this works out; tests/charts.test.js checks it. Run in the browser as PQStats.

   Rules (Performance Lab):
   - Strength score: the same sum game.js uses for personal bests, so more weight or more reps both count.
   - Up or down compares the middle of 3 sessions with the middle of 3, so one lucky day can't move it.
   - Warm-ups never count. A day is one session, however many workouts it held.
   - A session at double, or under half, of every one around it is almost surely a typing slip: listed, but left off the lines. */
(function(root){
'use strict';
const NAMES={shoulders:'Shoulders',chest:'Chest',back:'Back',arms:'Arms',legs:'Legs',core:'Core',other:'Other'},MUSCLES=['shoulders','chest','back','arms'];
/* Shown besides those four, once someone trains them. A workout saves all three as 'other'; library.js tells them apart. */
const EXTRAS=['legs','core','other'],LEGS=['quads','hamstrings','glutes','calves'];
/* short names for its muscle groups, in the order they are listed */
const FINE={chest:'Chest',back:'Back',shoulders:'Shoulders',biceps:'Biceps',triceps:'Triceps',forearms:'Forearms',quads:'Quads',hamstrings:'Hamstrings',glutes:'Glutes',calves:'Calves',core:'Core',misc:'Other'};
const DAY=864e5,YEARS=10,BAND=.03,NEED=6,GAP=14,RANGE={'4w':4,'3m':13,'1y':52,all:0}; /* full weeks before this one */
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const G=()=>root.PQGame,library=()=>root.PQLibrary||null;

/* ---------- small helpers ---------- */
const median=a=>{if(!a.length)return 0;const b=[...a].sort((x,y)=>x-y),m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2};
const sum=a=>a.reduce((x,y)=>x+y,0);
const dayOf=t=>{const d=new Date(t);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY)};
const weekOf=d=>Math.floor((d+3)/7),monday=w=>w*7-3; /* weeks start on Monday, as in game.js */
const plural=(n,w)=>n.toLocaleString('en-GB')+' '+w+(n===1?'':'s');
const kg=n=>String(+(+n).toFixed(2));
const setText=(s,load)=>(load==='body'?(s.w?'+'+kg(s.w)+' kg':'Bodyweight'):kg(s.w)+' kg'+(load==='hand'?' each':''))+' × '+s.r;
const better=(a,b)=>a.s>b.s+1e-9||(a.w>=b.w&&a.r>b.r);
/* the muscle as it is saved, which the game and the village use */
const muscleOf=e=>MUSCLES.includes(e.muscle)?e.muscle:'other';
/* its group in library.js, such as 'quads'. Null if that file isn't there. Remembered by name, as years of history ask again and again. */
let memo=new Map(),memoFor=null;
function groupOf(e){
  const lib=library(),muscle=muscleOf(e);if(!lib)return null;
  if(lib!==memoFor){memoFor=lib;memo=new Map()}
  const k=muscle+'|'+(e.group||'')+'|'+e.name;
  if(!memo.has(k)){let g=null;try{g=lib.groupOf({name:e.name,group:e.group,muscle})}catch{}memo.set(k,own(FINE,g)?g:null)}
  return memo.get(k);
}
/* the muscle as the stats show it: the four, or legs, core or other */
const partFor=(m,g)=>m!=='other'?m:LEGS.includes(g)?'legs':g==='core'?'core':'other';
const partOf=e=>partFor(muscleOf(e),groupOf(e));
/* a picture for a group or a muscle */
const iconOf=(g,m)=>(g&&g!=='misc'&&library()?.GROUPS?.[g]?.[2])||m;
const working=e=>e.sets.filter(s=>s.t&&!s.warm&&s.r>0);
const moved=(e,s)=>(s.w||0)*s.r*(e.load==='hand'?2:1);
/* the day a workout belongs to, on the phone's calendar at the time if the app wrote it down */
const dayFor=w=>Number.isInteger(w.day)?w.day:dayOf(w.start);
/* a phone clock that was once wrong must not stretch the charts by decades */
const sane=(db,now)=>db.workouts.filter(w=>w.start<now+DAY&&w.start>now-YEARS*366*DAY).sort((a,b)=>a.start-b.start);
const since=(range,now)=>RANGE[range]?monday(weekOf(dayOf(now))-RANGE[range]):-Infinity;

/* ---------- each exercise, session by session ---------- */
function bests(db){
  const out=new Map();
  for(const [id,r] of G()._replay(db.workouts).rec)out.set(id,r.pbs);
  return out;
}
const stars=db=>new Map([...bests(db)].map(([id,p])=>[id,new Set(p.map(x=>x.id))]));
function series(db,now=Date.now()){
  const map=new Map(),pbs=stars(db);
  for(const w of sane(db,now)){
    const day=dayFor(w);
    for(const e of w.exercises){
      const key=e.id+'|'+e.load;
      if(!map.has(key))map.set(key,{key,id:e.id,load:e.load,sessions:[]});
      const x=map.get(key);x.name=e.name;x.muscle=partOf(e);x.icon=iconOf(groupOf(e),x.muscle);
      let s=x.sessions[x.sessions.length-1];
      if(!s||s.day!==day)x.sessions.push(s={day,sets:[],best:null,star:false,odd:false,reps:0,kg:0,top:0});
      s.sets.push(...e.sets.filter(y=>y.t));
      if(pbs.get(w.id)?.has(key))s.star=true;
      for(const y of working(e)){
        const c={w:y.w||0,r:y.r,s:G().strength(e.load,y.w,y.r)};if(!s.best||better(c,s.best))s.best=c;
        s.reps+=y.r;s.kg+=moved(e,y);s.top=Math.max(s.top,c.w);
      }
    }
  }
  for(const x of map.values()){
    x.sessions=x.sessions.filter(s=>s.best);
    const a=x.sessions.filter(s=>s.best.s>0);
    a.forEach((s,i)=>{
      if(a.length===2&&i===0)return;
      const near=[a[i-2],a[i-1],a[i+1],a[i+2]].filter(Boolean);
      s.odd=near.length>0&&near.every(n=>s.best.s>n.best.s*2||s.best.s<n.best.s/2);
    });
    /* no crown on a slip, or below something already on the chart */
    let top=0;for(const s of x.sessions){if(s.odd||s.best.s<top-1e-9)s.star=false;if(!s.odd)top=Math.max(top,s.best.s)}
  }
  const o=db.extra?.coach?.others,planned=[...db.plan.exercises,...(Array.isArray(o)?o.flatMap(p=>p?.exercises||[]):[])]; /* other saved workouts count as planned too */
  const order=new Map([...new Set(planned.map(e=>e.id))].map((id,i)=>[id,i])),n=order.size;
  const all=[...map.values()].filter(x=>x.sessions.length);
  all.forEach(x=>{x.planned=order.has(x.id);x.twin=all.some(y=>y!==x&&y.id===x.id)});
  return all.map((x,i)=>[order.has(x.id)?order.get(x.id):n+i,x]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
}
const plotted=ss=>ss.filter(s=>s.best.s>0&&!s.odd);
const short=d=>{const t=new Date(d*DAY);return t.toLocaleDateString('en-GB',{day:'numeric',month:'short',...(t.getUTCFullYear()===new Date().getFullYear()?{}:{year:'2-digit'}),timeZone:'UTC'})};
/* How an exercise has moved over some sessions. `total` is how many it has altogether. */
function trend(sessions,today,total=0){
  const a=plotted(sessions),n=a.length;
  if(!n)return {kind:'none',short:'No weight',text:'No weight logged, so there is nothing to draw yet.'};
  const seen=sessions[sessions.length-1].day;
  if(today-seen>28)return {kind:'old',short:'Last '+short(seen),text:'Last done '+short(seen)+'.'};
  const span=a[n-1].day-a[0].day;
  if(n<NEED||span<14){
    if(total>=NEED&&total>n)return {kind:'wait',short:'Longer range',text:'Too few sessions here to call a trend. Pick a longer range.'};
    const more=NEED-Math.max(n,total);if(more>0)return {kind:'wait',short:more+' more',text:`${plural(more,'more session')} to see a trend.`};
    return {kind:'wait',short:'Too soon',text:'Needs two weeks of sessions to see a trend.'};
  }
  const A=a.slice(0,3),B=a.slice(-3),m=(g,k)=>median(g.map(s=>s.best[k])),change=m(B,'s')/m(A,'s')-1,pct=Math.round(Math.abs(change)*100);
  const w0=m(A,'w'),w1=m(B,'w'),r0=m(A,'r'),r1=m(B,'r');
  if(change>=BAND)return {kind:'up',change,short:'▲ '+pct+'%',text:`Strength score up ${pct}%.`};
  if(w1<w0&&r1>12&&r1>r0)return {kind:'swap',change,short:'More reps',text:`Lighter weight for more reps (${r0} to ${r1}). The score stops counting at 12 reps, so it can't compare these fairly.`};
  if(change<=-BAND){
    const back=a.slice(-6).some((s,i,b)=>i&&s.day-b[i-1].day>GAP);
    return {kind:'down',change,short:'▼ '+pct+'%',text:back?`Strength score down ${pct}%. Building back after a break.`:`Strength score down ${pct}% lately. Sleep, food, a break or lighter weeks can all do this.`};
  }
  if(w0===w1&&r1-r0>=2)return {kind:'reps',change,short:`▲ ${kg(r1-r0)} reps`,text:`More reps at the same weight (${kg(r0)} to ${kg(r1)}).`};
  if(w0===w1&&r0-r1>=2)return {kind:'fewer',change,short:`▼ ${kg(r0-r1)} reps`,text:`Fewer reps at the same weight (${kg(r0)} to ${kg(r1)}).`};
  return {kind:'steady',change,short:'Steady',text:span>=28?'Holding steady. Normal once the early gains settle. Try one more rep before adding weight.':'Holding steady.'};
}
/* Heaviest weight lifted for at least this many reps, ever */
function repBests(x,at=[6,8,10,12,15]){
  const sets=plotted(x.sessions).flatMap(s=>s.sets.filter(y=>!y.warm&&y.r>0).map(y=>({w:y.w||0,r:y.r,day:s.day})));
  return at.map(n=>{const a=sets.filter(s=>s.r>=n);return a.length?{n,...a.reduce((p,q)=>q.w>p.w||(q.w===p.w&&q.r>p.r)?q:p)}:null}).filter(Boolean);
}
/* One muscle's strength, week by week, as % since the start: the average change of its exercises.
   Each exercise is only ever compared with its own first 3 sessions, counts as no change before that, and keeps its last value
   once dropped, so adding, dropping or coming back to one can't fake a jump. Returns {pts, last: the last day it was trained}. */
function muscleIndex(all,muscle,from,now){
  const ex=[];let seen=-Infinity;
  for(const x of all){
    if(x.muscle!==muscle)continue;const ss=x.sessions.filter(s=>s.day>=from),a=plotted(ss);
    if(a.length<NEED||a[a.length-1].day-a[0].day<14||trend(ss,ss[ss.length-1].day,a.length).kind==='swap')continue;
    ex.push(a);seen=Math.max(seen,a[a.length-1].day);
  }
  if(!ex.length)return null;
  const mid=(a,i)=>median(a.slice(i-2,i+1).map(s=>s.best.s)),pts=[];
  for(let no=weekOf(Math.min(...ex.map(a=>a[2].day)));no<=weekOf(seen);no++){
    const logs=ex.map(a=>{let i=a.length-1;while(i>1&&weekOf(a[i].day)>no)i--;return Math.log(mid(a,i)/mid(a,2))});
    pts.push({day:monday(no),v:(Math.exp(sum(logs)/logs.length)-1)*100});
  }
  return {pts,last:seen};
}

/* ---------- week by week ----------
   `sets` and `split` use the saved muscles. `parts` and `partsOn` are the same with legs and core told apart, `groups` finer still. */
function weeks(db,range,now=Date.now()){
  const cur=weekOf(dayOf(now)),ws=sane(db,now),first=ws.length?Math.min(...ws.map(w=>weekOf(dayFor(w)))):cur,span=RANGE[range];
  const from=Math.max(first,span?cur-span:first),list=[],at=new Map();
  for(let no=from;no<=cur;no++){const w={no,days:new Map(),split:new Map(),sets:{},parts:{},partsOn:new Map(),groups:{},now:no===cur,first:no===first};list.push(w);at.set(no,w)}
  for(const w of ws){
    const d=dayFor(w),k=at.get(weekOf(d));if(!k)continue;
    for(const e of w.exercises){const n=working(e).length,m=muscleOf(e);if(n){const g=groupOf(e),p=partFor(m,g),q=k.partsOn.get(d)||{};k.parts[p]=(k.parts[p]||0)+n;q[p]=(q[p]||0)+n;k.partsOn.set(d,q);if(g)k.groups[g]=(k.groups[g]||0)+n;k.days.set(d,(k.days.get(d)||0)+n);k.sets[m]=(k.sets[m]||0)+n;const o=k.split.get(d)||{};o[m]=(o[m]||0)+n;k.split.set(d,o)}}
  }
  return list;
}
/* Full weeks only: this week isn't over and the first one probably started late */
const fullWeeks=list=>list.filter(w=>!w.now&&!w.first);
/* Months, once there are too many weeks to fit: the average per week in each */
function byMonth(list,today,value){
  const m=new Map();
  for(const w of list)for(let d=monday(w.no);d<monday(w.no)+7&&d<=today;d++){
    const t=new Date(d*DAY),k=t.getUTCFullYear()*12+t.getUTCMonth();if(!m.has(k))m.set(k,{day:d,n:0,v:0});
    const x=m.get(k);x.n++;x.v+=value(w,d);
  }
  return [...m.values()].map(x=>({day:x.day,v:x.v/Math.max(1,x.n/7)}));
}

/* ---------- habits ---------- */
function habits(db,range,now=Date.now()){
  const from=since(range,now),ws=sane(db,now).filter(w=>dayFor(w)>=from&&w.exercises.some(e=>working(e).length));
  const days=Array(7).fill(0),seen=new Set(),hours=[0,0,0,0],reps=[0,0,0,0,0],mins=[],gaps=[],sets=[];
  for(const w of ws){
    const d=dayFor(w);if(!seen.has(d)){seen.add(d);days[(d+3)%7]++}
    const h=new Date(w.start).getHours();hours[h<5?3:h<12?0:h<17?1:h<22?2:3]++;
    const m=(w.end-w.start)/6e4;if(m>=5&&m<=240)mins.push(m);
    const ts=w.exercises.flatMap(e=>e.sets.map(s=>s.t)).filter(Boolean).sort((a,b)=>a-b);
    ts.forEach((t,i)=>{const g=(t-ts[i-1])/1e3;if(i&&g>=20&&g<=600)gaps.push(g)});
    const all=w.exercises.flatMap(working);sets.push(all.length);
    all.forEach(s=>reps[s.r<6?0:s.r<9?1:s.r<13?2:s.r<16?3:4]++);
  }
  return {workouts:ws.length,trained:seen.size,days,hours,reps,mins:median(mins),gap:gaps.length>=10?median(gaps):0,sets:median(sets),lengths:mins.length};
}

/* ---------- all-time records ---------- */
function records(db,now=Date.now()){
  const ws=sane(db,now),all=series(db,now),pb=bests(db),t={workouts:0,sets:0,reps:0,kg:0},days=new Map();let long=null;
  for(const w of ws){
    let n=0;for(const e of w.exercises)for(const s of working(e)){n++;t.reps+=s.r;t.kg+=moved(e,s)}
    if(!n)continue;t.workouts++;t.sets+=n;const d=dayFor(w);days.set(d,(days.get(d)||0)+n);
    const m=(w.end-w.start)/6e4;if(m<=240&&(!long||m>long.v))long={v:m,day:d};
  }
  const busiest=[...days].reduce((a,b)=>!a||b[1]>a.v?{v:b[1],day:b[0]}:a,null);
  const crowned=new Set(all.flatMap(x=>x.sessions.filter(s=>s.star).map(s=>x.key+'@'+s.day)));
  const feed=[];for(const w of ws)for(const p of pb.get(w.id)||[]){const day=dayFor(w);if(crowned.has(p.id+'@'+day))feed.push({key:p.id,name:p.name,muscle:p.skill,day,set:setText(p,p.load),was:p.was})}
  const lifts=all.map(x=>{const a=plotted(x.sessions);if(!a.length)return null;const top=a.reduce((p,q)=>better(q.best,p.best)?q:p);return {x,top,first:a[0],n:x.sessions.length}}).filter(Boolean);
  const wk=weeks(db,'all',now).reduce((a,w)=>w.days.size>(a?.v||0)?{v:w.days.size,day:monday(w.no)}:a,null);
  return {totals:t,longest:long,busiest,week:wk,feed:feed.reverse(),lifts};
}

/* ---------- body: optional weight and tape ----------
   Saved as short rows, [day, weight, shoulders, chest, waist, arm, thigh], so ten years of daily weights still fit. */
const FIELDS=[['weight','Body weight','kg',20,400],['shoulders','Shoulders','cm',40,250],['chest','Chest','cm',40,250],['waist','Waist','cm',30,250],['arm','Upper arm','cm',10,100],['thigh','Thigh','cm',20,150]];
const BODY_ROOM=49e3; /* the app keeps at most 50,000 characters for one feature */
function cleanBody(saved){
  const rows=new Map();
  for(const r of Array.isArray(saved?.rows)?saved.rows.slice(0,2e4):[]){
    if(!Array.isArray(r)||!Number.isInteger(r[0])||r[0]<3e3||r[0]>6e4)continue;
    const v=FIELDS.map((f,i)=>{const n=r[i+1];return typeof n==='number'&&n>=f[3]&&n<=f[4]?Math.round(n*10)/10:0});
    while(v.length&&!v[v.length-1])v.pop();
    if(v.length)rows.set(r[0],[r[0],...v]);
  }
  const at=typeof saved?.at==='number'&&saved.at>0&&saved.at<8e15?saved.at:0;
  return rows.size?{v:1,at,rows:[...rows.values()].sort((a,b)=>a[0]-b[0])}:{};
}
/* Adds, changes or (with no values) removes one day. Returns null if it would not fit: nothing is ever dropped to make room. */
function putBody(store,day,values,now=Date.now()){
  const rows=(store?.rows||[]).filter(r=>r[0]!==day);if(values)rows.push([day,...values]);
  const next=cleanBody({rows,at:now});if(!next.rows)return {v:1,at:now,rows:[]};
  return JSON.stringify(next).length>BODY_ROOM?null:next;
}
/* One measurement over time. Weight jumps about with food and water, so its line is the average of the last 7 days. */
function bodyLine(store,i,from=-Infinity){
  const all=(store?.rows||[]).filter(r=>r[i+1]).map(r=>({day:r[0],v:r[i+1]}));
  if(i===0)all.forEach((p,k)=>{const a=[];for(let j=k;j>=0&&p.day-all[j].day<7;j--)a.push(all[j].v);p.avg=sum(a)/a.length});
  return all.filter(p=>p.day>=from);
}

const api={NAMES,MUSCLES,EXTRAS,FINE,library,groupOf,partOf,iconOf,RANGE,FIELDS,DAY,GAP,median,sum,dayOf,weekOf,monday,plural,kg,setText,short,since,working,muscleOf,dayFor,sane,
  stars,series,plotted,trend,repBests,muscleIndex,weeks,fullWeeks,byMonth,habits,records,cleanBody,putBody,bodyLine};
if(typeof module!=='undefined'&&module.exports){root.PQGame||=require('./game.js');root.PQLibrary||=require('./library.js');module.exports=api}else root.PQStats=api;
})(typeof window!=='undefined'?window:globalThis);
