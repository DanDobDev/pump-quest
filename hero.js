/* The adventurer: an original low-poly character whose muscles grow with the weights you lift.
   He is a few hundred triangles, built and drawn from scratch here. No image files, no libraries.

   Hero.growth(workouts)          -> {shoulders:{stage:1-10, progress:0-1, size:0-1}, chest, back, arms, quads, hamstrings, glutes, calves}
   Hero.changes(before, after)    -> ['chest', ...] muscles that reached a new stage
   Hero.mount(element, options)   -> {update(growth), flex(), destroy()}
     options: growth   what Hero.growth returned
              before   earlier growth: plays the change from there to here, once
              pose     'idle' (default) or 'flex'
              height   in CSS pixels, default 280. He is always 3 wide by 4 high.
              turn     starting angle in degrees; 0 faces you, 180 shows his back
              look     {skin, hair, style, face}: ids from Hero.LOOKS
              gear     {slot: loot id}: what he wears, from Hero.outfit
              still    true: drawn once, sharply, and again only when he moves. For big pictures: he is worked out dot by dot
              light    called with (canvas context, width, height) after each drawing: see stage.js
   Hero.outfit(loot, wear)        -> the gear to draw: earned loot only, see the rules beside it
   Hero.icon(loot item)           -> a small picture of that item, as a data URL
   Hero.clean(saved)              -> {look, wear} tidied up; never throws
   mount(...).dress({look, gear}) changes his look or kit without starting again.
   Dragging sideways turns him and a tap makes him flex. Drawing stops by itself when he leaves the page. */
'use strict';
const Hero=(()=>{
const UPPER=['shoulders','chest','back','arms'],LEGS=['quads','hamstrings','glutes','calves'],PARTS=[...UPPER,...LEGS];
const NAMES={shoulders:'Shoulders',chest:'Chest',back:'Back',arms:'Arms',quads:'Quads',hamstrings:'Hamstrings',glutes:'Glutes',calves:'Calves'};
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),mix=(a,b,t)=>a+(b-a)*t;

/* ---------- growth rules ----------
   Three quarters comes from getting stronger than your first session, one quarter from turning up.
   Nothing here can go down after a light week. Only deleting or editing logged workouts lowers it. */
const FULL_GAIN=.6,FULL_VISITS=100; /* +60% strength and 100 workouts for that muscle = stage 10 */
const BODY=75; /* pull ups and dips move your body too, so added kg sits on top of a typical bodyweight */
/* Estimated one-rep max, so 60 kg x 10 and 70 kg x 5 can be compared */
const oneRep=(s,load)=>((s.w||0)+(load==='body'?BODY:0))*(1+Math.min(s.r,12)/30);
/* What each exercise grows: 1 is its own muscle, a half is one that helps.
   Leg exercises are saved under 'other', so library.js says which muscle they are for, going by the name. Old workouts count too. */
const HALF=.5,HIPS=/squat|leg press|lunge|step.?up|dead.?lift|\brdls?\b|good morning|(back|hyper).?extension/i;
function shares(e){
  const name=String(e.name||'');
  if(UPPER.includes(e.muscle)){
    /* a deadlift is logged as back, and works the backs of the legs too */
    return e.muscle==='back'&&/dead.?lift/i.test(name)?{back:1,hamstrings:HALF,glutes:HALF}:{[e.muscle]:1};
  }
  if(e.muscle!=='other')return null;
  let g=null;try{g=globalThis.PQLibrary?.groupOf(e)}catch{}
  if(g==='glutes'&&/adduct|copenhagen/i.test(name))return{quads:1}; /* listed with the hips, but it is the inside of the thigh */
  if(!LEGS.includes(g))return null;
  return(g==='quads'||g==='hamstrings')&&HIPS.test(name)?{[g]:1,glutes:HALF}:{[g]:1};
}
function growth(workouts){
  const ex=new Map(),visits=Object.fromEntries(PARTS.map(m=>[m,0]));
  for(const w of [...(workouts||[])].sort((a,b)=>a.start-b.start)){
    const seen={};
    for(const e of w.exercises){
      const share=shares(e);if(!share)continue;
      const sets=e.sets.filter(s=>s.t&&!s.warm&&s.r>0);if(!sets.length)continue;
      for(const m in share)seen[m]=Math.max(seen[m]||0,share[m]);
      const top=Math.max(...sets.map(s=>oneRep(s,e.load)));if(!(top>0))continue;
      const k=e.id+'|'+e.load,x=ex.get(k);
      if(!x){ex.set(k,{first:top,best:top,n:1,gains:Object.fromEntries(Object.keys(share).map(m=>[m,0]))});continue}
      const near=(a,b)=>Math.abs(Math.log(a/b));
      /* a second session at double or half the first means one of them was mistyped or very light: the third decides */
      if(x.n===1&&(top>x.first*2||top<x.first/2)){x.odd=top;x.n++}
      /* one session counts for at most +25%, so typing 225 for 22.5 can't make a giant */
      else{
        if(x.odd&&near(top,x.odd)<near(top,x.first))x.first=x.best=x.odd;
        x.odd=0;x.best=Math.max(x.best,Math.min(top,x.best*1.25));
      }
      /* moved to another muscle: what it earned for the old one stays there */
      x.n++;for(const m in share)x.gains[m]=Math.max(x.gains[m]||0,(x.best/x.first-1)*share[m]);
    }
    for(const m in seen)visits[m]+=seen[m];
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
const CLOTH={trousers:[62,66,80],shirt:[70,128,104],boots:[104,64,40]};
/* What Dob can choose. Ids are saved on the phone, so keep them fixed. The first of each is the default. */
const LOOKS={
  skin:{name:'Skin',options:[['tan','Tan',[205,146,104]],['fair','Fair',[236,190,158]],['pale','Pale',[246,212,188]],['olive','Olive',[184,134,88]],['brown','Brown',[148,96,62]],['deep','Deep brown',[98,62,42]]]},
  style:{name:'Hair',options:[['short','Short'],['buzz','Buzz cut'],['long','Long'],['curly','Curly'],['bun','Bun'],['bald','Bald']]},
  hair:{name:'Hair colour',options:[['brown','Brown',[84,52,30]],['black','Black',[34,28,28]],['light','Light brown',[134,92,52]],['blond','Blond',[206,166,88]],['ginger','Ginger',[176,84,34]],['grey','Grey',[150,146,142]]]},
  face:{name:'Face',options:[['clean','Clean shaven'],['stubble','Stubble'],['tache','Moustache'],['beard','Beard']]}
};
const choice=(k,id)=>LOOKS[k].options.find(o=>o[0]===id)||LOOKS[k].options[0];

/* ---------- loot he can wear ---------- */
const SLOTS={head:['bobble','sweatband','headphones','helm','crown'],body:['tshirt','hoodie','tabard','cuirass','aegis'],
  hands:['gloves','mitts','gauntlets','heron'],waist:['string','belt','girdle','sash'],feet:['sock','plimsolls','flats','boots','greaves'],
  back:['bag','towel','cloak','mantle'],held:['bottle','shaker','clips','drowned','hum']};
const canWear=l=>!!l&&Object.hasOwn(SLOTS,l.slot)&&SLOTS[l.slot].includes(l.id);
/* These cover muscle, so he only puts them on when asked. Everything else, he wears his newest find. */
const ASK=['body','back'];
function outfit(loot,wear){
  const out={};
  for(const slot in SLOTS){
    const mine=(Array.isArray(loot)?loot:[]).filter(l=>l&&l.got&&l.slot===slot&&canWear(l)),w=wear?.[slot];
    if(w==='none')continue;
    const l=mine.find(l=>l.id===w)||(ASK.includes(slot)?null:mine[mine.length-1]);
    if(l)out[slot]=l.id;
  }
  return out;
}
function clean(x){
  const look={},wear={},o=v=>v&&typeof v==='object'?v:{};
  for(const k in LOOKS)look[k]=choice(k,o(o(x).look)[k])[0];
  for(const k in SLOTS){const v=o(o(x).wear)[k];if(v==='none'||SLOTS[k].includes(v))wear[k]=v}
  return{look,wear};
}
const STEEL=[158,162,170],GOLD=[222,178,64],LEATHER=[112,72,42],WHITE=[232,226,210],INK=[44,40,44];
const BODYWEAR={ /* main, sleeve over the shoulder, whole arm, stomach plates */
  tshirt:{main:[206,200,184],sleeve:[206,200,184]},
  hoodie:{main:[92,104,132],sleeve:[92,104,132],arm:[92,104,132]},
  tabard:{main:[58,82,140],sleeve:[150,150,150]},
  cuirass:{main:STEEL,sleeve:[128,132,142],abs:true},
  aegis:{main:[74,66,92],sleeve:GOLD,abs:true}};
const SHOES={ /* foot, sole, shin (none = trousers), cuff */
  plimsolls:{foot:INK,sole:WHITE},flats:{foot:[166,44,36],sole:WHITE},
  boots:{foot:[96,58,32],sole:INK,shin:[96,58,32],cuff:GOLD},greaves:{foot:STEEL,sole:INK,shin:STEEL,cuff:GOLD,knee:true}};
const GLOVES={ /* left hand, right hand, wrist, size */
  gloves:{l:[60,104,160],r:[198,104,44],size:1.1},mitts:{l:WHITE,r:WHITE,cuff:[206,198,180],size:1.2},
  gauntlets:{l:STEEL,r:STEEL,cuff:STEEL,size:1.2,flare:true},heron:{l:[52,60,68],r:[52,60,68],cuff:[70,128,138],size:1.15,flare:true,trim:GOLD}};
const METAL=[[128,104,66],[120,78,44],[164,108,58],[150,154,160],[216,172,60]]; /* rope, leather, bronze, iron, gold */

/* ---------- the body, rebuilt for each drawing ---------- */
function build(z,flex,breath,look,gear){
  const tris=[],s=z.shoulders,c=z.chest,b=z.back,a=z.arms,all=(s+c+b+a)/4;
  gear=gear||{};
  const L={...CLOTH,skin:choice('skin',look?.skin)[2],hair:choice('hair',look?.hair)[2]},style=choice('style',look?.style)[0],beard=choice('face',look?.face)[0];
  const worn=BODYWEAR[gear.body],kit=METAL[Math.min(4,Math.floor(all*5))],shirt=worn?worn.main:all<.3?L.shirt:null;
  const TRIM=[196,202,206];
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
  const drop=(at,h,w,d,col)=>limb([at[0],at[1]-h,at[2]],[0,1,0],[[0,w*.71,d*.71],[h,w*.71,d*.71]],col,null,4); /* cloth hanging from a point */
  const box=(x,y,zz,w,h,d,col)=>limb([x,y-h/2,zz],[0,1,0],[[0,w*.71,d*.71],[h,w*.71,d*.71]],col,null,4);
  const up=breath*.5;
  /* a chunk with its own outline at each height: [y, half width, front, back], squared off a little */
  const block=(x,z0,rows,col,part,n=12,sq=.78)=>skin(rows.map(([y,w,f,k,lean=0])=>Array.from({length:n},(_,j)=>{const q=(j+.5)/n*2*Math.PI,a=Math.sin(q),c=Math.cos(q),e=v=>Math.sign(v)*Math.abs(v)**sq;return[x+e(a)*w,y+Math.max(0,c)*lean,z0+e(c)*(c>0?f:k)]})),col,part);
  /* a lock of hair, or anything else that bends: from a through b to c, widest in the middle */
  const lock=(a,b,c,w,h,col)=>{const at=t=>[0,1,2].map(i=>(1-t)**2*a[i]+2*t*(1-t)*b[i]+t*t*c[i]),ts=[0,.3,.65,1];
    skin(ts.map((t,i)=>{const P=at(t),d=norm(add(at(Math.min(1,t+.05)),at(Math.max(0,t-.05)),-1)),u=norm(cross(d,add(P,[0,86,-1],-1))),v=cross(u,d),k=[.75,1,.85,.12][i];return[[1,0],[.5,.8],[-.5,.8],[-1,0],[0,-.6]].map(([m,n])=>add(add(P,u,m*w*k),v,n*h*k))}),(i,j)=>j===1?dark(col,1.14):j===0||j===2?col:dark(col,.86))};
  /* a limb that is not round: shape(distance, angle) gives the radius. Angle 0 points away from the body, a quarter turn is the front */
  const flesh=(from,dir,x,ts,shape,col,part,n=12)=>{
    const d=norm(dir),u=norm(cross([0,0,1],d)).map(v=>v*x),v=cross(d,u).map(v=>v*x);
    skin(ts.map(t=>Array.from({length:n},(_,j)=>{const q=j/n*2*Math.PI,r=shape(t,q);return add(add(add(from,d,t),u,Math.cos(q)*r),v,Math.sin(q)*r)})),col,part);
  };
  const bump=(v,mid,wide)=>Math.exp(-(((v-mid)/wide)**2)),turn=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));

  /* legs: only leg training grows them, whatever the rest of him does */
  const Q=z.quads||0,ham=z.hamstrings||0,gl=z.glutes||0,cf=z.calves||0,legs=(Q+ham+gl+cf)/4,shorts=legs>=.25; /* he outgrows his trousers, as he does his shirt */
  const thigh=(t,q)=>{
    const front=Math.max(0,Math.sin(q)),rear=Math.max(0,-Math.sin(q)),out=Math.max(0,Math.cos(q));
    const r=(t<3?mix(4.6,5,(t+3)/6):mix(5,3.1,(t-3)/19.3))+Q*(front*bump(t,9,6.5)*2.3+out*bump(t,8.5,6)*2+bump(turn(q,Math.PI*.74),0,.6)*bump(t,17.6,3.2)*1.7)+ham*rear*bump(t,11,5.6)*3.1;
    /* the lines between the front muscles, down the back, and along the side where front meets back */
    return r*(1-Q*.17*Math.max(bump(turn(q,Math.PI*.31),0,.22),bump(turn(q,Math.PI*.64),0,.22))*bump(t,13,6)-ham*.16*bump(turn(q,Math.PI*1.5),0,.24)*bump(t,13,6)-(Q+ham)*.07*bump(turn(q,-Math.PI*.12),0,.25)*bump(t,11,7))};
  const shank=(t,q)=>{
    const rear=Math.max(0,-Math.sin(q)),side=Math.abs(Math.cos(q));
    const r=(t<6?mix(3.1,3.6,(t+1)/7):mix(3.6,2.6,(t-6)/17))+cf*(rear*bump(t,5.6,4)*2.9+side*bump(t,5.4,3.8)*1.3);
    return r*(1-cf*.17*bump(turn(q,Math.PI*1.5),0,.26)*bump(t,7,4))};
  for(const x of [-1,1]){
    const wide=Math.max(Q,ham)*.9,fx=7+wide*.8,hipAt=[x*(4.7+wide),49,0],knee=[x*(6.2+wide),27,1],foot=[x*fx,4,-.5],leg=add(knee,hipAt,-1),down=add(foot,knee,-1);
    const skinned=shorts?L.skin:L.trousers,g=1+cf*.2;
    flesh(hipAt,leg,x,[-.5,1.5,4,6.5,9,12,15,17.6,20,22.4],thigh,shorts?skinned:(i,j)=>j===0||j===15?TRIM:L.trousers,(i,j)=>j>8?'hamstrings':'quads',16);
    if(shorts)flesh(hipAt,leg,x,[-.5,1.5,4,6.5,9,11.6,12.6],(t,q)=>thigh(t,q)+.45+t*.03,(i,j)=>i===5||j===0||j===15?TRIM:L.trousers,(i,j)=>j>8?'hamstrings':'quads',16);
    flesh(knee,down,x,[-1,2,4,6,8,10,12.5],shank,shorts?skinned:(i,j)=>j===0||j===13?TRIM:L.trousers,'calves',14);
    if(legs>.1)lump([knee[0],knee[1]+.2,knee[2]+2.1],[1.7,2,1.5],skinned,null,6);
    /* the butt: flat until hips are trained, then round, high and further back */
    lump([x*(4.4+gl*1.3),44.6-gl*2.1,-1.7-gl*3.6],[3.7+gl*2,3.6+gl*2.6,3+gl*2.9],L.trousers,'glutes',12);
    /* the Odd Sock really is one sock */
    const sock=gear.feet==='sock'&&x>0,shoe=SHOES[gear.feet]||{foot:L.boots,sole:WHITE,top:true};
    if(sock){
      for(let i=0;i<5;i++)limb(knee,down,[[10+i*2.7,3.7*g-i*.12],[12.7+i*2.7,3.6*g-i*.12]],i%2?WHITE:[214,96,52]);
      box(x*(fx+.2),2,1.7,4.8,3.6,9,[214,96,52]);
    }else{
      if(shoe.shin)limb(knee,down,[[11,3.8*g],[14,3.6*g],[23.5,3]],shoe.shin);else{limb(knee,down,[[12,3*g],[21,2.7]],skinned);if(shoe.top){limb(knee,down,[[15.4,3.25*g],[17.2,3.2*g]],WHITE);limb(knee,down,[[16.9,3.5*g],[18.5,3.05*g],[21.8,2.7]],shoe.foot,null,10)}}
      if(shoe.cuff)limb(knee,down,[[9.6,4.2*g],[12,4.1*g]],shoe.cuff);
      if(shoe.knee)lump([knee[0],knee[1],knee[2]+2.2],[3.4+legs*.8,3.6,2.4+legs*.8],shoe.foot,null,6);
      const X=x*(fx+.3);
      block(X,0,[[0,3,7.2,3.3],[1.5,3.05,7.3,3.4]],shoe.sole);
      block(X,0,[[1.4,2.85,6.9,3.1],[2.9,2.75,6.5,3],[4.6,2.5,3.6,2.9],[6.6,2.35,2.1,2.8]],(i,j)=>i===1&&(j===0||j===11)?dark(shoe.foot,1.1):shoe.foot);
      for(let i=0;i<3;i++)box(X,3.55+i*.85,5.3-i*1.2,2.5,.5,1.1,shoe.sole);
    }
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
  if(shirt&&!worn)limb([0,83.6+up,-.3],[0,1,0],[[0,5.9+b*2.2,4.2+b],[1,5.1+b*2.2,3.9+b]],dark(shirt,.72),null,12);
  /* where the torso's surface is at x,y; side 1 is the front, -1 the back */
  const surface=(x,y,side)=>{let i=0;while(i<T.length-2&&T[i+1][0]<y)i++;const q=clamp((y-T[i][0])/(T[i+1][0]-T[i][0]),0,1);
    const w=mix(T[i][1],T[i+1][1],q),d=mix(T[i][side>0?2:3],T[i+1][side>0?2:3],q);return side*d*Math.max(0,1-Math.min(1,Math.abs(x)/w)**2.5)**.4};
  /* a flat plate of muscle with bevelled edges, laid on the torso */
  const plate=(x,pts,depth,side,col,part,fibre=0,inset=.7)=>{
    const m=[0,1].map(i=>pts.reduce((t,p)=>t+p[i],0)/pts.length),lift=breath*(side>0?.3:0);
    const at=([px,py],d)=>[x*px,py+up,surface(px,py,side)+side*d+lift];
    const lo=pts.map(p=>at(p,-1)),hi=pts.map(p=>at([mix(m[0],p[0],inset),mix(m[1],p[1],inset+.04)],depth)),mid=at(m,depth*1.12);
    pts.forEach((_,i)=>{const j=(i+1)%pts.length;face(lo[i],lo[j],hi[j],col,part);face(lo[i],hi[j],hi[i],col,part);face(mid,hi[i],hi[j],i%2?dark(col,1-fibre):col,part)});
  };
  for(const x of [-1,1]){
    /* chest */
    plate(x,[[.3,80.4],[4.5,82],[9.4+c*1.2+s,81],[10.6+c*2.4+s*.6,76.5],[8.4+c*2,71.4-c*1.2],[4,69.6-c*1.8],[.3,71-c*1.2]],.3+c*2.7,1,body,'chest',c*.1,.8);
    /* back: the wide lat, then the shoulder blade and trap on top */
    plate(x,[[.9,69],[6,75],[9+lat*.8,75],[8.4+lat*.75,69],[7.4+lat*.3,62],[4,56],[.9,59]],.2+b*2.2,-1,body,'back',b*.08,.78);
    plate(x,[[.5,85],[3.4+b,84.4],[8+b*2,80.5],[8.6+b*2.6,76],[4.5,72.5],[.5,68]],.4+b*2.3,-1,body,'back');
    plate(x,[[4.6,79],[8+b*2,80],[9+b*2.5,77],[7.4+b*1.6,74.2],[5,74.6]],.4+b*3,-1,body,'back',b*.05);
    plate(x,[[.7,86],[3+b,85.6],[7+b*1.6,83],[4+b*.5,77],[1.6,68.5],[.7,68.5]],.4+b*3.1,-1,body,'back',b*.05,.76);
    /* the two columns beside the spine */
    plate(x,[[.8,51],[3.2,51],[3.8,57],[3,64],[.8,65]],.1+b*1.9,-1,body,'back');
    /* stomach, once there is no shirt to hide it */
    if(!shirt||worn?.abs)for(const [i,y] of [53.2,58.6,64].entries())plate(x,[[.12,y],[2.2,y-.3],[3.9+i*.2,y+.5],[4.2+i*.25,y+2.6],[3.9+i*.2,y+4.7],[.12,y+5.2]],.12+all*1.15,1,shirt?dark(shirt,.94):L.skin,null,0,.66);
    if(!shirt){
      /* sides of the waist, then the ribs' little fingers of muscle under the chest */
      plate(x,[[4.7,52.6],[7.2+all,53.4],[7.8+all*1.2,58.5],[7,63.4],[4.8,61]],.02+all*.7,1,L.skin,null);
      for(let i=0;i<3;i++)plate(x,[[5.2+i*.3,61.6+i*3],[7.4+i*.6+lat*.25,63.4+i*3],[8.6+i*.5+lat*.3,66.4+i*3],[6.6+i*.4,65+i*3]],.05+(all+b)*.5,1,L.skin,null,0,.5);
    }
    if(!worn||gear.body==='tshirt'){
      /* collarbone, and the cords of the neck */
      const bone=(A,B,w)=>limb([A[0],A[1]+up,A[2]],add(B,A,-1),[[0,w],[Math.hypot(...add(B,A,-1)),w*.8]],L.skin,null,5);
      if(!shirt)bone([x*1.2,81.6,surface(1.2,81.6,1)+.1],[x*(7.6+s*1.8),82.8,1.6],.75);
      bone([x*.9,82.4,2.7],[x*2.7,87.8,.2],.95+all*.35);
    }
  }
  const hip=9.3+all*.9+Math.max(Q,ham)*2.8,hipF=7.3+all*.9+Math.max(Q,gl)*.9,W=gear.waist;
  const band=(y,h,col,k=1)=>limb([0,y,0],[0,1,0],[[0,hip*k,hipF*k],[h,(9.4+all*1.4+legs*.8)*k,(7+all*.7)*k]],col,null,12);
  if(W==='string'){band(49.4,1.4,[206,186,138]);for(const x of [-1,1]){box(x*1.6,50.2,hipF+.3,2.4,1.8,1,[206,186,138]);drop([x*1,49.6,hipF+.5],x>0?7:5,.8,.8,[206,186,138])}}
  else if(W==='belt'){band(47.6,5.6,INK,1.03);box(0,50.4,hipF+.3,4.8,4,1.4,STEEL)}
  else if(W==='girdle'){band(47.2,6.6,LEATHER,1.05);for(const x of [-1,0,1])box(x*6,50.4,hipF*(x?.86:1.02)+.2,3.8,4.8,1.4,[176,116,62])}
  else if(W==='sash'){band(48,4.6,[122,56,146],1.03);box(5,49.8,hipF*.9,3.4,3.6,2,[150,80,176]);drop([5.6,49,hipF*.9],17,3.4,1,[122,56,146]);drop([3.4,49,hipF],12,2.8,1,[150,80,176])}
  else{band(48.5,3.3,kit);band(51.2,.7,dark(kit,1.25),1.02);limb([0,50.1,hipF-.7],[0,0,1],[[0,2.7,2.3],[1.3,2.5,2.1]],dark(kit,1.3),null,6);limb([0,50.1,hipF+.3],[0,0,1],[[0,1.4,1.2],[.5,1.3,1.1]],dark(kit,.6),null,6)}

  /* extras on the chest */
  const front=(x,y,out=0)=>surface(x,y,1)+c*2.3+out;
  if(gear.body==='tshirt'){box(0,73+up,front(0,73,.1+c*3),9,3,1.2,[186,62,50]);box(0,69.4+up,front(0,69,-.4+c*2.7),6,1.2,1.4,[70,96,150])}
  if(gear.body==='hoodie'){limb([0,81+up,-2.6],[0,1,-.25],[[0,6+b*2,4],[3,6.8+b*2,4.6],[5.6,5.4+b,3.6]],dark(shirt,.85),null,10);box(0,59+up,surface(0,59,1)+.4,10,6,1.4,dark(shirt,.85));for(const x of [-1,1])drop([x*1.7,81+up,front(1.7,79,.2)],7,.7,.7,WHITE)}
  if(gear.body==='tabard'){for(const side of [1,-1]){
      /* the flap falls from the belt over the front of the legs, or over the butt */
      const out=side>0?6.2+Q*2.8:-7.2-Math.max(ham*2.3,gl*5.6),bend=[0,43.4,side>0?mix(hipF+.4,out,.4):out],at=[0,28,out],d=add(bend,at,-1),n=Math.hypot(...d),e=add([0,49,side*(hipF+.4)],bend,-1);
      limb(at,d,[[0,9.4,1.1],[n,8.8,1.1]],[58,82,140],null,4);limb(bend,e,[[0,8.8,1.1],[Math.hypot(...e),8.6,1.1]],[58,82,140],null,4);limb(at,d,[[0,9.5,1.4],[2.4,9.5,1.4]],GOLD,null,4)}
    for(let i=0;i<3;i++)box(0,77-i*3.6+up,front(0,76-i*3.6,.2+c*2.7),8,1.6,1.4,GOLD)}
  if(gear.body==='cuirass')limb([0,81.6+up,-b*2.4],[0,1,0],[[0,8.4+b*2,5.6+b*3.4],[2.4,5.6+b*2.2,4.6+b*3]],GOLD,null,12);
  if(gear.body==='aegis'){lump([0,75+up,front(0,75,.4)],[3.6,3.6,1.5],GOLD,null,8);lump([0,75+up,front(0,75,1.3)],[1.9,1.9,1.3],[120,220,214],null,6)}

  /* a strap or strip of cloth through a list of points, one each side */
  const strap=(path,r,col)=>{for(const x of [-1,1]){const P=path(x);for(let i=0;i<P.length-1;i++){const A=[P[i][0],P[i][1]+up,P[i][2]],d=add(P[i+1],P[i],-1);limb(A,d,[[-.3,r,.8],[Math.hypot(...d)+.3,r,.8]],col,null,4)}}};
  /* on his back */
  const behind=6+b*6.4,shoulderW=10+s*3+b*3;
  /* rows from the collar down; the last strip is the trim */
  const cape=(len,wide,col,edge,fur)=>{const R=[84,80,72,60,46,86-len,83-len].map((y,i)=>Array.from({length:9},(_,j)=>{const q=(j/8-.5)*2.7,t=i/6,w=mix(shoulderW*.86,shoulderW*wide,t);
      return[Math.sin(q)*w,y+up*(1-t),-(i?.45+.55*Math.cos(q):.3+.4*Math.cos(q))*(behind+2.4+i*.6+Math.max(0,gl*5-b*6.4)*Math.min(1,i/4))+(j%2?.8:-.4)*Math.min(1,i/2)+breath*.15*i]}));
    for(let i=0;i<6;i++)for(let j=0;j<8;j++){const k=i===5?edge:j%2?dark(col,.9):col;face(R[i][j],R[i][j+1],R[i+1][j+1],k,null);face(R[i][j],R[i+1][j+1],R[i+1][j],k,null)}
    if(!fur)strap(x=>[[x*shoulderW*.7,83.6,-3],[x*shoulderW*.6,83.4,2],[x*3.4,80,front(3.4,79,.6)]],1.3,edge);lump([0,(fur?80.6:79.6)+up,fur?behind*.97+.2:front(0,79,1)],[2,2,1.2],edge,null,6)};
  if(gear.back==='cloak')cape(62,1.25,[54,92,66],[176,150,86]);
  if(gear.back==='mantle'){cape(70,1.5,[140,34,40],GOLD,true);limb([0,79.5+up,-.6],[0,1,0],[[0,shoulderW+.6,behind+.8],[3,shoulderW*.9,behind*.92],[5.4,5+b*2.4,5+b*1.6]],(i,j)=>j%2?[222,212,190]:[186,172,146],null,14)}
  if(gear.back==='bag'){const z=-7.6-b*5.4;box(0,68+up,z,14,16,4.4,[74,142,84]);box(0,69+up,z-2.2,7,5,.8,WHITE);strap(x=>[[x*4.6,75,z+1.2],[x*5,82.5,-5.6-b*5.4],[x*5.4,85.6,-3],[x*5.6,84.4,3],[x*6,76,front(6,76,2)],[x*8,66,front(7.4,66,1.2)],[x*(9.4+b*2.6),63,0],[x*6.4,62,z+2]],1.1,[60,116,70])}
  if(gear.back==='towel'){limb([0,83+up,-.8],[0,1,0],[[0,7.4+b*2.2,5+b*1.6],[3,5+b*2,4.4+b]],WHITE,null,10);strap(x=>[[x*5.2,85,-1],[x*5.6,83,3],[x*5.6,78,front(5.6,78,1.4+c*2.4)],[x*5.6,72,front(5.6,73,1.4+c*2.4)],[x*5.6,x>0?63:66,front(5.6,70,.8+c*2.4)]],2.4,WHITE);strap(x=>[[x*5.6,x>0?64.6:67.6,front(5.6,70,1.2+c*2.4)],[x*5.6,x>0?63.4:66.4,front(5.6,70,1.2+c*2.4)]],2.5,[84,130,176])}

  /* arms: swing between hanging and a double-biceps pose */
  const held=(h,x,col)=>{
    const H=gear.held,bell=(len,R,plates,bar,trim)=>{const D=norm([-.55*(1-flex*.6),0,1]);limb(add(h,D,-len),D,[[0,.9],[len*2,.9]],bar,null,6);
      for(const e of [-1,1])plates.forEach((k,i)=>{limb(add(h,D,e*(len-1.4-i*2.6)-1.1),D,[[0,R*k],[2.2,R*k]],i%2?dark(trim,.8):trim,null,8)})};
    if(H==='clips'){for(const e of [-1,1])box(h[0]+e*1.7,h[1]-1,h[2]+3.6,1.2,5,2,STEEL);box(h[0],h[1]+1.6,h[2]+3.8,4.6,1.3,2.2,[190,50,40]);return}
    if(x<0||!H)return; /* everything else goes in one hand */
    const cup=(h2,r1,r2,col,lid)=>{limb([h[0],h[1]-4,h[2]+2.6],[0,1,0],[[0,r1],[h2,r2]],col,null,8);limb([h[0],h[1]-4+h2,h[2]+2.6],[0,1,0],[[0,r2*1.08],[1.8,r2*1.05]],lid,null,8);limb([h[0],h[1]-2.2+h2,h[2]+2.6],[0,1,0],[[0,.9],[1.6,.8]],lid,null,6);box(h[0],h[1],h[2]+4.9,5.2,2.8,1.6,col)};
    if(H==='bottle')cup(9,2.3,2.1,[92,164,204],[46,84,150]);
    if(H==='shaker')cup(8.4,2.3,3.1,[196,196,190],INK);
    if(H==='drowned')bell(8,4.6,[.8,1],[150,150,140],[66,140,122]);
    if(H==='hum')bell(15,5.4,[.62,.85,1],[220,214,190],GOLD);
  };
  for(const x of [-1,1]){
    const sx=12.1+s*3.3+b*2.2,at=[x*sx,79.3+up+flex*1.6,-.4];
    const ud=norm([x*mix(.2+b*.17+a*.04,1,flex),mix(-1,.16,flex),mix(-.04,.05,flex)]);
    const fd=norm([x*mix(.1+b*.04,-.3,flex),mix(-1,1,flex),mix(.3,.18,flex)]);
    const elbow=add(at,ud,17);
    /* the slope from neck to shoulder, so the arm grows out of the body instead of being pinned on */
    {const A=[x*1.8,84.6+up+b*.5,-1.5-b*.7],d=add(add(at,[-x*.3,.5+s*.5-flex*.6,0]),A,-1),n=Math.hypot(...d);limb(A,d,[[0,2.3+b*.8,2.4+b*.7],[n*.45,1.9+b*1+s*.4,2.9+b*.8],[n*.85,2.4+s*1.2,2.8+s*1.5],[n*1.1,1.6+s*1.1,2+s*1.3]],body,'back',9)}
    /* upper arm: biceps in front, triceps behind, a groove between them. Flexing rolls the biceps up to the top */
    const bi=mix(Math.PI/2,.35,flex),cutA=.05+a*.22;
    flesh(at,ud,x,[-1,3,5.5,8,10.5,13,15.5,17.6],(t,q)=>{
      const f=turn(q,bi),front=Math.max(0,Math.cos(f)),rear=Math.max(0,-Math.cos(f)),bone=mix(2.6+s*.8,2.2+a*.7,clamp(t/16,0,1));
      const r=bone+front*bump(t,9.8,4.6)*(.5+a*3.2+flex*a*1.7)+rear*bump(t,6.8,5.4)*(.5+a*3.3)+(1-front-rear)*bump(t,8,5)*a*1.5;
      return r*(1-cutA*bump(f,Math.PI/2,.35)*bump(t,9.5,5))},worn?.arm||L.skin,'arms');
    /* forearm: thick just below the elbow, narrow at the wrist, split along its length */
    flesh(elbow,fd,x,[-1.4,1.5,4,6.5,9,14.5],(t,q)=>{
      const r=mix(2.1+a*.7,1.7+a*.4,clamp(t/14,0,1))+bump(t,3.6,3.8)*(.5+a*1.6)*(1+.28*Math.cos(q));
      return r*(1-cutA*.75*Math.max(bump(turn(q,Math.PI/3),0,.3),bump(turn(q,Math.PI),0,.3))*bump(t,4.5,4))},worn?.arm||L.skin,'arms');
    const gl=GLOVES[gear.hands],size=gl?.size||1,big=gl?.flare?1.25:1.04;
    if(gl?.cuff||!worn?.arm)limb(elbow,fd,[[8.6,(2.7+a*1.25)*(gl?.cuff?big:1)],[14,(2.2+a*.65)*(gl?.cuff?1.06:1)]],gl?.cuff||kit,null,8);
    if(gl?.trim)limb(elbow,fd,[[7.6,(2.8+a*1.3)*big],[9,(2.8+a*1.3)*big]],gl.trim,null,8);
    const hand=add(elbow,fd,16.6),hc=gl?(x>0?gl.r:gl.l):L.skin,K=size*(1.1+a*.2),grip=flex>.5||(gear.held&&(x>0||gear.held==='clips')),inn=norm(cross(fd,[0,0,1])).map(v=>v*x),fwd=norm(cross(inn,fd)).map(v=>v*x);
    if(grip){limb(add(hand,fd,-2.4*K),fd,[[0,1.7*K,1.9*K],[1.3*K,2.2*K,2.5*K],[3.8*K,2.2*K,2.5*K],[4.9*K,1.5*K,1.9*K]],hc,null,8);limb(add(add(hand,fwd,1.7*K),inn,1.1*K),add(fd,inn,.5),[[-1.2*K,.8*K],[2*K,.75*K]],dark(hc,.95),null,5)}
    else{limb(add(hand,fd,-2.6*K),fd,[[0,1.25*K,1.6*K],[1.5*K,1.35*K,2.2*K],[3.4*K,1.3*K,2.25*K]],hc,null,8);
      const kn=add(hand,fd,.7*K),fg=norm(add(fd,inn,.28));for(let i=0;i<4;i++)limb(add(kn,fwd,(1.65-i*1.1)*K),fg,[[0,.95*K,.56*K],[2.1*K,.9*K,.55*K],[(3.6-Math.abs(i-1.3)*.5)*K,.55*K,.4*K]],i%2?dark(hc,.93):hc,null,5);
      limb(add(add(hand,fwd,1.7*K),fd,-1.4*K),norm(add(add(fd,fwd,.55),inn,.3)),[[0,.85*K],[2*K,.8*K],[3.4*K,.5*K]],dark(hc,.97),null,5)}
    held(hand,x,gl?(x>0?gl.r:gl.l):L.skin);
    /* shoulder cap: front, side and rear heads running down the arm to a point */
    const R=3.55+s*2.75,top=3.1+s*1.5,down=(7.4+s*5.2)*mix(1,.82,flex);
    if(worn||!shirt||s>=.35)flesh(add(at,ud,1.4),ud,x,[-.96,-.78,-.45,0,.3,.55,.8,1].map(h=>h<0?h*top:h*down),(t,q)=>{
      const h=t<0?t/top:t/down,out=turn(q,0),k=h<0?Math.sqrt(1-h*h):1-.92*h**1.7;
      return R*k*(1+.1*Math.cos(q))*(1-(.02+s*.17)*Math.max(bump(out,Math.PI/4,.3),bump(out,Math.PI*.75,.3))*bump(h,.35,.4))},
      worn?worn.sleeve:shirt&&s<.35?shirt:L.skin,'shoulders',14);
    if(shirt&&!worn)limb(at,ud,[[-3.6,1.5+s,1.7+s],[-2.2,2.9+s*2,3+s*2],[0,3.5+s*2.4,3.6+s*2.6],[5.8,3.5+a*2.2+s*.8,3.6+a*2.4+s*.8],[6.8,3.5+a*2.2+s*.7,3.6+a*2.4+s*.7]],(i)=>i?dark(shirt,.78):shirt,'shoulders',12);
  }
  /* head */
  const hy=86+up;
  /* head: a few clear planes, a square jaw and a chin */
  const shade=beard==='stubble'?L.skin.map((v,i)=>mix(v,L.hair[i],.36)):beard==='beard'?L.hair:L.skin,ahead=j=>j<4||j>7;
  block(0,.5,[[hy-.1,2.1,4.3,1],[hy+1.5,3.5,4.75,3],[hy+3.6,4.15,4.75,4.2]],(i,j)=>ahead(j)?shade:L.skin,null,12,.72);
  block(0,.5,[[hy+3.6,4.15,4.75,4.2],[hy+6.6,4.7,4.7,5],[hy+8.6,4.6,5.1,5.2],[hy+11.4,4.3,4.5,4.9],[hy+13.1,2.9,2.8,3.3],[hy+13.9,1.2,1.1,1.5]],L.skin,null,12,.72);
  if(beard==='beard')block(0,.9,[[hy-1.3,2.1,4.3,.5],[hy+.6,3.5,5.2,1],[hy+2,3.6,5,1]],L.hair,null,12,.75);
  if(beard==='beard'||beard==='tache')for(const x of [-1,1])limb([x*.1,hy+3.95,5.75],[x,-.28,-.12],[[0,.62,.5],[1.5,.55,.5],[2.6,.2,.3]],dark(L.hair,1.1),null,5);
  const G=gear.head,cap=(k,col)=>skin([[6.6,5.2,3.6,-1.9],[9,5.5,5,-1],[11.8,5.2,5.9,0],[14,3,3.6,0]].map(([t,u,v,o])=>Array.from({length:10},(_,j)=>{const q=(j+.5)/10*2*Math.PI;return[Math.cos(q)*u*k,hy+mix(11,t,k>1?k:k*k),.6+o+Math.sin(q)*v*k]})),col);
  const nape=(k,col,down=0)=>limb([0,hy+2.6-down,-2.2],[0,1,0],[[0,3.6*k,2.6*k],[5+down,4.9*k,3.5*k]],col,null,8);
  if(style==='buzz'){const h=L.hair.map((v,i)=>mix(v,L.skin[i],.35));cap(.97,h);nape(.96,h)}
  else if(style!=='bald'){
    const tight=['sweatband','headphones','crown'].includes(G);if(style==='curly'&&G!=='helm'){if(tight)cap(1,L.hair);for(const [x,y,q,r] of tight?[[0,13.4,.2,4.2],[-4.4,5.4,-3,2.8],[4.4,5.4,-3,2.8],[0,5.4,-3.6,3.8]]:[[0,12.4,.4,4.6],[-3.6,11.4,1.6,3.5],[3.6,11.4,1.6,3.5],[-4.6,8.8,-1.6,3.5],[4.6,8.8,-1.6,3.5],[0,9,-3.8,4.6],[0,5.4,-3.6,3.8]])lump([x,hy+y,q],[r,r*.8,r],L.hair,null,7)}
    else if(style==='short'){ /* clipped sides, and a thick top swept up and across */
      const clip=L.hair.map((v,i)=>mix(v,L.skin[i],.22));cap(.985,clip);nape(.97,clip);
      if(G!=='helm'){const y=hy,h=L.hair,low=tight?.45:1,T=(a,b,c,w,d)=>lock([a[0],y+a[1],a[2]],[b[0],y+a[1]+(b[1]-a[1])*low,b[2]],[c[0],y+a[1]+(c[1]-a[1])*low,c[2]],w,d,h);
        T([3.6,11,3.4],[4.2,15.4,3.4],[1.6,14.2,-2.4],1.7,1);T([2,11.3,4.6],[2.4,16.8,5.4],[-1,15,-1.4],1.8,1.2);T([.1,11.4,5],[-.2,17.4,6.4],[-3,15,0],1.8,1.25);T([-1.9,11.2,4.7],[-2.8,16.4,5.6],[-4.6,13.2,.4],1.7,1.1);T([-3.5,10.9,3.4],[-5,14.2,3.2],[-4.8,11.6,-1.8],1.5,.9);
        T([2.8,12.4,.6],[3.6,15.6,-2],[2.4,11.2,-5],1.9,1);T([.2,13,.6],[.2,16.6,-2.2],[0,11.4,-5.8],2.1,1.1);T([-2.6,12.4,.4],[-3.6,15.2,-2],[-2.4,11.2,-5],1.9,1)}}
    else cap(1,L.hair);
    if(style!=='short')nape(1,L.hair);
    if(style==='long'){limb([0,hy-5,-3.4],[0,1,0],[[0,3.8,1.6],[4,5,2.4],[12,5.3,3.2]],L.hair,null,8);for(const x of [-1,1])drop([x*4.9,hy+9.6,.2],10,1.6,3.4,L.hair)}
    if(style==='bun'&&G!=='helm'&&G!=='crown')lump([0,hy+13.2,-3.4],[2.7,2.5,2.7],L.hair,null,7);
  }
  const hug=style==='bald'?.88:1,ring=(y,h,col,k=1)=>{k*=hug;return limb([0,hy+y,.1],[0,1,0],[[0,5.8*k,6.3*k],[h,5.7*k,6.2*k]],col,null,10)};
  if(G==='bobble'){const hy=86+up+(style==='curly'?1.2:0);lump([0,hy+14.6,-.6],[1.9,1.5,1.9],[226,92,140],null,7);if(style!=='bald'&&style!=='buzz')lump([0,hy+16,-.8],[1.5,1.3,1.5],L.hair,null,6)}
  if(G==='sweatband'){ring(8.8,2.4,[196,48,40]);ring(9.7,.7,WHITE,1.03)}
  if(G==='headphones'){for(let i=0;i<8;i++){const p=q=>[Math.cos(q)*6.4,hy+7+Math.sin(q)*(style==='bald'?7:8.3),.2],A=p(i/8*Math.PI),B=p((i+1)/8*Math.PI),d=add(B,A,-1);limb(A,d,[[-.2,1,1.2],[Math.hypot(...d)+.2,1,1.2]],INK,null,4)}
    for(const x of [-1,1]){limb([x*5,hy+6.6,.4],[x,0,0],[[0,3],[2,2.8]],INK,null,8);limb([x*7,hy+6.6,.4],[x,0,0],[[0,1.9],[.7,1.7]],[196,48,40],null,8)}}
  if(G==='helm'){limb([0,hy+8.6,.1],[0,1,0],[[0,6.2,6.6],[3.4,5.9,6.3],[6,3.6,4],[7.2,.8,.9]],STEEL,null,10);ring(8.4,1.6,GOLD,1.1);
    for(const x of [-1,1])box(x*5.6,hy+5.4,.4,1.4,7,5.4,dark(STEEL,.86));limb([0,hy+2.4,-3.4],[0,1,0],[[0,5.2,3.2],[6.6,6,3.8]],dark(STEEL,.86),null,8);box(0,hy+7,6.8,1.3,4,.9,STEEL)}
  if(G==='crown'){ring(9.8,2.6,GOLD,1.03);for(let i=0;i<8;i++){const q=(i+.5)/8*2*Math.PI,x=Math.cos(q)*5.6,v=Math.sin(q)*6.1;limb([x,hy+12,v],[0,1,0],[[0,1.3],[3.1,.35]],GOLD,null,4);if(v>4)lump([x*1.05,hy+11.1,v*1.08],[.9,.9,.7],[190,40,60],null,5)}}
  /* features: brow, eyes that look where he faces, a straight nose, a calm mouth */
  for(const x of [-1,1]){
    box(x*2,hy+6.75,5.0,2.1,1.25,.7,[244,240,230]);box(x*1.85,hy+6.75,5.3,1.05,1.25,.3,[62,88,104]);box(x*1.85,hy+6.7,5.42,.55,.7,.25,[22,20,24]);
    box(x*2.05,hy+7.5,5.12,2.4,.3,.75,dark(L.hair,.6));
    limb([x*.95,hy+8.5,5.5],[x,.12,-.2],[[0,.42,.5],[1.5,.5,.5],[2.9,.22,.35]],dark(L.hair,.85),null,5);
    lump([x*4.85,hy+6.4,.2],[.62,1.7,1.15],dark(L.skin,.97),null,6);
  }
  {const S=L.skin,A=[-.55,hy+8.3,5.3],B=[.55,hy+8.3,5.3],C=[-1.15,hy+4.9,5.1],D=[1.15,hy+4.9,5.1],E=[-.4,hy+5.35,6.75],F=[.4,hy+5.35,6.75];
    face(A,B,F,dark(S,1.06));face(A,F,E,dark(S,1.06));face(A,E,C,S);face(B,D,F,S);face(C,E,F,dark(S,.7));face(C,F,D,dark(S,.7))}
  box(0,hy+2.95,5.15,3,.38,.6,dark(L.skin,.45));box(0,hy+2.3,5.15,2,.45,.5,dark(L.skin,1.02));
  return tris;
}

/* ---------- drawing: turn every triangle, then keep the nearest one at each pixel ---------- */
const LIGHT=norm([-.6,.8,.62]),PITCH=.14;
/* The rarest finds twinkle: purple for epic, gold for legendary */
const SHINE={cuirass:1,heron:1,mantle:1,drowned:1,greaves:1,sash:1,crown:2,aegis:2,hum:2};
function twinkle(px,W,H,gear,now){
  const kit=Object.values(gear||{}).map(id=>SHINE[id]||0).filter(Boolean);if(!kit.length)return;
  const rnd=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)},k=H/112;
  const dot=(x,y,c,a)=>{if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;px[i]=c[0];px[i+1]=c[1];px[i+2]=c[2];px[i+3]=Math.max(px[i+3],a)};
  for(let i=0;i<Math.min(6,kit.length+2);i++){
    const t=now/1500+i*.37,life=t%1,seed=Math.floor(t)*7+i*31,c=kit[i%kit.length]===2?[255,226,120]:[206,164,255];
    const x=Math.round(W/2+(rnd(seed)-.5)*56*k),y=Math.round(H-6.5*k-(12+rnd(seed+.5)*78)*k),r=life<.2||life>.8?0:life<.35||life>.65?1:2;
    if(life>.9)continue;
    dot(x,y,[255,255,240],255);for(let q=1;q<=r;q++)for(const [a,b] of [[q,0],[-q,0],[0,q],[0,-q]])dot(x+a,y+b,c,255);
  }
}
function draw(ctx,W,H,tris,angle,glow,gear,now,fit,sizes,soft){
  const img=ctx.createImageData(W,H),px=img.data,deep=new Float32Array(W*H).fill(-1e9);
  let k=H/112,cx=W/2,cy=H-6.5*k;const ca=Math.cos(angle),sa=Math.sin(angle),cp=Math.cos(PITCH),sp=Math.sin(PITCH);
  const view=p=>{const x=p[0]*ca+p[2]*sa,z=p[2]*ca-p[0]*sa;return[x,p[1]*cp-z*sp,z*cp+p[1]*sp]};
  if(fit){ /* fill the picture with whatever was passed in */
    const P=tris.flatMap(t=>t.p.map(view)),x=P.map(p=>p[0]),y=P.map(p=>p[1]),x0=Math.min(...x),x1=Math.max(...x),y0=Math.min(...y),y1=Math.max(...y);
    k=Math.min((W-4)/(x1-x0),(H-4)/(y1-y0));cx=W/2-(x0+x1)/2*k;cy=H/2+(y0+y1)/2*k;
  }
  for(const t of tris){
    const [a,b,c]=t.p.map(view);
    let n=norm(cross(add(b,a,-1),add(c,a,-1)));if(n[2]<0)n=n.map(v=>-v);
    const e=sizes?.[t.part]||0,lit=Math.max(0,n[0]*LIGHT[0]+n[1]*LIGHT[1]+n[2]*LIGHT[2]);
    /* a bigger muscle is lit more sharply: darker in shadow, with a sheen where the light hits it square on */
    const l=.5-e*.07+(.62+e*.1)*lit+(t.part?(.06+e*.16)*lit**8:0),g=glow?.[t.part]||0;
    /* warm light, cool shade, and a thin cool edge down the far side */
    const cool=1-Math.min(1,lit*1.25),edge=Math.max(0,n[0]-.45)*Math.max(0,.55-n[2])*2.2;
    const R=mix(t.col[0]*l*(1.03-cool*.1)+edge*34,255,g*.6),G=mix(t.col[1]*l*(1-cool*.03)+edge*52,214,g*.6),B=mix(t.col[2]*l*(.97+cool*.16)+edge*78,90,g*.6);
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
  const solid=i=>deep[i]>-1e8;
  /* soft shade wherever something nearby stands proud, which is what makes the lines between muscles read */
  const reach=[1,2.4].map(v=>clamp(Math.round(v*k*.55),1,3)),around=Int32Array.from([[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]].flatMap(([x,y])=>reach.map(d=>Math.round(y*d)*W+Math.round(x*d))));
  for(let y=3;y<H-3;y++)for(let i=y*W+3,end=y*W+W-3;i<end;i++){const z=deep[i];if(z<-1e8)continue;
    let o=0;for(let n=0;n<16;n++){const up=deep[i+around[n]]-z;if(up>.25)o+=up>2.05?1:(up-.25)/1.8}
    if(o){const v=Math.min(.42,o*.045),j=i*4;px[j]*=1-v*.86;px[j+1]*=1-v;px[j+2]*=1-v*1.04}
  }
  /* dark outline, then a speckled shadow on the ground */
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(solid(i))continue;
    if((x&&solid(i-1))||(x<W-1&&solid(i+1))||(y&&solid(i-W))||(y<H-1&&solid(i+W))){px[i*4]=26;px[i*4+1]=18;px[i*4+2]=12;px[i*4+3]=255}
    else if(!fit&&(soft||(x+y)%2)){const d=((x-cx)/(23*k))**2+((y-cy+.5*k)/(5*k))**2;if(d<1)px[i*4+3]=soft?150*Math.min(1,(1-d)*2.5):130}
  }
  twinkle(px,W,H,gear,now);
  ctx.putImageData(img,0,0);
}

/* A small picture of one piece of loot by itself: draw him with and without it, and keep only what changed. */
const icons={};
function icon(l,px=36){
  if(!canWear(l))return'';
  return icons[l.id+px]||=(()=>{
    const z={shoulders:.5,chest:.5,back:.5,arms:.5},key=t=>t.p.flat().map(v=>v.toFixed(2)).join()+t.col.map(Math.round);
    const bare=new Set(build(z,0,0,{},{}).map(key)),side=l.slot==='hands'||l.slot==='held'; /* one hand is enough */
    const tris=build(z,0,0,{},{[l.slot]:l.id}).filter(t=>!bare.has(key(t))&&(!side||t.p[0][0]>0));
    const cv=document.createElement('canvas');cv.width=cv.height=px;
    draw(cv.getContext('2d'),px,px,tris,({back:155,held:62,feet:35}[l.slot]??20)*Math.PI/180,null,null,0,true,z);
    return cv.toDataURL();
  })();
}

/* ---------- putting him on the page ---------- */
let kept=0; /* remembers which way you turned him when the screen is redrawn */
/* If drawing ever fails he just goes missing; logging a workout must never break because of him. */
function mount(el,opt={}){
  try{return start(el,opt)}catch(e){try{el.replaceChildren()}catch{} return{canvas:null,dress(){},flex(){},update(){},destroy(){}}}
}
function start(el,opt){
  let look=opt.look,gear=opt.gear;
  const cv=document.createElement('canvas'),ctx=cv.getContext('2d'),h=opt.height||280,w=h*.75;
  const dpr=Math.max(1,devicePixelRatio||1),dot=Math.max(1,Math.round(dpr)); /* chunky, but always whole screen pixels */
  cv.width=Math.round(w*dpr/dot);cv.height=Math.round(h*dpr/dot);
  cv.style.cssText=`display:block;width:${cv.width*dot/dpr}px;height:${cv.height*dot/dpr}px;image-rendering:pixelated;touch-action:pan-y;cursor:grab`;
  cv.setAttribute('role','img');
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let to=sizes(opt.growth),from=opt.before?sizes(opt.before):null,t0=performance.now(),angle=opt.turn!=null?opt.turn*Math.PI/180:kept;
  let flexTo=opt.pose==='flex'?1:0,flex=calm||opt.still&&!opt.before?flexTo:0,flexEnd=0,last=0,raf=0,drag=null,dead=false,seen=false,visible=true;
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
    draw(ctx,cv.width,cv.height,build(z,f,calm||opt.still?0:Math.sin(now/900),look,gear),angle,glow,gear,calm||opt.still&&!from?450:now,false,z,opt.still);
    try{opt.light?.(ctx,cv.width,cv.height)}catch{} /* a look may shine its own light on the finished picture */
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
    if(opt.still){const moving=drag?.moved||from||flex!==flexTo;size(moving?.5:1);paint(now);if(!moving&&!flexEnd){cancelAnimationFrame(raf);raf=0}return}
    paint(now);
  }
  /* fewer dots while he moves, so it stays smooth */
  const W0=cv.width,H0=cv.height;
  function size(q){const w=Math.round(W0*q);if(cv.width!==w){cv.width=w;cv.height=Math.round(H0*q)}}
  function kick(){if(opt.still&&!calm&&!raf&&!dead)raf=requestAnimationFrame(loop)}
  function doFlex(){flexTo=opt.still&&opt.pose==='flex'?0:1;flexEnd=performance.now()+1800;if(calm)wakeUp();kick()}
  function destroy(){dead=true;cancelAnimationFrame(raf);eye?.disconnect();cv.remove()}
  /* with Reduce Motion on, he is only redrawn when something changes */
  function wakeUp(){kick();if(!calm||dead)return;flex=flexTo;paint(performance.now());
    if(flexEnd)setTimeout(()=>{if(!dead&&performance.now()>=flexEnd){flexEnd=0;flexTo=opt.pose==='flex'?1:0;wakeUp()}},1850)}
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,a:angle,moved:false};cv.setPointerCapture?.(e.pointerId);kick()});
  cv.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;if(Math.abs(d)>5)drag.moved=true;if(drag.moved){angle=kept=drag.a+d*.014;if(calm)wakeUp();kick()}});
  cv.addEventListener('pointerup',()=>{if(drag&&!drag.moved)doFlex();drag=null;kick()});
  cv.addEventListener('pointercancel',()=>{drag=null;kick()});
  /* browsers already pause this kind of drawing when the app is hidden; this covers scrolling */
  const eye=typeof IntersectionObserver==='function'?new IntersectionObserver(es=>{
    const v=es[es.length-1].isIntersecting;if(v&&!visible&&from)t0=performance.now();visible=v;
    if(v&&!raf&&!calm&&!dead)raf=requestAnimationFrame(loop)}):null;
  label(opt.growth);el.replaceChildren(cv);eye?.observe(cv);
  paint(t0);if(calm)from=null;else raf=requestAnimationFrame(loop);
  return {canvas:cv,dress(d){if(d.look)look=d.look;if(d.gear)gear=d.gear;wakeUp()},flex:doFlex,destroy,update(g){from=calm?null:to;to=sizes(g);t0=performance.now();label(g);wakeUp()}};
}
return {growth,changes,mount,LEGS,outfit,clean,canWear,icon,LOOKS,SLOTS,PARTS,NAMES};
})();
if(typeof module!=='undefined')module.exports=Hero;
