/* Several saved workouts, a plan built from a few answers, and quiet tips on when to add weight. The rules are in coach-data.js.

   db.plan is always the workout that is up next, exactly as before, so the logger doesn't know or care about any of this.
   The others wait in db.extra.coach:
     others: [{name, turns, built, exercises}]   the workouts not up next, in order
     at      where the one up next sits among them
     turns   takes turns: finishing it brings up the next one that takes turns. Off: it stays until you pick another
     built   when the generator made it (0: you made it). Built workouts get fuller tips
     tips    weight tips, on unless switched off
     ans     the last answers given to the generator
   Swapping puts db.plan into the gap the other one leaves, so nothing can be lost or doubled. Not allowed during a workout. */
'use strict';
{
const C=window.PQCoach,MAX=12,ROOM=45e3; /* the app keeps at most 50,000 characters for one feature */
let draft=null,wipe=false;
const text=(s,n,f)=>typeof s==='string'&&s.trim()?s.trim().slice(0,n):f;
const whole=(n,a,b,f)=>typeof n==='number'&&isFinite(n)?C.clamp(Math.round(n),a,b):f;
function cleanWorkout(w){
  const ids=new Set();
  return {name:text(w.name,40,'Workout'),turns:w.turns===true,built:whole(w.built,0,8e15,0),exercises:w.exercises.filter(e=>e&&typeof e==='object').map(e=>({id:text(e.id,40,uid()),name:text(e.name,60,'Exercise'),
    muscle:Object.hasOwn(MUSCLES,e.muscle)?e.muscle:'other',load:Object.hasOwn(LOADS,e.load)?e.load:'total',step:STEPS.includes(e.step)?e.step:2.5,sets:whole(e.sets,1,20,3),reps:whole(e.reps,1,999,10)})).filter(e=>!ids.has(e.id)&&ids.add(e.id))};
}
function clean(x){
  const others=(Array.isArray(x.others)?x.others:[]).filter(w=>w&&typeof w==='object'&&Array.isArray(w.exercises)).map(cleanWorkout);
  return {others,at:whole(x.at,0,others.length,0),turns:x.turns===true,built:whole(x.built,0,8e15,0),tips:x.tips!==false,...(x.ans?{ans:C.cleanAnswers(x.ans)}:{})};
}
/* every saved workout in order, the one up next included */
function all(ctx){
  const s=clean(ctx.store),list=[...s.others];list.splice(s.at,0,{name:ctx.db.plan.name,turns:s.turns,built:s.built,exercises:ctx.db.plan.exercises,now:true});
  return {s,list,now:s.at};
}
const busy=ctx=>ctx.db.active&&(ctx.toast('Finish or discard your current workout first.'),true);
/* save a new list, with list[now] up next. All of it is kept or none of it. */
function commit(ctx,list,now,more={}){
  const cur=list[now],store={...clean(ctx.store),...more,others:list.filter((_,i)=>i!==now).map(cleanWorkout),at:now,turns:cur.turns,built:cur.built};
  if(JSON.stringify(store).length>ROOM){ctx.toast('No room for more workouts. Delete one first.');return false}
  const db=ctx.db,was=db.plan,extra=db.extra;
  db.plan=cur.now?was:{name:cur.name,starter:false,exercises:cur.exercises.map(({p,mine,...e})=>e)};
  if(ctx.save(store))return true;
  db.plan=was;db.extra=extra;return false;
}
/* a message with Undo, which only works while nothing else has changed */
function undoable(ctx,msg,change){
  const snap=()=>JSON.stringify([ctx.db.plan,ctx.db.extra?.coach]),store=ctx.db.extra?.coach,was=JSON.stringify(ctx.db.plan); /* ctx.db is read afresh: another tab may have saved */
  if(!change())return false;const after=snap();
  ctx.render();
  toast(msg,'Undo',()=>{const db=ctx.db;if(db.active||snap()!==after)return ctx.toast('Too late to undo that.');
    const plan=db.plan,extra=db.extra;db.plan=JSON.parse(was);if(!ctx.save(store||{})){db.plan=plan;db.extra=extra}ctx.render()});
  return true;
}
function choose(ctx,i){
  if(busy(ctx))return;const {list,now}=all(ctx);if(!list[i]||i===now)return;
  if(commit(ctx,list,i)){ctx.render();ctx.toast(list[i].name+' is up next.')}
}
const count=(n,w)=>n+' '+w+(n===1?'':'s');
const size=w=>w.exercises.reduce((n,e)=>n+e.sets,0);
/* exercises already in a workout or the log, so their history carries over */
function mine(ctx){
  const {list}=all(ctx),seen=new Set(),ids=new Set(),out=[]; /* workouts come first, so a renamed lift goes by its name now */
  for(const e of [...list.flatMap(w=>w.exercises),...[...ctx.db.workouts].reverse().flatMap(w=>w.exercises)]){const k=e.name.toLowerCase();if(!seen.has(k)&&!ids.has(e.id)){seen.add(k);ids.add(e.id);out.push(e)}}
  return out;
}

/* ---------- the Plan tab ---------- */
function planTop(ctx){
  const {list,now}=all(ctx);if(list.length<2)return '';
  const {esc}=ctx,turns=list.filter(w=>w.turns).length;
  return `<div class="card"><h2 style="margin-bottom:8px">Your workouts</h2><div class="wks">${list.map((w,i)=>`<button data-a="coach.pick" data-i="${i}" ${i===now?'aria-current="true"':''}><span class="grow"><b>${esc(w.name)}</b><br><span class="small muted">${count(w.exercises.length,'exercise')}, ${count(size(w),'set')}${w.turns?'':', set aside'}</span></span>${i===now?'<span class="tag" data-now>Up next</span>':''}</button>`).join('')}</div>
  <p class="small muted" style="margin-top:8px">${turns>1?'Finish one and the next in turn comes up. ':''}Tap a workout to put it up next and edit it below.</p></div>`;
}
function planEnd(ctx){
  const {s,list,now}=all(ctx),w=list[now],many=list.length>1;
  return (many?`<div class="row"><button class="btn turns" data-a="coach.turns" aria-pressed="${w.turns}">Takes turns: ${w.turns?'on':'off'}</button><button class="btn" data-a="coach.drop">Delete workout</button></div>`:'')+
  `<div class="card stack"><div class="row">${ctx.icon('map','l')}<div class="grow"><h2>Build me a plan</h2><p class="small muted">Pick a goal, your days and your kit. ${many?'Your workouts are':'Your own workout is'} kept.</p></div></div>
  <button class="btn" data-a="coach.start">Build a plan</button><button class="btn" data-a="coach.add">Add an empty workout</button>
  <button class="btn turns" data-a="coach.tips" aria-pressed="${s.tips}">Weight tips: ${s.tips?'on':'off'}</button><p class="small muted">Tips say when you look ready for more weight. They never change your numbers unless you tap.</p></div>`;
}
function campStart(ctx){
  const {list,now}=all(ctx);if(list.length<2||ctx.db.active)return '';
  const t=list.filter(w=>w.turns),i=t.indexOf(list[now]);
  return `<div class="row"><span class="grow small muted">${i>=0&&t.length>1?`Workout ${i+1} of ${t.length} in turn`:''}</span><button class="link" data-a="coach.other">Do a different one</button></div>`;
}

/* ---------- building a plan ---------- */
function askPage(ctx){
  const a=C.cleanAnswers(draft?.answers||ctx.store.ans||C.DEFAULTS),{esc}=ctx;
  const btn=(k,v,name,sub,on)=>`<button class="btn" data-a="coach.set" data-k="${k}" data-v="${v}" aria-pressed="${on}">${esc(name)}${sub?`<span>${esc(sub)}</span>`:''}</button>`;
  const box=(t,cls,h,note='')=>`<div class="card" role="group" aria-label="${t}"><h2>${t}</h2>${note?`<p class="small muted">${note}</p>`:''}<div class="picks ${cls}">${h}</div></div>`;
  return `<div class="title">${ctx.icon('map','l')}<h1>Build a plan</h1></div>`+
    box('Your goal','',Object.entries(C.GOALS).map(([k,g])=>btn('goal',k,g.name,g.text,a.goal===k)).join(''))+
    (a.goal==='looks'?box('Add some legs?','',btn('legs','1','Yes','A few sets at the end',a.legs)+btn('legs','0','No thanks','Upper body only',!a.legs)):'')+
    box('Days a week','four',[2,3,4,5].map(n=>btn('days',n,String(n),'',a.days===n)).join(''))+
    box('What you can use','',Object.entries(C.KIT).map(([k,n])=>btn('kit',k,n,'',a.kit.includes(k))).join(''),'Tick all that apply. With none ticked, you get floor exercises.')+
    box('Session length','three',Object.entries(C.TIME).map(([k,n])=>btn('time',k,n,'',a.time===k)).join(''))+
    `<button class="btn go big" data-a="coach.make">Show my plan</button><p class="small muted" style="text-align:center">Nothing is saved until you say so.</p>`;
}
const BAR=18;
function reviewPage(ctx){
  if(!draft?.workouts)return askPage(ctx);
  const {answers:a,workouts:ws,missing}=draft,{esc}=ctx,g=C.GOALS[a.goal],vol=C.weekly(ws),names={...Object.fromEntries(Object.entries(ctx.MUSCLES).map(([k,v])=>[k,v[0]])),other:'Legs and core'};
  let h=`<div class="title">${ctx.icon('map','l')}<h1>Your plan</h1></div><p style="padding:0 4px">${esc(g.name)}, ${a.days} days a week. ${ws.length} workouts that take turns. Change anything here or later.</p>`;
  ws.forEach((w,i)=>{
    h+=`<div class="card"><div class="row" style="margin-bottom:8px"><h2 class="grow">${esc(w.name)}</h2><span class="small muted">about ${C.minutes(w,a.goal)} min</span></div>${w.exercises.map((e,j)=>{const [lo,hi]=C.range(e.reps);
      return `<div class="lift"><div class="row"><h3 class="grow">${esc(e.name)}</h3>${e.mine?'<span class="tag">Yours</span>':''}</div><p class="small muted">For ${C.PART[e.p]}. ${lo} to ${hi} reps.</p>
      <div class="row"><button class="mini" data-a="coach.less" data-i="${i}" data-k="${j}" aria-label="${e.sets>1?'One set fewer of':'Remove'} ${esc(e.name)}">−</button><span class="num">${count(e.sets,'set')}</span><button class="mini" data-a="coach.more" data-i="${i}" data-k="${j}" ${e.sets<6?'':'disabled'} aria-label="One more set of ${esc(e.name)}">+</button><span class="grow"></span><button class="link" data-a="coach.swap" data-i="${i}" data-k="${j}" aria-label="Swap ${esc(e.name)} for another exercise">Swap</button></div></div>`}).join('')}</div>`;
  });
  const low=C.MUSCLES.filter(m=>m!=='other'&&vol[m].sets<10),known=new Set(ws.flatMap(w=>w.exercises).filter(e=>e.mine).map(e=>e.name)).size,total=new Set(ws.flatMap(w=>w.exercises).map(e=>e.name)).size;
  h+=`<div class="card"><h2 style="margin-bottom:10px">Sets a week</h2><div class="vol">${C.MUSCLES.filter(m=>vol[m].sets).map(m=>`<span class="small">${names[m]}</span>${ctx.meter(vol[m].sets,m==='other'?Math.max(BAR,vol[m].sets):BAR,{label:names[m],text:count(vol[m].sets,'set')+' over '+count(vol[m].days,'day'),color:m==='other'?undefined:ctx.MUSCLES[m][1]})}`).join('')}</div></div>`;
  const why=[
    `<b>The split.</b> Each muscle comes round about ${a.goal==='looks'||a.days!==5?'twice':'two or three times'} a week, so it gets work, then rest.`,
    `<b>The amount.</b> Around 10 sets a week per muscle is what current sports science guidance suggests for growth.${low.length?` ${low.map(m=>names[m]).join(' and ')} ${low.length>1?'get':'gets'} fewer here. ${a.time==='long'?'More days':'Longer sessions or more days'} would add some.`:''}`,
    `<b>The reps.</b> ${a.goal==='strong'?'6 to 8 on the main lifts for strength, and more on the smaller ones.':'Moderate reps, a little higher on small muscles because light weights go up in big jumps.'} Stop with one or two reps left in you.`,
    `<b>The rest.</b> ${g.rest} between sets. Your rest timer keeps its own setting.`,
    `<b>Adding weight.</b> When every set reaches the top of its range, the app suggests the next step up. You can ignore it.`,
    known?`<b>The exercises.</b> ${known} of ${total} are ones you already do, so their history carries on.`:'',
    a.goal==='looks'&&!a.legs?`<b>Legs.</b> None, because you picked upper body only. General health advice is to train every major muscle twice a week, so a few sets are worth a thought.`:'',
    missing.includes('bi')?`<b>Biceps.</b> There's no direct biceps work without dumbbells, a barbell or cables. ${a.kit.includes('p')?'Chin ups and pull ups still train them.':''}`:'',
    !a.kit?`<b>Back.</b> Hard to train without equipment. A pull up bar would help most.`:''
  ].filter(Boolean);
  h+=`<div class="card paper"><h2 style="margin-bottom:10px">Why this plan</h2><ul class="why small">${why.map(x=>`<li>${x}</li>`).join('')}</ul></div>`;
  h+=`<p class="note small">This is general guidance, not medical advice. It doesn't know about injuries or health conditions, so check with a doctor or physio if you have one. If something hurts, stop and swap it.</p>`;
  const old=lastBuilt(all(ctx).list).length;
  if(old)h+=`<button class="btn turns" data-a="coach.wipe" aria-pressed="${wipe}">Delete my last built plan (${count(old,'workout')}): ${wipe?'yes':'no'}</button>`;
  return h+`<button class="btn go big" data-a="coach.accept">Use this plan</button><p class="small muted" style="text-align:center">${old&&wipe?'Your other workouts are':'Your current workouts are'} kept, set aside.</p><button class="btn" data-a="coach.again">Change my answers</button>`;
}
/* the workouts from the newest build only */
const lastBuilt=list=>{const n=Math.max(0,...list.map(w=>w.built));return n?list.filter(w=>w.built===n):[]};
function accept(ctx){
  if(busy(ctx)||!draft?.workouts)return;
  const {list}=all(ctx),gone=wipe?lastBuilt(list):[],built=Date.now(),old=list.filter(w=>!gone.includes(w)).map(w=>({...w,turns:false})),names=new Set(old.map(w=>w.name.toLowerCase())),ids=new Map();
  if(old.length+draft.workouts.length>MAX)return ctx.toast(`That makes more than ${MAX} workouts. Delete some first.`);
  const fresh=draft.workouts.map(w=>{let name=w.name;for(let n=2;names.has(name.toLowerCase());n++)name=w.name+' '+n;names.add(name.toLowerCase());
    return {name,turns:true,built,exercises:w.exercises.map(e=>{const k=e.name.toLowerCase();if(!ids.has(k))ids.set(k,e.id||uid());return {...e,id:ids.get(k)}})}});
  if(undoable(ctx,'Your plan is ready.',()=>commit(ctx,[...fresh,...old],0,{ans:draft.answers}))){draft=null;wipe=false;const t=document.querySelector('#toast'),on=t.className;ctx.go('plan');t.className=on+' nav'}
}
const redo=(ctx,f)=>{const w=draft?.workouts;if(w){f(w);ctx.render()}};

/* ---------- weight tips ---------- */
function sessions(db,e,not){
  const out=[];
  for(let i=db.workouts.length-1;i>=0&&out.length<2;i--){const w=db.workouts[i];if(w.id===not)continue;const x=w.exercises.find(x=>x.id===e.id&&x.load===e.load),sets=x?.sets.filter(s=>!s.warm&&s.r>0);if(sets?.length)out.push({sets,t:w.start})}
  return out;
}
/* its entry in the workout called `name`, or else in the one up next, or any */
const planned=(list,id,name)=>{const rank=w=>(w.name===name?2:0)+(w.now?1:0);for(const w of [...list].sort((a,b)=>rank(b)-rank(a))){const e=w.exercises.find(e=>e.id===id);if(e)return {e,built:w.built}}return null};
const shown=(e,w)=>e.load==='body'?(w?'+'+kg(w)+' kg':'bodyweight'):kg(w)+' kg'+(e.load==='hand'?' each':'');
function tipFor(ctx,e,name,now=Date.now()){
  const {s,list}=all(ctx);if(!s.tips)return null;const p=planned(list,e.id,name);if(!p)return null;
  const x={...e,sets:p.e.sets,reps:p.e.reps},ss=sessions(ctx.db,e);
  /* fewer reps may have been the target in another workout, so don't call them too few */
  const nudge=!!p.built&&!list.some(w=>w.exercises.some(o=>o.id===e.id&&o.reps<x.reps));
  return {x,built:p.built,first:!ss.length,last:ss[0],tip:C.advise(x,ss,now,nudge)};
}
const open=e=>e.sets.filter(s=>!s.t&&!s.warm);
const inUse=(e,t)=>{const o=open(e);return o.length>0&&o.every(s=>s.w===t.w)};
function hint(ctx,e){
  const t=tipFor(ctx,e);if(!t)return '';const [lo,hi]=C.range(t.x.reps),i=ctx.db.active.exercises.indexOf(e),box=(txt,btn='')=>`<div class="tip"><span class="grow">${txt}</span>${btn}</div>`;
  if(!t.tip){
    if(!t.built)return '';
    if(t.first)return box(e.load==='body'?`First time: do ${lo} to ${hi} reps, stopping with one or two left.`:`First time: pick a weight you could lift about ${t.x.reps+2} times, then do ${t.x.reps}.`);
    return box(`Aim for ${lo} to ${hi} reps. When every set gets ${hi}, add weight.`);
  }
  if(t.tip.kind==='reps')return box(ctx.esc(t.tip.why));
  const o=open(e),used=inUse(e,t.tip),b=used?`Go back to last time's`:`Use ${shown(e,t.tip.w)}`;
  return box(used?`${shown(e,t.tip.w)} is set for today. Aim for ${lo} to ${hi} reps.`:ctx.esc(t.tip.why),o.length?`<button class="btn" data-a="coach.use" data-i="${i}">${b}</button>`:'');
}
function nextTime(ctx,w){
  const ups=w.exercises.map(e=>[e,tipFor(ctx,e,w.name)?.tip]).filter(([,t])=>t?.kind==='up');if(!ups.length)return '';
  return `<div class="card"><h2 style="margin-bottom:8px">Ready for more weight</h2>${ups.map(([e,t])=>`<div class="row"><span class="grow">${ctx.esc(e.name)}</span><span class="num">${shown(e,t.w)}</span></div>`).join('')}<p class="small muted" style="margin-top:8px">Every set reached the top of its range. The tip will be there next time, and it's up to you.</p></div>`;
}

PQ.add({
  id:'coach',clean,
  slots:{planTop,plan:planEnd,start:campStart,hint,done:ctx=>{const w=ctx.db.workouts.find(w=>w.id===ui.open);return w&&w===ctx.db.workouts[ctx.db.workouts.length-1]?nextTime(ctx,w):''}},
  pages:{ask:askPage,review:reviewPage},
  finished(ctx){
    const {list,now}=all(ctx);if(!list[now].turns)return;
    for(let k=1;k<list.length;k++){const i=(now+k)%list.length;if(list[i].turns&&list[i].exercises.length)return commit(ctx,list,i)}
  },
  /* one lift, one name and one history, whichever workouts it is in */
  edited(ctx,e){
    const s=clean(ctx.store),{name,muscle,load,step}=e;let n=0;
    for(const w of s.others)for(const x of w.exercises)if(x.id===e.id){Object.assign(x,{name,muscle,load,step});n++}
    if(n)ctx.save(s);
  },
  acts:{
    pick:(d,ctx)=>choose(ctx,+d.i),
    other(d,ctx){const {list,now}=all(ctx);
      ctx.sheet(`<h2>Pick a workout</h2>${list.map((w,i)=>`<button class="btn ${i===now?'go':''}" data-m="${i}">${ctx.esc(w.name)}</button>`).join('')}<button class="link" data-m="no">Cancel</button>`,m=>{ctx.closeSheet();if(m!=='no')choose(ctx,+m)})},
    turns(d,ctx){if(busy(ctx))return;const {list,now}=all(ctx);list[now].turns=!list[now].turns;if(commit(ctx,list,now))ctx.render()},
    drop(d,ctx){if(busy(ctx))return;const {list,now}=all(ctx),w=list[now];if(list.length<2)return;
      const next=[1,2].flatMap(p=>list.map((_,k)=>(now+k)%list.length).slice(1).filter(i=>p===2||list[i].turns))[0],rest=list.filter((_,i)=>i!==now);
      undoable(ctx,w.name+' deleted.',()=>commit(ctx,rest,rest.indexOf(list[next])))},
    add(d,ctx){if(busy(ctx))return;const {list}=all(ctx);if(list.length>=MAX)return ctx.toast(`${MAX} workouts is the limit. Delete one first.`);
      ctx.sheet(`<h2>Add a workout</h2><div class="form"><label for="cn">Name</label><input id="cn" maxlength="40" placeholder="e.g. Back day" autocomplete="off"></div><button class="btn go" data-m="yes">Add</button><button class="btn" data-m="no">Cancel</button>`,m=>{
        const name=document.querySelector('#cn').value.trim();ctx.closeSheet();if(m!=='yes')return;
        list.push({name:name||'Workout '+(list.length+1),turns:list.filter(w=>w.turns).length>1,built:0,exercises:[]});
        if(commit(ctx,list,list.length-1)){ctx.go('plan');ctx.toast('Now add its exercises.')}});
      document.querySelector('#cn').focus()},
    tips(d,ctx){const s=clean(ctx.store);s.tips=!s.tips;ctx.save(s);ctx.render()},
    start(d,ctx){if(busy(ctx))return;draft=null;wipe=false;ctx.page('coach.ask')},
    set(d,ctx){
      const a=C.cleanAnswers(draft?.answers||ctx.store.ans||C.DEFAULTS),v=d.v;
      if(d.k==='kit')a.kit=a.kit.includes(v)?a.kit.replace(v,''):a.kit+v;else a[d.k]=d.k==='days'?+v:d.k==='legs'?v==='1':v;
      draft={answers:C.cleanAnswers(a)};ctx.render()},
    make(d,ctx){draft=C.build(draft?.answers||ctx.store.ans||C.DEFAULTS,mine(ctx));ctx.page('coach.review')},
    again(d,ctx){draft={answers:draft.answers};ctx.page('coach.ask')},
    wipe(d,ctx){wipe=!wipe;ctx.render()},
    swap:(d,ctx)=>redo(ctx,w=>{const x=C.swap(w[d.i],+d.k,draft.answers,mine(ctx));x?w[d.i].exercises[d.k]=x:ctx.toast('Nothing else fits your kit.')}),
    more:(d,ctx)=>redo(ctx,w=>{const e=w[d.i].exercises[d.k];e.sets=Math.min(6,e.sets+1)}),
    less:(d,ctx)=>redo(ctx,w=>{const x=w[d.i].exercises,e=x[d.k];if(e.sets>1)return e.sets--;if(x.length===1)return ctx.toast('A workout needs at least one exercise.');x.splice(d.k,1)}),
    accept:(d,ctx)=>accept(ctx),
    use(d,ctx){
      const e=ctx.db.active?.exercises[d.i],t=e&&tipFor(ctx,e);if(!t?.tip||t.tip.kind==='reps')return;
      const back=inUse(e,t.tip),work=e.sets.filter(s=>!s.warm),last=t.last.sets;
      work.forEach((s,i)=>{if(s.t)return;const l=last[i]||last[last.length-1];s.w=back?l.w:t.tip.w;s.r=back?l.r:t.tip.reps;delete s.auto});
      ctx.save(ctx.store);ctx.render()}
  }
});
}
