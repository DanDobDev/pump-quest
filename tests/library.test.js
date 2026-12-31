/* The exercise list. node tests/library.test.js */
globalThis.PQCoach=require('../coach-data.js');const L=require('../library.js');let bad=0;
const ok=(n,c)=>{console.log((c?'  ok   ':'  FAIL ')+n);if(!c)bad++};
const names=L.LIST.map(x=>x.name.toLowerCase());ok(names.length+' exercises, no name twice',new Set(names).size===names.length);
ok('every group has some',Object.keys(L.GROUPS).every(g=>g==='misc'||L.of(g).length>=6));
ok('each lands in its own group',L.LIST.every(x=>L.groupOf(x)===x.group||console.log(x.name,L.groupOf(x))));
ok('weight steps are ones the app offers',L.LIST.every(x=>[.5,1,1.25,2,2.5,5,10].includes(x.step)));
const miss=PQCoach.LIB.filter(c=>!names.includes(c.name.toLowerCase()));ok('covers the plan builder: '+miss.map(x=>x.name),!miss.length);
const odd=PQCoach.LIB.filter(c=>{const x=L.LIST.find(x=>x.name===c.name);return x&&(x.muscle!==c.muscle||x.load!==c.load||x.step!==c.step)});ok('and agrees with it: '+odd.map(x=>x.name),!odd.length);
const g=(name,muscle,group)=>L.groupOf({name,muscle,group});
for(const [n,m,w] of [['Incline bench press','chest','chest'],['Narrow grip row','back','back'],['Triceps pushdown','arms','triceps'],['Dips','arms','triceps'],['Cable biceps curl','arms','biceps'],['Preacher curl','arms','biceps'],
  ['Tricep pushdown','arms','triceps'],['My odd arm thing','arms','biceps'],['Zercher squat','other','quads'],['Sled','other','misc'],['Dips','chest','chest'],['Curl','back','back'],['Bench press','nonsense','misc']])ok(`${n} (${m}) is ${w}`,g(n,m)===w);
ok('a chosen group wins',g('Sled','other','glutes')==='glutes');ok('unless it disagrees with the muscle',g('Sled','other','chest')==='misc');ok('nonsense group ignored',g('Sled','other','__proto__')==='misc');
for(const [n,w] of [['Reverse fly','shoulders'],['Cable crossover','chest'],['Dumbbell press','chest'],['OHP','shoulders'],['Lateral pulldown','back'],['Chest to bar pull ups','back'],['Glute ham raise','hamstrings'],['Cable pull through','glutes'],['Leg press machine','quads'],['Dumbbell chin up','back']])ok(`typing ${n} suggests ${w}`,(L.find(n)?.group||L.hint(n))===w);
ok('hyphens and plurals are the same name',L.find('pull-up')?.name==='Pull ups'&&L.find('Dip')?.name==='Dips');
ok('listed exercises stay separate',!L.LIST.some(a=>L.LIST.some(b=>a!==b&&L.same(a,b.name))));
process.exitCode=bad?1:0;console.log(bad?bad+' failed':'All passed');
