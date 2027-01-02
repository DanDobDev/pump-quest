/* The Stage: a second look for the whole app. Switch it in Camp, under "App look". The first look stays exactly as it was.
   It replaces two screens, Camp and the workout, and stage.css restyles the rest. Everything it shows and every button
   still belongs to index.html, so both looks log in the same way. stage-foe.js draws the foes, stage-icons.js has the icons.
   One rule for colour: the set takes the colour of the muscle you train, solid white can be pressed or is done, orange is damage.
   Saved as db.extra.stage = {on}. Everything here runs only while the look is on. */
'use strict';
{
const root=document.documentElement,M=['shoulders','chest','back','arms','other'];
const NAME={shoulders:'Shoulders',chest:'Chest',back:'Back',arms:'Arms',other:'Legs'};
const HI={shoulders:'#8FBCFF',chest:'#FF9CC6',back:'#86F0D8',arms:'#FFDD94',other:'#CDBBFF',all:'#E3E8F5'},DEEP={shoulders:'#081741',chest:'#2E081C',back:'#042826',arms:'#301C06',other:'#1B0F40',all:'#1B1E26'};
/* how he stands to show each muscle: at Camp, and facing the foe */
const CAMP={shoulders:[-28],chest:[0],back:[180,'flex'],arms:[0,'flex'],other:[-32]},FIGHT={shoulders:[52],chest:[30],back:[180],arms:[0,'flex'],other:[32],all:[30]};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const isOn=c=>c.store.on===true;
let on=false,lit=null,quip=0,quipT=0;

/* ---------- icons: drawn as masks, so they take the colour of the words beside them ---------- */
{const S=window.StageIcons||{};let css='';
 for(const k in S)css+=`[data-look=stage] .i-${k}{--i:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${S[k]}</svg>`)}")}`;
 const el=document.createElement('style');el.textContent=css;document.head.append(el)}

/* ---------- the set: arches cut into a wall, with one light for each muscle ---------- */
function wall(h,floor,top){
  const oct=(w,t,c)=>`${195-w},${floor} ${195-w},${t+c} ${195-w+c},${t} ${195+w-c},${t} ${195+w},${t+c} ${195+w},${floor}`;let s='';
  [[214,top,70,.1],[176,top+36,60,.12],[138,top+72,50,0]].forEach(([w,t,c,a])=>{const L=195-w,R=195+w,d=15;
    s+=`<polygon points="${oct(w,t,c)}" fill="#fff" opacity="${a}"/><polygon points="${L},${floor} ${L},${t+c} ${L+d},${t+c+6} ${L+d},${floor}" opacity=".26"/><polygon points="${L},${t+c} ${L+c},${t} ${L+c+6},${t+d} ${L+d},${t+c+6}" opacity=".16"/><polygon points="${L+c},${t} ${R-c},${t} ${R-c-6},${t+d} ${L+c+6},${t+d}" opacity=".1"/><polygon points="${R-c},${t} ${R},${t+c} ${R-d},${t+c+6} ${R-c-6},${t+d}" fill="#fff" opacity=".12"/><polygon points="${R},${t+c} ${R},${floor} ${R-d},${floor} ${R-d},${t+c+6}" fill="#fff" opacity=".15"/>`});
  return s+`<polygon points="-200,${floor} 590,${floor} 590,${h} -200,${h}" opacity=".2"/><polygon points="57,${floor} 333,${floor} 420,${h} -30,${h}" fill="#fff" opacity=".07"/><polygon points="300,-10 352,-10 270,${floor} 90,${floor}" fill="url(#st-beam)"/>`;
}
const BEAM='<defs><linearGradient id="st-beam" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>';
const setOf=(h,floor,top,extra='')=>`<div class="st-set" aria-hidden="true">${[...M,'all'].map(m=>`<div class="st-light m-${m}"></div>`).join('')}<svg viewBox="0 0 390 ${h}" preserveAspectRatio="xMidYMax slice">${BEAM}${wall(h,floor,top)}${extra}</svg></div>`;
function plinth(pct){
  const y=442,arc='M27 '+y+'A168 38 0 0 0 363 '+y;
  return `<path d="${arc}V${y+18}A168 38 0 0 1 27 ${y+18}z" opacity=".45"/><ellipse cx="195" cy="${y}" rx="168" ry="38" fill="#fff" opacity=".2"/><ellipse cx="195" cy="${y-1}" rx="146" ry="31" fill="#fff" opacity=".16"/><g transform="translate(0 9)" fill="none" stroke-width="7"><path d="${arc}" stroke="#000" stroke-opacity=".45"/><path d="${arc}" stroke="#fff" pathLength="100" stroke-dasharray="${Math.max(0,Math.min(100,pct*100)).toFixed(1)} 200"/></g>`;
}

/* ---------- light on the hero ---------- */
let rim=null;
function light(x,W,H){
  const m=lit||'all',cv=x.canvas,deep=DEEP[m];
  x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';
  let g=x.createLinearGradient(0,0,W,0);g.addColorStop(.12,deep+'a8');g.addColorStop(.4,deep+'20');g.addColorStop(.54,deep+'00');x.fillStyle=g;x.fillRect(0,0,W,H);
  g=x.createLinearGradient(0,H*.45,0,H);g.addColorStop(0,deep+'00');g.addColorStop(1,deep+'98');x.fillStyle=g;x.fillRect(0,0,W,H);
  /* a bright edge from the spotlight behind him */
  rim??=document.createElement('canvas');if(rim.width!==W||rim.height!==H){rim.width=W;rim.height=H}
  const r=rim.getContext('2d');r.globalCompositeOperation='copy';r.drawImage(cv,0,0);r.globalCompositeOperation='source-in';r.fillStyle=HI[m];r.fillRect(0,0,W,Math.round(H*.93));
  x.globalCompositeOperation='destination-over';const o=Math.max(1.5,H/330);x.drawImage(rim,o,-o*.5);x.globalAlpha=.55;x.drawImage(rim,-o*.7,-o*.3);x.restore();
}
function paint(m){lit=m;root.className=root.className.replace(/\bm-\w+/g,'').trim()+' m-'+m;const t=document.querySelector('meta[name=theme-color]');if(t)t.content=DEEP[m]}
const today=()=>M[dayNo(Date.now())%4]; /* a new colour each day until you pick one */
const heroBox=(m,poses,cls)=>`<div class="hero ${cls}" data-h="340" data-turn="${poses[m][0]}" data-pose="${poses[m][1]||'idle'}"></div>`;

/* Pictures of him that never move by themselves. Kept, so a tap in a workout doesn't draw him again */
const shots=new Map(),size={};
function shot(el,turn,pose,h,extra={}){
  if(size.of!==db.workouts||size.n!==db.workouts.length){size.of=db.workouts;size.n=db.workouts.length;size.now=growth(db.workouts);size.key=JSON.stringify(size.now)}
  const k=[turn,pose,h,lit,size.key,JSON.stringify(db.extra?.look||0),extra.gear?'bare':size.n].join('|');
  let cv=shots.get(k);
  if(!cv){const opt=Object.assign({},...PQ.parts.map(p=>p.heroOptions&&partTry(p,c=>p.heroOptions(c))||{}));
    const m=Hero.mount(document.createElement('div'),{...opt,growth:size.now,turn,pose,height:h,...extra});cv=m.canvas;m.destroy();if(!cv)return;
    if(shots.size>7)shots.delete(shots.keys().next().value);shots.set(k,cv)}
  el.replaceChildren(cv);
}

/* ---------- Camp ---------- */
let camp=null;
function home(c){
  if(!isOn(c))return null;
  const act=db.active,g=game('state',db),foe=foeNow(),n=db.plan.exercises.length,m=lit&&lit!=='all'?lit:today();paint(m);
  const sub=act?(t=>`${t.ticked} of ${t.planned} sets done`)(totals(act)):`${esc(db.plan.name)}: ${plural(n,'exercise')}, ${plural(db.plan.exercises.reduce((s,e)=>s+e.sets,0),'set')}`;
  const empty=!act&&!n,[go,label]=act?['data-a="resume"','Resume workout']:n?['data-a="start"','Start workout']:['data-a="go" data-v="plan"','Add exercises'];
  const legs=growth(db.workouts)?.quads,at=k=>k==='other'?null:g.skills[k].level;
  let h=notes();h=`<h1 class="logo">Pump Quest</h1>${h?`<div class="stack st-notes">${h}</div>`:''}<div class="st-home"><div class="st-show">${setOf(504,416,46,g?plinth(g.need?g.pct:1):plinth(0))}${heroBox(m,CAMP,'st-hero')}`;
  if(g)h+=`<div class="st-lv"><span>Level</span><b class="big">${g.level}</b></div><div class="st-week"><span>${g.streak.weeks?g.streak.weeks+'-week':'New'}<br>streak</span><span class="pips" aria-hidden="true">${Array.from({length:g.streak.goal},(_,i)=>`<i class="${i<g.streak.done?'d':''}"></i>`).join('')}</span><span class="small">${g.streak.done} of ${g.streak.goal}<br>this week</span></div><p class="st-xp"><b>${esc(g.rank)}</b>${g.need?big(g.into)+' / '+big(g.need)+' XP':'Top level'}</p>`;
  h+=`</div><div class="st-panel">`;
  if(g)h+=`<div class="st-pick" role="group" aria-label="Light a muscle">${M.map(k=>`<button data-a="stage.lit" data-k="${k}" aria-pressed="${k===m}"><span>${NAME[k]}</span>${k==='other'?icon('legs','s'):`<b class="big">${at(k)}</b>`}</button>`).join('')}</div>`;
  if(foe)h+=`<button class="st-foe" data-a="go" data-v="quests">${foePic(foe,66)}<span class="grow"><span class="row"><b class="grow">${esc(foe.name)}</b><span class="n">${foe.beaten?'Defeated':foe.guard?'Guarding':big(foe.hp)+' / '+big(foe.max)}</span></span>${meter(foe.hp,foe.max,{cls:'hp'})}</span></button>`;
  h+=`<button class="btn go big st-go" ${go}><span class="grow"><b>${label}</b><span>${empty?'Pick what you do in the gym':sub}</span></span><svg width="22" height="24" viewBox="0 0 22 24" aria-hidden="true"><path d="${empty?'M9 2h4v8h8v4h-8v8H9v-8H1v-4h8z':'M2 1l19 11L2 23z'}"/></svg></button>${act?'':slot('start')}</div></div><div class="stack st-more">`;
  if(!db.workouts.length&&!act)h+=`<div class="card"><p>${foe?`<b>${esc(foe.name)} has taken over the gym.</b> `:''}Every set you tick lands a hit and grows your hero.</p><p class="small muted">Enter your weights as you go. Next time, every set starts with what you did last.</p></div>`;
  return h+slot('camp')+lastCard()+slot('settings')+backupCard()+'</div>';
}

/* ---------- the workout ---------- */
const brief=(s,e)=>s.w==null||(e.load==='body'&&!s.w)?s.r+' reps':(e.load==='body'?'+':'')+kg(s.w)+' × '+s.r;
function dial(k,label,unit,name,value){
  return `<div class="st-dial"><input id="f${k}" inputmode="${k==='w'?'decimal':'numeric'}" autocomplete="off" maxlength="${k==='w'?6:3}" aria-label="${label}" value="${value}" placeholder="0"><div class="st-pm"><button data-hold="${k}" data-d="-1" aria-label="${name[0]}">−</button><span>${unit}</span><button data-hold="${k}" data-d="1" aria-label="${name[1]}">+</button></div></div>`;
}
function workout(c){
  if(!isOn(c))return null;
  const w=db.active,t=totals(w),foe=foeNow(),[g,here]=pickGroup(w),e=w.exercises[ui.ei],m=e?.muscle||'all';paint(m);
  const segs=t.planned>72?`<i style="flex:${t.ticked};background:#fff"></i><i style="flex:${t.planned-t.ticked}"></i>`:w.exercises.map(x=>`<span>${x.sets.map(s=>`<i class="${s.t?'d':''}"></i>`).join('')}</span>`).join('');
  const all=!!t.planned&&t.ticked===t.planned,FINISH='<button class="btn go big st-end" data-a="finish">Finish workout</button>';
  let h=`<div class="st-arena">${setOf(318,300,46)}<div class="st-fighter"></div><div class="st-flash"></div>${foe?`${foePic(foe,178)}<div class="st-hud"><b id="st-name">${esc(foe.name)}</b><div id="foehp">${foeBar(foe)}</div></div><div class="st-dmg big" aria-hidden="true"></div>${Array.from({length:9},()=>'<i class="st-shard"></i>').join('')}`:''}</div>
  <div class="top st-top"><button class="back" data-a="go" data-v="home" aria-label="Back to camp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button><div class="st-ticks" aria-hidden="true">${segs}</div><div class="clk" id="clock">${clock()}</div></div>`;
  h+=slot('timer')+`<div class="st-body" data-fits>`;
  if(e){
    const n=e.sets.length,s=e.sets[ui.si],l=s&&lastWorking(e,ui.si),unit=e.load==='hand'?'kg each':e.load==='body'?'kg added':'kg';
    h+=`<section class="ex"><div class="st-name"><div class="grow"><h2>${esc(e.name)}</h2><p class="muted">${s?`Set ${ui.si+1} of ${n}${s.t?', done':''}${l?`. Last time ${setText(l,e.load)}`:''}`:`All ${n} sets done`}</p></div><button class="link" data-a="editlive">Edit</button></div>
    <div class="st-row">${groupPicker(w,g)}${s?`<button class="st-warm" data-a="warm" aria-pressed="${s.warm}">Warm-up<i></i></button>`:''}</div>${slot('hint',e)}
    <div class="st-rail" role="group" aria-label="Sets">${e.sets.map((x,i)=>`<button class="st-slot ${x.t?'d':''} ${ui.fresh?.[0]===ui.ei&&ui.fresh[1]===i?'fresh':''}" data-a="pick" data-i="${i}" ${i===ui.si?'aria-current="true"':''} aria-label="Set ${i+1}, ${setText(x,e.load)}${x.warm?', warm-up':''}${x.t?', done':''}">${x.t?CK:''}${x.warm||!x.t?`<small>${x.warm?'W':i+1}</small>`:''}<span>${i===ui.si&&!x.t?'Now':brief(x,e)}</span></button>`).join('')}<button class="st-slot st-plus" data-a="addset" aria-label="Add a set">+</button></div>`;
    if(s)h+=`<div class="cur"><div class="st-dials">${dial('w','Weight in '+unit,unit,['Less weight','More weight'],s.w==null?'':kg(s.w))}${dial('r','Reps','reps',['Fewer reps','More reps'],s.r)}</div><button class="btn tickbig ${s.t?'':'go'}" data-a="tick" data-i="${ui.si}">${s.t?'Untick set':CK+'Set done'}</button></div>`;
    h+=`</section>`;
  }else h+=`<div class="st-name"><div class="grow"><h2>${!w.exercises.length?'Nothing here yet':t.ticked===t.planned?'Every set is done':here.length?'Pick what is next':'Pick an exercise'}</h2><p class="muted">${t.ticked===t.planned&&t.planned?'Nothing left to lift.':here.length?'Tap an exercise to start on it.':'Tap one below to add it to today.'}</p></div></div>${all?FINISH:''}<div class="st-row">${groupPicker(w,g)}</div>`;
  h+=`</div><div class="stack st-more">${e?`<div class="tools"><button class="link" data-a="addset">Add set</button><button class="link" data-a="rmset">Remove set</button><button class="link" data-a="editlive">Edit exercise</button></div>`:''}${slot('rest')}`;
  const rest=here.map(x=>[x,w.exercises.indexOf(x)]).filter(([,i])=>i!==ui.ei);
  if(rest.length)h+=`<div class="card st-list"><h2>${g==='all'?'The rest of today':'More '+groupName(g).toLowerCase()+' today'}</h2>${rest.map(([x,i])=>{const d=x.sets.filter(s=>s.t).length,k=x.sets.find(s=>!s.t);return `<button class="exhead" data-a="ex" data-i="${i}" aria-expanded="false">${exIcon(x)}<span class="grow"><b>${esc(x.name)}</b><span class="small muted">${k?setText(k,x.load):'Done'}</span></span><span class="num">${d}/${x.sets.length}</span></button>`}).join('')}</div>`;
  h+=adder(w,g,here.length);
  return h+`${all&&!e?'':all?FINISH:'<button class="btn" data-a="finish">Finish workout</button>'}<button class="link more" data-a="discard">Discard workout</button></div>`;
}
/* the arena takes whatever height the controls leave, so Set done is always in reach */
function fit(){
  if(!on||ui.view!=='workout')return;
  const arena=$('.st-arena'),cur=$('.st-body .cur')||$('.st-body');if(!arena||!cur)return;
  const bot=parseFloat(getComputedStyle($('.st-body')).getPropertyValue('scroll-padding-bottom'))||0;
  const need=cur.getBoundingClientRect().bottom-($('main>.rest')||$('.st-body')).getBoundingClientRect().top;
  root.style.setProperty('--ar',Math.round(clamp(innerHeight-need-bot-10,132,340))+'px');sizeNumbers();
}
/* long weights such as 102.5 get smaller figures */
function sizeNumbers(){for(const f of document.querySelectorAll('.st-dial input'))f.style.fontSize=f.value.length>4?'50px':f.value.length>3?'62px':'';
  /* a finished set you are correcting: its button above keeps up */
  const s=db.active&&cur(),b=s?.t&&$('.st-slot[aria-current]');if(b){const e=curEx(),t=brief(s,e);if(b.lastElementChild.textContent!==t){b.lastElementChild.textContent=t;b.setAttribute('aria-label',`Set ${ui.si+1}, ${setText(s,e.load)}${s.warm?', warm-up':''}, done`)}}}

/* ---------- a set lands ---------- */
const SAYS=['It says that didn’t hurt.','It is filing a complaint.','It would like a rest day.','It has seen better weeks.','It wants to speak to your manager.'];
function hit(r){
  const f=r?.foe;if(!on||ui.view!=='workout'||!f?.damage)return;
  const d=$('.st-dmg'),foe=$('.st-arena .foe');if(!d||!foe)return;
  const name=$('#st-name');if(name){name.textContent=f.beaten?'Down it goes.':SAYS[quip++%SAYS.length];clearTimeout(quipT);quipT=setTimeout(()=>{const n=$('#st-name'),x=n&&foeNow();if(x)n.textContent=x.name},2200)}
  d.textContent='−'+big(f.damage);d.classList.toggle('crit',!!f.crit);
  const A=(e,k,o)=>e?.animate?.(k,o),wait=170;
  if(calm())return A(d,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.8},{opacity:0}],{duration:1200});
  A($('.st-fighter'),[{transform:'none'},{transform:'translate(-16px,3px) rotate(-2deg)',offset:.22},{transform:'translate(46px,-4px) rotate(4deg)',offset:.42},{transform:'none'}],{duration:460,easing:'ease-out'});
  A($('.st-flash'),[{opacity:0},{opacity:.95,offset:.12},{opacity:0}],{duration:380,delay:wait});
  A(foe,[{transform:'none'},{transform:'translate(24px,-10px) rotate(13deg) scale(1.1,.84)',offset:.2},{transform:'translate(8px,0) rotate(-6deg) scale(.95,1.06)',offset:.5},{transform:'none'}],{duration:560,delay:wait,easing:'ease-out'});
  A(d,[{opacity:0,transform:'translateY(20px) scale(.4)'},{opacity:1,transform:'translateY(-8px) scale(1.12)',offset:.16},{opacity:1,transform:'translateY(-14px) scale(1)',offset:.62},{opacity:0,transform:'translateY(-44px)'}],{duration:950,delay:wait,easing:'ease-out'});
  document.querySelectorAll('.st-shard').forEach((s,i)=>{const a=-2.9+i*.36,q=70+(i%3)*28;A(s,[{opacity:1,transform:'none'},{opacity:1,offset:.6},{opacity:0,transform:`translate(${Math.cos(a)*q}px,${Math.sin(a)*q+30}px) rotate(${i*97}deg) scale(.5)`}],{duration:620,delay:wait,easing:'cubic-bezier(.1,.7,.4,1)'})});
}

/* ---------- Strength: his body is the summary ---------- */
function strength(){
  const first=$('main .irow')&&$('[data-a="charts.tab"][data-v=strength][aria-pressed=true]')&&$('.seg.slim');if(!first)return;
  const val={};document.querySelectorAll('main .irow').forEach(r=>{const k=[...r.querySelector('.ic').classList].find(c=>c.startsWith('i-'))?.slice(2);if(k)val[k]=r.querySelector('b').textContent});
  const spots=[['shoulders','l t'],['chest','r t'],['arms','l b'],['back','r b']].filter(([k])=>val[k]);if(!spots.length)return;
  const lines={shoulders:['M78 62h20l22 30',120,92],chest:['M312 62h-34l-58 58',220,120],arms:['M76 206h10l16-28',102,178],back:['M312 206h-30l-42-28',240,178]};
  const d=document.createElement('div');d.className='st-body-map';
  d.innerHTML=`<div class="st-bust"></div><svg viewBox="0 0 390 270" aria-hidden="true">${spots.map(([k])=>`<path d="${lines[k][0]}"/><circle cx="${lines[k][1]}" cy="${lines[k][2]}" r="4"/>`).join('')}</svg>${spots.map(([k,p])=>`<div class="st-call ${p}"><span><i class="m-${k}"></i>${MUSCLES[k][0]}</span><b class="big">${val[k]}</b></div>`).join('')}`;
  first.before(d);
  try{shot(d.firstChild,0,'idle',800,{gear:{}})}catch(e){console.warn('hero',e)}
}

PQ.add({
  id:'stage',
  clean:s=>({on:s?.on===true}),
  before(c,v){
    const was=on;on=isOn(c);
    if(on){root.dataset.look='stage';root.dataset.view=v;PQ.sharp=2;if(v==='history')paint('all');else if(!lit||lit==='all')paint(today());else paint(lit)}
    else if(was){delete root.dataset.look;delete root.dataset.view;PQ.sharp=1;lit=null;root.className=root.className.replace(/\bm-\w+/g,'').trim();document.querySelector('meta[name=theme-color]').content='#1D1712'}
  },
  after(c,v){if(!on)return;
    if(v==='workout'){const p=FIGHT[lit]||FIGHT.all,el=$('.st-fighter');try{if(el)shot(el,p[0],p[1]||'idle',660)}catch(e){console.warn('hero',e)}fit();const r=$('.st-rail'),n=$('.st-slot[aria-current]');if(n&&r.scrollWidth>r.clientWidth)r.scrollLeft=n.offsetLeft-r.clientWidth/2+n.offsetWidth/2}
    if(v==='history')strength()},
  reward:(c,r)=>hit(r),
  foeArt:(c,f,[build,colour,state])=>on?window.StageFoe?.url(build,colour,state):'',
  heroOptions:()=>on?{light,still:true}:{},
  replace:{home,workout},
  slots:{settings:c=>`<div class="card stack"><h3>App look</h3><div class="st-looks" role="group" aria-label="App look"><button data-a="stage.look" data-v="" aria-pressed="${!isOn(c)}"><i class="a"><b></b><b></b></i>Old school</button><button data-a="stage.look" data-v="1" aria-pressed="${isOn(c)}"><i class="b"><b></b><b></b></i>The Stage</button></div></div>`},
  acts:{
    look(d,c){const next=!!d.v;if(next===isOn(c))return;const old=c.store;if(!c.save({on:next})){c.save(old);return}render('top')},
    lit(d,c){if(!M.includes(d.k)||!on)return;paint(d.k);const el=$('.st-hero');
      document.querySelectorAll('.st-pick button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===d.k));
      if(el){el.dataset.turn=CAMP[d.k][0];el.dataset.pose=CAMP[d.k][1]||'idle';placeHero();if(!calm())el.animate?.([{opacity:0,transform:'scale(.97)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})}}
  }
});
addEventListener('resize',()=>{try{fit()}catch{}});
document.addEventListener('input',e=>{if(on&&/^f[wr]$/.test(e.target.id))setTimeout(sizeNumbers)});
/* + and − change the boxes without an input event, also while held down */
let holding=0;const follow=()=>{if(!holding)return;sizeNumbers();requestAnimationFrame(follow)};
document.addEventListener('pointerdown',e=>{if(on&&e.target.closest?.('[data-hold]')){holding=1;follow()}});
for(const t of ['pointerup','pointercancel'])addEventListener(t,()=>{if(holding)setTimeout(()=>{holding=0;sizeNumbers()},60)});
}
