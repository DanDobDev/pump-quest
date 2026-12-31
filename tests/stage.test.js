/* The Stage, the second look.  NODE_PATH=$(npm root -g) node tests/stage.test.js */
const {run,data}=require('./kit');
const many=()=>{const m=[['a','Incline bench press','chest'],['b','Lat pulldown','back'],['c','Lateral raise','shoulders','hand'],['d','Dips','arms','body'],['e','Leg press','other']].map(([id,name,muscle,load='total'])=>({id,name,muscle,load,step:2.5,sets:3,reps:10}));return data(6,{plan:{name:'My workout',starter:false,exercises:m}})};
const on=d=>({...d,extra:{stage:{on:true}}}),look=p=>p.evaluate(()=>document.documentElement.dataset.look||'');
const small=p=>p.evaluate(()=>[...document.querySelectorAll('main button,main input,main select')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.width<44||r.height<44)}).map(b=>b.dataset.a||b.id));
const wide=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
run(8161,{
  async 'the switch: off to start with, kept after reopening, and back again'({p,seed,a,ok,raw}){
    await seed(many());ok('first look by default',await look(p)==='');
    await p.locator('[data-a="stage.look"][data-v="1"]').click();ok('on',await look(p)==='stage'&&(await raw()).extra.stage.on===true);const wk=JSON.stringify((await raw()).workouts); /* tidied by the first save */
    await p.reload();ok('still on',await look(p)==='stage');await p.waitForTimeout(300);
    await p.locator('[data-a="stage.look"][data-v=""]').click();ok('off again',await look(p)===''&&await p.evaluate(()=>!document.documentElement.className.includes('m-')));
    ok('workouts untouched',JSON.stringify((await raw()).workouts)===wk);
  },
  async 'both looks save the same workout from the same taps'({p,seed,a,ok,raw}){
    const out=[];for(const f of [d=>d,on]){const d=f(many());d.workouts=[];await seed(d);await a('start').click();await p.waitForTimeout(450);
      for(let i=0;i<4;i++){await p.locator('#fw').fill(String(20+i*2.5));await p.locator('[data-hold=r][data-d="1"]').click();if(i===1)await a('warm').click();await p.locator('.tickbig').click();await p.waitForTimeout(700)}
      out.push(JSON.stringify((await raw()).active.exercises.map(e=>[e.name,e.sets.map(s=>[s.w,s.r,s.warm,!!s.t,!!s.auto])])))}
    ok('same sets',out[0]===out[1]);if(out[0]!==out[1])console.log(out);
    await p.locator('[data-a=finish]').click();await p.waitForTimeout(500);await p.locator('[data-m=yes]').click();ok('finish screen',await p.locator('.xpwon').count()===1);
  },
  async 'Set done is on the screen, on every size of iPhone'({p,seed,a,ok}){
    for(const [w,h] of [[320,568],[375,667],[390,844],[430,932]]){await p.setViewportSize({width:w,height:h});const d=on(many());await seed(d);await a('start').click();await p.waitForTimeout(450);
      for(const k of ['a','b','c','d','e']){const r=await p.evaluate(k=>{ui.group='all';const i=db.active.exercises.findIndex(e=>e.id===k);nextOpen(i,-1);db.active.exercises[i].sets[0].w=102.5;render('top');const b=document.querySelector('.tickbig').getBoundingClientRect(),f=document.querySelector('#fw');return {end:b.bottom-innerHeight,cut:f.scrollWidth-f.clientWidth}},k);
        if(r.end>0||r.cut>0)ok(`${w}x${h} ${k} ${JSON.stringify(r)}`,false)}
      ok(w+' no sideways scroll',await wide(p)<=0);const s=await small(p);ok(w+' buttons big enough '+s.join(),!s.length)}
  },
  async 'every tab opens without errors or sideways scroll'({p,seed,a,ok}){
    const warn=[];p.on('console',m=>/^(part|hero|game)/.test(m.text())&&warn.push(m.text()));
    for(const w of [320,390]){await p.setViewportSize({width:w,height:800});await seed(on(many()));
      for(const v of ['home','hero','quests','plan','history']){await p.locator(`nav [data-v=${v}]`).click();ok(w+' '+v,await wide(p)<=0)}
      await p.locator('[data-v=charts]').click();for(const t of ['strength','muscles','habit','records','body']){await p.locator(`[data-a="charts.tab"][data-v=${t}]`).click();ok(w+' '+t,await wide(p)<=0)}}
    ok('nothing failed quietly '+warn.join(),!warn.length);
  },
  async 'a finished set can be corrected, and its button keeps up'({p,seed,a,ok}){
    await seed(on(many()));await a('start').click();await p.waitForTimeout(450);await p.locator('#fw').fill('40');await p.locator('.tickbig').click();await p.waitForTimeout(700);
    await p.locator('.st-slot').first().click();await p.waitForTimeout(450);await p.locator('#fw').fill('102.5');ok('typed',/102.5/.test(await p.locator('.st-slot').first().textContent()));
    await p.locator('[data-hold=w][data-d="1"]').click();await p.waitForTimeout(150);ok('plus',/105/.test(await p.locator('.st-slot').first().getAttribute('aria-label')));
    await p.evaluate(()=>{for(const e of db.active.exercises)for(const s of e.sets)s.t??=Date.now();nextOpen();render('top')});
    ok('Finish is in reach when every set is done',await p.locator('.st-end').evaluate(b=>b.getBoundingClientRect().bottom<innerHeight));
  },
  async 'first day: empty log, empty plan, damaged setting'({p,seed,a,ok}){
    await seed(on(data(0)));ok('home',await a('start').count()===1);await seed(on(data(0,{plan:{name:'x',starter:false,exercises:[]}})));ok('asks for exercises',await p.locator('.st-go').textContent().then(t=>/Add exercises/.test(t)));
    await seed({...many(),extra:{stage:'<b>'}});ok('damaged setting means the first look',await look(p)==='');
  },
  async 'he is drawn once, not all the time'({p,seed,ok}){
    await seed(on(many()));await p.waitForTimeout(600);const n=await p.evaluate(async()=>{let n=0;const o=CanvasRenderingContext2D.prototype.putImageData;CanvasRenderingContext2D.prototype.putImageData=function(...a){n++;return o.apply(this,a)};await new Promise(r=>setTimeout(r,1000));return n});ok('still when nothing happens: '+n,n===0);
  }
});
