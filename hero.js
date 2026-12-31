/* The adventurer: an original low-poly character whose muscles grow with the weights you lift.
   He is a few hundred triangles, built and drawn from scratch here. No image files, no libraries.

   Hero.growth(workouts)          -> {shoulders:{stage:1-10, progress:0-1, size:0-1}, chest, back, arms}
   Hero.changes(before, after)    -> ['chest', ...] muscles that reached a new stage
   Hero.mount(element, options)   -> {update(growth), flex(), destroy()}
     options: growth   what Hero.growth returned
              before   earlier growth: plays the change from there to here, once
              pose     'idle' (default) or 'flex'
              height   in CSS pixels, default 280. He is always 3 wide by 4 high.
              turn     starting angle in degrees; 0 faces you, 180 shows his back
              gear     {head, hands, waist, feet} as [r,g,b]: coloured kit he wears
              look     {skin, hair, trousers, shirt, boots} as [r,g,b]
   Dragging sideways turns him and a tap makes him flex. Drawing stops by itself when he leaves the page. */
'use strict';
const Hero=(()=>{
const PARTS=['shoulders','chest','back','arms'],NAMES={shoulders:'Shoulders',chest:'Chest',back:'Back',arms:'Arms'};
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),mix=(a,b,t)=>a+(b-a)*t;

/* ---------- growth rules ----------
   Three quarters comes from getting stronger than your first session, one quarter from turning up.
   Nothing here can go down after a light week. Only deleting or editing logged workouts lowers it. */
const FULL_GAIN=.6,FULL_VISITS=100; /* +60% strength and 100 workouts for that muscle = stage 10 */
const BODY=75; /* pull ups and dips move your body too, so added kg sits on top of a typical bodyweight */
/* Estimated one-rep max, so 60 kg x 10 and 70 kg x 5 can be compared */
const oneRep=(s,load)=>((s.w||0)+(load==='body'?BODY:0))*(1+Math.min(s.r,12)/30);
function growth(workouts){
  const ex=new Map(),visits={shoulders:0,chest:0,back:0,arms:0};
  for(const w of [...(workouts||[])].sort((a,b)=>a.start-b.start)){
    const seen=new Set();
    for(const e of w.exercises){
      if(!PARTS.includes(e.muscle))continue;
      const sets=e.sets.filter(s=>s.t&&!s.warm&&s.r>0);if(!sets.length)continue;
      seen.add(e.muscle);
      const top=Math.max(...sets.map(s=>oneRep(s,e.load)));if(!(top>0))continue;
      const k=e.id+'|'+e.load,x=ex.get(k);
      if(!x){ex.set(k,{first:top,best:top,n:1,gains:{[e.muscle]:0}});continue}
      const near=(a,b)=>Math.abs(Math.log(a/b));
      /* a second session at double or half the first means one of them was mistyped or very light: the third decides */
      if(x.n===1&&(top>x.first*2||top<x.first/2)){x.odd=top;x.n++}
      /* one session counts for at most +25%, so typing 225 for 22.5 can't make a giant */
      else{
        if(x.odd&&near(top,x.odd)<near(top,x.first))x.first=x.best=x.odd;
        x.odd=0;x.best=Math.max(x.best,Math.min(top,x.best*1.25));
      }
      /* moved to another muscle: what it earned for the old one stays there */
      x.n++;x.gains[e.muscle]=Math.max(x.gains[e.muscle]||0,x.best/x.first-1);
    }
    seen.forEach(m=>visits[m]++);
  }
  const out={};
  for(const m of PARTS){
    /* the two most improved exercises, so adding a new one never shrinks him */
    const g=[...ex.values()].filter(x=>m in x.gains).map(x=>x.gains[m]).sort((a,b)=>b-a);
    const gain=((g[0]||0)+(g[1]||0))/2;
    const size=clamp(.75*Math.min(1,gain/FULL_GAIN)**.8+.25*Math.min(1,visits[m]/FULL_VISITS)**.3,0,1);
    const n=size*9+1e-9,stage=Math.min(10,1+Math.floor(n));
    out[m]={stage,progress:stage===10?1:n-Math.floor(n),size};
  }
  return out;
}
const changes=(a,b)=>PARTS.filter(m=>b[m].stage>a[m].stage);
const sizes=g=>Object.fromEntries(PARTS.map(m=>[m,clamp(+(g?.[m]?.size??((g?.[m]?.stage||1)-1+(g?.[m]?.progress||0))/9)||0,0,1)]));

/* ---------- small vector kit: x right, y up, z towards you ---------- */
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const LOOK={skin:[205,146,104],hair:[84,52,30],trousers:[86,74,58],shirt:[104,122,78],boots:[62,42,28]};
const METAL=[[128,104,66],[120,78,44],[164,108,58],[150,154,160],[216,172,60]]; /* rope, leather, bronze, iron, gold */

/* ---------- the body, rebuilt for each drawing ---------- */
function build(z,flex,breath,look,gear={}){
  const tris=[],s=z.shoulders,c=z.chest,b=z.back,a=z.arms,all=(s+c+b+a)/4;
  const L={...LOOK,...look},kit=METAL[Math.min(4,Math.floor(all*5))],shirt=all<.3?L.shirt:null;
  const dark=(col,k)=>col.map(v=>v*k);
  const face=(p,q,r,col,part)=>tris.push({p:[p,q,r],col,part});
  /* joins rings of points into a skin; col may depend on ring and position round it */
  const skin=(rings,col,part)=>{
    const n=rings[0].length,C=typeof col==='function'?col:()=>col,P=typeof part==='function'?part:()=>part;
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const k=(j+1)%n,A=rings[i],B=rings[i+1];
      face(A[j],A[k],B[k],C(i,j),P(i,j));face(A[j],B[k],B[j],C(i,j),P(i,j))}
    for(const [R,i] of [[rings[0],0],[rings[rings.length-1],rings.length-2]])for(let j=1;j<n-1;j++)face(R[0],R[j],R[j+1],C(i,0),P(i,0));
  };
  /* a limb: rings [distance, radius, second radius] along a direction */
  const limb=(from,dir,rs,col,part,n=8)=>{
    const d=norm(dir),u=norm(cross(Math.abs(d[2])>.9?[0,1,0]:[0,0,1],d)),v=cross(d,u);
    skin(rs.map(([t,ru,rv=ru])=>Array.from({length:n},(_,j)=>{const q=(j+.5)/n*2*Math.PI;return add(add(add(from,d,t),u,Math.cos(q)*ru),v,Math.sin(q)*rv)})),col,part);
  };
  const lump=(at,r,col,part,n=8)=>skin([-.92,-.55,0,.55,.92].map(h=>{const k=Math.sqrt(1-h*h);
    return Array.from({length:n},(_,j)=>{const q=(j+.5)/n*2*Math.PI;return[at[0]+Math.sin(q)*r[0]*k,at[1]+h*r[1],at[2]+Math.cos(q)*r[2]*k]})}),col,part);
  const box=(x,y,zz,w,h,d,col)=>limb([x,y-h/2,zz],[0,1,0],[[0,w*.71,d*.71],[h,w*.71,d*.71]],col,null,4);
  const up=breath*.5;

  /* legs: they follow the rest a little, so he never topples over */
  for(const x of [-1,1]){
    const g=1+all*.38,hip=[x*4.7,49,0],knee=[x*6.2,27,1],foot=[x*7,4,-.5];
    limb(hip,add(knee,hip,-1),[[-3,4.6*g],[3,5*g],[12,4.3*g],[22.3,3.1*g]],L.trousers);
    limb(knee,add(foot,knee,-1),[[-1,3.1*g],[6,3.7*g],[12,3*g]],L.trousers);
    limb(knee,add(foot,knee,-1),[[11,3.8*g],[14,3.6*g],[23.5,3]],gear.feet||L.boots);
    box(x*7.2,2,2.2,5.6,4,10.5,gear.feet||L.boots);
  }
  /* torso: [height, half width, front depth, back depth] */
  const lat=b*6.6,T=[
    [49,8,5.4,5.8],[52,8.3+all,5.3,5.4],[57,7.9+all*1.2,5.2+c*.3,5+b*.6],[63,8.8+lat*.55,5.6+c*.9,5.4+b*1.5],
    [70,10+lat+c*.6,6+c*1.6,5.8+b*2.6],[76,10.6+lat*.75+s*1.2,5.6+c*1.7,5.7+b*2.7],[81,9.2+lat*.3+s*2,4.2+c*.7,4.8+b*2.2],[84.3,5+b*2.4,3,3.8+b*1.4],[87,3.1+b*.9,2.8,3+b*.5]];
  const N=14,top=T.map(([y,w,f,k],i)=>Array.from({length:N},(_,j)=>{
    const q=(j+.5)/N*2*Math.PI,co=Math.cos(q),si=Math.sin(q),sq=v=>Math.sign(v)*Math.abs(v)**.8;
    /* the groove down the spine deepens as the back grows */
    const groove=co<-.9&&i>1&&i<7?1-b*.24:1;
    return[sq(si)*w,y+(i>3?up:0),sq(co)*(co>0?f+(i>2&&i<7?breath*.3:0):k*groove)]}));
  const isBack=j=>j>=4&&j<=9;
  skin(top,(i,j)=>{
    if(shirt)return i>6?L.skin:shirt;
    if(isBack(j)&&i>1&&(j===6||j===7))return dark(L.skin,1-.2*b);
    return L.skin},(i,j)=>isBack(j)&&i>1?'back':null);
  const body=shirt||L.skin;
  /* where the torso's surface is at x,y; side 1 is the front, -1 the back */
  const surface=(x,y,side)=>{let i=0;while(i<T.length-2&&T[i+1][0]<y)i++;const q=clamp((y-T[i][0])/(T[i+1][0]-T[i][0]),0,1);
    const w=mix(T[i][1],T[i+1][1],q),d=mix(T[i][side>0?2:3],T[i+1][side>0?2:3],q);return side*d*Math.max(0,1-Math.min(1,Math.abs(x)/w)**2.5)**.4};
  /* a flat plate of muscle with bevelled edges, laid on the torso */
  const plate=(x,pts,depth,side,col,part)=>{
    const m=[0,1].map(i=>pts.reduce((t,p)=>t+p[i],0)/pts.length),lift=breath*(side>0?.3:0);
    const at=([px,py],d)=>[x*px,py+up,surface(px,py,side)+side*d+lift];
    const lo=pts.map(p=>at(p,-1)),hi=pts.map(p=>at([mix(m[0],p[0],.7),mix(m[1],p[1],.74)],depth)),mid=at(m,depth*1.12);
    pts.forEach((_,i)=>{const j=(i+1)%pts.length;face(lo[i],lo[j],hi[j],col,part);face(lo[i],hi[j],hi[i],col,part);face(mid,hi[i],hi[j],col,part)});
  };
  for(const x of [-1,1]){
    /* chest */
    plate(x,[[.3,80],[4.5,81.4],[8.4+c*1.6,79.5],[9.6+c*2.4,75.5],[7.8+c*1.4,71-c*1.2],[3.6,69.6-c*1.6],[.3,70.8-c]],.35+c*3.3,1,body,'chest');
    /* back: the wide lat, then the shoulder blade and trap on top */
    plate(x,[[.7,71],[6,75],[9+lat*.8,75],[8.4+lat*.75,69],[7.4+lat*.3,62],[4,56],[.7,58]],.2+b*2.2,-1,body,'back');
    plate(x,[[.5,85],[3.4+b,84.4],[8+b*2,80.5],[8.6+b*2.6,76],[4.5,72.5],[.5,68]],.4+b*2.9,-1,body,'back');
    /* stomach, once there is no shirt to hide it */
    if(!shirt)for(const y of [54,59.2,64.4])plate(x,[[.3,y],[3.6,y+.3],[3.9,y+4.4],[.3,y+4.8]],.25+all*.6,1,L.skin,null);
  }
  const belt=gear.waist||kit;
  limb([0,48.2,0],[0,1,0],[[0,9.8+all*3.2,7.3+all*1.6],[4,9.4+all*2,7+all*.7]],belt,null,12);
  box(0,50.2,7.1+all*1.3,4.4,4.6,1.4,dark(belt,1.35));

  /* arms: swing between hanging and a double-biceps pose */
  for(const x of [-1,1]){
    const sx=12.1+s*3.3+b*2.2,at=[x*sx,79.3+up+flex*1.6,-.4];
    const ud=norm([x*mix(.2+b*.17+a*.04,1,flex),mix(-1,.16,flex),mix(-.04,.05,flex)]);
    const fd=norm([x*mix(.1+b*.04,-.3,flex),mix(-1,1,flex),mix(.3,.18,flex)]);
    const elbow=add(at,ud,17);
    const r=2.5+a*.5,peak=2.9+a*3.1+flex*a*1.1;
    limb(at,ud,[[-1,r+s*1.2],[5,mix(r,peak,.75)],[9.5,peak,peak*1.06],[14,mix(2.5,3.3,a)],[17.6,2.2+a*.8]],L.skin,'arms',8);
    limb(elbow,fd,[[-1.4,2.1+a*.9],[4,2.7+a*2],[9,2.2+a*1.1],[14.5,1.8+a*.4]],L.skin,'arms',8);
    limb(elbow,fd,[[8.6,2.7+a*1.25],[14,2.2+a*.65]],gear.hands||kit,null,8);
    const hand=add(elbow,fd,16.6);lump(hand,[2.7+a*.5,3,3+a*.5],L.skin,null,6);
    lump(add(at,ud,1.2),[3.6+s*3.4,4.1+s*2.9,3.8+s*2.9],shirt&&s<.35?shirt:L.skin,'shoulders',9);
  }
  /* head */
  const hy=86+up;
  const H=[[0,2.6,2.6],[1,3.6,4],[4,4.5,4.9],[8,4.9,5.1],[11.4,4.4,4.7],[13,2.6,2.9]];
  limb([0,hy,.6],[0,1,0],H.map(([t,u,v])=>[t,u,v]),L.skin,null,10);
  const cap=[[6.6,5.2,3.6,-1.9],[9,5.5,5,-1],[11.8,5.2,5.9,0],[14,3,3.6,0]].map(([t,u,v,o])=>Array.from({length:10},(_,j)=>{const q=(j+.5)/10*2*Math.PI;return[Math.cos(q)*u,hy+t,.6+o+Math.sin(q)*v]}));
  skin(cap,L.hair);
  limb([0,hy+2.6,-2.2],[0,1,0],[[0,3.6,2.6],[5,4.9,3.5]],L.hair,null,8);
  if(gear.head)limb([0,hy+8.7,0],[0,1,0],[[0,5.9,6.3],[1.9,5.8,6.2]],gear.head,null,10);
  for(const x of [-1,1]){
    box(x*1.9,hy+6.6,5.5,1.7,1.1,.6,[240,234,220]);box(x*1.8,hy+6.6,5.8,.8,1.1,.6,[40,34,30]);
    box(x*1.9,hy+8.1,5.6,2.3,.7,.7,L.hair);box(x*4.9,hy+5.8,.8,.9,2.4,1.6,L.skin);
  }
  box(0,hy+5.2,5.9,1.1,2.2,1.6,dark(L.skin,1.04));box(0,hy+2.7,5.1,2.8,.6,.7,dark(L.skin,.62));
  return tris;
}

/* ---------- drawing: turn every triangle, then keep the nearest one at each pixel ---------- */
const LIGHT=norm([-.6,.8,.62]),PITCH=.14;
function draw(ctx,W,H,tris,angle,glow){
  const img=ctx.createImageData(W,H),px=img.data,deep=new Float32Array(W*H).fill(-1e9);
  const k=H/110,cx=W/2,cy=H-6.5*k,ca=Math.cos(angle),sa=Math.sin(angle),cp=Math.cos(PITCH),sp=Math.sin(PITCH);
  const view=p=>{const x=p[0]*ca+p[2]*sa,z=p[2]*ca-p[0]*sa;return[x,p[1]*cp-z*sp,z*cp+p[1]*sp]};
  for(const t of tris){
    const [a,b,c]=t.p.map(view);
    let n=norm(cross(add(b,a,-1),add(c,a,-1)));if(n[2]<0)n=n.map(v=>-v);
    const l=.5+.62*Math.max(0,n[0]*LIGHT[0]+n[1]*LIGHT[1]+n[2]*LIGHT[2]),g=glow?.[t.part]||0;
    const R=mix(t.col[0]*l,255,g*.6),G=mix(t.col[1]*l,214,g*.6),B=mix(t.col[2]*l,90,g*.6);
    const ax=cx+a[0]*k,ay=cy-a[1]*k,bx=cx+b[0]*k,by=cy-b[1]*k,dx=cx+c[0]*k,dy=cy-c[1]*k;
    const area=(bx-ax)*(dy-ay)-(by-ay)*(dx-ax);if(Math.abs(area)<1e-6)continue;
    const x0=Math.max(1,Math.floor(Math.min(ax,bx,dx))),x1=Math.min(W-2,Math.ceil(Math.max(ax,bx,dx)));
    const y0=Math.max(1,Math.floor(Math.min(ay,by,dy))),y1=Math.min(H-2,Math.ceil(Math.max(ay,by,dy)));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const u=((bx-x-.5)*(dy-y-.5)-(by-y-.5)*(dx-x-.5))/area,v=((dx-x-.5)*(ay-y-.5)-(dy-y-.5)*(ax-x-.5))/area,w=1-u-v;
      if(u<0||v<0||w<0)continue;
      const z=u*a[2]+v*b[2]+w*c[2],i=y*W+x;if(z<=deep[i])continue;
      deep[i]=z;px[i*4]=R;px[i*4+1]=G;px[i*4+2]=B;px[i*4+3]=255;
    }
  }
  /* dark outline, then a speckled shadow on the ground */
  const solid=i=>deep[i]>-1e8;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(solid(i))continue;
    if((x&&solid(i-1))||(x<W-1&&solid(i+1))||(y&&solid(i-W))||(y<H-1&&solid(i+W))){px[i*4]=26;px[i*4+1]=18;px[i*4+2]=12;px[i*4+3]=255}
    else if((x+y)%2&&((x-cx)/(23*k))**2+((y-cy+.5*k)/(5*k))**2<1)px[i*4+3]=130;
  }
  ctx.putImageData(img,0,0);
}

/* ---------- putting him on the page ---------- */
let kept=0; /* remembers which way you turned him when the screen is redrawn */
/* If drawing ever fails he just goes missing; logging a workout must never break because of him. */
function mount(el,opt={}){
  try{return start(el,opt)}catch(e){try{el.replaceChildren()}catch{} return{canvas:null,flex(){},update(){},destroy(){}}}
}
function start(el,opt){
  const cv=document.createElement('canvas'),ctx=cv.getContext('2d'),h=opt.height||280,w=h*.75;
  const dpr=Math.max(1,devicePixelRatio||1),dot=Math.max(1,Math.round(dpr*1.35)); /* chunky, but always whole screen pixels */
  cv.width=Math.round(w*dpr/dot);cv.height=Math.round(h*dpr/dot);
  cv.style.cssText=`display:block;width:${cv.width*dot/dpr}px;height:${cv.height*dot/dpr}px;image-rendering:pixelated;touch-action:pan-y;cursor:grab`;
  cv.setAttribute('role','img');
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let to=sizes(opt.growth),from=opt.before?sizes(opt.before):null,t0=performance.now(),angle=opt.turn!=null?opt.turn*Math.PI/180:kept;
  let flexTo=opt.pose==='flex'?1:0,flex=calm?flexTo:0,flexEnd=0,last=0,raf=0,drag=null,dead=false,seen=false,visible=true;
  const label=g=>cv.setAttribute('aria-label','Your adventurer. '+PARTS.map(m=>`${NAMES[m]} stage ${g?.[m]?.stage||1} of 10`).join(', ')+'.');
  const GROW=1500,WAIT=500;
  function paint(now){try{frame(now)}catch{destroy()}}
  function frame(now){
    let z=to,glow=null;
    if(from){
      const t=calm?1:clamp((now-t0-WAIT)/GROW,0,1),e=1-(1-t)**3;
      z={};glow={};for(const m of PARTS){z[m]=mix(from[m],to[m],e);if(to[m]>from[m]+1e-6)glow[m]=Math.sin(t*Math.PI)*(.6+.4*Math.cos(t*18))}
      if(t===1)from=glow=null;
    }
    const f=flex*flex*(3-2*flex);
    draw(ctx,cv.width,cv.height,build(z,f,calm?0:Math.sin(now/900),opt.look,opt.gear),angle,glow);
  }
  function loop(now){
    if(dead)return;
    if(cv.isConnected)seen=true;else if(seen)return destroy();
    if(!visible){raf=0;return} /* scrolled away: stop until he is back */
    raf=requestAnimationFrame(loop);
    const busy=drag||from||flex!==flexTo;
    if(now-last<(busy?30:80))return; /* gentle on the battery when he is only breathing */
    const dt=Math.min(100,now-last);last=now;
    if(flexEnd&&now>flexEnd){flexEnd=0;flexTo=opt.pose==='flex'?1:0}
    flex=calm?flexTo:flexTo>flex?Math.min(flexTo,flex+dt/350):Math.max(flexTo,flex-dt/350);
    paint(now);
  }
  function doFlex(){flexTo=1;flexEnd=performance.now()+1800;if(calm)wakeUp()}
  function destroy(){dead=true;cancelAnimationFrame(raf);eye?.disconnect();cv.remove()}
  /* with Reduce Motion on, he is only redrawn when something changes */
  function wakeUp(){if(!calm||dead)return;flex=flexTo;paint(performance.now());
    if(flexEnd)setTimeout(()=>{if(!dead&&performance.now()>=flexEnd){flexEnd=0;flexTo=opt.pose==='flex'?1:0;wakeUp()}},1850)}
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,a:angle,moved:false};cv.setPointerCapture?.(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;if(Math.abs(d)>5)drag.moved=true;if(drag.moved){angle=kept=drag.a+d*.014;if(calm)wakeUp()}});
  cv.addEventListener('pointerup',()=>{if(drag&&!drag.moved)doFlex();drag=null});
  cv.addEventListener('pointercancel',()=>{drag=null});
  /* browsers already pause this kind of drawing when the app is hidden; this covers scrolling */
  const eye=typeof IntersectionObserver==='function'?new IntersectionObserver(es=>{
    const v=es[es.length-1].isIntersecting;if(v&&!visible&&from)t0=performance.now();visible=v;
    if(v&&!raf&&!calm&&!dead)raf=requestAnimationFrame(loop)}):null;
  label(opt.growth);el.replaceChildren(cv);eye?.observe(cv);
  paint(t0);if(calm)from=null;else raf=requestAnimationFrame(loop);
  return {canvas:cv,flex:doFlex,destroy,update(g){from=calm?null:to;to=sizes(g);t0=performance.now();label(g);wakeUp()}};
}
return {growth,changes,mount,PARTS,NAMES};
})();
if(typeof module!=='undefined')module.exports=Hero;
