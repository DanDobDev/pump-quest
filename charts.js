/* The stats vault: the Log tab's Workouts | Progress switch, five Progress tabs and a page for each exercise.
   All drawn on the phone. stats.js does the sums; this file only turns them into screens. It plugs in through parts.js.
   Only the Body tab saves anything: optional weight and tape measurements, in db.extra.charts, so they are in every backup.

   Any other screen can open an exercise's chart with data-a="charts.open" data-v="exercise id|load". */
(function(root){
'use strict';
const Q=root.PQStats||require('./stats.js'),doc=root.document;
const {NAMES,MUSCLES,EXTRAS,FINE,FIELDS,DAY,GAP,plural,kg,setText,short,plotted,trend}=Q;
const COLORS=Object.fromEntries(Object.entries({shoulders:'#1F6FAE',chest:'#A3271C',back:'#7B4FC0',arms:'#855200',legs:'#218358',core:'#A8209A',other:'#5E4A2E'}).map(([k,v])=>[k,`var(--c-${k},${v})`])); /* darker than the app's, to show up on paper */
const RANGES={'4w':'4 weeks','3m':'3 months','1y':'1 year',all:'All'};
const TABS={strength:'Strength',muscles:'Muscles',habit:'Consistency',records:'Records',body:'Body'};
const METRICS={score:'Score',weight:'Weight',reps:'Reps',kg:'Kg moved'};
const LOADS={total:'total weight',hand:'weight in each hand',body:'bodyweight'};
const INK='var(--c-ink,#2B2118)',SOFT='var(--c-soft,#5E4A2E)',GRID='var(--c-grid,#C3AD78)',PAPER='var(--c-paper,#EADCB8)',GOAL=3; /* another look can set its own */
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
/* what is on show; forgotten when the app closes */
const S={side:'list',tab:'strength',range:'3m',key:null,metric:'score',more:20,back:null};
let live=[]; /* the charts on screen, for tapping and dragging */

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f1=n=>n.toFixed(1),big=n=>Math.round(n).toLocaleString('en-GB');
const wday=d=>new Date(d*DAY).toLocaleDateString('en-GB',{weekday:'short',timeZone:'UTC'})+' '+short(d);
const monthOf=d=>new Date(d*DAY).toLocaleDateString('en-GB',{month:'short',year:'2-digit',timeZone:'UTC'});
const iso=d=>new Date(d*DAY).toISOString().slice(0,10),unIso=s=>/^\d{4}-\d\d-\d\d$/.test(s)?Math.round(Date.parse(s+'T00:00:00Z')/DAY):NaN;
const ago=(d,today)=>today-d<=0?'today':today-d===1?'yesterday':today-d+' days ago';
const width=()=>Math.max(240,Math.min(root.innerWidth||390,520)-52);

/* ---------- drawing ---------- */
const text=(x,y,s,o='')=>`<text x="${f1(x)}" y="${f1(y)}" ${o}>${esc(s)}</text>`;
const crown=(x,y)=>`<path d="M${x-8} ${y-6}l4 4 4-6 4 6 4-4-2 11h-12z" fill="#FFCF3F" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
function ticks(lo,hi,n=3){
  const raw=(hi-lo)/n||1,p=10**Math.floor(Math.log10(raw)),step=[1,2,2.5,5,10].map(m=>m*p).find(s=>s>=raw-1e-9),out=[];
  for(let v=Math.floor(lo/step+1e-9)*step;out.length<12;v+=step){out.push(+v.toFixed(6));if(v>=hi-1e-9)break}
  return out;
}
const tick=v=>v>=1e4?kg((v/1e3).toFixed(1))+'K':v.toLocaleString('en-GB',{maximumFractionDigits:2});
const table=(head,rows)=>`<details><summary>Show the numbers</summary><div class="scrollx"><table><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
const tiles=a=>`<div class="card paper tiles">${a.map(([n,t])=>`<div><b class="num">${n}</b><span>${t}</span></div>`).join('')}</div>`;
const card=(title,body)=>`<div class="card paper stack"><h2>${title}</h2>${body}</div>`;
const note=t=>`<p class="small muted">${t}</p>`;

/* A line you can tap or drag. o: pts [{day, v, main, sub, star, dot}], color, label, spread (least height, as a share of the top value),
   latest: with too many points to draw, keep each week's last instead of its best */
function line(o){
  let pts=o.pts;const weekly=pts.length>80;
  if(weekly){const m=new Map();for(const p of pts){const k=Q.weekOf(p.day),x=m.get(k);if(!x||o.latest||p.v>=x.v)m.set(k,{...p,star:p.star||!!x?.star});else if(p.star)x.star=true}pts=[...m.values()]}
  const W=width(),H=230,T=26,B=26,c=o.color,vs=[...pts.map(p=>p.v),...pts.map(p=>p.dot).filter(v=>v!=null)],hi=Math.max(...vs),lo=Math.min(...vs);
  /* a narrow spread is not blown up to fill the page */
  const pad=Math.max(0,Math.max(hi*(o.spread??.1),.5)-(hi-lo))/2,tk=ticks(Math.max(0,lo-pad),hi+pad),y0=tk[0],y1=tk[tk.length-1];
  const L=Math.max(30,8+9*Math.max(...tk.map(t=>tick(t).length))),R=12,d0=pts[0].day,d1=pts[pts.length-1].day,last=pts.length-1,n=live.length;
  const px=d=>d1>d0?L+8+(d-d0)/(d1-d0)*(W-L-R-8):(L+W)/2,py=v=>T+(y1-v)/(y1-y0)*(H-T-B),at=pts.map(p=>[px(p.day),py(p.v)]);
  let s=`<svg class="chart climb" data-n="${n}" viewBox="0 0 ${W} ${H}" tabindex="0" role="slider" aria-label="${esc(o.label)}. Left and right arrows move between entries." aria-valuemin="1" aria-valuemax="${pts.length}" aria-valuenow="${pts.length}" aria-valuetext="${esc(say(pts[last]))}">`;
  for(const t of tk)s+=`<path d="M${L} ${f1(py(t))}H${W}" stroke="${GRID}"/>`+text(L-6,py(t)+5,tick(t),'text-anchor="end"');
  /* the line stops where there was more than two weeks off */
  const gap=o.gap||GAP,runs=[];pts.forEach((p,i)=>{if(!i||p.day-pts[i-1].day>gap)runs.push([]);runs[runs.length-1].push(i)});
  if(pts.length>2)for(const r of runs)if(r.length>1)s+=`<polyline points="${r.map(i=>at[i].map(f1).join()).join(' ')}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  const solo=new Set(runs.filter(r=>r.length===1).map(r=>r[0])),crowned=new Set();
  let left=Infinity;for(let i=last;i>=0;i--)if(pts[i].star&&left-at[i][0]>18){left=at[i][0];crowned.add(i)}
  s+=`<path class="cline" d="M${f1(at[last][0])} ${T-6}V${H-B}" stroke="${INK}"/>`;
  if(pts.length<=80)pts.forEach((p,i)=>{if(p.dot!=null)s+=`<circle cx="${f1(at[i][0])}" cy="${f1(py(p.dot))}" r="2.5" fill="${SOFT}" opacity=".6"/>`});
  pts.forEach((p,i)=>{if(p.dot==null&&pts.length<=30||crowned.has(i)||solo.has(i)||i===last)s+=`<circle cx="${f1(at[i][0])}" cy="${f1(at[i][1])}" r="4" fill="${c}" stroke="${PAPER}" stroke-width="2" paint-order="stroke"/>`});
  crowned.forEach(i=>s+=crown(Math.round(at[i][0]),Math.round(at[i][1])-15));
  s+=`<circle class="cdot" cx="${f1(at[last][0])}" cy="${f1(at[last][1])}" r="6.5" fill="${c}" stroke="${INK}" stroke-width="2"/>`;
  s+=d1>d0?text(at[0][0]-4,H-6,short(d0))+text(W-R+8,H-6,short(d1),'text-anchor="end"'):text(at[0][0],H-6,short(d0),'text-anchor="middle"');
  live.push({pts,at,W,i:last});
  return `<div class="read" id="cread${n}">${readout(pts[last])}</div>${s}</svg>${weekly?note(`Showing the ${o.latest?'last entry':'best'} of each week.`):''}`;
}
const say=p=>`${short(p.day)}: ${p.main}${p.star?', personal best':''}`;
const readout=p=>`<b class="num">${esc(p.main)}</b><span class="small muted">${wday(p.day)}${p.star?', personal best':''}${p.sub?'. '+esc(p.sub):''}</span>`;
/* Small picture of a line, no axis. Its start and end are written beside it.
   `span` is [lowest, highest] shared by a group of lines, so their heights can be compared. */
function spark(v,color,W=64,H=28,zero,span){
  if(!v.length)return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"></svg>`;
  const top=span?span[1]:Math.max(...v),low=span?span[0]:Math.min(...v),mid=(top+low)/2,half=Math.max(top-mid,zero==null?top*.04:3),y=x=>H/2-(x-mid)/half*(H/2-5);
  const pt=v.map((x,i)=>[v.length>1?4+i*(W-9)/(v.length-1):W/2,y(x)]);
  const base=zero!=null&&zero>=mid-half&&zero<=mid+half?`<path d="M0 ${f1(y(zero))}H${W}" stroke="${GRID}"/>`:'';
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true">${base}${v.length>2?`<polyline points="${pt.map(p=>p.map(f1).join()).join(' ')}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`:''}${(v.length>2?pt.slice(-1):pt).map(p=>`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="3.5" fill="${color}"/>`).join('')}</svg>`;
}
/* Columns over time. cs: [{v, label, name, now}]; `now` is drawn hollow because it isn't finished */
function columns(cs,o){
  const W=width(),H=o.h||170,B=24,T=16,h=H-T-B,tk=ticks(0,Math.max(o.min||1,...cs.map(c=>c.v)),o.whole?4:3).filter((t,i,a)=>!o.whole||Number.isInteger(t)),max=tk[tk.length-1];
  const L=8+9*Math.max(...tk.map(t=>tick(t).length)),y=v=>T+h-v/max*h,slot=(W-L)/Math.max(cs.length,5),bw=Math.min(24,slot-Math.min(2,slot/3)),end=cs.length-1,mid=i=>L+(i+.5)*slot;
  let s=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label)}">`;
  for(const v of tk)s+=`<path d="M${L} ${f1(y(v))}H${W}" stroke="${GRID}"/>`+text(L-6,y(v)+5,tick(v),'text-anchor="end"');
  cs.forEach((c,i)=>{
    const x=mid(i)-bw/2;if(!c.v)return;
    s+=c.now?`<rect x="${f1(x+1)}" y="${f1(y(c.v)+1)}" width="${f1(Math.max(1,bw-2))}" height="${f1(Math.max(0,h+T-y(c.v)-1))}" fill="${PAPER}" stroke="${o.color}" stroke-width="2"/>`:`<rect x="${f1(x)}" y="${f1(y(c.v))}" width="${f1(bw)}" height="${f1(T+h-y(c.v))}" fill="${o.color}"/>`;
  });
  if(o.goal)s+=`<path d="M${L} ${f1(y(o.goal))}H${W}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="6 4"/>`;
  s+=text(Math.max(L,mid(0)-bw/2),H-6,cs[0].label);
  if(end&&mid(end)-mid(0)>90)s+=text(Math.min(W,mid(end)+bw/2),H-6,cs[end].label,'text-anchor="end"');
  return s+'</svg>';
}
/* Named bars: rows [html before the name, name, value, text, colour] */
const bars=rows=>{const max=Math.max(...rows.map(r=>r[2]))||1;return rows.map(([ic,n,v,t,c])=>`<div class="mrow${ic?'':' plain'}">${ic}<span>${n}</span><div class="mbar"><i style="width:${(v/max*100).toFixed(1)}%;background:${c||SOFT}"></i></div><b class="num">${t}</b></div>`).join('')};

/* ---------- the pieces around the charts ---------- */
const button=(on,d,t)=>`<button ${d} aria-pressed="${on}">${t}</button>`;
const swap=()=>`<div class="seg" role="group" aria-label="Show">${button(S.side==='list','data-a="charts.side" data-v="list"','Workouts')}${button(S.side==='charts','data-a="charts.side" data-v="charts"','Progress')}</div>`;
const tabs=()=>`<div class="seg tabs" role="group" aria-label="Kind of stats">${Object.entries(TABS).map(([k,t])=>button(S.tab===k,`data-a="charts.tab" data-v="${k}"`,t)).join('')}</div>`;
const picker=()=>`<div class="seg slim" role="group" aria-label="Time range">${Object.entries(RANGES).map(([k,t])=>button(S.range===k,`data-a="charts.range" data-v="${k}"`,t)).join('')}</div>`;
const inRange=(x,now)=>{const from=Q.since(S.range,now);return x.sessions.filter(s=>s.day>=from)};
const empty=()=>S.range==='all'?`<p class="card paper">Nothing to draw yet. Tick some sets and finish a workout first.</p>`:`<div class="card paper stack"><p>Nothing in this range. The dumbbells have been asking after you.</p><button class="btn" data-a="charts.range" data-v="all">Show all</button></div>`;
const named=x=>esc(x.name)+(x.twin?` <span class="small muted">(${LOADS[x.load]||''})</span>`:'');
const signed=n=>{const r=Math.round(n);return r>0?'+'+r+'%':r<0?'−'+-r+'%':'0%'};

/* the four muscles, plus legs, core and other for anyone who trains them. Without library.js, just the four. */
const shown=all=>[...MUSCLES,...(Q.library()?EXTRAS.filter(m=>all.some(x=>x.muscle===m)):[])];

/* ---------- Strength ---------- */
function strength(c,all,now){
  const today=Q.dayOf(now),from=Q.since(S.range,now),used=all.filter(x=>inRange(x,now).length);let h=picker();
  if(!used.length)return h+empty();
  const t=new Map(all.map(x=>{const ss=inRange(x,now);return [x,ss.length?trend(ss,today,plotted(x.sessions).length):{kind:'none',short:'Not lately'}]})),n=(...k)=>[...t.values()].filter(v=>k.includes(v.kind)).length;
  const up=n('up','reps'),flat=n('steady','swap'),down=n('down','fewer'),pb=all.reduce((k,x)=>k+inRange(x,now).filter(s=>s.star).length,0);
  if(up+flat+down)h+=tiles([[up,'going up'],[flat,'steady'],[down,'dipping'],[big(pb),pb===1?'personal best':'personal bests']]);
  else h+=`<p class="card paper">${all.every(x=>x.sessions.length<2)?"First entries are in. One dot is not a trend, but it's a very good dot.":'Trends appear once an exercise has 6 sessions over two weeks.'}</p>`;
  const idx=shown(all).map(m=>[m,Q.muscleIndex(all,m,from,now)]).filter(x=>x[1]).map(([m,x])=>[m,x.pts,x.last]);
  const every=idx.flatMap(x=>x[1].map(p=>p.v)),span=[Math.min(0,...every),Math.max(0,...every)];
  if(idx.length)h+=card('Strength by muscle',idx.map(([m,p,seen])=>`<div class="irow">${c.icon(m)}<span>${NAMES[m]}</span>${spark(p.map(x=>x.v),COLORS[m],120,56,0,span)}<b class="num">${signed(p[p.length-1].v)}</b>${today-seen>28?`<span class="small muted since">Last trained ${short(seen)}</span>`:''}</div>`).join('')+note(`Average change across each muscle's exercises since ${short(Math.min(...idx.map(x=>x[1][0].day)))}. All on the same scale; the pale line is where you started. Exercises count once they have 6 sessions here, and reps past 12 don't.`)+table(['Week of',...idx.map(x=>NAMES[x[0]])],[...new Set(idx.flatMap(x=>x[1].map(p=>p.day)))].sort((a,b)=>b-a).map(d=>[short(d),...idx.map(x=>{const p=x[1].find(p=>p.day===d);return p?signed(p.v):''})])));
  const row=x=>{
    const ss=inRange(x,now),good=ss.filter(s=>!s.odd),last=good[good.length-1]||ss[ss.length-1];
    return `<button class="xrow" data-a="charts.open" data-v="${esc(x.key)}">${c.icon(x.icon)}<span class="grow"><b>${named(x)}</b><span class="small muted">${last?setText(last.best,x.load):'Last '+short(x.sessions[x.sessions.length-1].day)}</span></span>${spark(plotted(ss).slice(-12).map(s=>s.best.s),COLORS[x.muscle])}<span class="num chg">${t.get(x).short}</span></button>`};
  const old=all.filter(x=>!x.planned);
  return h+`<div class="card paper"><h2>Exercises</h2>${note('Best set last time, and how it has moved. Tap one for its chart.')}${all.filter(x=>x.planned).map(row).join('')}${old.length?`<h3 class="gone">Not in your plan now</h3>${old.map(row).join('')}`:''}</div>`;
}

/* ---------- one exercise ---------- */
function page(c,x,now){
  const today=Q.dayOf(now),ss=inRange(x,now),pts=plotted(ss),color=COLORS[x.muscle],body=x.load==='body';
  let h=`<div class="row xhead"><button class="mini" data-a="charts.back" aria-label="Back">‹</button>${c.icon(x.icon)}<h2 class="grow">${named(x)}</h2></div>`+picker();
  if(!ss.length)return h+empty();
  const m=S.metric,unit=x.load==='hand'?' kg each':' kg',val={score:s=>s.best.s,weight:s=>s.top,reps:s=>s.reps,kg:s=>s.kg}[m];
  const main={score:s=>setText(s.best,x.load),weight:s=>(body?'+':'')+kg(s.top)+unit,reps:s=>plural(s.reps,'rep'),kg:s=>big(s.kg)+' kg'}[m];
  const sub={score:s=>'Score '+kg(s.best.s.toFixed(1)),weight:s=>'Best set '+setText(s.best,x.load),reps:s=>plural(s.sets.filter(y=>!y.warm).length,'set'),kg:s=>plural(s.reps,'rep')}[m];
  const tx=trend(ss,today,plotted(x.sessions).length);
  let b=`<div class="seg slim onpaper" role="group" aria-label="What to draw">${Object.entries(METRICS).map(([k,n])=>button(m===k,`data-a="charts.metric" data-v="${k}"`,n)).join('')}</div>`;
  if(pts.length)b+=line({pts:pts.map(s=>({day:s.day,v:val(s),main:main(s),sub:sub(s),star:m==='score'&&s.star})),color,label:`${x.name}, ${METRICS[m]}`});
  if(m==='score')b+=`<p>${pts.length===1&&x.sessions.length===1?"Your starting point. Do it again and we'll add another dot.":tx.text}</p>`;
  if(pts.length)b+=note({score:(['up','down','steady','reps','fewer'].includes(tx.kind)?'Compares your last 3 sessions here with the first 3. ':'')+"The score comes from your best set: more weight or more reps moves it up, though reps past 12 don't count. It isn't a weight to attempt."+(body?" It assumes you weigh 75 kg, so changes in your own weight don't show.":''),
    weight:`The heaviest working set each session${body?', as weight added to your own':''}.`,reps:'All working reps each session, added up. More weight often means fewer reps, so a dip here can be good news.',kg:`Weight × reps, added up over your working sets${x.load==='hand'?', both hands':''}.${body?' Your own bodyweight is left out.':''} More sets always push this up, so it shows workload, not strength.`}[m]);
  h+=card('The climb',b);
  const good=x.sessions.filter(s=>!s.odd),rb=Q.repBests(x);
  if(rb.length&&rb.some(r=>r.w))h+=card('Heaviest for the reps',rb.map(r=>`<div class="kv"><span>${r.n} reps or more</span><span class="small muted">${short(r.day)}</span><b class="num">${body?'+':''}${kg(r.w)}${unit}</b></div>`).join('')+note('All time.'));
  if(good.length>1){const g=good.slice(1).map((s,i)=>s.day-good[i].day),top=Math.max(...good.map(s=>s.reps));
    h+=card('In numbers',[['Sessions',big(x.sessions.length)],['Working sets',big(Q.sum(x.sessions.map(s=>s.sets.filter(y=>!y.warm).length)))],['Personal bests',big(x.sessions.filter(s=>s.star).length)],['Usual gap between sessions',plural(Math.round(Q.median(g)),'day')],['Most reps in a session',big(top)],['First logged',short(x.sessions[0].day)]].map(([k,v])=>`<div class="kv"><span>${k}</span><b class="num">${v}</b></div>`).join('')+note('All time.'))}
  const list=[...ss].reverse();
  h+=`<div class="card paper"><h2>Every session</h2>${list.slice(0,S.more).map(s=>`<div class="sess"><div class="row"><span class="grow muted">${wday(s.day)}</span>${s.star?c.icon('crown','s')+'<span class="sr">Personal best</span>':''}<b class="num">${setText(s.best,x.load)}</b></div><div class="sets num">${s.sets.map(y=>`<span>${body&&!y.w?'':(body?'+':'')+kg(y.w)+' × '}${y.r}${body&&!y.w?' reps':''}${y.warm?' warm-up':''}</span>`).join('')}</div>${s.odd?'<p class="small">Far from your usual, so left off the line. A typing slip?</p>':s.best.s?'':'<p class="small">No weight logged.</p>'}</div>`).join('')}${list.length>S.more?`<button class="btn" data-a="charts.more">Show more</button>`:''}</div>`;
  return h;
}

/* ---------- Muscles ---------- */
function muscles(c,all,now){
  const list=Q.weeks(c.db,S.range,now),today=Q.dayOf(now),full=Q.fullWeeks(list).filter(w=>w.days.size),use=full.length?full:list.filter(w=>w.days.size);let h=picker();
  if(!use.length)return h+empty();
  const avg=(k,m)=>Q.sum(use.map(w=>w[k][m]||0))/use.length,val=m=>avg('parts',m),rows=[...MUSCLES,...EXTRAS.filter(val)],say=v=>v&&v<1?'<1':Math.round(v);
  h+=card('Sets a week',bars(rows.map(m=>[c.icon(m),NAMES[m],val(m),say(val(m)),COLORS[m]]))+note(`${full.length?`Average over ${plural(full.length,'full week')} you trained.`:'Your weeks so far.'} Warm-ups not counted. More isn't automatically better.`));
  /* arms and legs, muscle by muscle: the rest are in the card above */
  const part=g=>Q.partOf({name:'',group:g,muscle:Q.library().GROUPS[g][1]});
  const fine=!Q.library()?[]:Object.keys(FINE).filter(g=>['arms','legs'].includes(part(g))&&avg('groups',g));
  if(fine.length)h+=card('Arms and legs, up close',`<div class="fine">${bars(fine.map(g=>[c.icon(Q.iconOf(g,part(g)),'s'),FINE[g],avg('groups',g),say(avg('groups',g)),COLORS[part(g)]]))}</div>`+note('Average sets a week, going by the name of each exercise.'));
  const last=m=>{const d=all.filter(x=>x.muscle===m).map(x=>x.sessions[x.sessions.length-1].day);return d.length?Math.max(...d):null};
  h+=card('Last trained',shown(all).map(m=>`<div class="kv">${c.icon(m,'s')}<span>${NAMES[m]}</span><b class="num">${last(m)==null?'Not yet':ago(last(m),today)}</b></div>`).join(''));
  if(list.length>2){
    const monthly=list.length>27,memo={},cs=m=>memo[m]||=monthly?Q.byMonth(list,today,(w,d)=>w.partsOn.get(d)?.[m]||0).map((x,i,a)=>({v:x.v,label:monthOf(x.day),now:i===a.length-1})):list.map(w=>({v:w.parts[m]||0,label:short(Q.monday(w.no)),now:w.now}));
    const weekly=[...MUSCLES,...EXTRAS.filter(m=>list.some(w=>w.parts[m]))]; /* this week counts here, so legs show up straight away */
    const max=Math.max(...weekly.flatMap(m=>cs(m).map(x=>x.v)));
    h+=card(monthly?'Sets a week, by month':'Sets, week by week',weekly.map(m=>`<div class="mini-h">${c.icon(m,'s')}<h3>${NAMES[m]}</h3></div>${columns(cs(m).map((x,i,a)=>i===a.length-1?{...x,label:monthly?x.label:'This week'}:x),{color:COLORS[m],h:110,min:max,label:`${NAMES[m]} sets over time. The table below has every number.`})}`).join('')+note(`They all share one scale. The hollow column is ${monthly?'this month':'this week'} so far.`)+table([monthly?'Month':'Week of',...weekly.map(m=>NAMES[m])],cs(weekly[0]).map((x,i)=>[x.label,...weekly.map(m=>monthly?cs(m)[i].v.toFixed(1):cs(m)[i].v)]).reverse()));
  }
  const r=Q.habits(c.db,S.range,now).reps,n=Q.sum(r);
  if(n)h+=card('Reps per set',bars(['1 to 5','6 to 8','9 to 12','13 to 15','16 or more'].map((t,i)=>['',t,r[i],Math.round(r[i]/n*100)+'%']))+note(`${plural(n,'working set')}. Muscle grows across a wide range of reps, roughly 5 to 30, as long as the last few are hard.`));
  return h;
}

/* ---------- Consistency ---------- */
function grid(list,today){
  const ws=list.slice(-53),W=width(),L=24,n=Math.max(ws.length,8),cell=Math.min(26,(W-L)/n),H=20+7*cell,usual=Q.median(ws.flatMap(w=>[...w.days.values()])),tone=k=>k>usual*1.25?'var(--heat-hi,#4B3617)':k<usual*.75?'var(--heat-low,#A5854D)':'var(--heat-mid,#7D6033)';
  let s=`<svg class="chart" viewBox="0 0 ${W} ${f1(H)}" role="img" aria-label="Calendar of the days you trained">`;
  (cell<14?['M','','','','F','','']:['M','','W','','F','','S']).forEach((d,i)=>{if(d)s+=text(0,20+(i+.5)*cell+5,d)});
  let was='',edge=-99;ws.forEach((w,i)=>{
    const m=new Date((Q.monday(w.no)+6)*DAY).toLocaleDateString('en-GB',{month:'short',timeZone:'UTC'}),x=L+i*cell;
    if(m!==was){if(x-edge>34&&x<W-24){s+=text(x,14,m);edge=x}was=m}
    for(let d=0;d<7;d++){const day=Q.monday(w.no)+d,k=w.days.get(day);if(day>today)break;
      s+=`<rect x="${f1(x)}" y="${f1(20+d*cell)}" width="${f1(cell-Math.min(2,cell/4))}" height="${f1(cell-Math.min(2,cell/4))}" fill="${k?tone(k):'var(--heat-rest,#CBB785)'}"/>`}
  });
  return s+'</svg><div class="keys small muted">'+[['var(--heat-rest,#CBB785)','Rest'],['var(--heat-low,#A5854D)','Lighter day'],['var(--heat-mid,#7D6033)','Usual sets'],['var(--heat-hi,#4B3617)','Bigger day']].map(([c,t])=>`<span><i style="background:${c}"></i>${t}</span>`).join('')+'</div>'+(list.length>53?note('The last year.'):'');
}
function habit(c,all,now){
  const list=Q.weeks(c.db,S.range,now),today=Q.dayOf(now),t=Q.habits(c.db,S.range,now);let h=picker();
  if(!t.trained)return h+empty();
  let st=null;try{st=root.PQGame.state(c.db,now).streak}catch{}
  h+=tiles([[big(t.trained),t.trained===1?'day trained':'days trained'],...(st?[[st.weeks,'week streak'],[st.best,'best streak']]:[])]);
  const monthly=list.length>27,cs=monthly?Q.byMonth(list,today,(w,d)=>w.days.has(d)?1:0).map((x,i,a)=>({v:x.v,label:monthOf(x.day),name:monthOf(x.day),now:i===a.length-1})):list.map(w=>({v:w.days.size,now:w.now,label:w.now?'This week':short(Q.monday(w.no)),name:short(Q.monday(w.no))}));
  const full=Q.fullWeeks(list),on=full.filter(w=>w.days.size),avg=on.length?`You trained in ${on.length} of ${plural(full.length,'full week')}, about ${plural(+(Q.sum(on.map(w=>w.days.size))/on.length).toFixed(1),'day')} each.`:'No full weeks trained in this range yet.';
  h+=card(monthly?'Days trained a week, by month':'Days trained each week',columns(cs,{color:SOFT,goal:GOAL,min:4,whole:true,label:'Days trained over time. The table below has every number.'})+note(`Dashed line: goal of ${GOAL}. Hollow column: ${monthly?'this month':'this week'} so far.`)+`<p>${avg}</p>`+table([monthly?'Month':'Week of',monthly?'Days a week':'Days'],[...cs].reverse().map(x=>[x.name+(x.now?' (so far)':''),monthly?x.v.toFixed(1):x.v])));
  h+=card('Calendar',grid(list,today));
  h+=card('Your training days',bars(['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d,i)=>['',d,t.days[i],t.days[i]])));
  h+=card('Time of day',bars(['Morning','Afternoon','Evening','Night'].map((d,i)=>['',d,t.hours[i],t.hours[i]]))+note('When your workouts started.'));
  h+=card('A usual workout',[['Working sets',Math.round(t.sets)],...(t.mins?[['Length',Math.round(t.mins)+' min']]:[]),...(t.gap?[['From one set to the next',Math.floor(Math.round(t.gap)/60)+':'+String(Math.round(t.gap)%60).padStart(2,'0')]]:[])].map(([k,v])=>`<div class="kv"><span>${k}</span><b class="num">${v}</b></div>`).join('')+note('The middle of all your workouts here. Set to set counts from tick to tick, so it includes the lifting.'));
  return h;
}

/* ---------- Records ---------- */
function records(c,all,now){
  const r=Q.records(c.db,now),t=r.totals;if(!t.workouts)return empty();
  let h=tiles([[big(t.workouts),t.workouts===1?'workout':'workouts'],[big(t.sets),t.sets===1?'set':'sets'],[big(t.reps),t.reps===1?'rep':'reps']]);
  h+=card('All-time records',[['Total lifted',big(t.kg)+' kg'],...(r.busiest?[['Most sets in a day',r.busiest.v,r.busiest.day]]:[]),...(r.longest?[['Longest workout',Math.round(r.longest.v)+' min',r.longest.day]]:[]),...(r.week?[['Most days in a week',r.week.v,r.week.day]]:[])].map(([k,v,d])=>`<div class="kv"><span>${k}</span>${d?`<span class="small muted">${short(d)}</span>`:''}<b class="num">${v}</b></div>`).join('')+note('For bragging, not for chasing. Total kg leaves out your own bodyweight.'));
  h+=`<div class="card paper"><h2>Best sets</h2>${r.lifts.map(({x,top,first})=>`<button class="xrow" data-a="charts.open" data-v="${esc(x.key)}">${c.icon(x.icon)}<span class="grow"><b>${named(x)}</b><span class="small muted">${top===first?'First and best':`Started at ${setText(first.best,x.load)}`}</span></span><span class="best"><b class="num">${setText(top.best,x.load)}</b><span class="small muted">${short(top.day)}</span></span></button>`).join('')}</div>`;
  if(r.feed.length)h+=`<div class="card paper"><h2>Personal bests</h2>${note(plural(r.feed.length,'personal best')+' so far, newest first.')}${r.feed.slice(0,S.more).map(p=>`<button class="xrow" data-a="charts.open" data-v="${esc(p.key)}">${c.icon('crown')}<span class="grow"><b>${esc(p.name)}</b><span class="small muted">${wday(p.day)}, was ${esc(p.was)}</span></span><b class="num best">${esc(p.set)}</b></button>`).join('')}${r.feed.length>S.more?'<button class="btn" data-a="charts.more">Show more</button>':''}</div>`;
  else h+=`<p class="card paper">No personal bests yet. The first session of each exercise sets the mark, and the next one can beat it.</p>`;
  return h;
}

/* ---------- Body ---------- */
function body(c,now){
  const st=c.store,rows=st.rows||[],from=Q.since(S.range,now);
  let h=`<div class="card paper stack"><h2>Body</h2><p>Track your weight or tape measurements if you'd like to. Fill in only what you want, whenever you want.</p><button class="btn go" data-a="charts.log">Add an entry</button>${rows.length&&st.at>(c.db.lastBackup||0)?`<p class="small">Saved on this phone only. Your latest change isn't in a backup yet.</p><button class="btn" data-a="backup">Back up</button>`:note('Saved on this phone only, and included in your backup file.')}</div>`;
  if(!rows.length)return h;
  h+=picker();let any=false;
  FIELDS.forEach(([k,name,u],i)=>{
    const pts=Q.bodyLine(st,i,from);if(!pts.length)return;any=true;
    const a=pts[0],b=pts[pts.length-1],v=p=>i?p.v:p.avg,diff=+(v(b)-v(a)).toFixed(1);
    h+=card(name,line({pts:pts.map(p=>({day:p.day,v:v(p),dot:i?null:p.v,main:kg(p.v)+' '+u,sub:i?'':'7-day average '+p.avg.toFixed(1)})),color:SOFT,label:name,spread:.06,latest:true,gap:i?120:21})+
      (pts.length>1&&b.day-a.day>=14?`<p>${diff?`${diff>0?'+':'−'}${Math.abs(diff)} ${u} since ${short(a.day)}.`:`No change since ${short(a.day)}.`}</p>`:'')+(i?'':note('Dots are what you typed. The line is the average of the last 7 days, because weight jumps about with food and water.')));
  });
  if(!any)h+=`<p class="card paper">No entries in this range. They are all listed below.</p>`;
  const list=[...rows].reverse();
  return h+`<div class="card paper"><h2>Entries</h2>${note('Tap one to change or delete it.')}${list.slice(0,S.more).map(r=>`<button class="xrow" data-a="charts.log" data-v="${r[0]}"><span class="grow"><b>${wday(r[0])}</b><span class="small muted">${FIELDS.map((f,i)=>r[i+1]?`${f[1]} ${kg(r[i+1])} ${f[2]}`:'').filter(Boolean).join(', ')}</span></span><span aria-hidden="true">›</span></button>`).join('')}${list.length>S.more?'<button class="btn" data-a="charts.more">Show more</button>':''}</div>`;
}
function bodySheet(c,day){
  const today=Q.dayOf(Date.now()),old=day!=null,rows=c.store.rows||[],row=rows.find(r=>r[0]===(old?day:today))||[],shown=n=>n?kg(n):'';
  const field=([k,name,u],i)=>`<div><label for="b-${k}">${name} (${u})</label><input id="b-${k}" inputmode="decimal" autocomplete="off" maxlength="6" value="${shown(row[i+1])}"></div>`;
  c.sheet(`<h2>${old?wday(day):'Add an entry'}</h2><div class="form bodyform">${old?'':`<div><label for="b-day">Day</label><input id="b-day" type="date" value="${iso(today)}" max="${iso(today)}"></div>`}<div class="two">${FIELDS.map(field).join('')}</div></div><p class="small" id="b-err" role="alert"></p><button class="btn go" data-m="save">Save</button>${old?'<button class="btn bad" data-m="delete">Delete entry</button>':''}<button class="btn" data-m="no">Cancel</button>`,m=>{
    if(m==='no')return c.closeSheet();
    const err=t=>{doc.getElementById('b-err').textContent=t};
    if(m==='delete'){c.closeSheet();return c.ask('Delete this entry?',`${wday(day)} will be removed. This can't be undone.`,'Delete',()=>keep(c,day,null,'Entry deleted.'))}
    const d=old?day:unIso(doc.getElementById('b-day').value);
    if(!Number.isInteger(d)||d>today||d<3e3)return err('Pick a day, today or earlier.');
    const v=[];for(const [k,name,u,lo,hi] of FIELDS){
      const s=doc.getElementById('b-'+k).value.trim().replace(',','.');if(!s){v.push(0);continue}
      const n=/^\d*\.?\d*$/.test(s)?parseFloat(s):NaN;if(!(n>=lo&&n<=hi))return err(`${name} should be between ${lo} and ${hi} ${u}.`);
      v.push(n);
    }
    if(!v.some(Boolean))return err('Fill in at least one box.');
    const bad=keep(c,d,v,'Saved.');if(bad)err(bad);else c.closeSheet();
  });
  /* another day brings up that day's own numbers, so nothing from today can land on it. Boxes you typed in are kept. */
  const pick=doc.getElementById('b-day'),box=k=>doc.getElementById('b-'+k);
  FIELDS.forEach(([k])=>box(k).addEventListener('change',()=>box(k).typed=true));
  pick?.addEventListener('change',()=>{const r=(c.store.rows||[]).find(r=>r[0]===unIso(pick.value))||[];FIELDS.forEach(([k],i)=>{if(!box(k).typed)box(k).value=shown(r[i+1])})});
}
/* Returns what went wrong, or nothing */
function keep(c,day,v,msg){
  const was=c.store,next=Q.putBody(was,day,v);
  if(!next)return 'The body log is full. Delete some old entries first.';
  if(!c.save(next)){c.save(was);return "Couldn't save. Your phone's storage may be full."}
  c.render();c.toast(msg);
}

/* ---------- plugging in ---------- */
const month=t=>new Date(t).toLocaleDateString('en-GB',{month:'long',year:'numeric'});
function html(c,now=Date.now()){
  live=[];
  if(S.key==null&&S.tab==='body')return tabs()+body(c,now);
  const all=Q.series(c.db,now),x=S.key!=null&&all.find(x=>x.key===S.key);if(!x)S.key=null;
  if(x)return page(c,x,now);
  if(!all.length)return tabs()+`<p class="card paper">Nothing here yet. Finish a workout and the scribe will start drawing.</p>`;
  return tabs()+({strength,muscles,habit,records}[S.tab]||strength)(c,all,now);
}
function screen(c){
  if(S.side!=='charts')return null;
  let b;
  try{b=html(c)}catch(e){console.warn('charts',e);live=[];S.key=null;b=tabs()+'<p class="card paper">This could not be drawn. Your workouts are safe under Workouts.</p>'}
  return `<div class="stack"><div class="title">${c.icon('history','l')}<h1>Quest log</h1></div>${S.key!=null?'':swap()}${b}</div>`;
}
let log=null; /* worked out once each time the list is drawn */
const part={id:'charts',clean:Q.cleanBody,
  replace:{history:screen},
  slots:{
    log(c){
      log={months:{},first:new Set(),stars:new Map()};
      try{log.stars=Q.stars(c.db)}catch{}
      let was='';for(const w of [...c.db.workouts].reverse()){const m=month(w.start);log.months[m]=(log.months[m]||0)+1;if(m!==was)log.first.add(w);was=m}
      return swap();
    },
    /* a heading above the newest workout of each month */
    logRow(c,w){if(!log?.first.has(w))return '';const m=month(w.start);return `<div class="month"><h3>${m}</h3><span class="muted small">${plural(log.months[m],'workout')}</span></div>`},
    /* inside an opened workout: its exercises, each a way to its chart, with a crown for a best */
    logItem(c,w){
      const won=log?.stars.get(w.id),seen=new Set(),ex=Q.sane(c.db,Date.now()).includes(w)?w.exercises.filter(e=>Q.working(e).length):[];
      const rows=ex.map(e=>[e.id+'|'+e.load,e]).filter(([k])=>!seen.has(k)&&seen.add(k)).map(([k,e])=>`<button class="tochart" data-a="charts.open" data-v="${esc(k)}"><span class="grow">${esc(e.name)}</span>${won?.has(k)?c.icon('crown','s')+'<span class="small muted">Personal best</span>':''}<span aria-hidden="true">›</span></button>`).join('');
      return rows&&`<div><h3>See the charts</h3>${rows}</div>`;
    }
  },
  acts:{
    side(d,c){S.side=d.v==='charts'?'charts':'list';S.key=null;S.more=20;c.render();root.scrollTo(0,0)},
    tab(d,c){if(own(TABS,d.v)){S.tab=d.v;S.more=20;c.render()}},
    range(d,c){if(own(RANGES,d.v)){S.range=d.v;S.more=20;c.render()}},
    metric(d,c){if(own(METRICS,d.v)){S.metric=d.v;c.render()}},
    more(d,c){S.more+=50;c.render()},
    open(d,c){
      const here=c.view==='history';S.back={side:here?S.side:'charts',y:here?root.scrollY:0,key:d.v,more:S.more};
      S.side='charts';S.key=d.v;S.more=20;S.metric='score';
      if(here)c.render();else c.go('history');root.scrollTo(0,0);
    },
    back(d,c){
      const b=S.back||{side:'charts',y:0};S.key=null;S.side=b.side;S.more=b.more||20;c.render();root.scrollTo(0,b.y);
      [...doc.querySelectorAll('[data-a="charts.open"]')].find(x=>x.dataset.v===b.key)?.focus({preventScroll:true});
    },
    log(d,c){bodySheet(c,d.v==null?null:+d.v)}
  }
};

/* ---------- tapping and dragging ----------
   A tap or a sideways drag picks a point. An up or down swipe only scrolls the page. */
function select(svg,i){
  const l=live[svg.dataset.n];if(!l||i<0||i>=l.pts.length||i===l.i)return;
  l.i=i;const [x,y]=l.at[i],cl=svg.querySelector('.cline'),dot=svg.querySelector('.cdot');
  cl.setAttribute('d',cl.getAttribute('d').replace(/^M[\d.]+/,'M'+f1(x)));dot.setAttribute('cx',f1(x));dot.setAttribute('cy',f1(y));
  svg.setAttribute('aria-valuenow',i+1);svg.setAttribute('aria-valuetext',say(l.pts[i]));
  doc.getElementById('cread'+svg.dataset.n).innerHTML=readout(l.pts[i]);
}
function point(svg,cx){
  const l=live[svg.dataset.n];if(!l)return;
  const b=svg.getBoundingClientRect(),x=(cx-b.left)/b.width*l.W;let k=0;
  l.at.forEach((p,i)=>{if(Math.abs(p[0]-x)<=Math.abs(l.at[k][0]-x))k=i});select(svg,k);
}
if(doc){
  const chart=ev=>ev.target.closest?.('.climb');let from=null;
  doc.addEventListener('pointerdown',ev=>{const g=chart(ev);from=g&&{x:ev.clientX,y:ev.clientY,on:false}});
  doc.addEventListener('pointermove',ev=>{
    const g=chart(ev);if(!g)return;if(ev.pointerType==='mouse')return point(g,ev.clientX);if(!from)return;
    const dx=Math.abs(ev.clientX-from.x),dy=Math.abs(ev.clientY-from.y);
    if(from.on||(dx>8&&dx>dy)){from.on=true;point(g,ev.clientX)}
  });
  /* a swipe that scrolls ends in pointercancel, so a pointerup that hardly moved is a tap */
  doc.addEventListener('pointerup',ev=>{const g=chart(ev);if(g&&from&&!from.on&&Math.abs(ev.clientX-from.x)<9&&Math.abs(ev.clientY-from.y)<9)point(g,ev.clientX);from=null});
  doc.addEventListener('pointercancel',()=>from=null);
  /* the Log tab always opens on the lists, not on the last exercise looked at */
  doc.addEventListener('click',ev=>{if(ev.target.closest?.('[data-a=go]'))S.key=null},true);
  /* typing here must not reach the workout logger, which listens for its own boxes */
  doc.addEventListener('input',ev=>{if(ev.target.closest?.('.bodyform'))ev.stopPropagation()},true);
  doc.addEventListener('keydown',ev=>{
    const g=chart(ev),l=g&&live[g.dataset.n];if(!l)return;
    const n=l.pts.length-1,to={ArrowLeft:l.i-1,ArrowDown:l.i-1,ArrowRight:l.i+1,ArrowUp:l.i+1,Home:0,End:n}[ev.key];
    if(to!=null){ev.preventDefault();select(g,to)}
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports={...Q,html,S,part};
else{root.PQ?.add(part);root.PQCharts={html,S}}
})(typeof window!=='undefined'?window:globalThis);
