/* Checks the character: growth rules, then drawing in Chrome.  NODE_PATH=$(npm root -g) node tests/hero.test.js */
const path=require('path'),FILE=path.join(__dirname,'..','hero.js'),Hero=require(FILE);
const ok=(n,c)=>{console.log((c?'ok   ':'FAIL ')+n);if(!c)process.exitCode=1};
const ex=(id,muscle,w,o={})=>({id,muscle,load:o.load||'total',sets:[{w,r:o.r||10,warm:!!o.warm,t:o.t===undefined?1:o.t}]});
const days=list=>list.map((e,i)=>({start:i+1,exercises:[].concat(e)})),size=(l,m='chest')=>Hero.growth(days(l))[m].size;
const near=(a,b)=>Math.abs(a-b)<1e-9;
{
 const g=Hero.growth([]);ok('starts at stage 1 everywhere',Hero.PARTS.every(m=>g[m].stage===1&&g[m].size===0));
 ok('copes with no workouts at all',Hero.growth(undefined).arms.stage===1);
 const one=[ex('a','chest',60)];
 ok('first workout already grows him, only where trained',size(one)>0&&size(one,'back')===0);
 ok('warm-ups, unticked sets and unknown muscles never count',size([ex('a','chest',60,{warm:true}),ex('a','chest',60,{t:null}),ex('a','other',60)])===0);
 ok('more weight grows him more than the same weight',size([ex('a','chest',60),ex('a','chest',65)])>size([ex('a','chest',60),ex('a','chest',60)]));
 const up=[ex('a','chest',60),ex('a','chest',70)];
 ok('a light week never shrinks him',size([...up,ex('a','chest',40)])>=size(up));
 ok('a new exercise never shrinks him',size([...up,ex('b','chest',20)])>=size(up));
 ok('changing the load type never shrinks him',size([...up,ex('a','chest',20,{load:'hand'})])>=size(up));
 ok('one mistyped weight is limited',near(size([ex('a','chest',60),ex('a','chest',62.5),ex('a','chest',625)]),size([ex('a','chest',60),ex('a','chest',62.5),ex('a','chest',78.125)])));
 ok('mistyped low first session is ignored',near(size([ex('a','chest',6),ex('a','chest',60),ex('a','chest',60)]),size([ex('a','chest',60),ex('a','chest',60),ex('a','chest',60)])));
 ok('mistyped high first session does not freeze him',size([ex('a','chest',225),ex('a','chest',22.5),ex('a','chest',25)])>size([ex('a','chest',60),ex('a','chest',60),ex('a','chest',60)]));
 ok('a light second session does not make a giant',near(size([100,45,100,100].map(w=>ex('a','chest',w))),size([100,100,100,100].map(w=>ex('a','chest',w)))));
 ok('moving an exercise to another muscle keeps what the first one earned',size([20,25,30].map(w=>ex('a','chest',w)).concat(ex('a','shoulders',30)))>=size([20,25,30].map(w=>ex('a','chest',w))));
 ok('bodyweight pull ups grow with reps and added kg',size([ex('a','back',0,{load:'body',r:6}),ex('a','back',5,{load:'body',r:8})],'back')>size([ex('a','back',0,{load:'body',r:6}),ex('a','back',0,{load:'body',r:6})],'back'));
 const year=Array.from({length:150},(_,i)=>[ex('a','chest',60*(1+.45*i/149)),ex('b','chest',40*(1+.45*i/149))]);
 const at=n=>Hero.growth(days(year.slice(0,n))).chest.stage;console.log('     steady year, chest stage after 1, 4, 14, 42, 84, 150 workouts:',[1,4,14,42,84,150].map(at).join(', '));
 ok('a steady year lands near the top, not at it',at(150)>=7&&at(150)<10);
 /* legs */
 const leg=(name,w,muscle='other')=>({...ex(name,muscle,w),name}),upTo=(name,m)=>days([60,70,80,90].map(w=>leg(name,w,m))),of=l=>Hero.growth(l);
 ok('without the exercise list legs stay small and nothing breaks',of(upTo('Squat')).quads.size===0);
 const L=globalThis.PQLibrary=require('../library.js');
 for(const m of Hero.LEGS){const miss=L.of(m).filter(x=>{const g=of(upTo(x.name)),to=/adduct/i.test(x.name)?'quads':m;return!(g[to].size>.2)||Hero.PARTS.some(p=>p!==to&&g[p].size>=g[to].size)});ok(`every listed ${m} exercise grows the ${m} most `+miss.map(x=>x.name),!miss.length)}
 {const g=of(upTo('Hip thrust')),s=of(upTo('Squat')),d=of(upTo('Deadlift','back')),same=of(upTo('x','back'));
 ok('hip thrusts grow the butt and nothing else',g.glutes.size>.2&&Hero.PARTS.every(m=>m==='glutes'||!g[m].size));
 ok('squats grow the butt too, but less',s.glutes.size>0&&s.glutes.size<s.quads.size);
 ok('deadlifts count for the legs and still fully for the back',d.hamstrings.size>0&&d.glutes.size>0&&d.back.size===same.back.size);
 ok('skipping legs leaves them at size 1',Hero.LEGS.every(m=>of(days(year))[m].size===0));
 ok('stomach exercises grow no legs',Hero.PARTS.every(m=>!of(upTo('Hanging leg raise'))[m].size));
 ok('an exercise of your own counts by its chosen group',of(upTo('Sled').map(w=>({...w,exercises:w.exercises.map(e=>({...e,group:'quads'}))}))).quads.size>.2)}
 const top=Hero.growth(days(Array.from({length:120},(_,i)=>[ex('a','chest',20+i),ex('b','chest',20+i)]))).chest;ok('stops at stage 10',top.stage===10&&top.progress===1&&top.size===1);
 const LOOT=require('../game.js').loot({workouts:[]}),got=(...ids)=>LOOT.map(l=>({...l,got:ids.includes(l.id)?1:null}));
 const missing=LOOT.filter(l=>l.slot!=='relic'&&!Hero.canWear(l)).map(l=>l.id);ok('every wearable piece of loot can be drawn '+missing,!missing.length);
 ok('wears only what is earned',JSON.stringify(Hero.outfit(got('sock'),{head:'crown',feet:'greaves'}))==='{"feet":"sock"}');
 ok('newest find goes on by itself, except body and back',JSON.stringify(Hero.outfit(got('sock','plimsolls','tshirt','bag'),{}))==='{"feet":"plimsolls"}');
 ok('own choice wins, and none means none',JSON.stringify(Hero.outfit(got('sock','plimsolls','tshirt','belt'),{feet:'sock',body:'tshirt',waist:'none'}))==='{"body":"tshirt","feet":"sock"}');
 ok('bad saved choices never throw',[null,undefined,5,'x',[],{look:7,wear:'no'},{look:{skin:'<b>',hair:{}},wear:{head:'__proto__',feet:['sock'],zzz:1}}].every(x=>{const c=Hero.clean(x);return c.look.skin==='tan'&&c.look.hair==='brown'&&!Object.keys(c.wear).length}));
 ok('names the muscles that reached a new stage',Hero.changes(Hero.growth([]),Hero.growth(days(year.slice(0,60)))).join()==='chest');
}
(async()=>{
 const {chromium}=require('playwright'),b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
 const open=async o=>{const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,...o}),p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.setContent('<div id="h"></div><div style="height:3000px"></div>');await p.addScriptTag({path:FILE});
  await p.evaluate(()=>{const f=CanvasRenderingContext2D.prototype.putImageData;window.N=0;CanvasRenderingContext2D.prototype.putImageData=function(...a){N++;return f.apply(this,a)};
   window.G=v=>Object.fromEntries(Hero.PARTS.map(m=>[m,{size:v,stage:1+Math.floor(v*9)}]));window.pic=()=>document.querySelector('canvas').toDataURL();
   window.edge=()=>{const c=document.querySelector('canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let y=0;y<c.height*.8;y++)for(const x of [0,1,c.width-2,c.width-1])if(d[(y*c.width+x)*4+3])return true;return false}});return p};
 const N=p=>p.evaluate(()=>N),wait=(p,t)=>p.waitForTimeout(t);
 let p=await open();
 ok('biggest flex fits inside the picture',!await p.evaluate(()=>{Hero.mount(h,{growth:G(1),pose:'flex'});return edge()})&&(await wait(p,900),!await p.evaluate(()=>edge())));
 const cut=await p.evaluate(()=>{const bad=[],top=()=>{const c=document.querySelector('canvas');return c.getContext('2d').getImageData(0,0,c.width,1).data.some((v,i)=>i%4===3&&v)};
  const kits=Object.entries(Hero.SLOTS).flatMap(([s,ids])=>ids.map(id=>({[s]:id})));for(const [style] of Hero.LOOKS.style.options)for(const head of [null,...Hero.SLOTS.head])kits.push({head,style});
  for(const g of kits)for(const v of [0,1])for(const pose of ['idle','flex'])for(let turn=0;turn<360;turn+=45){const x=Hero.mount(h,{growth:G(v),gear:g,look:{style:g.style},pose,turn});if(!x.canvas||edge()||top())bad.push([Object.values(g).join('+'),v,pose,turn].join(' '))}
  return bad});ok('every item and haircut fits the picture '+cut.slice(0,6),!cut.length);
 const ms=await p.evaluate(()=>{const t=performance.now();for(let i=0;i<30;i++)Hero.mount(h,{growth:G(1)});return(performance.now()-t)/30});console.log('     one drawing takes '+ms.toFixed(1)+' ms here');
 await wait(p,300);let n=await N(p);await wait(p,1000);n=await N(p)-n;ok('replaced copies stop drawing ('+n+' drawings a second)',n>3&&n<16);
 await p.evaluate(()=>scrollTo(0,2000));await wait(p,300);n=await N(p);await wait(p,600);ok('stops when scrolled away',await N(p)===n);
 await p.evaluate(()=>scrollTo(0,0));await wait(p,500);ok('starts again when back',await N(p)>n);
 const box=await p.locator('canvas').boundingBox(),before=await p.evaluate(()=>pic());
 await p.mouse.move(box.x+60,box.y+100);await p.mouse.down();await p.mouse.move(box.x+190,box.y+100,{steps:4});await p.mouse.up();await wait(p,200);ok('dragging turns him',await p.evaluate(()=>pic())!==before);
 ok('vertical swipes still scroll the page',await p.evaluate(()=>getComputedStyle(document.querySelector('canvas')).touchAction)==='pan-y');
 ok('describes himself for VoiceOver',/Chest stage 10 of 10/.test(await p.getAttribute('canvas','aria-label')));
 ok('no page errors',!p.errs.length);
 p=await open({reducedMotion:'reduce'});await p.evaluate(()=>{window.x=Hero.mount(h,{growth:G(.5),before:G(.1)})});n=await N(p);await wait(p,700);ok('Reduce Motion: one still drawing',n===1&&await N(p)===1);
 await p.locator('canvas').click();await wait(p,300);ok('Reduce Motion: a tap still flexes',await N(p)===2);await wait(p,2000);ok('Reduce Motion: and relaxes',await N(p)===3);
 p=await open();ok('fails quietly if drawing is unavailable',await p.evaluate(()=>{HTMLCanvasElement.prototype.getContext=()=>null;const x=Hero.mount(h,{growth:G(1)});x.update(G(1));x.flex();x.destroy();return h.children.length===0})&&!p.errs.length);
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
