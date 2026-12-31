/* node tests/village.test.js: the rules, then the screens in Chrome */
const assert=require('assert'),V=require('../village.js'),{run,DAY}=require('./kit.js'),os=require('os'),path=require('path');
const NOW=new Date(2026,11,30,18).getTime(); /* a Wednesday */
let n=0;const ok=(t,c)=>{assert(c,t);n++;console.log('ok   '+t)};
const mk=(t,i,ms=['chest','back','shoulders','arms'],o={})=>({id:'w'+i,start:t,end:t+36e5,savedAt:t+36e5,name:'My workout',exercises:ms.map(m=>({id:m,name:m+' lift',muscle:m,load:'total',step:2.5,sets:[1,2,3].map(()=>({w:20+(o.add||0),r:10,warm:!!o.warm,t:t+1e3}))}))});
const db=ws=>({plan:{exercises:[]},workouts:ws,active:null});
/* weeks of training: how many days in each, oldest first, the last one ending this week */
const plan=(...per)=>{const mon=NOW-2*DAY;let i=0;return per.flatMap((k,w)=>[0,1,2,3,4,5,6].slice(0,k).map(d=>mk(mon-(per.length-1-w)*7*DAY+d*DAY,i++)))};

ok('two days a week repairs nothing',V.village(db(plan(2,2)),NOW).weeks===0);
ok('three days repairs one, six days still one',V.village(db(plan(3)),NOW+5*DAY).weeks===1&&V.village(db(plan(6,0)),NOW).weeks===1);
ok('missed weeks take nothing away',V.village(db(plan(3,0,0,0,3,0,0)),NOW).weeks===2);
const two=V.village(db(plan(3,3,0)),NOW);ok('repairs come in order, dated on the third day',two.built.map(b=>b.id).join()==='well,cottage'&&two.next.id==='bakery'&&new Date(two.built[1].day*DAY).getUTCDay()===3);
ok('two workouts in a day are one day, warm-ups are none',V.village(db([mk(NOW,1),mk(NOW+4e6,2),mk(NOW-DAY,3)]),NOW).weeks===0&&V.village(db([0,1,2].map(i=>mk(NOW-i*DAY,i,['chest'],{warm:true}))),NOW).weeks===0);
const long=V.village(db(plan(...Array(30).fill(3))),NOW+3*DAY);ok('after the last building the village keeps growing',long.built.length===V.PIECES.length&&long.next===null&&long.weeks===30);
const w3=plan(3);ok('the third day announces a repair, the fourth does not',V.repaired(db(w3),NOW+DAY)?.piece.id==='well'&&V.repaired(db(plan(4)),NOW+DAY*2)===null&&V.repaired(db([]),NOW)===null);
const m=V.muscles({...db([mk(NOW-3*DAY,1,['back']),mk(NOW-DAY,2,['chest']),mk(NOW-2*DAY,3,['arms'],{warm:true})]),active:mk(NOW,4,['shoulders'])},NOW).map(x=>x.state).join();
ok('muscle states, counting a workout in progress and ignoring warm-ups',m==='today,resting,rested,none');
ok('after midnight, last night counts as yesterday',V.muscles(db([mk(new Date(2026,11,29,23,50).getTime(),1)]),new Date(2026,11,30,0,20).getTime())[0].state==='resting');
ok('a wrong clock cannot break it',V.muscles(db([mk(NOW+900*DAY,1)]),NOW)[0].state==='none');
const ws=plan(3,1,0,2);ok('news for full, light and quiet weeks',[3,2,1].map(b=>V.news(db(ws),NOW,b).kind).join()==='full,some,quiet'&&V.news(db(ws),NOW,4)===null&&V.news(db([]),NOW)===null);
const det=V.details(db(ws),V.news(db(ws),NOW,3).no,NOW);ok('news knows what was repaired',det.built.id==='well');
for(const [k,l] of [...Object.entries(V.HEADS),['extra',V.EXTRA]])ok(k+' lines are all different',new Set(l).size===l.length);
const all=JSON.stringify([V.PIECES,V.HEADS,V.EXTRA]);ok('nothing scolds or hurries',!/missed|skipp|lazy|hurry|don't forget|only \d|last chance|streak/i.test(all));

const real=(per,shift=0)=>{const ws=plan(...per).map(w=>JSON.parse(JSON.stringify(w)));const now=Date.now(),wd=(new Date(now).getDay()+6)%7,mon=new Date(now);mon.setHours(12,0,0,0);const d=mon.getTime()-wd*DAY-(new Date(NOW-2*DAY).setHours(12,0,0,0));for(const w of ws){for(const k of ['start','end','savedAt'])w[k]+=d;w.exercises.forEach(e=>e.sets.forEach(s=>s.t+=d))}return {v:1,plan:{name:'My workout',starter:false,exercises:[{id:'chest',name:'Bench press',muscle:'chest',load:'total',step:2.5,sets:1,reps:10}]},workouts:ws,active:null,lastBackup:null}};
const shot=(p,f)=>p.screenshot({path:path.join(os.tmpdir(),f+'.png')});
run(8197,{
  async 'village, map and news open from Camp'({p,ok,seed,raw}){
    await p.setViewportSize({width:320,height:700});await seed(real([3,3,1,3,3,3,0,3,3,0]));const was=JSON.stringify(await raw());
    for(const [k,t] of [['main','Repaired so far'],['rest','not a measurement']]){
      await p.locator(`[data-p="village.${k}"]`).first().click();ok(k+' opens',(await p.textContent('main')).includes(t));
      ok(k+' fits 320 px',!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));ok(k+' has its picture',await p.evaluate(()=>document.querySelector('.vpic')?.naturalWidth>90));
      if(k==='rest')await shot(p,'village-rest');if(k==='main'){await p.locator('[data-p="village.news"]').click();ok('news opens',(await p.textContent('main')).includes('Village Crier'));for(let i=0;i<8;i++)await p.getByText('Older news').click();ok('stops at the first week',await p.getByText('Older news').count()===0);await shot(p,'village-news')}
      if(k==='main'){await p.locator('[data-a=pageback]').click();ok('Back from the news goes to the village',(await p.textContent('main')).includes('The village'))}
      await p.locator('[data-a=go]').first().click();ok('back to Camp',await p.locator('.logo').count()===1)}
    ok('nothing saved by looking',JSON.stringify(await raw())===was);
  },
  async 'new phone sees none of it'({p,ok}){ok('no cards before the first workout',await p.locator('.vcard').count()===0)},
  async 'third day shows the repair on the finish screen'({p,ok,seed,a,yes}){
    const d=real([3,0]);d.workouts=d.workouts.slice(0,2);const now=Date.now(),mk2=(w,k)=>{const x=k*DAY;const s=now-x;const e=w.start;for(const f of ['start','end','savedAt'])w[f]+=s-e;w.exercises.forEach(q=>q.sets.forEach(y=>y.t+=s-e))};
    const wd=(new Date().getDay()+6)%7;if(wd<2)return ok('needs a Wednesday or later, skipped',true);mk2(d.workouts[0],2);mk2(d.workouts[1],1);
    await seed(d);await a('start').click();await p.waitForTimeout(700);await p.locator('.tickbig').click();ok('no village while logging',await p.locator('.vcard').count()===0);await a('finish').click();await yes();
    ok('the well is repaired',(await p.textContent('main')).includes('The well repaired'));await shot(p,'village-done')},
  async 'Monday brings the news'({p,ok,seed}){
    const d=real([3,3,0]);await p.clock.setFixedTime(new Date(Date.now()-((new Date().getDay()+6)%7)*DAY));await seed(d);
    ok('one card on Camp, with one line about it',await p.locator('.vhome').count()===1&&await p.locator('main .card:has([data-a="extras.cook"])').count()===0);await p.setViewportSize({width:390,height:1500});await p.evaluate(()=>document.querySelector('.vcard').scrollIntoView());await shot(p,'village-camp');await p.setViewportSize({width:393,height:760});await p.evaluate(()=>scrollTo(0,0));const q=await p.locator('[data-a=start]').boundingBox(),nav=await p.locator('#nav').boundingBox();ok('Start workout is in view',q.y+q.height<=nav.y);await p.locator('[data-p="village.main"]').click();ok('campfire and news wait in the village',await p.locator('[data-a="extras.cook"]').count()===1&&await p.locator('[data-p="village.news"]').count()===1);await p.setViewportSize({width:390,height:1500});await shot(p,'village-main')},
  async 'logger works if the village fails'({p,ok,seed,a}){
    await seed(real([3,3]));await p.evaluate(()=>{const x=()=>{throw Error('test')};PQStats.weeks=x;PQVillageArt.scene=x;render()});ok('Camp still opens',await p.locator('.logo').count()===1);
    await a('start').click();await p.waitForTimeout(700);await p.locator('.tickbig').click();ok('still logs',await p.evaluate(()=>db.active.exercises[0].sets[0].t>0))}
});
