/* Workout history and progress: charts drawn on the phone from the workout log. Nothing here is stored and no saved data is changed.

   It plugs into the Log tab through parts.js: a Workouts | Progress switch, and a page for each exercise.
   Any other screen can open an exercise's chart with data-a="charts.open" data-v="exercise id|load".

   Why it works this way (Performance Lab):
   - The line is a strength score, the same sum game.js uses for personal bests, so more reps count as progress too.
   - Up or down compares the middle of 3 sessions with the middle of 3, so one lucky day can't move it.
   - Total kg is left out on purpose: it rewards piling on sloppy sets. */
(function(root){
'use strict';
const COLORS={shoulders:'#1F6FAE',chest:'#A3271C',back:'#7B4FC0',arms:'#855200',other:'#5E4A2E'}; /* darker than the app's, to show up on paper */
const NAMES={shoulders:'Shoulders',chest:'Chest',back:'Back',arms:'Arms',other:'Other'};
const RANGES={'4w':[4,'4 weeks'],'3m':[13,'3 months'],all:[0,'All']};
const LOADS={total:'total weight',hand:'weight in each hand',body:'bodyweight'};
const INK='#2B2118',SOFT='#5E4A2E',GRID='#B99F6A',PAPER='#D8C79C';
const GOAL=3,BAND=.03,NEED=6,DAY=864e5,MAX_MONTHS=60;

/* ---------- small helpers ---------- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kg=n=>String(+(+n).toFixed(2));
const plural=(n,w)=>n.toLocaleString('en-GB')+' '+w+(n===1?'':'s');
const f1=n=>n.toFixed(1);
const median=a=>{const b=[...a].sort((x,y)=>x-y),m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2};
const dayOf=t=>{const d=new Date(t);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY)};
const weekOf=d=>Math.floor((d+3)/7),monday=w=>w*7-3; /* weeks start on Monday, as in game.js */
const fmt=(d,o)=>new Date(d*DAY).toLocaleDateString('en-GB',{...o,timeZone:'UTC'});
const thisYear=()=>new Date().getFullYear();
const short=d=>fmt(d,{day:'numeric',month:'short',...(new Date(d*DAY).getUTCFullYear()===thisYear()?{}:{year:'2-digit'})});
const setText=(s,load)=>(load==='body'?(s.w?'+'+kg(s.w)+' kg':'Bodyweight'):kg(s.w)+' kg'+(load==='hand'?' each':''))+' × '+s.r;
const better=(a,b)=>a.s>b.s+1e-9||(a.w>=b.w&&a.r>b.r);

/* ---------- reading the log ---------- */
/* a phone clock that was once wrong must not stretch the charts by centuries */
const sane=(db,now)=>db.workouts.filter(w=>w.start<now+DAY).sort((a,b)=>a.start-b.start);
const working=e=>e.sets.filter(s=>s.t&&!s.warm&&s.r>0);
function stars(db){
  const out=new Map();
  for(const [id,r] of root.PQGame._replay(db.workouts).rec)out.set(id,new Set(r.pbs.map(p=>p.id)));
  return out;
}
function series(db,now=Date.now()){
  const map=new Map(),pbs=stars(db);
  for(const w of sane(db,now))for(const e of w.exercises){
    const key=e.id+'|'+e.load,day=dayOf(w.start);
    if(!map.has(key))map.set(key,{key,id:e.id,load:e.load,sessions:[]});
    const x=map.get(key);x.name=e.name;x.muscle=Object.hasOwn(NAMES,e.muscle)?e.muscle:'other';
    let s=x.sessions[x.sessions.length-1];
    if(!s||s.day!==day)x.sessions.push(s={day,sets:[],best:null,star:false,odd:false}); /* two goes in one day are one session */
    s.sets.push(...e.sets.filter(y=>y.t));
    if(pbs.get(w.id)?.has(key))s.star=true;
    for(const y of working(e)){const c={w:y.w||0,r:y.r,s:root.PQGame.strength(e.load,y.w,y.r)};if(!s.best||better(c,s.best))s.best=c}
  }
  for(const x of map.values()){
    x.sessions=x.sessions.filter(s=>s.best); /* only warm-ups: not a session */
    const a=x.sessions.filter(s=>s.best.s>0);
    /* more than double, or less than half, of every session around it: almost surely a typing slip */
    a.forEach((s,i)=>{
      if(a.length===2&&i===0)return;
      const near=[a[i-2],a[i-1],a[i+1],a[i+2]].filter(Boolean);
      s.odd=near.length>0&&near.every(n=>s.best.s>n.best.s*2||s.best.s<n.best.s/2);
    });
    x.sessions.forEach(s=>{if(s.odd)s.star=false});
  }
  /* the plan's order first, then anything no longer in the plan */
  const order=new Map(db.plan.exercises.map((e,i)=>[e.id+'|'+e.load,i])),n=order.size;
  const all=[...map.values()].filter(x=>x.sessions.length);
  all.forEach(x=>{x.planned=order.has(x.key);x.twin=all.some(y=>y!==x&&y.id===x.id)});
  return all.map((x,i)=>[order.get(x.key)??n+i,x]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
}
const plotted=ss=>ss.filter(s=>s.best.s>0&&!s.odd);
/* How an exercise has moved over some sessions */
function trend(sessions,today){
  const a=plotted(sessions),n=a.length;
  if(!n)return {kind:'none',short:'No weight',text:'No weight logged, so there is nothing to draw yet.'};
  const last=a[n-1];
  if(today-last.day>28)return {kind:'old',short:'Last '+short(last.day),text:'Last done '+short(last.day)+'.'};
  if(n<NEED)return {kind:'wait',short:NEED-n+' to go',text:`${plural(NEED-n,'more session')} to see a trend.`};
  const span=last.day-a[0].day;
  if(span<14)return {kind:'wait',short:'Too soon',text:'Needs two weeks of sessions to see a trend.'};
  const A=a.slice(0,3),B=a.slice(-3),m=(g,k)=>median(g.map(s=>s.best[k])),change=m(B,'s')/m(A,'s')-1,pct=Math.round(Math.abs(change)*100);
  if(change>=BAND)return {kind:'up',change,short:'▲ '+pct+'%',text:`Up ${pct}%.`};
  if(change<=-BAND){
    const back=a.slice(-6).some((s,i,b)=>i&&s.day-b[i-1].day>14);
    return {kind:'down',change,short:'▼ '+pct+'%',text:back?`Down ${pct}%. Building back after a break.`:`Down ${pct}% lately. Sleep, food, a break or lighter weeks can all do this.`};
  }
  const r0=m(A,'r'),r1=m(B,'r');
  if(m(A,'w')===m(B,'w')&&r1-r0>=2)return {kind:'reps',change,short:`▲ ${r1-r0} reps`,text:`More reps at the same weight (${r0} to ${r1}).`};
  return {kind:'steady',change,short:'Steady',text:span>=28?'Holding steady. Normal once the early gains settle. Try one more rep before adding weight.':'Holding steady.'};
}

/* Days trained and sets per muscle, week by week */
function weeks(db,range,now=Date.now()){
  const cur=weekOf(dayOf(now)),ws=sane(db,now),first=ws.length?weekOf(dayOf(ws[0].start)):cur,span=RANGES[range][0];
  const from=Math.max(first,span?cur-span:cur-Math.floor(MAX_MONTHS*30.4/7)),list=[],at=new Map();
  for(let no=from;no<=cur;no++){const w={no,days:new Set(),sets:{},now:no===cur,first:no===first};list.push(w);at.set(no,w)}
  for(const w of ws){
    const d=dayOf(w.start),k=at.get(weekOf(d));if(!k)continue;
    for(const e of w.exercises){const n=working(e).length,m=Object.hasOwn(NAMES,e.muscle)?e.muscle:'other';if(n){k.days.add(d);k.sets[m]=(k.sets[m]||0)+n}}
  }
  return list;
}

/* ---------- drawing ---------- */
const S={side:'list',range:'3m',key:null,y:0}; /* what is on show; forgotten when the app closes */
let live=null; /* the chart on screen, for tapping and dragging */
const width=()=>Math.max(240,Math.min(root.innerWidth||390,520)-52);
const text=(x,y,s,o='')=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" ${o}>${esc(s)}</text>`;
const crown=(x,y)=>`<path d="M${x-8} ${y-6}l4 4 4-6 4 6 4-4-2 11h-12z" fill="#FFCF3F" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
function ticks(lo,hi,n=3){
  const raw=(hi-lo)/n,p=10**Math.floor(Math.log10(raw)),step=[1,2,2.5,5,10].map(m=>m*p).find(s=>s>=raw-1e-9),out=[];
  for(let v=Math.floor(lo/step+1e-9)*step;;v+=step){out.push(+v.toFixed(6));if(v>=hi-1e-9)break}
  return out;
}
function spark(ss,color){
  const a=plotted(ss).slice(-12),W=64,H=28;if(!a.length)return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"></svg>`;
  const v=a.map(s=>s.best.s),top=Math.max(...v),mid=(top+Math.min(...v))/2,half=Math.max(top-mid,top*.04);
  const pt=a.map((s,i)=>[a.length>1?4+i*(W-9)/(a.length-1):W/2,H/2-(s.best.s-mid)/half*(H/2-5)]);
  const line=a.length>2?`<polyline points="${pt.map(p=>p.map(f1).join()).join(' ')}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`:'';
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true">${line}${(a.length>2?pt.slice(-1):pt).map(p=>`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="3.5" fill="${color}"/>`).join('')}</svg>`;
}
/* Days trained each week, or the average per week for each month once there are too many weeks to fit */
function columns(list,today){
  let cols=list.map(w=>({v:w.days.size,now:w.now,label:short(monday(w.no)),name:'Week of '+short(monday(w.no))})),monthly=list.length>27;
  if(monthly){
    const m=new Map(),from=monday(list[0].no);
    for(const w of list)for(let d=monday(w.no);d<monday(w.no)+7&&d<=today;d++){
      const k=fmt(d,{month:'short',year:'numeric'});if(!m.has(k))m.set(k,{n:0,days:0,d});const x=m.get(k);x.n++;if(w.days.has(d))x.days++;
    }
    cols=[...m].map(([name,x],i)=>({v:x.days/Math.max(1,x.n/7),now:i===m.size-1,label:fmt(x.d,{month:'short',year:'2-digit'}),name}));
  }
  const W=width(),H=170,L=20,B=24,T=20,h=H-T-B,max=Math.max(4,...cols.map(c=>Math.ceil(c.v))),y=v=>T+h-v/max*h;
  const slot=(W-L)/Math.max(cols.length,5),bw=Math.min(24,slot-Math.min(2,slot/3));
  let o=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Days trained ${monthly?'per week, by month':'each week'}. The table below has every number.">`;
  for(let v=0;v<=max;v+=max>5?2:1)o+=`<path d="M${L} ${y(v)}H${W}" stroke="${GRID}"/>`+text(L-6,y(v)+5,v,'text-anchor="end"');
  cols.forEach((c,i)=>{
    const x=L+i*slot+(slot-bw)/2;
    if(c.v)o+=c.now?`<rect x="${f1(x+1)}" y="${f1(y(c.v)+1)}" width="${f1(Math.max(1,bw-2))}" height="${f1(h+T-y(c.v)-1)}" fill="${PAPER}" stroke="${SOFT}" stroke-width="2"/>`:`<rect x="${f1(x)}" y="${f1(y(c.v))}" width="${f1(bw)}" height="${f1(T+h-y(c.v))}" fill="${SOFT}"/>`;
  });
  o+=`<path d="M${L} ${y(GOAL)}H${W}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="6 4"/>`;
  const mid=i=>L+(i+.5)*slot,end=cols.length-1;
  o+=text(Math.max(L,mid(0)-bw/2),H-6,cols[0].label);
  if(end&&mid(end)-mid(0)>90)o+=text(Math.min(W,mid(end)+bw/2),H-6,monthly?cols[end].label:'This week','text-anchor="end"');
  o+='</svg>';
  const full=list.filter(w=>!w.now&&!w.first),on=full.filter(w=>w.days.size),n=on.reduce((k,w)=>k+w.days.size,0);
  const avg=on.length?`${kg((n/on.length).toFixed(1))} days a week, in the ${on.length} of ${plural(full.length,'full week')} you trained.`:'Your average starts after your first full week.';
  return `<div class="card paper stack"><h2>${monthly?'Days trained a week, by month':'Days trained each week'}</h2>${o}<p class="small muted">Dashed line: goal of ${GOAL}. Hollow column: ${monthly?'this month':'this week'} so far.</p><p>${avg}</p>
  ${table(['',monthly?'Days a week':'Days'],[...cols].reverse().map(c=>[c.name+(c.now?' (so far)':''),monthly?c.v.toFixed(1):c.v]))}</div>`;
}
const table=(head,rows)=>`<details><summary>Show the numbers</summary><table><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></details>`;
function muscles(list,icon){
  const full=list.filter(w=>!w.now&&!w.first&&w.days.size),use=full.length?full:list.filter(w=>w.days.size);
  const val=m=>use.reduce((k,w)=>k+(w.sets[m]||0),0)/Math.max(1,use.length),rows=Object.keys(NAMES).filter(m=>m!=='other'||val(m)),max=Math.max(1,...rows.map(val));
  const say=v=>v&&v<1?'<1':Math.round(v);
  return `<div class="card paper stack"><h2>Sets a week by muscle</h2>${rows.map(m=>`<div class="mrow">${icon(m)}<span>${NAMES[m]}</span><div class="mbar"><i style="width:${(val(m)/max*100).toFixed(1)}%;background:${COLORS[m]}"></i></div><b class="num">${say(val(m))}</b></div>`).join('')}<p class="small muted">${full.length?`Average over ${plural(full.length,'full week')} you trained.`:'Your weeks so far.'} Warm-ups not counted. More isn't automatically better.</p></div>`;
}
const button=(on,d,t)=>`<button ${d} aria-pressed="${on}">${t}</button>`;
const picker=()=>`<div class="seg" role="group" aria-label="Time range">${Object.entries(RANGES).map(([k,[,t]])=>button(S.range===k,`data-a="charts.range" data-v="${k}"`,t)).join('')}</div>`;
const rangeStart=now=>S.range==='all'?-Infinity:monday(weekOf(dayOf(now))-RANGES[S.range][0]);
const inRange=(x,now)=>{const from=rangeStart(now);return x.sessions.filter(s=>s.day>=from)};
const emptyRange=()=>`<div class="card paper stack"><p>Nothing in these ${RANGES[S.range][1]}. The dumbbells have been asking after you.</p><button class="btn" data-a="charts.range" data-v="all">Show all</button></div>`;
const named=x=>esc(x.name)+(x.twin?` <span class="small muted">(${LOADS[x.load]||''})</span>`:'');

function html(db,icon,now=Date.now()){
  live=null;
  const all=series(db,now);
  const x=S.key&&all.find(x=>x.key===S.key);if(!x)S.key=null;
  return x?page(x,icon,now):overview(db,all,icon,now);
}
function overview(db,all,icon,now){
  const list=weeks(db,S.range,now),days=list.reduce((n,w)=>n+w.days.size,0),today=dayOf(now);let h=picker();
  if(!days)return h+emptyRange();
  const sets=list.reduce((n,w)=>n+Object.values(w.sets).reduce((a,b)=>a+b,0),0),best=all.reduce((n,x)=>n+inRange(x,now).filter(s=>s.star).length,0);
  h+=`<div class="card paper tiles">${[[days,days===1?'day trained':'days trained'],[sets,sets===1?'set done':'sets done'],[best,best===1?'personal best':'personal bests']].map(([n,t])=>`<div><b class="num">${n.toLocaleString('en-GB')}</b><span>${t}</span></div>`).join('')}</div>`;
  if(all.every(x=>x.sessions.length<2))h+=`<p class="card paper">One workout logged. One dot is not a trend, but it's a very good dot.</p>`;
  h+=columns(list,today)+muscles(list,icon);
  const row=x=>{
    const ss=inRange(x,now),last=ss[ss.length-1],t=ss.length?trend(ss,today):{short:'Not lately'};
    return `<button class="xrow" data-a="charts.open" data-v="${esc(x.key)}">${icon(x.muscle)}<span class="grow"><b>${named(x)}</b><span class="small muted">${last?setText(last.best,x.load):'Last '+short(x.sessions[x.sessions.length-1].day)}</span></span>${spark(ss,COLORS[x.muscle])}<span class="num chg">${t.short}</span></button>`};
  const old=all.filter(x=>!x.planned);
  h+=`<div class="card paper"><h2>Exercises</h2><p class="small muted">Best set last time, and how it has moved. Tap one for its chart.</p>${all.filter(x=>x.planned).map(row).join('')}${old.length?`<h3 class="gone">Not in your plan now</h3>${old.map(row).join('')}`:''}</div>`;
  return h;
}
function page(x,icon,now){
  const today=dayOf(now),ss=inRange(x,now),pts=plotted(ss);
  let h=`<div class="row xhead"><button class="mini" data-a="charts.back" aria-label="Back to all exercises">‹</button>${icon(x.muscle)}<h2 class="grow">${named(x)}</h2></div>`+picker();
  if(!ss.length)return h+emptyRange();
  h+=`<div class="card paper stack"><h2>The climb</h2>`;
  if(pts.length){
    live=climb(x,pts);
    h+=`<div class="read" id="cread" aria-live="polite">${readout(pts.length-1)}</div>${live.svg}`;
  }
  const t=trend(ss,today);
  h+=`<p>${pts.length===1&&x.sessions.length===1?"Your starting point. Do it again and we'll add another dot.":t.text}</p>`;
  if(pts.length)h+=`<p class="small muted">${['up','down','steady','reps'].includes(t.kind)?'Compares your last 3 sessions here with the first 3. ':''}The line is a strength score worked out from your best set: more weight or more reps moves it up. It isn't a weight to attempt.${x.load==='body'?" It assumes you weigh 75 kg, so changes in your own weight don't show.":''}</p>`;
  h+=`</div><div class="card paper"><h2>Every session</h2>${[...ss].reverse().map(s=>`<div class="sess"><div class="row"><span class="grow muted">${fmt(s.day,{weekday:'short'})} ${short(s.day)}</span>${s.star?icon('crown','s')+'<span class="sr">Personal best</span>':''}<b class="num">${setText(s.best,x.load)}</b></div><div class="sets num">${s.sets.map(y=>`<span>${x.load==='body'&&!y.w?'':(x.load==='body'?'+':'')+kg(y.w)+' × '}${y.r}${x.load==='body'&&!y.w?' reps':''}${y.warm?' warm-up':''}</span>`).join('')}</div>${s.odd?'<p class="small">Far from your usual, so left off the line. A typing slip?</p>':s.best.s?'':'<p class="small">No weight logged.</p>'}</div>`).join('')}</div>`;
  return h;
}
function readout(i){
  const p=live.pts[i];
  return `<b class="num">${setText(p.best,live.load)}</b><span class="small muted">${fmt(p.day,{weekday:'short'})} ${short(p.day)}<br>${p.star?'Personal best<br>':''}Strength score ${Math.round(p.best.s*10)/10}</span>`;
}
function climb(x,pts){
  const W=width(),H=230,T=26,B=26,L=36,R=12,c=COLORS[x.muscle],v=pts.map(p=>p.best.s),hi=Math.max(...v),lo=Math.min(...v);
  /* a narrow spread is not blown up to fill the page: the axis always covers at least a tenth of the score */
  const pad=Math.max(0,hi*.1-(hi-lo))/2,tk=ticks(Math.max(0,lo-pad),hi+pad),y0=tk[0],y1=tk[tk.length-1];
  const d0=pts[0].day,d1=pts[pts.length-1].day,px=d=>d1>d0?L+8+(d-d0)/(d1-d0)*(W-L-R-8):(L+W)/2,py=s=>T+(y1-s)/(y1-y0)*(H-T-B);
  const at=pts.map(p=>[px(p.day),py(p.best.s)]);
  let o=`<svg class="chart climb" viewBox="0 0 ${W} ${H}" tabindex="0" role="slider" aria-label="Strength score. Left and right arrows move between sessions." aria-valuemin="1" aria-valuemax="${pts.length}" aria-valuenow="${pts.length}" aria-valuetext="${esc(say(x,pts[pts.length-1]))}">`;
  for(const t of tk)o+=`<path d="M${L} ${f1(py(t))}H${W}" stroke="${GRID}"/>`+text(L-6,py(t)+5,kg(t),'text-anchor="end"');
  /* the line stops where there was more than two weeks off */
  const runs=[];pts.forEach((p,i)=>{if(!i||p.day-pts[i-1].day>14)runs.push([]);runs[runs.length-1].push(i)});
  if(pts.length>2)for(const r of runs)if(r.length>1)o+=`<polyline points="${r.map(i=>at[i].map(f1).join()).join(' ')}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  const solo=new Set(runs.filter(r=>r.length===1).map(r=>r[0])),last=pts.length-1;
  o+=`<path id="cline" d="M${f1(at[last][0])} ${T-6}V${H-B}" stroke="${INK}"/>`;
  const crowned=new Set();let left=Infinity;for(let i=last;i>=0;i--)if(pts[i].star&&left-at[i][0]>18){left=at[i][0];crowned.add(i)}
  pts.forEach((p,i)=>{if(pts.length<=30||crowned.has(i)||solo.has(i)||i===last)o+=`<circle cx="${f1(at[i][0])}" cy="${f1(at[i][1])}" r="4" fill="${c}" stroke="${PAPER}" stroke-width="2" paint-order="stroke"/>`});
  crowned.forEach(i=>o+=crown(Math.round(at[i][0]),Math.round(at[i][1])-15));
  o+=`<circle id="cdot" cx="${f1(at[last][0])}" cy="${f1(at[last][1])}" r="6.5" fill="${c}" stroke="${INK}" stroke-width="2"/>`;
  o+=d1>d0?text(at[0][0]-4,H-6,short(d0))+text(W-R+8,H-6,short(d1),'text-anchor="end"'):text(at[0][0],H-6,short(d0),'text-anchor="middle"');
  return {svg:o+'</svg>',pts,at,W,load:x.load,name:x,i:last};
}
const say=(x,p)=>`${short(p.day)}: ${setText(p.best,x.load)}${p.star?', personal best':''}`;

/* ---------- tapping and dragging ---------- */
function select(i){
  const svg=root.document.querySelector('.climb');if(!live||!svg||i<0||i>=live.pts.length||i===live.i)return;
  live.i=i;const [x,y]=live.at[i],line=svg.querySelector('#cline'),dot=svg.querySelector('#cdot');
  line.setAttribute('d',line.getAttribute('d').replace(/^M[\d.]+/,'M'+f1(x)));dot.setAttribute('cx',f1(x));dot.setAttribute('cy',f1(y));
  svg.setAttribute('aria-valuenow',i+1);svg.setAttribute('aria-valuetext',say(live.name,live.pts[i]));
  root.document.getElementById('cread').innerHTML=readout(i);
}
function point(ev){
  const svg=ev.target.closest?.('.climb');if(!svg||!live)return;
  const b=svg.getBoundingClientRect(),x=(ev.clientX-b.left)/b.width*live.W;let k=0;
  live.at.forEach((p,i)=>{if(Math.abs(p[0]-x)<=Math.abs(live.at[k][0]-x))k=i});select(k);
}
if(root.document){
  root.document.addEventListener('pointerdown',point);
  root.document.addEventListener('pointermove',ev=>{if(ev.buttons||ev.pointerType==='mouse')point(ev)});
  root.document.addEventListener('keydown',ev=>{
    if(!live||!ev.target.closest?.('.climb'))return;
    const n=live.pts.length-1,to={ArrowLeft:live.i-1,ArrowDown:live.i-1,ArrowRight:live.i+1,ArrowUp:live.i+1,Home:0,End:n}[ev.key];
    if(to!=null){ev.preventDefault();select(to)}
  });
}
/* ---------- plugging in ---------- */
const swap=()=>`<div class="seg" role="group" aria-label="Show">${button(S.side==='list','data-a="charts.side" data-v="list"','Workouts')}${button(S.side==='charts','data-a="charts.side" data-v="charts"','Progress')}</div>`;
const month=t=>new Date(t).toLocaleDateString('en-GB',{month:'long',year:'numeric'});
let log=null; /* worked out once each time the list is drawn */
function screen(c){
  if(S.side!=='charts'||!c.db.workouts.length)return null;
  let body;
  try{body=html(c.db,c.icon)}
  catch(e){console.warn('charts',e);live=null;body='<p class="card paper">The charts could not be drawn. Your workouts are safe under Workouts.</p>'}
  return `<div class="stack"><div class="title">${c.icon('history','l')}<h1>Quest log</h1></div>${S.key?'':swap()}${body}</div>`;
}
if(root.document)root.document.addEventListener('click',ev=>{if(ev.target.closest?.('[data-a=go]'))S.key=null},true); /* the Log tab always opens on the overview */
root.PQ?.add({id:'charts',
  replace:{history:screen},
  slots:{
    log(c){
      if(!c.db.workouts.length)return '';
      log={months:{},first:new Set(),stars:new Map()};
      try{log.stars=stars(c.db)}catch{}
      let was='';for(const w of [...c.db.workouts].reverse()){const m=month(w.start);log.months[m]=(log.months[m]||0)+1;if(m!==was)log.first.add(w.id);was=m}
      return swap();
    },
    /* a heading above the newest workout of each month */
    logRow(c,w){if(!log?.first.has(w.id))return '';const m=month(w.start);return `<div class="month"><h3>${m}</h3><span class="muted small">${plural(log.months[m],'workout')}</span></div>`},
    /* inside an opened workout: its exercises, each a way to its chart, with a crown for a best */
    logItem(c,w){
      const won=log?.stars.get(w.id),seen=new Set();
      return `<div><h3>See the charts</h3>${w.exercises.map(e=>[e.id+'|'+e.load,e]).filter(([k])=>!seen.has(k)&&seen.add(k)).map(([k,e])=>`<button class="tochart" data-a="charts.open" data-v="${esc(k)}"><span class="grow">${esc(e.name)}</span>${won?.has(k)?c.icon('crown','s')+'<span class="small muted">Personal best</span>':''}<span aria-hidden="true">›</span></button>`).join('')}</div>`;
    }
  },
  acts:{
    side(d,c){S.side=d.v==='charts'?'charts':'list';S.key=null;c.render();root.scrollTo(0,0)},
    range(d,c){if(Object.hasOwn(RANGES,d.v)){S.range=d.v;c.render()}},
    open(d,c){S.y=S.side==='charts'&&c.view==='history'?root.scrollY:0;S.side='charts';S.key=d.v;c.go('history')},
    back(d,c){S.key=null;c.render();root.scrollTo(0,S.y)}
  }
});

const api={html,stars,series,trend,weeks,S};
if(typeof module!=='undefined'&&module.exports){root.PQGame||=require('./game.js');module.exports=api}else root.PQCharts=api;
})(typeof window!=='undefined'?window:globalThis);
