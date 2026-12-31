/* Tavern tales, foes with a grudge, foes that grumble when prodded, and things to poke at camp.
   Nothing is saved: every line is picked from the workout's own date and contents, so a tale reads the same each time.
   Lists are read by day number, so a line can't return until its whole list has been used, or longer.
   No list may be a multiple of 7 long, or every Monday would get the same line.
   Rules for new lines: tease the world, never the lifter. Never mock a light, short or missed workout, never beg for
   one more set, and never praise heavy weight for its own sake. {ex} may be plural ("Pull ups"), so avoid "{ex} was". */
(function(root){
'use strict';

/* ---------- tavern tales ---------- */
const OPEN=[
  'The innkeeper wipes a glass and begins.',
  'It was {when}, and the tavern had run out of the good crisps.',
  'The bard tuned up, gave up, and started anyway.',
  'Nobody asked for this story. Here it is.',
  'A hush fell. Someone had dropped a pie.',
  'They still tell this one by the fire, mostly for warmth.',
  'The old map calls this place "Gym". The old map is right.',
  'It began, as most legends do, with looking for a locker.',
  'Rain lashed the windows. It was not invited.',
  'The rats in the cellar have asked to hear this one.',
  'On {when}, a door creaked open. It needs oil.',
  'The town crier was off sick, so a goose announced it.',
  'Scholars argue over the details. Scholars should get out more.',
  'The innkeeper swears this is true, and he once sold me a haunted spoon.',
  'It is written in the Great Ledger, between two gravy stains.',
  'Three candles were lit. One was a carrot.',
  'The minstrel knows only four chords. All four are in this.',
  'Far away, a wizard felt a disturbance and blamed the soup.',
  'The cook insists on telling this one, and the cook has the ladle.',
  'There was a prophecy, but someone had used it as a coaster.',
  'A traveller asked for directions and got this instead.',
  'The tavern cat stopped washing, which is how you know.',
  'It was a quiet {when}, until the clanking.'
];
const EX=[
  'Our hero turned to {ex} and nodded, as one nods to a worthy goat.',
  'Then came {ex}. A nearby owl took notes.',
  'A song about {ex} was requested. It does not rhyme.',
  'For {ex}, the crowd stood up. They were already standing.',
  'Local monks now meditate on {ex}. Quietly, near the biscuits.',
  '{Ex}! The name alone made a bucket fall over.',
  'A passing knight watched {ex} and quietly returned his sword.',
  'The village painted a mural of {ex}. The hands are wrong.',
  'It is said that {ex} can be heard from the next valley, if the wind is bored.',
  'A troll asked for {ex} to be explained. There were diagrams.',
  'Someone tried to bottle the spirit of {ex}. It tastes of metal.',
  'The blacksmith heard about {ex} and put the kettle on.',
  'By the time of {ex}, even the statue looked impressed.',
  'The council debated {ex} for nine hours, then had lunch.',
  'Two pigeons re-enacted {ex} on the roof. Fine work, for pigeons.',
  'A sign now hangs above the spot: "{Ex} happened here."',
  'The alchemist claims {ex} can turn lead into slightly warmer lead.',
  'Children will learn about {ex} in school, just after turnips.',
  'A ghost paused its haunting to watch {ex}. Professional courtesy.'
];
const PB=[
  'And there it was, a personal best: {pb}. The scribe snapped his quill.',
  'Then a personal best, {pb}. The bells rang. Nobody has owned up.',
  'Mark this down: {pb}. Never done before, by this hero at least.',
  'A new record was carved in the oak: {pb}. The oak was not consulted.',
  'With {pb}, an old record was escorted from the building.',
  '{pb}, a personal best. A barmaid gasped, though she may have seen a mouse.',
  'The Hall of Records needed a new shelf after {pb}.',
  'A personal best, {pb}. It has been framed, slightly crooked.'
];
const MUSCLE={
  shoulders:['Shoulders were seen to. A cape has been measured.','The shoulders did their part. Doorways were warned by letter.','Seven tailors were told about the shoulders. Four have retired.','Shoulder work was done, and a yoke somewhere felt unneeded.','A small bird tried to nest on one shoulder. Good view.'],
  chest:['Chest work was done. Shirt buttons across the land held hands.','The chest was trained. The other sort of chest was full of old rope.','Chests were worked and, sadly, none contained gold.','A breastplate in the window was quietly moved up a size.','The chest did its bit. A drum somewhere felt inspired.'],
  back:['The back was trained. It heard about it from behind.','Back work was done, and a wardrobe felt threatened.','The back did its share. Nobody saw, but everybody knew.','A map-maker asked to use the back for the larger maps.','The back was worked. Chairs report excellent posture.'],
  arms:['Arms were trained. The town sleeve-maker is on his third biscuit.','The arms did their work. Jars across the realm loosened themselves.','Arm work was done, and a tree branch looked away first.','The arms were seen to. The ferry has offered a job.','Sleeves everywhere received a formal notice.'],
  other:['Other deeds were done. The ledger simply says "miscellaneous".','Some work defied description. The bard described it anyway.','There was more besides, but the page had jam on it.']
};
const SHORT=[
  'It was a brief skirmish, and the best stories fit on a napkin.',
  'In, out, and home before the soup cooled. Masterful.',
  'A short tale, well told, beats a long one about fishing.',
  'The visit was swift. The bards were grateful, being paid by the evening.',
  'Small deeds hold up the big ones. Ask any table leg.'
];
const BACK=[
  'The regulars budged up. The seat had been kept.',
  'The door knew the footstep. A mug was already poured.',
  'The barbell nodded. The barbell is not one for speeches.',
  'Old friends need no explanation, and none was asked for.',
  'The rested sword is the sharp one. The innkeeper has this on a tea towel.'
];
const WON=[
  '{foe} was beaten, and paid for the drinks. All of them.',
  '{foe} fell over slowly, with great dignity. Then the table went.',
  'And so {foe} was defeated. The bunting is still up.',
  '{foe} surrendered in writing, and in quite nice handwriting.',
  'So ended {foe}, who has asked for a rematch and a sit-down.'
];
const FOUGHT=[
  '{foe} took {dmg} damage and has asked to see the manager.',
  '{foe} limped off, {dmg} damage worse, muttering about the parking.',
  'After {dmg} damage, {foe} pretended to need the loo.',
  '{foe} lost {dmg} health and one very good hat.',
  '{foe} wrote a stern letter about the {dmg} damage. It was not posted.',
  'The bruises on {foe} came to {dmg}. Somebody counted.',
  '{foe} took {dmg} damage and blamed the lighting.',
  '{foe} went home {dmg} health lighter and had a long bath.',
  'That was {dmg} damage to {foe}, who would like a biscuit now.',
  '{foe} called the {dmg} damage "a scratch" and then sat down very carefully.',
  'It cost {foe} {dmg} health, and most of a sleeve.'
];
const CALM=[
  'Then everyone went home, by the scenic route.',
  'The innkeeper bowed. The cat did not.',
  'And that is how it happened, give or take a dragon.',
  'The end. A hat went round and came back with a button in it.',
  'The chairs were put up. One was still occupied.',
  'Moral: put your plates back.',
  'The rest is history, or at least a decent rumour.',
  'Nobody clapped, but only because they were holding soup.'
];
const WARM='A quiet warm-up, and away. The tavern raised a respectful teacup.';

const dayNo=t=>{const d=new Date(t);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
/* the day a workout belongs to, on the phone's calendar at the time */
const dayFor=w=>Number.isInteger(w.day)?w.day:dayNo(w.start);
const at=(list,n)=>list[((n%list.length)+list.length)%list.length];
const low=s=>/^[A-Z]([A-Z]|\b)/.test(s)?s:s[0].toLowerCase()+s.slice(1);
const fill=(s,x)=>s.replace(/\{(\w+)\}/g,(m,k)=>x[k]??m);
const working=e=>e.sets.filter(s=>s.t&&!s.warm&&s.r>0);
/* sum: what PQGame.summary says about this workout, or null. Only looks at this workout and the ones before it. */
function tale(db,w,sum){
  const exs=w.exercises.filter(e=>working(e).length),sets=exs.reduce((n,e)=>n+working(e).length,0);
  const day=dayFor(w),before=db.workouts.filter(x=>x.start<w.start&&x.id!==w.id);
  /* a second workout on one day gets its own lines */
  const n=day+before.filter(x=>dayFor(x)===day).length*7;
  if(!exs.length)return [at(OPEN,n),WARM].map(s=>fill(s,{when:when(w.start)}));
  const e=at(exs,n),pb=sum?.pbs?.length?at(sum.pbs,n):null,foe=sum?.foe;
  const last=before.length?Math.max(...before.map(dayFor)):null;
  const muscles=[...new Set(exs.map(x=>x.muscle))],m=at(muscles,n);
  const mid=pb?at(PB,n):last!=null&&day-last>=10?at(BACK,n):sets<=5?at(SHORT,n):at(MUSCLE[m]||MUSCLE.other,n);
  const end=foe?.beaten?at(WON,n):foe?.damage?at(FOUGHT,n):at(CALM,n);
  const x={when:when(w.start),ex:low(e.name),Ex:e.name,pb:pb?.text,foe:foe?.name.split(', ')[0],dmg:foe?.damage};
  return [at(OPEN,n),at(EX,n),mid,end].map(s=>fill(s,x).replace(/(\w,? )The (?=[A-Z])/g,'$1the '));
}
const when=t=>{const d=new Date(t),h=d.getHours();if(h<5)d.setDate(d.getDate()-1);return d.toLocaleDateString('en-GB',{weekday:'long'})+' '+(h<5?'night':h<12?'morning':h<18?'afternoon':'evening')};

/* ---------- foes ---------- */
/* what each foe calls itself on its second, third and fourth visit */
const TITLES={
  hogger:['The Bench Hogger, Still Hogging','The Bench Hogger, Now With Towel','The Bench Hogger and His Mate'],
  sircurls:['Sir Curls, Back in the Rack','Sir Curls the Unrepentant','Sir Curls, Lately Knighted Again'],
  unracked:['The Unracked Horror, Restacked','The Unracked Horror, Now Worse','The Unracked Horror: The Tidying'],
  tangle:['Countess Tangle, Re-Knotted','Dowager Countess Tangle','Countess Tangle, Double Knot'],
  adviser:['The Adviser, With a Podcast','The Adviser, Newly Certified','The Adviser, Volume Two'],
  mirror:['Mirror Wraith, Other Side','Mirror Wraith, Freshly Polished','Mirror Wraith in Better Light'],
  damp:['The Damp Bench, Damper Still','The Damp Bench: High Tide','The Bench Formerly Known as Damp'],
  snooze:['Lord Snooze, Second Alarm','Lord Snooze, Now With Slippers','Lord Snooze, Duke of Two Duvets'],
  plateau:['The Plateau, Slightly Wider','The Plateau, With Gift Shop','The Plateau: Scenic Route'],
  gravity:['Gravity, Defeated Once','Gravity, Pending Appeal','Gravity, On Its Best Behaviour']
};
const GRUDGE=[
  'I remember {date}. I have told everyone it was the wind.',
  'You beat me on {date}. I had a cold. Several colds.',
  'Since {date} I have done nothing but practise this speech.',
  'I kept a diary entry for {date}. It just says "ow".',
  'After {date} I took up pottery. It did not help.',
  'On {date} you got lucky, for three whole days.',
  'My mother still brings up {date}.'
];
const GRUMBLE={
  fresh:['Do you mind? I have only just sat down.','Prod me again and I shall write to someone.','I am not ticklish. I am menacing.','That is my good side.','Hands off. I was here first.'],
  hurt:['Is it warm in here, or have I been hit repeatedly?','I meant to look like this.','This is a plaster of victory.','I have had worse from a revolving door.','You should see the other me.'],
  guard:['Closed for today. Come back when you have slept.','I am resting. You should try it.','No more today. My union insists.'],
  beaten:['I am not beaten. I am lying down with purpose.','Wake me on Monday.','I would like it noted that I tripped.','Tell my story. Leave out the ending.','It is very peaceful down here.']
};
const ROMAN=['','','','','IV','V','VI','VII','VIII','IX','X'];
function title(f){
  const lap=f.lap||0,t=TITLES[f.id];if(!lap||!t)return f.name;
  return at(t,lap-1)+(lap>3?' '+(ROMAN[lap]||lap):'');
}
const mood=f=>f.beaten?'beaten':f.guard?'guard':f.hp<f.max/2?'hurt':'fresh';
/* The last time this foe was beaten before its current visit */
function lastBeaten(db,id){
  const g=root.PQGame||null;if(!g)return null;
  const rec=g._replay(db.workouts).rec,wins=db.workouts.filter(w=>{const f=rec.get(w.id)?.foe;return f&&f.id===id&&f.beaten});
  const week=d=>Math.floor((d+3)/7),now=week(db.active?dayFor(db.active):dayNo(Date.now())),old=wins.filter(w=>week(dayFor(w))<now);
  return old.length?Math.max(...old.map(w=>w.start)):null;
}
function foe(c,f){
  if(!f?.lap)return null;
  const out={name:c.view==='workout'?f.name:title(f),recolour:f.lap*2};
  if(c.view==='quests'&&!f.beaten){
    const t=lastBeaten(c.db,f.id);
    if(t)out.line=fill(at(GRUDGE,f.lap+dayNo(t)),{date:new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'long'})});
  }
  return out;
}

/* ---------- things to poke at camp ---------- */
const POKE={
  sky:['Sky','It goes all the way up. You checked.','A bird. It has seen your form and approves.','Clouds, probably. Budget for weather was limited.','The sky follows the real time of day. Smug, isn\'t it?','Nothing falls out. Disappointing.'],
  trees:['Trees','Pines. They are mostly here for the smell.','Something rustles. It is a squirrel with opinions.','You knock on wood. Wood does not answer.','A tree. It has been standing all day and never complains.','Someone has carved "GAZ WOZ ERE". Gaz lifts here.'],
  bar:['Barbell','A barbell. It is heavier than it looks, and it looks heavy.','Clank. Very satisfying. Three goblins look round.','Red plates outside, blue inside. Somebody here is organised.','It is resting between sets. It has been four hours.','You give it a pat. It has had a long week.'],
  castle:['Castle','"We\'re closed," says a voice. "We are always closed."','A fine castle. Two bedrooms, one dungeon, no parking.','A guard waves. Then remembers he is meant to be a statue.','The flag is red because it shrank everything else in the wash.','You knock. Someone inside turns the telly down.']
};
let poked={};

const says=(el,t)=>{if(!el)return;el.textContent=t;el.classList.remove('say');void el.offsetWidth;el.classList.add('say')};
const part={
  id:'tales',
  foe,
  slots:{
    tale:(c,w)=>`<div class="tale">${tale(c.db,w,summary(c.db,w)).map(l=>`<p>${c.esc(l)}</p>`).join('')}</div>`,
    logItem:(c,w)=>part.slots.tale(c,w),
    scene:c=>Object.entries(POKE).map(([k,[name]])=>`<button class="poke p-${k}" data-a="tales.poke" data-k="${k}" aria-label="Look at the ${name.toLowerCase()}"></button>`).join('')+'<p class="examine" role="status"></p>'
  },
  acts:{
    poke(d){
      const [,...lines]=POKE[d.k],i=poked[d.k]??dayNo(Date.now());poked[d.k]=i+1;
      says(document.querySelector('.examine'),at(lines,i));
      const b=document.querySelector('.p-'+d.k);b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');
    },
    grumble(d,c){
      const f=root.PQGame.foe(c.db,c.db.active?.start),m=mood(f),i=poked[m]||0;poked[m]=i+1;
      says(document.querySelector('#foeline'),'“'+at(GRUMBLE[m],i)+'”');
      const p=document.querySelector('.prod .foe');p?.classList.remove('jolt');void p?.offsetWidth;p?.classList.add('jolt');
    }
  }
};
const summary=(db,w)=>{try{return root.PQGame.summary(db,w.id)}catch{return null}};

if(typeof module!=='undefined'&&module.exports)module.exports={tale,title,foe,mood,LISTS:{OPEN,EX,PB,SHORT,BACK,WON,FOUGHT,CALM,...MUSCLE},TITLES,GRUDGE,GRUMBLE,POKE};
else root.PQ?.add(part);
})(typeof window!=='undefined'?window:globalThis);
