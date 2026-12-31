/* Choosing how the hero looks, and which earned loot he wears. The drawing itself is in hero.js.
   Saved as {look:{skin,style,hair,face}, wear:{slot: loot id or 'none'}}. A slot that isn't saved follows the rules in Hero.outfit.
   Loot is checked against what is earned each time he is drawn, so deleting a workout and restoring it brings his kit back. */
'use strict';
{
const loot=ctx=>window.PQGame?.loot(ctx.db)||[];
const saved=ctx=>Hero.clean(ctx.store);
const gear=ctx=>Hero.outfit(loot(ctx),saved(ctx).wear);
const focus=a=>document.querySelector(`[data-a="${a}"]`)?.focus({preventScroll:true}); /* redrawing the page loses it */
const css=document.createElement('style');css.textContent=`
.lookhero{display:grid;justify-items:center;height:168px;position:sticky;top:-20px;z-index:1;margin:8px -16px 0;background:#EADCB8;border-bottom:1px solid #CDB988}
.looks{display:flex;flex-wrap:wrap;gap:9px;margin-top:6px}
.looks button{min-width:46px;min-height:46px}
.looks .tag{font-size:15px;padding:4px 14px;color:var(--chalk)}
.looks .swatch{border-radius:50%;box-shadow:inset 0 0 0 2px #0003;}
.looks [aria-pressed=true]{outline:3px solid var(--gold);outline-offset:1px}
.wearing{display:flex;align-items:center;gap:12px}
.wearing div{flex:none;width:135px;height:180px}
.slot.worn{position:relative}
.slot.worn::after{content:"";position:absolute;right:2px;top:2px;width:10px;height:10px;background:#FFCF3F}
@media(max-height:480px){.lookhero{position:static}}`;
document.head.append(css);

function choose(ctx){
  const now=saved(ctx),row=([k,l])=>`<div role="group" aria-label="${l.name}"><h3>${l.name}</h3><div class="looks">${l.options.map(([id,name,rgb])=>
    `<button class="${rgb?'swatch':'tag'}" data-m="${k}:${id}" aria-pressed="${now.look[k]===id}" ${rgb?`aria-label="${name}" style="background:rgb(${rgb})"`:''}>${rgb?'':name}</button>`).join('')}</div></div>`;
  let own=null;
  ctx.sheet(`<div class="row"><h2 class="grow">Change look</h2><button class="btn go" style="flex:none;width:auto;min-width:96px" data-m="done">Done</button></div><div class="lookhero"></div>${Object.entries(Hero.LOOKS).map(row).join('')}`,m=>{
    if(m==='done'){ctx.closeSheet();return focus('look.choose')}
    const [k,id]=m.split(':'),was=now.look[k];now.look[k]=id;
    if(!ctx.save(now)){now.look[k]=was;ctx.save(now)}
    document.querySelectorAll('.looks [data-m]').forEach(b=>{const [a,c]=b.dataset.m.split(':');b.setAttribute('aria-pressed',now.look[a]===c)});
    own?.dress({look:now.look});ctx.render(); /* the hero on the page behind changes too */
  });
  /* hats come off in here, so you can see the hair you are choosing */
  own=Hero.mount(document.querySelector('.lookhero'),{growth:Hero.growth(ctx.db.workouts),height:164*(PQ.sharp||1),still:PQ.sharp>1,look:now.look,gear:{...gear(ctx),head:null}});
}

PQ.add({
  id:'look',
  clean:s=>Hero.clean(s),
  heroOptions:ctx=>({look:saved(ctx).look,gear:gear(ctx)}),
  slots:{
    hero:()=>typeof Hero==='undefined'?'':'<button class="btn" data-a="look.choose">Change look</button>',
    lootItem:(ctx,l)=>l?.got&&Hero.canWear(l)?`<div class="wearing"><div data-slot="${ctx.esc(l.slot)}"></div><button class="btn" data-a="look.wear" data-id="${ctx.esc(l.id)}">${gear(ctx)[l.slot]===l.id?'Take off':'Wear'}</button></div>`:''
  },
  /* a second, small hero beside the Wear button, so you see it happen; and the loot grid shows each item and what is on */
  mount(root,ctx){
    if(ctx.view!=='hero')return;
    const on=gear(ctx),list=loot(ctx),el=root.querySelector('.wearing div');
    root.querySelectorAll('.slot[data-k=loot]').forEach(b=>{
      const l=list[b.dataset.i],pic=l&&Hero.icon(l,Math.round(36*(PQ.sharp||1))),ic=b.querySelector('.ic');
      if(pic&&ic)ic.style.backgroundImage=`url(${pic})`;
      if(l&&on[l.slot]===l.id){b.classList.add('worn');b.setAttribute('aria-label',l.name+', worn')}
    });
    if(!el)return;
    const hero=Hero.mount(el,{growth:Hero.growth(ctx.db.workouts),height:180*(PQ.sharp||1),still:PQ.sharp>1,look:saved(ctx).look,gear:on,turn:el.dataset.slot==='back'?150:25});
    return()=>hero.destroy();
  },
  acts:{
    choose:(d,ctx)=>choose(ctx),
    wear(d,ctx){ /* no message: it would cover the button, and the picture says it */
      const l=loot(ctx).find(l=>l.id===d.id);if(!l?.got||!Hero.canWear(l))return;
      const now=saved(ctx),old=ctx.store,off=gear(ctx)[l.slot]===l.id;now.wear[l.slot]=off?'none':l.id;
      if(!ctx.save(now)){ctx.save(old);return ctx.render()}
      ctx.render();focus('look.wear');
    }
  }
});
}
