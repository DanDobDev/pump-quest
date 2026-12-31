/* Pump Quest game rules.
   Nothing here is stored. Every level, badge and boss is worked out by replaying the finished workouts,
   so deleting a workout, undoing a tick or restoring a backup always gives the right answer.
   Changing a number below changes past rewards too. Only ever add to the END of LOOT, and keep ids fixed. */
(function(root){
'use strict';

/* ---------- the numbers ---------- */
const SKILLS=['shoulders','chest','back','arms'];
const SET_XP={shoulders:15,chest:10,back:10,arms:8,other:10}; /* evens out a plan with few shoulder sets and many arm sets */
const DAY_SETS=12;      /* sets per muscle per day that earn XP */
const WEEK_DAYS=4;      /* training days per week that earn set XP */
const BEST_XP=30, BEAT_XP=5, REST_XP=10;
const GOAL=3;           /* workout days per week */
const BEST_REPS=6, BEST_FROM=Date.UTC(2027,0,1); /* from this date a best needs 6 reps, so a heavy single never pays; earlier rewards stay as they were */
const HIT=10, WEAK=5, CRIT=10, FOE_WORKOUTS=2.6, FOE_DAY=.45;
const BODY=75;          /* stand-in for bodyweight, so pull ups can be compared with weighted pull ups */
const table={}; /* worked out once: every replay asks for these thousands of times */
const xpAt=(l,scale)=>(table[scale]||=Array.from({length:101},(_,i)=>i?Math.round(26*scale*Math.pow(i-1,1.6)):0))[l];

const NAMES={shoulders:'Shoulders',chest:'Chest',back:'Back',arms:'Arms',other:'Other'};
const RANKS=[[1,'Sofa Squire'],[3,'Keeper of the Induction Leaflet'],[6,'Lifter of Light Things'],[10,'Apprentice of the Rack'],[15,'Plate Pilgrim'],[20,'Journeyman of Iron'],[30,'Knight of the Third Set'],[40,'Warden of the Weights'],[50,'Baron of the Barbell'],[65,'Champion of the Long Rest'],[80,'High Lord of Iron'],[99,'Legend, Apparently']];
const FOES=[
  ['hogger','The Bench Hogger','Just four more sets, mate. Then my other four.','bench'],
  ['sircurls','Sir Curls-in-the-Rack','This rack is for biceps. It is written nowhere.','helmet'],
  ['unracked','The Unracked Horror','I have never put a plate back. I never shall.','plates'],
  ['tangle','Countess Cable Tangle','Pull me, darling. See which end moves.','rope'],
  ['adviser','The Unsolicited Adviser','Can I just show you something? No? I\'ll begin.','scroll'],
  ['mirror','Mirror Wraith','You\'re in my light. I\'ve been in it since nine.','mirror'],
  ['damp','The Damp Bench','I was wiped down once. It didn\'t take.','drop'],
  ['snooze','Lord Snooze, Duke of Duvet','Five more minutes. I have said this for years.','moon'],
  ['plateau','The Plateau','I am flat, patient and extremely wide.','mountain'],
  ['gravity','Gravity, Undefeated','Everyone puts it down eventually. Take your time.','orb']
].map(([id,name,line,icon])=>({id,name,line,icon}));
const LOOT=[
  ['sock','Odd Sock of Beginnings','feet','Its partner is on a quest of its own.'],
  ['tshirt','Faded Freebie T-Shirt','body','Commemorates a fun run nobody recalls.'],
  ['bottle','Lukewarm Water Bottle','held','Contains water and a hint of last Tuesday.'],
  ['bobble','Hair Bobble of Holding','head','Found on the floor. Best not to ask.'],
  ['string','String Belt','waist','Technically a belt. Legally, string.'],
  ['bag','Bag for Life','back','Which life is not specified.'],
  ['gloves','Mismatched Gloves','hands','Two lefts. You make it work.'],
  ['token','Expired Locker Token','relic','Opens nothing. Jingles nicely.'],
  ['plimsolls','Sensible Plimsolls','feet','Smell faintly of school halls.'],
  ['sweatband','Sweatband of Mild Intent','head','Absorbs sweat and some doubt.'],
  ['hoodie','Hoodie of Warming Up','body','Hood up: mysterious. Hood down: warm.'],
  ['mitts','Chalky Mitts','hands','Leaves evidence on every door handle.'],
  ['shaker','Shaker of Rattling','held','Announces you from two rooms away.'],
  ['towel','Towel of Courtesy','back','Wipes benches. Earns silent nods.'],
  ['belt','Belt of Adequate Support','waist','Always there for you, within reason.'],
  ['flats','Flat Shoes of Standing','feet','Excellent at the floor.'],
  ['card','Laminated Gym Card','relic','The photo is from a braver haircut.'],
  ['headphones','Headphones of Polite Refusal','head','Nothing is playing. Nobody must know.'],
  ['tabard','Tabard of the Third Set','body','Worn by those who didn\'t stop at two.'],
  ['gauntlets','Gauntlets of Firm Handshake','hands','Job interviews now go differently.'],
  ['clips','Collar Clips of Certainty','held','A matching pair. Scholars wept.'],
  ['cloak','Cloak of the Early Slot','back','Woven at dawn by someone yawning.'],
  ['boots','Boots of Purposeful Striding','feet','Look busy in any corridor.'],
  ['girdle','Girdle of the Steady Brace','waist','Breathe in, hold, look important.'],
  ['biscuit','Everlasting Biscuit','relic','Dunked a thousand times. Still firm.'],
  ['helm','Helm of Selective Hearing','head','Blocks all sentences starting "Actually".'],
  ['cuirass','Cuirass of Clean Reps','body','Polished by full range of motion.'],
  ['heron','Grips of the Iron Heron','hands','The heron was consulted throughout.'],
  ['mantle','Mantle of Broad Shoulders','back','Please turn sideways for doorways.'],
  ['drowned','Dumbbell of the Drowned King','held','He would not let go. Take note.'],
  ['greaves','Greaves of the Unskipped Day','feet','Rarer than dragons, say the bards.'],
  ['sash','Sash of the Ninth Plate','waist','Eight plates came back. One became silk.'],
  ['crown','Crown of the Quiet Gym','head','Grants one empty rack at half past five.'],
  ['kettle','Kettle of Eternal Recovery','relic','Always just boiled. Rest is sacred.'],
  ['aegis','Aegis of the Final Rep','body','Forged in the pause before "one more".'],
  ['hum','The Barbell That Hums','held','It knows your name. It approves.']
].map(([id,name,slot,text],i)=>({id,name,slot,rarity:i<9?'common':i<18?'uncommon':i<26?'rare':i<32?'epic':'legendary',text}));
const PLACES=[[0,'The Couch of Origin','Soft, warm and suspiciously hard to leave.'],[1,'Hallway of Excuses','Your shoes are here. So is the rain.'],[3,'Car Park of Resolve','You\'ve driven here now. Might as well.'],[6,'Turnstile Gate','It beeps. You are judged worthy.'],[12,'Dumbbell Downs','Rolling hills. Mind the ones that roll.'],[20,'Cable Marsh','Everything is attached to something else.'],[32,'The Great Plateau','Nice views, little change. Keep walking.'],[50,'Forest of Mirrors','You again. Looking determined.'],[75,'Ironspine Ridge','Thin air, thick bars, decent sandwiches.'],[110,'Summit of Pump','You can see the couch from here. Wave.']];
/* id, name, what to do, icon, target, progress so far */
const BADGES=[
  ['first','First Clank','Finish your first workout','dumbbell',1,g=>g.count],
  ['hattrick','Hat-Trick','Train on 3 days in one week','flame',GOAL,g=>g.maxDays],
  ['month','Month of Sundays','Hit your weekly goal 4 weeks running','flame',4,g=>g.maxStreak],
  ['fixture','Fixture and Fitting','Hit your weekly goal 10 weeks running','flame',10,g=>g.maxStreak],
  ['highscore','New High Score','Set your first personal best','star',1,g=>g.pbs],
  ['purple','Purple Patch','Set 3 personal bests in one workout','star',3,g=>g.maxPbs],
  ['fifty','Moving the Goalposts','Set 50 personal bests','star',50,g=>g.pbs],
  ['quarter','Quarter Century','Finish 25 workouts','shield',25,g=>g.count],
  ['ton','Ton Up','Finish 100 workouts','shield',100,g=>g.count],
  ['stare','Thousand Set Stare','Complete 1,000 working sets','eye',1000,g=>g.sets],
  ['shoulders','Boulder Holder','Complete 100 shoulder sets','boulder',100,g=>g.muscle.shoulders],
  ['chest','Chest of Drawers','Complete 100 chest sets','chest',100,g=>g.muscle.chest],
  ['back','Back Catalogue','Complete 100 back sets','book',100,g=>g.muscle.back],
  ['arms','Arms Dealer','Complete 100 arm sets','sword',100,g=>g.muscle.arms],
  ['rest','Rest Is a Skill','Train 3 days in a week with a day off between each','campfire',GOAL,g=>g.maxSpaced],
  ['comeback','The Comeback','Return after 14 days or more away','door',1,g=>g.comeback],
  ['new','Try Something New','Try 15 different exercises','map',15,g=>g.seen.size],
  ['habit','Creature of Habit','Do the same exercise in 20 workouts','anvil',20,g=>g.maxSeen],
  ['slayer','Giant Slayer','Beat your first weekly boss','skull',1,g=>g.kills],
  ['regulars','Barred the Regulars','Beat all 10 weekly bosses','crown',FOES.length,g=>g.kills]
];
/* One quest from each row per week. w = everything logged that week. */
const QUESTS=[[
  ['fires','Train on 3 days with a day off between each',3,w=>w.spaced],
  ['party','Train all four muscles on 3 days',3,w=>[...w.days.values()].filter(d=>SKILLS.every(m=>d.sets[m])).length],
  ['warm','Log a warm-up set in 2 workouts',2,w=>w.warm]
],[
  ['boulder','Complete 15 shoulder sets',15,w=>w.sets.shoulders],
  ['doorway','Complete 18 back sets',18,w=>w.sets.back],
  ['sweet','Complete 60 sets of 6 to 15 reps',60,w=>w.sweet],
  ['buttons','Complete 18 chest sets',18,w=>w.sets.chest],
  ['sleeves','Complete 24 arm sets',24,w=>w.sets.arms]
],[
  ['more','Beat last time on 3 exercises',3,w=>w.beat.size],
  ['steady','On 3 exercises, do 3 sets at one weight, within 2 reps',3,w=>w.steady.size],
  ['step','Add weight to 1 exercise and still get 6 reps',1,w=>w.step.size]
]];

/* ---------- helpers ---------- */
const kg=n=>String(+(+n).toFixed(2));
const dayOf=t=>{const d=new Date(t);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
/* the day a workout was done where it was done; older workouts use the phone's own clock */
const dayIn=w=>w.day??dayOf(w.start);
const weekOf=d=>Math.floor((d+3)/7); /* weeks start on Monday */
const blank=()=>({shoulders:0,chest:0,back:0,arms:0,other:0});
const muscleOf=e=>Object.prototype.hasOwnProperty.call(SET_XP,e.muscle)?e.muscle:'other';
const strength=(load,w,r)=>((w||0)+(load==='body'?BODY:0))*(1+Math.min(r||0,12)/30);
const better=(a,b)=>a.s>b.s+1e-9||(a.w>=b.w&&a.r>b.r); /* past 12 reps, only more reps at the same weight counts */
const setText=(load,s)=>(load==='body'?(s.w?'+'+kg(s.w)+' kg':'Bodyweight'):kg(s.w)+' kg'+(load==='hand'?' each':''))+' × '+s.r;
const median=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[Math.floor((b.length-1)/2)]:0};
function level(xp,scale=1){
  let l=1;while(l<99&&xp>=xpAt(l+1,scale))l++;
  const from=xpAt(l,scale),need=l<99?xpAt(l+1,scale)-from:0;
  return {level:l,xp,into:l<99?xp-from:0,need,pct:need?(xp-from)/need:1};
}
const HERO=4;
const rankOf=l=>RANKS.filter(r=>r[0]<=l).pop()[1];

/* ---------- replay every workout ---------- */
function newWeek(no,g){
  const max=Math.round(FOE_WORKOUTS*Math.max(12,median(g.sizes.slice(-8))||36))*HIT;
  return {no,days:new Map(),spaced:0,lastSpaced:-9,warm:0,sets:blank(),sweet:0,beat:new Set(),steady:new Set(),step:new Set(),
    foe:{...FOES[g.kills%FOES.length],weak:SKILLS[((no%4)+4)%4],hp:max,max,beaten:false,lap:Math.floor(g.kills/FOES.length)},
    quests:QUESTS.map((row,i)=>row[(((no+i)%row.length)+row.length)%row.length]),questDone:new Set()};
}
/* Close the current week, and any empty ones, up to week `no` */
function roll(g,no){
  if(!g.week){g.week=newWeek(no,g);return}
  while(g.week.no<no){
    if(g.week.days.size<GOAL){
      if(g.streak&&g.shields)g.shields--; /* one missed week is forgiven */
      else{g.streak=0;g.run=0;if(no-g.week.no>1)g.shields=Math.max(g.shields,1)}
    }
    if(!g.streak){g.shields=Math.max(g.shields,1);g.week=newWeek(no,g);return} /* nothing left to lose, skip ahead */
    g.week=newWeek(g.week.no+1,g);
  }
}
function replay(workouts,now,today){
  const g={xp:0,skills:{shoulders:0,chest:0,back:0,arms:0},count:0,sets:0,muscle:blank(),pbs:0,maxPbs:0,maxDays:0,maxSpaced:0,streak:0,run:0,maxStreak:0,
    shields:1,kills:0,comeback:0,seen:new Map(),maxSeen:0,sizes:[],lifts:new Map(),badges:{},loot:[],beaten:[],lastDay:null,week:null,rec:new Map()};
  for(const w of [...workouts].sort((a,b)=>a.start-b.start))one(g,w);
  if(now!=null){const no=weekOf(today??dayOf(now));if(!g.week||g.week.no<no)roll(g,no)}
  return g;
}
function one(g,w){
  const at=w.end||w.start,day=dayIn(w);roll(g,weekOf(day));
  const wk=g.week,exs=w.exercises.map(e=>({e,m:muscleOf(e),work:e.sets.filter(s=>s.t&&!s.warm&&s.r>0)}));
  const n=exs.reduce((k,x)=>k+x.work.length,0);
  const rec={id:w.id,xp:blank(),levels:{},pbs:[],badges:[],loot:[],quests:[],rested:false,capped:false};
  SKILLS.forEach(m=>rec.levels[m]={from:level(g.skills[m]).level});rec.heroFrom=level(g.xp,HERO).level;
  rec.foe={id:wk.foe.id,name:wk.foe.name,before:wk.foe.hp,max:wk.foe.max,crits:0};
  g.rec.set(w.id,rec);
  if(w.exercises.some(e=>e.sets.some(s=>s.t&&s.warm)))wk.warm++;
  if(n){
    const fresh=!wk.days.has(day);
    if(fresh){
      wk.days.set(day,{sets:blank(),damage:0});g.maxDays=Math.max(g.maxDays,wk.days.size);
      if(day-wk.lastSpaced>1){wk.spaced++;wk.lastSpaced=day}
      g.maxSpaced=Math.max(g.maxSpaced,wk.spaced);
      if(wk.days.size===GOAL){g.streak++;g.run++;g.maxStreak=Math.max(g.maxStreak,g.streak);if(g.run%6===0)g.shields=Math.min(2,g.shields+1);rec.goal=true}
      if(g.lastDay!=null&&day-g.lastDay>=14)g.comeback=1;
      rec.rested=g.lastDay!=null&&day-g.lastDay>1;
    }
    const today=wk.days.get(day),paid=[...wk.days.keys()].indexOf(day)<WEEK_DAYS;rec.capped=!paid;
    if(rec.rested&&paid)new Set(exs.filter(x=>x.work.length).map(x=>x.m)).forEach(m=>rec.xp[m]+=REST_XP);
    let damage=0;
    for(const {e,m,work} of exs){
      if(!work.length)continue;
      for(const s of work){
        if(paid&&today.sets[m]<DAY_SETS)rec.xp[m]+=SET_XP[m];
        today.sets[m]++;wk.sets[m]++;g.muscle[m]++;g.sets++;if(s.r>=6&&s.r<=15)wk.sweet++;
        damage+=HIT+(m===wk.foe.weak?WEAK:0);
      }
      if(work.length>=3&&work.every(s=>s.w===work[0].w)&&Math.max(...work.map(s=>s.r))-Math.min(...work.map(s=>s.r))<=2)wk.steady.add(e.id);
      g.seen.set(e.id,(g.seen.get(e.id)||0)+1);g.maxSeen=Math.max(g.maxSeen,g.seen.get(e.id));
      const got=lift(g,e,m,work,at,w.start>=BEST_FROM);
      if(got.beat)wk.beat.add(e.id);
      if(got.step)wk.step.add(e.id);
      if(got.pb){rec.xp[m]+=BEST_XP;rec.pbs.push(got.pb);g.pbs++;rec.foe.crits++;damage+=CRIT}
      else if(got.beat&&paid)rec.xp[m]+=BEAT_XP;
    }
    g.maxPbs=Math.max(g.maxPbs,rec.pbs.length);
    const f=wk.foe,room=Math.ceil(f.max*FOE_DAY)-today.damage,hit=Math.min(damage,room,f.hp);
    today.damage+=hit;f.hp-=hit;rec.foe.guard=f.hp>0&&hit===room;
    if(!f.hp&&!f.beaten){f.beaten=true;g.kills++;rec.foe.beaten=true;g.beaten.push({id:f.id,name:f.name,line:f.line,icon:f.icon,t:at,sets:n})}
    g.count++;g.lastDay=day;g.sizes.push(n);
  }
  rec.foe.hp=wk.foe.hp;rec.foe.damage=rec.foe.before-wk.foe.hp;
  let sum=0;for(const m in rec.xp){sum+=rec.xp[m];if(m!=='other')g.skills[m]+=rec.xp[m]}
  g.xp+=sum;rec.total=sum;
  SKILLS.forEach(m=>rec.levels[m].to=level(g.skills[m]).level);rec.heroTo=level(g.xp,HERO).level;
  for(const q of wk.quests)if(!wk.questDone.has(q[0])&&q[3](wk)>=q[2]){wk.questDone.add(q[0]);rec.quests.push({id:q[0],text:q[1]})}
  /* finds: the first 3 workouts, then every other one, plus one for a beaten boss and one for a full quest log */
  let finds=n&&(g.count<=3||g.count%2)?1:0;
  if(rec.foe.beaten)finds++;
  if(rec.quests.length&&wk.questDone.size===wk.quests.length)finds++;
  while(finds-->0&&g.loot.length<LOOT.length){const i=g.loot.length;g.loot.push(at);rec.loot.push({...LOOT[i],got:at})}
  for(const b of BADGES)if(!g.badges[b[0]]&&b[5](g)>=b[4]){g.badges[b[0]]=at;rec.badges.push({id:b[0],name:b[1],desc:b[2],icon:b[3],got:at})}
}
/* Compare one exercise with its own past. Changing what the weight means starts a new record. */
function lift(g,e,m,work,at,strict){
  const key=e.id+'|'+e.load,old=g.lifts.get(key);
  /* pull ups with nothing added count at any reps: nobody can choose to make those lighter */
  const fair=strict?work.filter(s=>s.r>=BEST_REPS||(e.load==='body'&&!s.w)):work;
  const top=fair.map(s=>({w:s.w||0,r:s.r,s:strength(e.load,s.w,s.r)})).reduce((a,b)=>!a||better(b,a)?b:a,null);
  const mark=top&&{name:e.name,muscle:m,load:e.load,w:top.w,r:top.r,s:top.s,t:at};
  if(!old){g.lifts.set(key,{first:mark,pbs:0,best:mark,last:work,odd:null,low:0});return {}}
  const pairs=work.map((s,i)=>[s,old.last[i]]).filter(p=>p[1]),out={};
  const heaviest=Math.max(...old.last.map(s=>s.w||0));
  out.beat=pairs.some(([s,l])=>(s.w>l.w&&s.r>=l.r)||(s.w===l.w&&s.r>l.r));
  out.step=work.some(s=>s.w>heaviest&&s.r>=6);
  old.last=work;
  /* Every set counts as evidence that the old best was real, heavy low-rep ones too */
  const near=Math.max(...work.map(s=>strength(e.load,s.w,s.r)));
  if(old.best&&near<=old.best.s*2&&near>=old.best.s*.9)old.sure=true;
  if(old.best&&near>=old.best.s*.5)old.low=0;
  if(!top)return out;
  if(!old.best){old.first=old.best=mark;return out}
  old.best.name=e.name;
  /* A record that nothing comes near twice running was a typing slip, so start again.
     Not if a second workout had already come close to it: then it was real, and these are just light days. */
  if(near<old.best.s*.5&&top.s<old.best.s*.5&&++old.low>=2&&!old.sure){old.best=old.first=mark;old.pbs=0;old.low=0;old.odd=null;return out}
  if(top.s<old.best.s*.5)return out;
  if(!better(top,old.best)){old.odd=null;return out}
  /* Double your best in one go is probably a slip too: wait for a second workout to back it up */
  if(old.best.s>0&&top.s>old.best.s*2&&!(old.odd&&top.s>=old.odd*.8)){old.odd=top.s;return out}
  old.odd=null;
  if(top.s>0)out.pb={id:key,name:e.name,skill:m,load:e.load,w:top.w,r:top.r,t:at,was:setText(e.load,old.best),text:e.name+': '+setText(e.load,top)};
  old.pbs++;old.sure=!!old.sure&&top.s<=old.best.s*1.1;old.best=mark;return out;
}

/* ---------- what the screens ask for ---------- */
const list=(db,live)=>live&&db.active?[...db.workouts,db.active]:db.workouts;
function streakOf(g){
  const met=g.week.days.size>=GOAL;
  return {weeks:g.streak,done:g.week.days.size,goal:GOAL,met,best:g.maxStreak,shields:g.shields};
}
function state(db,now=Date.now(),opt={}){
  const g=replay(list(db,opt.live),now),hero=level(g.xp,HERO),skills={};
  SKILLS.forEach(m=>skills[m]={name:NAMES[m],...level(g.skills[m])});
  return {...hero,rank:rankOf(hero.level),streak:streakOf(g),skills,workouts:g.count,bossesBeaten:g.kills,
    bests:[...g.lifts.values()].filter(l=>l.best).map(l=>({name:l.best.name,muscle:l.best.muscle,load:l.best.load,w:l.best.w,r:l.best.r,t:l.best.t,text:setText(l.best.load,l.best)})),
    badges:BADGES.map(([id,name,desc,icon,of,fn])=>({id,name,desc,icon,got:g.badges[id]||null,progress:{n:Math.min(of,fn(g)),of}}))};
}
/* asked about the workout in progress, "today" is the day it was started */
const dayAt=(db,now)=>db.active&&now===db.active.start?dayIn(db.active):undefined;
function foe(db,now=Date.now()){
  const g=replay(list(db,true),now,dayAt(db,now)),w=g.week,f=w.foe,today=w.days.get(db.active?dayIn(db.active):dayOf(now));
  const guard=!f.beaten&&!!today&&today.damage>=Math.ceil(f.max*FOE_DAY);
  return {...f,guard,text:f.beaten?'Beaten. A new boss arrives on Monday.':guard?'Out of reach for today. Rest, then come back.':`${NAMES[f.weak].replace(/s$/,'')} exercises hit it hardest. It takes at least three separate days to beat.`};
}
const quests=(db,now=Date.now())=>{const w=replay(list(db,true),now,dayAt(db,now)).week;return w.quests.map(([id,text,of,fn])=>{const n=Math.min(of,fn(w));return {id,text,n,of,done:n>=of}})};
const loot=db=>{const g=replay(db.workouts);return LOOT.map((l,i)=>({...l,got:g.loot[i]||null}))};
function map(db){
  const n=replay(db.workouts).count,places=PLACES.map(([at,name,line])=>({at,name,line,reached:n>=at}));
  const here=places.filter(p=>p.reached).length-1,next=places[here+1]||null;
  return {places,here,next,n,of:next?next.at:n};
}
/* What there is to remember: each foe once, with how often it fell, and every lift that has been improved */
function trophies(db){
  const g=replay(db.workouts),foes=new Map();
  for(const b of g.beaten){const f=foes.get(b.id);if(f)f.times++;else foes.set(b.id,{...b,times:1})}
  return {count:g.count,foes:[...foes.values()],
    bests:[...g.lifts].filter(([,l])=>l.pbs).map(([id,l])=>({id,name:l.best.name,muscle:l.best.muscle,t:l.best.t,pbs:l.pbs,text:setText(l.best.load,l.best),first:setText(l.first.load,l.first)}))};
}
/* Rewards for one set just ticked: replay with it and without it, and compare. */
function setReward(db,ei,si){
  const none={xp:0,skill:null,pb:null,levelUp:null,foe:null,ghost:null};
  const a=db.active,e=a&&a.exercises[ei],s=e&&e.sets[si];if(!s||!s.t||s.warm)return none;
  const without={...a,exercises:a.exercises.map((x,i)=>i===ei?{...x,sets:x.sets.filter((_,j)=>j!==si)}:x)};
  const g1=replay([...db.workouts,a]),r1=g1.rec.get(a.id),r0=replay([...db.workouts,without]).rec.get(a.id);
  const m=muscleOf(e),pb=r1.pbs.length>r0.pbs.length?r1.pbs.find(p=>!r0.pbs.some(q=>q.id===p.id)):null;
  /* a level that only moved because of this set */
  const up=m!=='other'&&r1.levels[m].to>r0.levels[m].to?{skill:m,from:r0.levels[m].to,to:r1.levels[m].to,text:`${NAMES[m]} level ${r1.levels[m].to}`}:null;
  let ghost=null;const k=e.sets.slice(0,si).filter(x=>!x.warm).length;
  for(let i=db.workouts.length-1;i>=0;i--){
    const o=db.workouts[i].exercises.find(x=>x.id===e.id&&x.load===e.load&&x.sets.some(y=>!y.warm));if(!o)continue;
    const l=o.sets.filter(y=>!y.warm)[k];
    if(l)ghost=(s.w>l.w&&s.r>=l.r)||(s.w===l.w&&s.r>l.r)?'beat':s.w===l.w&&s.r===l.r?'match':'behind';
    break;
  }
  return {xp:Math.max(0,r1.total-r0.total),skill:m,pb:pb?{text:pb.text,was:pb.was}:null,levelUp:up,ghost,
    foe:{name:r1.foe.name,damage:Math.max(0,r1.foe.damage-r0.foe.damage),crit:r1.foe.crits>r0.foe.crits,hp:r1.foe.hp,max:r1.foe.max,beaten:!!r1.foe.beaten&&!r0.foe.beaten,guard:!!r1.foe.guard}};
}
function summary(db,id){
  const g=replay(db.workouts),r=g.rec.get(id);if(!r)return null;
  const lines=[],f=r.foe;
  if(f.beaten)lines.push(`${f.name} is beaten.`);else if(f.damage)lines.push(`${f.name} took ${f.damage} damage. ${f.hp} left.`);
  if(r.goal)lines.push('Weekly goal reached.');
  if(r.rested&&!r.capped)lines.push('Rested bonus: a day off earned you extra XP.');
  if(r.capped)lines.push(`Sets earn XP on ${WEEK_DAYS} days a week. Rest is part of the plan.`);
  return {xp:r.total,skills:SKILLS.filter(m=>r.xp[m]).map(m=>({skill:m,name:NAMES[m],xp:r.xp[m],from:r.levels[m].from,to:r.levels[m].to})),
    levelFrom:r.heroFrom,levelTo:r.heroTo,rank:rankOf(r.heroTo),rankUp:rankOf(r.heroTo)!==rankOf(r.heroFrom),pbs:r.pbs,badges:r.badges,loot:r.loot,quests:r.quests,foe:f,lines};
}
/* Nothing is stored yet. Kept so the app has one place to tidy saved game data if that changes. */
const clean=()=>({});

const api={state,setReward,summary,clean,foe,quests,loot,map,trophies,strength,_replay:replay};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PQGame=api;
})(typeof window!=='undefined'?window:globalThis);
