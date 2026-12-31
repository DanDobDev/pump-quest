/* Every muscle group you'd train in a gym, and the exercises for each. The logger and the Plan tab pick from this list.
   Just words: nothing here is saved. A saved exercise keeps its own name; `groupOf` works out which group it belongs in,
   so workouts logged before this list existed fall into place by themselves. Check with tests/library.test.js.

   To add an exercise, add a line to its group: 'Name|weight type|step'. Weight type: nothing = total kg, h = kg in each hand, b = bodyweight plus added kg.
   Keep names that coach-data.js also uses spelled the same way, so an exercise keeps one history. */
(function(root){
'use strict';
/* group: [name, the skill it feeds in the game ('other' feeds overall level only), picture] */
const GROUPS={
  chest:['Chest','chest','chest'],back:['Back','back','back'],shoulders:['Shoulders','shoulders','shoulders'],
  biceps:['Biceps','arms','arms'],triceps:['Triceps','arms','triceps'],forearms:['Forearms','arms','forearms'],
  quads:['Quads','other','legs'],hamstrings:['Hamstrings','other','legs'],glutes:['Glutes and hips','other','legs'],calves:['Calves','other','calves'],
  core:['Abs and core','other','core'],misc:['Everything else','other','other']
};
const RAW={
chest:`Bench press
Incline bench press
Decline bench press
Dumbbell bench press|h|2
Incline dumbbell press|h|2
Chest press machine
Incline machine press
Smith machine bench press
Pec deck
Cable fly|h|1.25
Low to high cable fly|h|1.25
Dumbbell fly|h|1
Incline dumbbell fly|h|1
Chest dips|b
Push ups|b
Wide push ups|b
Feet-up push ups|b`,
back:`Lat pulldown
Close grip pulldown
Pull ups|b
Chin ups|b
Assisted pull up machine
Narrow grip row
Wide grip cable row
Barbell row
Underhand barbell row
One-arm dumbbell row|h|2
Two-arm dumbbell row|h|2
T-bar row
Chest-supported row
Machine row
Straight-arm pulldown
Dumbbell pullover||2
Deadlift||5
Rack pull||5
Inverted row|b
Reverse snow angels|b|1
Supermans|b|1`,
shoulders:`Shoulder press
Dumbbell shoulder press|h|2
Machine shoulder press
Arnold press|h|2
Lateral raise|h|1
Cable lateral raise|h|1.25
Machine lateral raise
Dumbbell front raise|h|1
Barbell front raise
Face pull
Reverse pec deck
Rear delt raise|h|1
Upright row
Barbell shrug
Dumbbell shrug|h|2
Pike push ups|b
Shoulder-tap push ups|b|1`,
biceps:`Cable biceps curl
Preacher curl
Barbell curl
EZ bar curl
Dumbbell curl|h|1
Incline dumbbell curl|h|1
Hammer curl|h|1
Rope hammer curl
Concentration curl|h|1
Spider curl|h|1
Machine biceps curl
High cable curl|h|1.25`,
triceps:`Triceps pushdown
Rope pushdown
Overhead cable extension
Overhead dumbbell extension||2
Skull crusher
Close grip bench press
Dips|b
Bench dips|b
Machine dips
Machine triceps extension
Dumbbell kickback|h|1
Diamond push ups|b`,
forearms:`Wrist curl
Reverse wrist curl
Dumbbell wrist curl|h|1
Reverse curl
Farmer's walk|h|2
Plate pinch|h|1.25
Wrist roller||1.25`,
quads:`Squat
Front squat
Smith machine squat
Hack squat||5
Leg press||5
Leg extension
Goblet squat||2
Dumbbell lunge|h|2
Walking lunge|h|2
Reverse lunge|h|2
Barbell lunge
Bulgarian split squat|h|2
Step up|h|2
Box squat
Dumbbell squat|h|2
Belt squat||5
Pendulum squat||5
V-squat machine||5
Single-leg press||5
Single-leg extension||1.25
Split squat|b
Sissy squat|b
Pistol squat|b
Bodyweight squat|b`,
hamstrings:`Leg curl
Seated leg curl
Lying leg curl
Standing leg curl||1.25
Romanian deadlift
Dumbbell Romanian deadlift|h|2
Stiff-leg deadlift
Single-leg Romanian deadlift|h|2
Trap bar deadlift||5
Good morning
Back extension|b
Glute ham raise|b
Stability ball leg curl|b
Nordic curl|b`,
glutes:`Hip thrust||5
Machine hip thrust||5
Smith machine hip thrust||5
Dumbbell hip thrust||2
Barbell glute bridge||5
Sumo deadlift||5
Sumo squat||2
Curtsy lunge|h|2
Cable pull through
Cable kickback||1.25
Glute kickback machine
Hip abduction machine
Cable hip abduction||1.25
Hip adduction machine
Cable hip adduction||1.25
Kettlebell swing||2
Reverse hyperextension
Glute bridge|b
Single-leg glute bridge|b
Single-leg hip thrust|b
Donkey kick|b
Banded side step|b`,
calves:`Machine calf raise||5
Standing calf raise||5
Seated calf raise
Leg press calf raise||5
Smith machine calf raise||5
Donkey calf raise||5
Dumbbell calf raise|h|2
Calf raise|b
Single-leg calf raise|b
Tibialis raise|b`,
core:`Cable crunch
Machine crunch
Crunch|b
Sit up|b
Hanging knee raise|b|1
Hanging leg raise|b|1
Lying leg raise|b|1
Ab wheel rollout|b
Russian twist||1.25
Cable woodchop||1.25
Pallof press||1.25
Side bend|h|2`
};
const LIST=Object.entries(RAW).flatMap(([group,t])=>t.split('\n').map(l=>{const [name,load,step]=l.split('|');
  return {name,group,muscle:GROUPS[group][1],load:{h:'hand',b:'body'}[load]||'total',step:+step||2.5}}));
/* "Pull-up", "pull ups" and "Pull up" are one name */
const plain=n=>String(n).trim().toLowerCase().replace(/-/g,' ').replace(/\s+/g,' ').replace(/([a-z][^s])s\b/g,'$1');
const byName=new Map(LIST.map(x=>[plain(x.name),x])),find=n=>byName.get(plain(n));
/* Words that give a home-made name away, most telling first */
const HINTS=[
  ['back',/pull.?ups?\b|chin.?ups?\b|lat(eral)?s? pull|supported.*\brow/i],
  ['shoulders',/reverse (cable |dumbbell |machine )?(fl(y|ies|ye|yes)|pec)|\brear\b|arnold|\bohp\b|side raise|pike|handstand|y raise/i],
  ['triceps',/(overhead|rope|cable|dumbbell|triceps?) (cable |dumbbell |rope |triceps? )?ext|diamond|\bjm press/i],
  ['calves',/\bcal(f|ves)\b|tibialis/i],
  ['hamstrings',/hamstring|glute.?ham|hyperextension|(single|one).?leg(ged)? (dumbbell )?deadlift|\bleg curls?\b|\bham curl|nordic|romanian|\brdls?\b|stiff.?leg|good morning|back extension/i],
  ['glutes',/glute|\bhip\b|cable kick.?back|kickback machine|pull.?through|\b(ab|ad)ductor|sumo/i],
  ['core',/\babs?\b|crunch|sit.?up|plank|(leg|knee) raise|russian twist|oblique|wood.?chop|pallof|\bcore\b/i],
  ['quads',/squat|leg press|leg ext|lunge|\bquads?\b|step.?up/i],
  ['forearms',/wrist|forearm|reverse curl|farmer|\bgrip(per)?s\b/i],
  ['chest',/chest dip/i],
  ['triceps',/tricep|push.?down|skull|\bdips?\b|kick.?back|close grip bench/i],
  ['biceps',/bicep|curl/i],
  ['shoulders',/shoulder|lateral|delt|overhead|military|front raise|shrug|face ?pull|upright row/i],
  ['chest',/bench|chest|\bpecs?\b|fly|flies|cross.?over|push.?up|press.?up|(dumbbell|\bdb|barbell|incline|decline|floor|machine) press/i],
  ['back',/\brows?\b|pull|\blats?\b|chin.?up|deadlift/i]
];
const hint=n=>HINTS.find(([,re])=>re.test(n))?.[0];
const own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
/* What someone chose wins, then this list, then the name, then the muscle it was saved under.
   The answer always agrees with the saved muscle, so an exercise never sits in one place here and another in the stats. */
const memo=new Map(); /* asked for every exercise of every workout, so remember the answers */
function groupOf(e){
  const key=[e.name,e.muscle,e.group,!!root.PQCoach].join('\n');let g=memo.get(key);
  if(!g)memo.set(key,g=work(e));return g;
}
function work(e){
  const fits=g=>g&&(!own(GROUPS,g)?false:GROUPS[g][1]===e.muscle),name=String(e.name||'');
  const coach=root.PQCoach?.LIB?.find(x=>root.PQCoach.same(x,name));
  for(const g of [e.group,find(name)?.group,coach&&find(coach.name)?.group,...HINTS.filter(([,re])=>re.test(name)).map(h=>h[0])])if(fits(g))return g;
  return {arms:'biceps',other:'misc'}[e.muscle]||(own(GROUPS,e.muscle)?e.muscle:'misc');
}
/* The same exercise under another name you might already use, such as "Barbell bench".
   A name with its own place in the list is its own exercise: a seated leg curl isn't a leg curl. */
const same=(x,name)=>{const n=String(name).trim().toLowerCase(),k=find(n);if(k)return k.name===x.name||plain(k.name)===plain(x.name);return x.name.toLowerCase()===n||!!root.PQCoach?.LIB?.some(c=>c.name===x.name&&root.PQCoach.same(c,n))};
const api={GROUPS,LIST,groupOf,hint,find,same,of:g=>LIST.filter(x=>x.group===g)};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PQLibrary=api;
})(typeof window!=='undefined'?window:globalThis);
