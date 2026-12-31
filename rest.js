/* Rest timer. It starts by itself when a set is ticked and needs no taps: the time left is worked out from the last tick,
   so it is still right after a reload or a trip to another app. Saved in db.extra.rest: on, secs, beep.
   An iPhone web app is paused when the phone locks or another app is open, so it can't sound an alarm then. The settings say so. */
(function(root){
'use strict';
const PRESETS=[60,90,120,180],MIN=15,MAX=600,STEP=15,LONG=3600;
function clean(x){const o=x&&typeof x==='object'?x:{},n=o.secs;return {on:o.on!==false,secs:typeof n==='number'&&isFinite(n)?Math.min(MAX,Math.max(MIN,Math.round(n/STEP)*STEP)):90,beep:o.beep===true}}
/* null: nothing to time. left can go below 0 once the rest is over. */
function timing(active,secs,now){
  if(!active)return null;
  let last=0,open=0;for(const e of active.exercises)for(const s of e.sets){if(!s.t)open++;else if(s.t>last&&s.t<=now+1000)last=s.t} /* ticks from the future mean the clock was moved back */
  if(!open)return {done:true};
  if(!last)return {idle:true};
  const gone=Math.max(0,(now-last)/1000);return {last,gone,left:Math.ceil(secs-gone)};
}
const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const api={clean,timing,clock};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

let H=null,rang=0,sound=null;
const set=()=>clean(H&&H.db.extra?.rest);
const read=()=>{const s=set();return H&&s.on?timing(H.db.active,s.secs,Date.now()):null};
function words(t,secs){
  if(t.done)return 'All sets done';
  if(t.idle)return `Rest timer: ${clock(secs)} after each set`;
  if(t.left>0)return `Rest <b>${clock(t.left)}</b>`;
  return t.gone>LONG?'Ready when you are':`<b>Rest over.</b> ${clock(Math.floor(t.gone))} since your last set`;
}
const isOver=t=>!!t.last&&t.left<=0&&t.gone<=LONG,share=(t,secs)=>t.left>0?Math.min(100,t.left/secs*100):0;
function strip(){
  const s=set(),t=read();if(!t)return '';
  return `<button class="rest ${isOver(t)?'over':''}" data-a="rest.open" aria-label="Rest timer settings"><i style="width:${share(t,s.secs)}%"></i><span>${words(t,s.secs)}</span></button>`;
}
function paint(){
  const el=document.querySelector('.rest');if(!el)return;const s=set(),t=read();if(!t)return;
  const live=t.left>0,html=words(t,s.secs),span=el.lastElementChild;
  if(span.innerHTML!==html)span.innerHTML=html;
  el.firstElementChild.style.width=share(t,s.secs)+'%';
  el.classList.toggle('over',isOver(t));
  /* only as it happens: coming back late shows the time but makes no noise */
  if(t.last&&!live&&rang!==t.last){rang=t.last;if(t.gone-s.secs<2){el.classList.add('flash');if(typeof speak==='function')speak('Rest over');if(s.beep)beep()}}
}
/* iPhones only allow sound after a tap, so get it ready on the taps that are happening anyway */
function wakeSound(){
  if(!H||!set().beep)return;
  try{if(!sound){if(navigator.audioSession)navigator.audioSession.type='ambient'; /* play over music, don't stop it */
    sound=new (root.AudioContext||root.webkitAudioContext)()}if(sound.state!=='running')sound.resume()?.catch?.(()=>{})}catch{sound=null}
}
function beep(){
  if(!sound)return;
  try{[0,.18].forEach((d,i)=>{const o=sound.createOscillator(),g=sound.createGain(),t=sound.currentTime+d;o.type='square';o.frequency.value=i?880:660;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(sound.destination);o.start(t);o.stop(t+.17)})}catch{}
}
/* if the phone won't store it, carry on with the old setting rather than one that will be forgotten */
function store(next){const db=H.db,old=db.extra;if(H.save(next))return true;db.extra=old;return false}
function save(change){store({...set(),...change});H.render()}
function open(){
  const s=set();
  H.sheet(`<div class="stack restset"><h2>Rest timer</h2><p class="small">Starts by itself each time you tick a set.</p>
  <div class="step"><button data-m="less" aria-label="Less rest">−</button><div class="restnow num" role="status">${clock(s.secs)}</div><button data-m="more" aria-label="More rest">+</button></div>
  <div class="row">${PRESETS.map(p=>`<button class="btn" data-m="p${p}" aria-pressed="${p===s.secs}">${clock(p)}</button>`).join('')}</div>
  <button class="btn" data-m="beep" aria-pressed="${s.beep}">Beep when rest is over: ${s.beep?'on':'off'}</button>
  <p class="small muted">Keep the app open to see or hear it. An iPhone pauses web apps when it locks or you switch to another app, so there's no alarm then. The time will still be right when you come back.</p>
  <button class="btn go" data-m="close">Done</button><button class="link" data-m="off">Turn the timer off</button></div>`,m=>{
    if(m==='close'||m==='no')return shut();
    if(m==='off'){shut();return save({on:false})}
    const s=set(),c=m==='beep'?{beep:!s.beep}:{secs:m==='less'?s.secs-STEP:m==='more'?s.secs+STEP:+m.slice(1)},next=clean({...s,...c});
    if(!store(next))return;
    /* change the sheet in place, so fast taps on + and − aren't lost */
    const q=x=>document.querySelector('.restset '+x);q('.restnow').textContent=clock(next.secs);
    PRESETS.forEach(p=>q(`[data-m=p${p}]`).setAttribute('aria-pressed',p===next.secs));const b=q('[data-m=beep]');b.textContent='Beep when rest is over: '+(next.beep?'on':'off');b.setAttribute('aria-pressed',next.beep);
    const t=read();if(t&&t.last)rang=t.left>0?0:t.last; /* a shorter rest mustn't set it off; a longer one rings again */
    if(m==='beep'&&next.beep){wakeSound();beep()}paint();
  });
}
/* a double tap on Done must not reach the sets underneath */
function shut(){H.closeSheet();glass()}
function glass(){const g=document.createElement('div');g.className='glass';document.body.append(g);setTimeout(()=>g.remove(),450)}
const use=f=>(a,b)=>{H=b||a;return f()};
document.addEventListener('pointerup',wakeSound,true);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;
  /* back after hours: get out of the way, so the app can ask if this workout is still going */
  const t=read();if(t&&t.last&&t.gone>=21600&&document.querySelector('.restset'))H.closeSheet();paint()});
setInterval(()=>{try{paint()}catch{}},500);
root.PQRest={left(){const t=read();return t&&t.last&&t.gone<=LONG?Math.max(0,t.left):null}};
root.PQ.add({id:'rest',clean,slots:{timer:use(strip),rest:use(()=>set().on?'':'<button class="link" data-a="rest.on">Turn on the rest timer</button>')},
  acts:{open:use(open),on:use(()=>{save({on:true});glass()}) /* the strip pushes the page down under the finger */}});
})(typeof window!=='undefined'?window:globalThis);
