/* Pump Quest extras: the rest pond, the rest-day campfire, forks in the road and the trophy hall.
   All optional. They give keepsakes, never XP, so there is no reason to rush a set or skip a rest day.
   Unlike levels, these choices can't be worked out from the workout log, so they are saved in db.extra.extras:
   fish {id:[how many, first caught]}, bait {w: workout id, used}, stews [day numbers], roads [0 or 1 per fork], shelf [trophy ids].
   Words live in extras-data.js and pictures in extras-art.js. */
(function(root){
'use strict';
const D=root.PQExtrasData||(typeof require!=='undefined'?require('./extras-data.js'):null);
const G=()=>root.PQGame||(typeof require!=='undefined'?require('./game.js'):null);
const {FISH,VISITORS,FORKS}=D;

const MAX_CASTS=20;     /* per workout, so extra sets never buy extra fishing */
const LUNCH=2;          /* extra casts after a stew */
const LEG=3;            /* workouts from one fork to the next; the first fork comes after workout 1 */
const PARTS=3;          /* stews to hear a visitor's whole story */
const ODDS={common:72,uncommon:22,rare:5.5,legendary:.5};
const BITE_MS=1300;

/* ---------- rules: no screens in this part ---------- */
const dayOf=t=>{const d=new Date(t);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const byId=(list,id)=>list.find(x=>x.id===id);
const whole=(n,max)=>typeof n==='number'&&isFinite(n)&&n>0?Math.min(max,Math.floor(n)):0;
/* Tidies saved or restored data. Never throws. */
function clean(x){
  const o=x&&typeof x==='object'?x:{},arr=a=>Array.isArray(a)?a:[],fish={};
  for(const f of FISH){const v=o.fish&&typeof o.fish==='object'&&Object.prototype.hasOwnProperty.call(o.fish,f.id)?arr(o.fish[f.id]):[],n=whole(v[0],1e6);if(n)fish[f.id]=[n,whole(v[1],8e15)]}
  const b=o.bait&&typeof o.bait==='object'?o.bait:{},roads=[];
  for(const r of arr(o.roads)){if((r!==0&&r!==1)||roads.length>=FORKS.length)break;roads.push(r)}
  return {fish,bait:{w:typeof b.w==='string'?b.w.slice(0,40):'',used:whole(b.used,999)},
    stews:[...new Set(arr(o.stews).map(n=>whole(n,1e8)).filter(Boolean))].slice(0,VISITORS.length*PARTS),roads,
    shelf:[...new Set(arr(o.shelf).filter(s=>typeof s==='string'&&s.length<120))].slice(0,3)};
}
function mine(db){
  if(!db.extra||typeof db.extra!=='object')db.extra={};
  const e=db.extra.extras;
  return e&&e.fish&&e.bait&&e.stews&&e.roads&&e.shelf?e:(db.extra.extras=clean(e));
}
function casts(db){
  const a=db.active;if(!a)return 0;
  const e=mine(db),sets=a.exercises.reduce((n,x)=>n+x.sets.filter(s=>s.t&&!s.warm).length,0),last=db.workouts[db.workouts.length-1],today=dayOf(a.start);
  const fed=e.stews.some(d=>d<=today&&(!last||d>=dayOf(last.start)));
  return Math.max(0,Math.min(MAX_CASTS,sets)+(fed&&sets?LUNCH:0)-(e.bait.w===a.id?e.bait.used:0));
}
const canCatch=(f,skills)=>!f.skill||(skills&&skills[f.skill]?skills[f.skill].level:1)>=f.level;
/* roll and which are 0 to 1 */
function hook(skills,roll,which){
  let r=roll*100,kind='common';for(const k in ODDS){if(r<ODDS[k]){kind=k;break}r-=ODDS[k]}
  let pool=FISH.filter(f=>f.rarity===kind&&canCatch(f,skills));if(!pool.length)pool=FISH.filter(f=>f.rarity==='common'&&canCatch(f,skills));
  return pool[Math.min(pool.length-1,Math.floor(which*pool.length))];
}
function land(db,f,now){
  if(!casts(db))return null;
  const e=mine(db),isNew=!e.fish[f.id];
  if(e.bait.w!==db.active.id)e.bait={w:db.active.id,used:0};
  e.bait.used++;e.fish[f.id]=[(e.fish[f.id]?.[0]||0)+1,e.fish[f.id]?.[1]||now];
  return {fish:f,isNew,n:e.fish[f.id][0]};
}
/* The campfire is lit on days without a workout, once there is a workout to rest from */
function camp(db,now){
  if(db.active||!db.workouts.length)return null;
  const today=dayOf(now),e=mine(db);
  if(db.workouts.some(w=>dayOf(w.start)===today||dayOf(w.end||w.start)===today))return null;
  const cooked=e.stews.includes(today),told=e.stews.length,i=cooked?told-1:told,v=VISITORS[Math.floor(i/PARTS)];
  return {cooked,visitor:v||null,part:i%PARTS,text:cooked&&v?v.parts[i%PARTS]:'',keep:cooked&&v&&i%PARTS===PARTS-1?v.keep:null};
}
function cook(db,now){const c=camp(db,now);if(!c||c.cooked||!c.visitor)return false;mine(db).stews.push(dayOf(now));return true}
/* Forks open after workouts 1, 4, 7... and each road ends where the next fork begins */
function road(db,count){
  const r=mine(db).roads,k=r.length,done=i=>count>=1+LEG*(i+1),out={fork:null,on:null,arrived:null,left:FORKS.length-k};
  if(k&&!done(k-1))out.on={fork:FORKS[k-1],road:FORKS[k-1].roads[r[k-1]],n:Math.max(0,count-1-LEG*(k-1)),of:LEG};
  else if(k<FORKS.length&&count>=1+LEG*k)out.fork=FORKS[k];
  if(k&&done(k-1))out.arrived=FORKS[k-1].roads[r[k-1]];
  out.walked=r.map((c,i)=>done(i)?FORKS[i].roads[c]:null).filter(Boolean);
  return out;
}
function choose(db,count,id,i){const r=road(db,count);if(!r.fork||r.fork.id!==id||(i!==0&&i!==1))return false;mine(db).roads.push(i);return true}

const api={clean,camp,cook,casts,hook,land,road,choose,canCatch,dayOf};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ---------- screens ---------- */
let H=null;            /* the app, as parts.js describes it. Refreshed on every redraw and tap */
let picked=null;       /* trophy being looked at */
const A=(fn,...a)=>{try{return root.PQExtrasArt[fn](...a)||''}catch{return ''}};
const pic=(url,w,h,cls='')=>`<span class="xpic ${cls}" style="width:${w}px;height:${h}px;${url?`background-image:url(${url})`:''}"></span>`;
const count=()=>{try{return G().map(H.db).n}catch{return H.db.workouts.length}};
const day=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const foe=(f,px)=>typeof foePic==='function'?foePic(f,px):H.icon('skull','l'); /* foePic is in index.html */
const times=n=>n===1?'once':n===2?'twice':n+' times';

function campCard(){
  const c=camp(H.db,Date.now());if(!c)return '';
  if(!c.visitor)return `<div class="card paper row">${H.icon('flame','l')}<div class="grow"><h2>Rest day</h2><p class="small">Every visitor has told their story. The fire is all yours.</p></div></div>`;
  const v=c.visitor;
  return `<div class="card paper stack"><div class="row" style="align-items:flex-start">${pic(A('visitor',v.id),72,96)}<div class="grow"><h2>${c.cooked?H.esc(v.name):'Rest day'}</h2>${c.cooked?`<p class="small muted">Part ${c.part+1} of ${PARTS}</p><p class="small" style="margin-top:6px">${H.esc(c.text)}</p>`:`<p class="small" style="margin-top:4px">${H.esc(v.name)} ${c.part?'is back at':'has stopped by'} your fire. Cook something and hear them out.</p>`}</div></div>${
    c.keep?`<div class="row">${pic(A('keep',c.keep.icon),40,40)}<div class="grow"><b>${H.esc(c.keep.name)}</b><p class="small muted">${H.esc(c.keep.text)}</p></div></div>`:''}${
    c.cooked?`<p class="small muted">Leftovers are packed: ${LUNCH} extra casts at the pond next workout.</p>`:`<button class="btn" data-a="extras.cook">Cook a stew</button>`}</div>`;
}
/* On the finish screen this only appears when there is something to choose or collect */
function roadCard(finished){
  const n=count(),r=road(H.db,n),just=r.arrived&&finished&&n===1+LEG*mine(H.db).roads.length;
  if(finished&&!r.fork&&!just)return '';
  let h='';
  if(just||(r.arrived&&!r.on&&!finished))h+=`<div class="row" style="align-items:flex-start">${pic(A('keep',r.arrived.keep.icon),48,48)}<div class="grow"><b>${H.esc(r.arrived.keep.name)}</b><p class="small">${H.esc(r.arrived.tale)}</p><p class="small muted">${H.esc(r.arrived.keep.text)}</p></div></div>`;
  if(r.on)h+=`<div class="row" style="align-items:flex-start">${pic(A('road',r.on.road.terrain),96,60,'frame')}<div class="grow"><b>${H.esc(r.on.road.name)}</b><p class="small muted">${H.esc(r.on.road.line)}</p></div></div><p class="small">${r.on.of-r.on.n===1?'One more workout':r.on.of-r.on.n+' more workouts'} to the end of this road.</p>`;
  if(r.fork)h+=`<p class="small">${H.esc(r.fork.line)}</p><div class="forks">${r.fork.roads.map((x,i)=>`<button data-a="extras.road" data-id="${r.fork.id}" data-i="${i}">${pic(A('road',x.terrain),128,80,'frame')}<b>${H.esc(x.name)}</b><span class="small muted">${H.esc(x.line)}</span></button>`).join('')}</div>`;
  if(!r.fork&&!r.on)h+='<p class="small muted">You have reached the end of the signposts. For now.</p>';
  return `<div class="card paper stack"><div class="row">${H.icon('map')}<h2>${r.fork?'A fork in the road':'Your road'}</h2></div>${h}</div>`;
}
function pondButton(){const n=casts(H.db);return n?`<button class="link" data-a="extras.pond">Fish while you rest (${n} ${n===1?'cast':'casts'})</button>`:''}
const hallButton=()=>H.db.workouts.length?`<button class="card row" style="width:100%;text-align:left" data-a="page" data-p="extras.hall">${H.icon('crown','l')}<div class="grow"><h2>Trophy hall</h2><p class="small muted">Foes, personal bests, catches and keepsakes</p></div></button>`:'';

/* ---------- trophy hall ---------- */
function things(){
  const db=H.db,e=mine(db),t=G().trophies(db),r=road(db,t.count);
  const foes=t.foes.map(f=>({id:'foe:'+f.id,name:f.name,art:px=>foe(f,px),text:`Beaten ${times(f.times)}, first on ${day(f.t)}. You did ${f.sets} ${f.sets===1?'set':'sets'} that day.`}));
  const bests=t.bests.map(b=>({id:'best:'+b.id,name:b.name,art:px=>H.icon(b.muscle,px>50?'l':''),text:`${b.text}, set on ${day(b.t)}. You started at ${b.first}. Improved ${times(b.pbs)}.`}));
  const fish=FISH.map(f=>{const c=e.fish[f.id];return {id:'fish:'+f.id,name:c?f.name:'Something in the pond',got:!!c,r:f.rarity,art:px=>pic(A('fish',f.id),px,px,c?'':'dark'),text:c?`${f.text} Caught ${times(c[0])}, first on ${day(c[1])}.`:f.skill?`Only bites at ${f.skill} level ${f.level}.`:'Not caught yet.'}});
  const relic=k=>({id:'keep:'+k.id,name:k.name,art:px=>pic(A('keep',k.icon),px,px),text:k.text});
  const keeps=[...r.walked.map(x=>relic(x.keep)),...VISITORS.filter((v,i)=>e.stews.length>=(i+1)*PARTS).map(v=>relic(v.keep))];
  return {foes,bests,fish,keeps};
}
function hall(){
  const t=things(),all=[...t.foes,...t.bests,...t.fish.filter(f=>f.got),...t.keeps],e=mine(H.db),sel=[...all,...t.fish].find(x=>x.id===picked);
  const shown=e.shelf.map(id=>all.find(x=>x.id===id)).filter(Boolean);
  const grid=(title,list,empty,of)=>`<div class="card"><div class="row" style="margin-bottom:10px"><h2 class="grow">${title}</h2>${of?`<span class="num muted">${list.filter(x=>x.got).length} / ${of}</span>`:list.length?`<span class="num muted">${list.length}</span>`:''}</div>${list.length?`<div class="shelf">${list.map(x=>`<button class="slot" data-a="extras.pick" data-id="${H.esc(x.id)}" aria-pressed="${x.id===picked}" aria-label="${H.esc(x.name)}" ${x.r&&x.got?`data-r="${x.r}"`:''}>${x.art(48)}</button>`).join('')}</div>${sel&&list.includes(sel)?`<div class="story"><b>${H.esc(sel.name)}</b><p class="small muted">${H.esc(sel.text)}</p>${sel.got===false?'':`<button class="link" style="padding:0" data-a="extras.show" data-id="${H.esc(sel.id)}">${e.shelf.includes(sel.id)?'Take off display':'Put on display'}</button>`}</div>`:''}`:`<p class="small muted">${empty}</p>`}</div>`;
  return `<div class="stack"><div class="title">${H.icon('crown','l')}<h1>Trophy hall</h1></div>
  <div class="hall" style="background-image:url(${A('hall')})">${[0,1,2].map(i=>`<div>${shown[i]?`<button data-a="extras.pick" data-id="${H.esc(shown[i].id)}" aria-label="${H.esc(shown[i].name)}">${shown[i].art(64)}</button>`:''}</div>`).join('')}</div>
  <p class="small muted" style="text-align:center">${shown.length?'On display: '+shown.map(x=>H.esc(x.name)).join(', ')+'.':'Tap a trophy below to put it on display. There is room for three.'}</p>
  ${grid('Beaten foes',t.foes,'Beat a foe of the week and it ends up here.')}${grid('Personal bests',t.bests,'Improve on a first attempt and it earns a place here.')}${grid('Catches',t.fish,'',FISH.length)}${grid('Keepsakes',t.keeps,'Follow a road to its end, or hear out a visitor at the campfire.')}</div>`;
}

/* ---------- the rest pond ----------
   A sheet over the set being logged. Nothing in it touches the set, and it never opens by itself. */
let P=null,skills=null;
const $=c=>document.querySelector('.pond '+c);
const lastTick=()=>{const a=H.db.active;return a?Math.max(0,...a.exercises.flatMap(x=>x.sets.map(s=>s.t||0))):0};
function rested(){const s=Math.max(0,Math.floor((Date.now()-lastTick())/1000));return s>3599?'a while':Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
const alive=()=>P&&P.el.isConnected&&H.db.active?true:(stop(),false); /* the app may close the sheet without asking */
function stop(){if(P){clearTimeout(P.t);clearInterval(P.clock);P=null}}
function openPond(){
  if(P&&P.el.isConnected||!H.db.active)return;stop();
  try{skills=G().state(H.db,Date.now(),{live:true}).skills}catch{skills=null}
  document.activeElement?.blur?.();
  H.sheet(`<div class="pond"><div class="row num"><span class="grow">Rested <b class="rested">${rested()}</b></span><span class="left"></span></div>
  <button class="water" style="background-image:url(${A('pond')})" data-m="tap" aria-label="Pond. Tap to cast, then tap again when the float dips"><i class="float"></i><span class="haul"></span></button><p class="say" role="status"></p><button class="btn go" data-m="close">Back to your set</button></div>`,m=>m==='tap'?tap():closePond());
  P={s:'idle',t:0,ready:0,used:0,el:document.querySelector('.pond')};
  P.clock=setInterval(()=>{if(alive())$('.rested').textContent=rested()},1000);
  say('idle',casts(H.db)?'Tap the water to cast.':'No casts left. Your next set earns one.');
}
function closePond(){const used=P&&P.used;stop();H.closeSheet();if(used&&H.db.active)H.render()}
function say(s,text){
  P.s=s;$('.water').dataset.s=s;$('.say').textContent=text;
  const n=casts(H.db);$('.left').textContent=n+(n===1?' cast':' casts');
}
const later=(f,ms)=>{P.t=setTimeout(()=>{if(alive())f()},ms)};
function tap(){
  if(!alive()||performance.now()<P.ready)return;
  const wait=ms=>P.ready=performance.now()+ms; /* so an excited double tap doesn't cast again */
  if(P.s==='idle'){
    $('.haul').innerHTML='';
    if(!casts(H.db))return say('idle','No casts left. Your next set earns one.');
    say('wait','Wait for the float to dip...');wait(350);
    later(()=>{say('bite','Now! Tap!');later(()=>{say('idle','It got away. No cast used, so have another go.');wait(400)},BITE_MS)},1500+Math.random()*3000);
  }else if(P.s==='wait'){
    clearTimeout(P.t);say('idle','Too soon. No cast used, so have another go.');wait(500);
  }else if(P.s==='bite'){
    clearTimeout(P.t);let got=null;
    const ok=keep(db=>got=land(db,hook(skills,Math.random(),Math.random()),Date.now()));
    if(!got)return say('idle','No casts left. Your next set earns one.');
    if(!ok)return say('idle',"That one couldn't be saved, so it went back in.");
    P.used++;$('.haul').innerHTML=pic(A('fish',got.fish.id),96,96);
    say('idle',(got.isNew?'New! ':'')+got.fish.name+'. '+(got.isNew?got.fish.text:'That makes '+got.n+'.'));wait(700);
  }
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible'&&P&&P.s!=='idle'&&alive()){clearTimeout(P.t);say('idle','Tap the water to cast.')}});

/* Save a change, or put things back if the phone won't store it */
function keep(change){
  const db=H.db,before=JSON.stringify(mine(db));if(!change(db))return false;
  if(H.save(mine(db)))return true;
  db.extra.extras=JSON.parse(before);return false;
}
function show(db,id){
  const e=mine(db);
  if(e.shelf.includes(id))e.shelf=e.shelf.filter(x=>x!==id);
  else{const t=things(),live=new Set([...t.foes,...t.bests,...t.fish.filter(f=>f.got),...t.keeps].map(x=>x.id));if(!live.has(id))return false;e.shelf=[...e.shelf.filter(x=>live.has(x)),id].slice(-3)}
  return true;
}
const use=f=>(a,b)=>{H=b||a;return f(b?a:undefined)}; /* slots get (ctx), taps get (data, ctx) */
root.PQ.add({id:'extras',clean,
  slots:{rest:use(pondButton),camp:use(campCard),hero:use(hallButton),quests:use(()=>H.db.workouts.length?roadCard():''),done:use(()=>roadCard(true))},
  pages:{hall(ctx){H=ctx;return hall()}},
  acts:{pond:use(openPond),
    cook:use(()=>{keep(db=>cook(db,Date.now()));H.render()}),
    road:use(d=>{keep(db=>choose(db,count(),d.id,+d.i));H.render()}),
    pick:use(d=>{picked=picked===d.id?null:d.id;H.render()}),
    show:use(d=>{keep(db=>show(db,d.id));H.render()})}});
})(typeof window!=='undefined'?window:globalThis);
