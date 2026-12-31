/* The generator's rules, for every combination of answers: node tests/coach.test.js */
const C=require('../coach-data.js');let bad=0;const ok=(n,c,x='')=>{if(!c){bad++;console.log('FAIL '+n+' '+x)}else console.log('ok   '+n)};
const DOB=[['Incline bench press','chest'],['Bench press','chest'],['Pec deck','chest'],['Lat pulldown','back'],['Narrow grip row','back'],['Pull ups','back','body'],['Shoulder press','shoulders'],['Lateral raise','shoulders','hand'],['Triceps pushdown','arms'],['Dips','arms','body'],['Cable biceps curl','arms'],['Preacher curl','arms']].map(([name,muscle,load='total'],i)=>({id:'e'+i,name,muscle,load,step:2.5}));
const FOCUS=['shoulders','chest','back','arms'],size=w=>w.exercises.reduce((n,e)=>n+e.sets,0),kits=[];for(let i=0;i<16;i++)kits.push([...'bmdp'].filter((_,k)=>i>>k&1).join(''));
let n=0;const f={dup:[],day:[],week:[],twice:[],size:[],low:[],kit:[],empty:[],swap:[],floor:[]};
for(const goal in C.GOALS)for(const time in C.TIME)for(const days of [2,3,4,5])for(const kit of kits)for(const legs of [false,true])for(const mine of [[],DOB]){
  const a={goal,time,days,kit,legs},b=C.build(a,mine),v=C.weekly(b.workouts),t=JSON.stringify(a);n++;
  if(b.workouts.length!==days||b.workouts.some(w=>w.exercises.length<2))f.empty.push(t);
  for(const w of b.workouts){
    if(new Set(w.exercises.map(e=>e.name)).size<w.exercises.length)f.dup.push(t);
    for(const m of FOCUS)if(w.exercises.reduce((n,e)=>n+(e.muscle===m?e.sets:0),0)>11)f.day.push(t+m);
    if(size(w)>28)f.size.push(t+size(w));
    if(w.exercises.some(e=>{const x=C.LIB.find(x=>C.same(x,e.name));return !x||(x.kit&&![...x.kit].some(k=>kit.includes(k)))}))f.kit.push(t);
    w.exercises.forEach((e,i)=>{const s=C.swap(w,i,a,mine);if(s&&w.exercises.some(o=>o.name===s.name))f.swap.push(t+s.name)});
  }
  for(const m of FOCUS){if(v[m].sets>19)f.week.push(t+m+v[m].sets);if(m!=='arms'&&v[m].days<2)f.twice.push(t+m);if(goal==='looks'&&time!=='short'&&v[m].sets<10&&!b.missing.length)f.low.push(t+m+v[m].sets)}
  if(kit.includes('d')&&FOCUS.some(m=>v[m].sets<4))f.floor.push(t);
}
ok(n+' plans, right number of workouts',!f.empty.length,f.empty[0]);
for(const [k,t] of Object.entries({dup:'no exercise twice in a workout',kit:'only uses kit you have',swap:'swap never doubles up',day:'at most 11 sets a muscle in one workout',week:'at most 19 sets a muscle in a week',twice:'every muscle at least twice a week',size:'at most 28 sets in a workout',low:'upper body goal gives 10 or more a week',floor:'dumbbells alone cover everything'}))ok(t,!f[k].length,f[k].length+' '+f[k][0]);
const d=C.build({goal:'looks',days:3},DOB),names=d.workouts.flatMap(w=>w.exercises);
ok("Dob's three days use all twelve exercises but keep their ids",new Set(names.filter(e=>e.mine).map(e=>e.id)).size===12,JSON.stringify([...new Set(names.map(e=>e.name))]));
ok('no legs unless asked',!names.some(e=>e.muscle==='other')&&C.build({goal:'looks',days:3,legs:true},DOB).workouts.flatMap(w=>w.exercises).some(e=>e.muscle==='other'));
ok('strong plans use 6 to 8 first',C.range(C.build({goal:'strong',days:3}).workouts[0].exercises[0].reps).join()==='6,8');
ok('damaged answers fall back',JSON.stringify(C.cleanAnswers({goal:'constructor',days:99,kit:5,time:'__proto__'}))===JSON.stringify(C.cleanAnswers({})));
/* tips */
const now=1e12,D=864e5,e={name:'Bench press',load:'total',step:2.5,sets:3,reps:10},s=(w,rs,ago=2)=>({t:now-ago*D,sets:rs.map(r=>({w,r}))}),adv=(x,...ss)=>C.advise({...e,...x},ss,now);
const is=(n,t,k,w)=>ok(n,k?t?.kind===k&&(w===undefined||t.w===w):t===null,JSON.stringify(t));
is('all sets at 12: up a step',adv({},s(60,[12,12,12])),'up',62.5);is('one set short: nothing',adv({},s(60,[12,12,11])));is('only two of three sets done: nothing',adv({},s(60,[12,12])));
is('mixed weights: nothing',adv({},{t:now-D,sets:[{w:50,r:12},{w:60,r:12},{w:60,r:12}]}));is('small weight, big jump: more reps first',adv({step:1,load:'hand'},s(8,[12,12,12])),'reps');is('then up',adv({step:1,load:'hand'},s(8,[14,14,14])),'up',9);
is('five weeks off: lighter',adv({},s(60,[12,12,12],35)),'back',55);is('under 8 twice: lighter',adv({},s(60,[7,6,6]),s(60,[7,7,6],4)),'down',55);is('under 8 once: nothing',adv({},s(60,[7,6,6]),s(57.5,[9,8,8],4)));
is('pull ups add kg',adv({name:'Pull ups',load:'body'},s(0,[12,12,12])),'up',2.5);is('push ups add reps',adv({name:'Push ups',load:'body'},s(0,[17,17,17])),'reps');is('never done: nothing',adv({}));is('no big drops',adv({step:5},s(10,[9,9,9],40)),'reps');is('no big jumps',adv({step:5,load:'hand'},s(10,[20,20,20])),'reps');
is('dips keep going up',adv({name:'Dips',load:'body'},s(2.5,[12,12,12])),'up',5);is('assisted machines: no tip',adv({name:'Assisted pull ups'},s(30,[12,12,12])));
{const bad=[];for(const goal in C.GOALS)for(const days of [2,3,4,5])for(const kit of kits){const m={};C.build({goal,days,kit},DOB).workouts.forEach(w=>w.exercises.forEach(e=>{if((m[e.name]??=e.reps)!==e.reps)bad.push(goal+days+kit+e.name)}))}ok('one target per lift all week',!bad.length,bad[0])}
console.log(bad?bad+' failed':'All passed');process.exitCode=bad?1:0;
