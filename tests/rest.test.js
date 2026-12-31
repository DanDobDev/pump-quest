/* Rest timer: the sums, then the screens. NODE_PATH=$(npm root -g) node tests/rest.test.js */
const R=require('../rest.js'),K=require('./kit.js'),assert=require('assert');
const act=(ts)=>({exercises:[{sets:ts.map(t=>({t}))}]});
assert.deepEqual(R.timing(null,90,0),null);assert(R.timing(act([null,null]),90,5).idle);assert(R.timing(act([5,6]),90,9).done);
assert.equal(R.timing(act([1000,null]),90,31000).left,60);assert.equal(R.timing(act([1000,null]),90,101000).left,-10);assert(R.timing(act([9e6,null]),90,1000).idle);assert.equal(R.timing(act([9e6,5000,null]),90,6000).left,89); /* clock moved back */
for(const x of [null,1,[],{secs:'9'},{secs:NaN},{secs:1e9},{secs:-5}]){const c=R.clean(x);assert(c.on&&!c.beep&&c.secs>=15&&c.secs<=600)}assert.equal(R.clean({secs:100}).secs,105);
const active=()=>({id:'a',start:Date.now()-6e4,end:null,name:'My workout',exercises:['bench','row'].map(id=>({id,name:id,muscle:'chest',load:'total',step:2.5,sets:[0,1,2].map(()=>({w:60,r:10,warm:false,t:null}))}))});
K.run(8157,{
  async 'starts by itself and takes no taps'({p,ok,seed,raw}){
    await seed(K.data(2,{active:active()}));ok('waits for the first set',(await p.textContent('.rest')).includes('1:30 after each set'));
    await p.locator('.tickbig').click();await p.waitForTimeout(700);ok('counts down',/Rest 1:(30|29)/.test(await p.textContent('.rest')));
    await p.locator('.tickbig').click();ok('next set logs with one tap',(await raw()).active.exercises[0].sets.filter(s=>s.t).length===2);
    ok('nothing saved until settings change',!(await raw()).extra.rest);
    await p.reload();await p.waitForTimeout(600);ok('still right after reopening',/Rest 1:(30|2\d)/.test(await p.textContent('.rest')));
    await p.setViewportSize({width:320,height:568});ok('fits 320',!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
  },
  async 'own rest time'({p,ok,seed,raw}){
    await seed(K.data(2,{active:active()}));await p.locator('.tickbig').click();await p.waitForTimeout(500);await p.locator('.rest').click();await p.waitForTimeout(500);
    for(let i=0;i<4;i++)await p.locator('[data-m=more]').click();ok('plus adds 15 seconds, no taps lost',(await p.textContent('.restnow'))==='2:30'&&(await raw()).extra.rest.secs===150);
    await p.locator('[data-m=p60]').click();ok('presets',(await raw()).extra.rest.secs===60);for(let i=0;i<6;i++)await p.locator('[data-m=less]').click();ok('never below 15 seconds',(await raw()).extra.rest.secs===15);
    await p.locator('[data-m=beep]').click();ok('beep saved',(await raw()).extra.rest.beep===true);
    const b=JSON.stringify((await raw()).active),box=await p.locator('[data-m=close]').boundingBox();await p.touchscreen.tap(box.x+box.width-30,box.y+20);await p.waitForTimeout(90);await p.touchscreen.tap(box.x+box.width-30,box.y+20);await p.waitForTimeout(500);
    ok('double tap on Done changes no set',b===JSON.stringify((await raw()).active)&&await p.locator('.sheet').count()===0);
    await p.locator('.rest').click();await p.waitForTimeout(500);await p.locator('[data-m=off]').click();ok('can be turned off',await p.locator('.rest').count()===0);await p.waitForTimeout(500);
    await p.locator('[data-a="rest.on"]').scrollIntoViewIfNeeded();{const l=await p.locator('[data-a="rest.on"]').boundingBox(),q=JSON.stringify((await raw()).active);await p.touchscreen.tap(l.x+40,l.y+20);await p.waitForTimeout(150);await p.touchscreen.tap(l.x+40,l.y+20);await p.waitForTimeout(500);ok('double tap on it changes no set',q===JSON.stringify((await raw()).active))}ok('and on again',await p.locator('.rest').count()===1&&(await raw()).extra.rest.secs===15);
  },
  async 'full phone keeps the old rest time'({p,ok,seed}){await seed(K.data(2,{active:active()}));await p.locator('.rest').click();await p.waitForTimeout(500);await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('full')}});await p.locator('[data-m=more]').click();ok('unchanged',await p.evaluate(()=>!db.extra.rest));},
  async 'when it ends'({p,ok,seed}){
    const a=active();a.exercises[0].sets[0].t=Date.now()-12000;await seed(K.data(2,{active:a,extra:{rest:{on:true,secs:15,beep:true}}}));
    await p.evaluate(()=>{window.beeps=0;const o=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){beeps++;return o.call(this)}});await p.locator('h3').first().tap();
    await p.waitForSelector('.rest.over',{timeout:6000});ok('says so',(await p.textContent('.rest')).includes('Rest over'));ok('beeps once',(await p.waitForTimeout(1200),await p.evaluate(()=>beeps))===2);
    const c=active();c.exercises[0].sets[0].t=Date.now()-3e5;await seed(K.data(2,{active:c,extra:{rest:{on:true,secs:15,beep:true}}}));await p.evaluate(()=>{window.beeps=0;const o=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){beeps++;return o.call(this)}});await p.locator('h3').first().tap();await p.waitForTimeout(1200);
    ok('coming back late: shown, no noise',await p.locator('.rest.over').count()===1&&await p.evaluate(()=>beeps)===0);
    a.exercises[0].sets[0].t=Date.now()-3e4;await seed(K.data(2,{active:a,extra:{rest:{on:true,secs:30,beep:false}}}));await p.locator('.rest').click();await p.waitForTimeout(500);await p.locator('[data-m=more]').click();await p.waitForTimeout(600);ok('longer rest counts again',/Rest 0:1/.test(await p.textContent('.rest')));
    await p.evaluate(()=>{const n=Date.now;Date.now=()=>n()+7*36e5;document.dispatchEvent(new Event('visibilitychange'))});ok('back hours later: asks about the workout',(await p.textContent('.sheet')).includes('Still on this workout'));
    a.exercises.forEach(e=>e.sets.forEach(s=>s.t=Date.now()));await seed(K.data(2,{active:a}));ok('all sets done',(await p.textContent('.rest')).includes('All sets done'));
  }
});
