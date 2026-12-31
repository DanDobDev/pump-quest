/* Reasons to look in on a rest day: the village, the resting-muscles map and the weekly news.
   Nothing is saved. All three are worked out from the workout log, so there is nothing to lose, collect or keep up.
   Rules: no reward for opening the app, no countdowns, nothing breaks after a missed week, and a fourth training day adds nothing.
   The map only counts days since a muscle was trained. It must always say so, and never tell anyone to train.
   Only ever add to the END of PIECES, or buildings already repaired would swap places. */
(function(root){
'use strict';
const S=()=>root.PQStats||(typeof require!=='undefined'?require('./stats.js'):null);
const G=()=>root.PQGame||(typeof require!=='undefined'?require('./game.js'):null);
const GOAL=3; /* training days that make a full week, as in game.js */

/* id (a picture in village-art.js), name, what the village says about it */
const PIECES=[
  ['well','The well','Water again. The bucket had been in there all along.'],
  ['cottage','A cottage','Mrs Plumb moved in at once, with eleven cushions.'],
  ['bakery','The bakery','The first loaf was a doorstop. It is now the doorstop.'],
  ['path','The cobbled path','People can now trip over in a straight line.'],
  ['tavern','The tavern','Open all hours. The landlord regrets saying that.'],
  ['orchard','The orchard','Apples, mostly. One tree refuses to say.'],
  ['bridge','The bridge','A troll applied. He was told it is residents only.'],
  ['forge','The forge','The smith makes horseshoes, and very heavy scones.'],
  ['farm','The farm','Carrots in rows. The scarecrow has a better hat than anyone.'],
  ['market','The market stall','Three for two on turnips. Nobody wants one.'],
  ['windmill','The windmill','It goes round. The village watched it for a whole day.'],
  ['lanterns','The lanterns','The moths have written to say thank you.'],
  ['cottagetwo','Another cottage','The new neighbour owns a drum. Mrs Plumb owns earplugs.'],
  ['chapel','The chapel','The bell works. It works at six in the morning.'],
  ['ducks','Three ducks','They were not repaired. They simply arrived.'],
  ['stables','The stables','One horse, two stalls. He likes to have options.'],
  ['school','The school','Lessons are long division and safe lifting technique.'],
  ['tower','The watchtower','The lookout has spotted a hill. It was there yesterday.'],
  ['statue','The golden statue','It looks a bit like our hero, if you squint and are polite.'],
  ['bunting','The bunting','Nobody knows what it is for. Nobody will take it down.'],
  ['hall','The village hall','The clock is right twice a day, which beats the old one.']
].map(([id,name,line])=>({id,name,line}));

/* ---------- the village ---------- */
/* Weeks with three training days, oldest first: when the third day came */
function goalWeeks(db,now){
  const s=S();return s.weeks(db,'all',now).map(w=>[...w.days.keys()].sort((a,b)=>a-b)).filter(d=>d.length>=GOAL).map(d=>d[GOAL-1]);
}
function village(db,now=Date.now()){
  const weeks=goalWeeks(db,now);
  return {weeks:weeks.length,built:PIECES.slice(0,weeks.length).map((p,i)=>({...p,day:weeks[i]})),next:PIECES[weeks.length]||null,of:PIECES.length};
}
/* What the newest workout repaired, if anything */
function repaired(db,now=Date.now()){
  const w=db.workouts.reduce((a,b)=>!a||(b.savedAt||b.end)>(a.savedAt||a.end)?b:a,null);if(!w)return null;
  const a=village({...db,workouts:db.workouts.filter(x=>x!==w)},now).weeks,b=village(db,now);
  return b.weeks>a?{piece:b.built[a]||null,weeks:b.weeks}:null;
}

/* ---------- resting muscles ---------- */
const STATES={
  today:['Trained today','#D9543F'],resting:['Trained yesterday','#E09A24'],rested:['Rested','#7FAE4F'],none:['Not trained yet','#7B6F5E']
};
/* Days since each muscle did a working set. The rest day itself isn't over, so yesterday counts as one. */
function muscles(db,now=Date.now()){
  const s=S(),today=s.dayOf(now),last={};
  for(const w of [...s.sane(db,now),...(db.active?[db.active]:[])])for(const e of w.exercises)if(s.working(e).length){const m=s.muscleOf(e);last[m]=Math.max(last[m]??-Infinity,Math.min(today,s.dayFor(w)))}
  return s.MUSCLES.map(m=>{
    const ago=last[m]==null?null:today-last[m],state=ago==null?'none':ago<1?'today':ago<2?'resting':'rested';
    return {muscle:m,ago,state,label:STATES[state][0],text:ago==null?'No sets logged yet':ago<1?'Trained today':ago<2?'Trained yesterday':`Last trained ${ago} days ago`};
  });
}

/* ---------- the weekly news ---------- */
/* Lists are read by week number, so a headline waits its turn. {n} days, {foe}, {pb} exercise, {built}. */
const HEADS={
  full:['Local hero busy again','Gym still standing after another full week','Barbell "tired but happy", say friends','Three visits confirmed. Goose unmoved','Neighbours report purposeful striding','Week goes to plan. Plan surprised','Clanking heard. Village sleeps through it','Dumbbells returned to rack. Crowds weep','Protein sales up. Cow asks for privacy','Man at bus stop "could tell"','Full week logged. Scribe requests new quill'],
  some:['Good work seen, then a nice sit-down','Quality over quantity, says owl','Gym visited. Also the biscuit tin','Village enjoys a well-balanced week','Short week, tall stories','Hero spotted twice, or by two people once','Moderate clanking, with sunny spells','Everything in moderation, even moderation'],
  quiet:['Nothing happened. It was lovely','Village reports excellent naps','Quiet week. Ducks delighted','Local sofa performs well','Peace and quiet found behind the shed','Rest week praised by everyone, chairs included','Sword put down for sharpening','No news today. Paper printed out of habit']
};
const EXTRA=['Weather: some.','Lost: one sock. Found: a different sock.','Turnips remain unpopular.','The lookout saw a cloud shaped like a bigger cloud.','For sale: harp, slightly haunted.','The goose has not commented.','Correction: last week\'s correction was wrong.','The bell will ring early. Again.','Wanted: someone to hold a ladder. Urgent.','The bakery apologises for the pie.','Chess club cancelled. The horse won.'];
const at=(list,n)=>list[((n%list.length)+list.length)%list.length];
/* The news for the week that starts `back` weeks before this one. Null if it was before the first workout. */
function news(db,now=Date.now(),back=1,known){
  const s=S(),weeks=known||s.weeks(db,'all',now),w=weeks[weeks.length-1-back];if(!w)return null;
  const n=w.days.size,kind=n>=GOAL?'full':n?'some':'quiet',sets=[...w.days.values()].reduce((a,b)=>a+b,0);
  return {no:w.no,from:s.monday(w.no),kind,days:n,sets,split:[...s.MUSCLES,...(w.sets.other?['other']:[])].map(m=>[m,w.sets[m]||0]),head:at(HEADS[kind],w.no),extra:at(EXTRA,w.no)};
}
/* The parts that need the game rules replayed, so only for the news page */
function details(db,no,now=Date.now()){
  const s=S(),out={pbs:[],foe:null,built:null};
  const rec=G()._replay(db.workouts).rec;
  for(const w of db.workouts)if(s.weekOf(s.dayFor(w))===no){const r=rec.get(w.id);if(!r)continue;out.pbs.push(...r.pbs.map(p=>p.text));if(r.foe?.beaten)out.foe=r.foe.name}
  out.built=village(db,now).built.find(b=>s.weekOf(b.day)===no)||null;
  return out;
}

const api={PIECES,HEADS,EXTRA,village,repaired,muscles,news,details};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ---------- screens ---------- */
const img=(url,alt)=>url?`<img class="vpic" src="${url}" alt="${alt}">`:'';
const picture=(v,alt='')=>img(root.PQVillageArt?.scene(new Set(v.built.map(b=>b.id)),v.weeks)||'',alt);
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
const date=d=>new Date(d*864e5).toLocaleDateString('en-GB',{day:'numeric',month:'long',timeZone:'UTC'});
const back='data-a="page" data-p="village.';
const swatch=k=>`<i class="vdot" data-s="${k}"></i>`;

function camp(c){
  const db=c.db;if(!db.workouts.length||db.active)return '';
  const now=Date.now(),v=village(db,now),s=S(),wd=(s.dayOf(now)+3)%7,n=wd<2?news(db,now):null; /* on Camp on Monday and Tuesday, then in the village */
  /* one card, however much is going on: the rest waits in the village */
  const say=c.slot('village')?"It's a rest day and the campfire is lit.":n?'In the news: '+n.head+'.':v.next?`${v.built.length} of ${v.of} things repaired.`:'Everything is repaired.';
  return `<div class="card vhome"><button class="vcard" ${back}main">${picture(v)}<h3>The village</h3><span class="small">${c.esc(say)}</span></button><button class="vcard vrest" ${back}rest" aria-label="Resting muscles: days since you trained each one"><span class="small muted">Days since you trained each muscle</span><span class="vrow">${muscles(db,now).map(m=>`<span class="vm">${c.icon(m.muscle)}<span class="small">${swatch(m.state)}${m.state==='today'?'Today':m.ago==null?'Not yet':m.ago===1?'1 day':m.ago+' days'}</span></span>`).join('')}</span></button></div>`;
}
function main(c){
  const db=c.db,v=village(db),last=[...v.built].reverse();
  let h=`<div class="title">${c.icon('camp','l')}<h1>The village</h1></div><div class="card">${picture(v,`The village, with ${v.built.length} of ${v.of} things repaired`)}<p class="small muted" style="margin-top:8px">${v.weeks?`Population ${v.weeks}, not counting ducks.`:'Population: none. Even the ducks have left.'}</p></div>`;
  h+=c.slot('village');
  const paper=news(db);if(paper)h+=`<button class="card paper row vcard" ${back}news">${c.icon('quests','l')}<span class="grow"><span class="small muted">The Village Crier</span><h3>${c.esc(paper.head)}</h3><span class="small">Read last week's news</span></span></button>`;
  h+=`<button class="btn" ${back}rest">Resting muscles</button>`;
  h+=`<div class="card paper stack">${v.next?`<h2>Next: ${c.esc(v.next.name.replace(/^(The|A) /,(m,a)=>a.toLowerCase()+' '))}</h2><p>Each week you train on three days, the villagers repair one thing.</p>`:`<h2>All repaired</h2><p>Every building is back up. Each week you train on three days, one more person moves in.</p>`}<p class="small muted">Weeks off cost nothing. Nothing here ever falls down again, and training more than three days doesn't speed it up.</p></div>`;
  if(last.length)h+=`<div class="card paper"><h2 style="margin-bottom:8px">Repaired so far</h2>${last.map(b=>`<div class="vline"><b>${c.esc(b.name)}</b> <span class="small muted">${date(b.day)}</span><p class="small">${c.esc(b.line)}</p></div>`).join('')}</div>`;
  return h;
}
function rest(c){
  const m=muscles(c.db),col=Object.fromEntries(m.map(x=>[x.muscle,STATES[x.state][1]]));
  return `<div class="title">${c.icon('hero','l')}<h1>Resting muscles</h1></div>
  <div class="card">${img(root.PQVillageArt?.body(col)||'','')}<div class="vkeys small">${['today','resting','rested',...(m.some(x=>x.state==='none')?['none']:[])].map(k=>`<span>${swatch(k)}${STATES[k][0]}</span>`).join('')}</div><p class="small" style="margin-top:8px">A simple guide, not a measurement: it only counts the days since you logged a set for each muscle.</p></div>
  <div class="card paper">${m.map(x=>`<div class="row vline">${c.icon(x.muscle)}<span class="grow"><b>${c.MUSCLES[x.muscle][0]}</b><br><span class="small muted">${x.text}</span></span><span class="num">${swatch(x.state)}${x.state==='resting'?'Resting':x.state==='today'?'Today':x.state==='none'?'':'Rested'}</span></div>`).join('')}</div>
  <div class="card paper stack"><h2>How to read it</h2><p>"Rested" means two days or more have passed. That is a common rule of thumb after hard training, but the real time depends on the workout, your sleep, food and stress. The app can't see any of those, so go by how you feel. If something still hurts, give it longer.</p></div>`;
}
function newsPage(c,arg){
  const db=c.db,now=Date.now(),weeks=S().weeks(db,'all',now),back1=Math.max(1,Math.min(weeks.length-1,parseInt(arg,10)||1)),n=news(db,now,back1,weeks);
  if(!n)return '<p class="card paper">The first edition comes out on the Monday after your first workout.</p>';
  const d=details(db,n.no,now),facts=[];
  if(n.days)facts.push(`Trained on ${plural(n.days,'day')}, ${plural(n.sets,'working set')}.`);
  if(d.pbs.length)facts.push(...d.pbs.slice(0,4).map(t=>'Personal best. '+t+'.'),...(d.pbs.length>4?[`And ${plural(d.pbs.length-4,'more personal best')}.`]:[]));
  if(d.foe)facts.push(d.foe+' was beaten.');
  if(d.built)facts.push(d.built.name+(/^(Three|The lanterns|The stables)/.test(d.built.name)?' have':' has')+(d.built.id==='ducks'?' arrived.':' been repaired.'));
  if(!facts.length)facts.push('The hero rested. Muscle grows while you recover, so it still counts as part of the plan.');
  const nav=(to,t)=>`<button class="link" ${back}news" data-arg="${to}">${t}</button>`;
  return `<div class="card paper stack crier"><h1>The Village Crier</h1><p class="small muted">Week of ${date(n.from)}. Price: one turnip.</p><h2>${c.esc(n.head)}</h2>${facts.map(f=>`<p>${c.esc(f)}</p>`).join('')}
  ${n.sets?`<div><h3 style="margin-bottom:4px">Sets by muscle</h3>${n.split.map(([m,k])=>`<div class="row vsets">${c.icon(m,'s')}<span class="grow">${c.MUSCLES[m][0]}</span><span class="num">${k}</span></div>`).join('')}</div>`:''}<p class="small muted">${c.esc(n.extra)}</p></div>
  <div class="row" style="justify-content:space-between">${back1<weeks.length-1?nav(back1+1,'Older news'):'<span></span>'}${back1>1?nav(back1-1,'Newer news'):''}</div>`;
}
/* The finish screen: only when this workout made it three days */
function done(c){
  const r=repaired(c.db);if(!r)return '';
  return `<div class="card">${picture(village(c.db))}<h2 style="margin-top:10px">${r.piece?c.esc(r.piece.name)+(r.piece.id==='ducks'?' arrived':' repaired'):'Someone new moved in'}</h2><p class="small">${c.esc(r.piece?r.piece.line:'They have brought a kettle and strong views on hedges.')}</p></div>`;
}
root.PQ?.add({id:'village',slots:{camp,done},pages:{main,rest,news:newsPage}});
})(typeof window!=='undefined'?window:globalThis);
