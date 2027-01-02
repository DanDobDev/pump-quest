/* Foes for the Stage look: small faceted 3D models, lit and drawn here into a PNG.
   StageFoe.url(build, colour, state, size) gives a cached data URL, or '' if drawing fails.
   Model space: x right, y up, z towards you, ground at y = 0. A depth buffer sorts everything, so solids may overlap freely. */
(()=>{'use strict';
/* light, main, dark, accent. Same order of hue as SKINS in art.js. */
const SKINS=[['#C3CAD8','#8D97AB','#565F74','#F2B63C'],['#9ADB72','#55AB49','#2D6C3B','#F2B63C'],['#FF9478','#DE4D42','#8C2433','#F7C64F'],['#8AC2FF','#4486E8','#254C98','#F2B63C'],['#C8ACFF','#8B66DF','#4F3694','#F7C64F'],['#7FE5D5','#33AEA1','#18655F','#F2B63C'],['#FFD574','#E59D2E','#94561B','#4486E8']];
const INK='#171A24',WHITE='#FBFAF5',BONE='#F3EAD3',STEEL='#8B97AE',IRON='#3A4152',SKIN='#E8AA80',GOLD='#F2B63C',PINK='#F27D93',WOOD='#8C5F3C';
const PI=Math.PI,cos=Math.cos,sin=Math.sin;
let T,seed,st,fixed; /* triangles so far: x y z three times, then r g b */
const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const memo={},rgb=h=>memo[h]||(memo[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
const turn=(p,r)=>{if(!r)return p;let [x,y,z]=p,c=cos(r[0]),s=sin(r[0]);[y,z]=[y*c-z*s,y*s+z*c];c=cos(r[1]);s=sin(r[1]);[x,z]=[x*c+z*s,z*c-x*s];c=cos(r[2]);s=sin(r[2]);return [x*c-y*s,x*s+y*c,z]};
const put=(p,c,r)=>{p=turn(p,r);return [p[0]+c[0],p[1]+c[1],p[2]+c[2]]};

/* ---------- solids ---------- */
function poly(v,col){const c=rgb(col);for(let i=2;i<v.length;i++)T.push([...v[0],...v[i-1],...v[i],...c])}
const G=(1+Math.sqrt(5))/2,unit=v=>{const l=Math.hypot(...v);return v.map(n=>n/l)};
const IV=[[-1,G,0],[1,G,0],[-1,-G,0],[1,-G,0],[0,-1,G],[0,1,G],[0,-1,-G],[0,1,-G],[G,0,-1],[G,0,1],[-G,0,-1],[-G,0,1]].map(unit);
const mid=(a,b)=>unit([a[0]+b[0],a[1]+b[1],a[2]+b[2]]);
const BALL=[[...'0b505101707a0ab1595b4ba2a7671839434232636838949524b62a867981'].map(c=>IV[parseInt(c,16)]).reduce((a,v,i)=>(i%3?a[a.length-1].push(v):a.push([v]),a),[])];
for(let k=0;k<2;k++)BALL.push(BALL[k].flatMap(([a,b,c])=>{const x=mid(a,b),y=mid(b,c),z=mid(c,a);return [[a,x,z],[b,y,x],[c,z,y],[x,y,z]]}));
/* a ball or egg; jit makes it lumpy */
function ball(c,r,col,k=1,jit=0,rot){
  if(+r===r)r=[r,r,r];const lump={};
  for(const f of BALL[k])poly(f.map(v=>{const id=v[0].toFixed(2)+v[1].toFixed(2)+v[2].toFixed(2),j=lump[id]||(lump[id]=1+(rnd()-.5)*jit);return put([v[0]*r[0]*j,v[1]*r[1]*j,v[2]*r[2]*j],c,rot)}),col)}
/* rings of [radius, height] joined up: hats, robes, plates, rocks */
function spin(c,rings,col,n=10,o={}){
  const w=o.w||1,d=o.d||1,cols=o.cols||[],R=rings.map(([r,y],k)=>Array.from({length:n},(_,i)=>{const a=(i+(o.off||0))/n*2*PI,j=1+(rnd()-.5)*(o.jit||0),q=o.wave&&k===0?1+.14*(i%2):1;return put([cos(a)*r*w*j*q,y+(o.wave&&k===0?(i%2)*o.wave:0),sin(a)*r*d*j*q],c,o.rot)}));
  for(let k=1;k<R.length;k++)for(let i=0;i<n;i++){const j=(i+1)%n;poly([R[k-1][i],R[k-1][j],R[k][j],R[k][i]],cols[k-1]||col)}
  if(rings[0][0])poly(R[0],o.lo||cols[0]||col);if(rings[rings.length-1][0])poly(R[R.length-1],o.hi||cols[cols.length-1]||col)}
/* a bendy pipe through points: limbs, horns, coils, tails */
function tube(p,r,col,n=6,cols){
  let last;const at=k=>Array.isArray(r)?r[0]+(r[1]-r[0])*k/(p.length-1):r;
  p.forEach((q,k)=>{const a=p[Math.max(0,k-1)],b=p[Math.min(p.length-1,k+1)],t=unit([b[0]-a[0]+1e-6,b[1]-a[1],b[2]-a[2]]),u=unit(Math.abs(t[1])>.9?[0,t[2],-t[1]]:[t[2],0,-t[0]]),v=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]],g=at(k);
    const ring=Array.from({length:n},(_,i)=>{const e=i/n*2*PI,c=cos(e)*g,s=sin(e)*g;return [q[0]+u[0]*c+v[0]*s,q[1]+u[1]*c+v[1]*s,q[2]+u[2]*c+v[2]*s]});
    if(last)for(let i=0;i<n;i++){const j=(i+1)%n;poly([last[i],last[j],ring[j],ring[i]],cols?cols[(k-1)%cols.length]:col)}else poly(ring,cols?cols[0]:col);
    last=ring});
  poly(last,cols?cols[(p.length-2)%cols.length]:col)}
function box(c,s,col,rot){const v=[];for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])v.push(put([x*s[0],y*s[1],z*s[2]],c,rot));
  for(const f of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])poly(f.map(i=>v[i]),col)}
/* a weight plate; rot turns its axle, which starts upright */
const plate=(c,r,t,col,rot)=>spin(c,[[r*.95,-t],[r,-t*.6],[r,t*.6],[r*.95,t],[r*.74,t],[r*.7,t*.55],[r*.34,t*.55],[r*.3,t*1.25],[r*.12,t*1.25]],col,12,{rot,cols:[col,col,col,col,IRON,col,col,'#D5DAE4'],hi:INK});
const SIDE=[0,0,PI/2];
function bell(c,w,r,col,rot=SIDE){const e=(k,s)=>put([0,k*w,0],c,rot);tube([e(-1.25),e(1.25)],.05,'#D5DAE4',6);for(const s of [-1,1]){plate(e(s),r,.09,col,rot);plate(e(s*.76),r*.72,.07,IRON,rot)}}

/* ---------- faces: features find the front of whatever has been built so far ---------- */
function front(x,y){let best=-9;for(const t of T){
  const d=(t[4]-t[7])*(t[0]-t[6])+(t[6]-t[3])*(t[1]-t[7]);if(Math.abs(d)<1e-9)continue;
  const a=((t[4]-t[7])*(x-t[6])+(t[6]-t[3])*(y-t[7]))/d,b=((t[7]-t[1])*(x-t[6])+(t[0]-t[6])*(y-t[7]))/d;
  if(a>=-.001&&b>=-.001&&a+b<=1.001)best=Math.max(best,a*t[2]+b*t[5]+(1-a-b)*t[8])}return best<-8?0:best}
/* two eyes and brows. mood: angry, sleepy, smug, sweet. Hurt looks worried with one shiner, beaten gets crosses. */
function eyes(x,y,gap,r,lid,mood='angry',o={}){
  const z=[-1,1].map(s=>front(x+s*gap,y)),r2=o.r2||r;
  [-1,1].forEach((s,i)=>{const q=i?r2:r,X=x+s*gap,Z=Math.max(z[i],Math.max(...z)-.12);
    ball([X,y,Z],[q,q*1.06,q*.5],o.white||WHITE,2);
    if(st==='beaten'){for(const a of [-1,1])box([X,y,Z+q*.5],[q*.78,q*.17,q*.12],INK,[0,0,a*PI/4]);return}
    const tiny=st==='hurt'?.36:.5;
    ball([X-q*.26,y-q*(mood==='sleepy'?.3:.05),Z+q*.38],[q*tiny,q*tiny*1.2,q*.2],INK,1);
    ball([X-q*.1,y+q*.2,Z+q*.55],q*.13,WHITE,0);
    const shut=st==='hurt'&&i?.12:mood==='sleepy'?.3:mood==='smug'?.45:0;
    if(shut)ball([X,y+q*(shut+.42),Z+q*.06],[q*1.12,q*.72,q*.62],st==='hurt'&&i?'#8A4F9E':lid,1);
    const tilt=st==='hurt'?.42:{angry:-.42,sleepy:.1,smug:-.12,sweet:.2}[mood];
    if(!o.bald)box([X-s*q*.06,y+q*(st==='hurt'?1.42:mood==='angry'?.98:1.25),Z+q*.42],[q*1.12,q*.24,q*.3],o.brow||INK,[0,0,-s*tilt])})}
/* teeth: a pattern of tooth heights, up from the lower lip when negative */
function mouth(x,y,w,h,teeth=[],o={}){
  const z=front(x,y)+.02;
  if(st==='beaten'){ball([x,y,z],[w*.5,h*1.25,.07],INK,1);ball([x+w*.2,y-h*1.1,z+.07],[w*.26,h*1.05,.06],PINK,1);return}
  if(st==='hurt'){ /* a wobbly line */
    const n=6;for(let i=0;i<n;i++){const X=x-w+(i+.5)*w*2/n;box([X,y,z],[w/n*1.22,h*.26,.06],INK,[0,0,i%2?.6:-.6])}
    return}
  if(o.smile){const n=7;for(let i=0;i<n;i++){const k=(i-3)/3;box([x+k*w,y+k*k*h*o.smile,z],[w/5.5,h*.32,.06],INK,[0,0,k*.7*o.smile])}return}
  ball([x,y,z-.02],[w,h,.1],INK,2);
  const n=teeth.length;teeth.forEach((t,i)=>{if(t)box([x-w*.74+(n>1?i*w*1.48/(n-1):w*.74),y+(t>0?h*(.8-Math.abs(t)*.5):-h*(.8-Math.abs(t)*.5)),z+.07],[w*.68/n,h*.55*Math.abs(t),.045],i===o.gold?GOLD:WHITE)})}
/* knocks for the hurt and beaten looks: a crossed plaster, and a lump on the head */
function knocks(px,py,bx,by,bz=0,k=1){if(!st)return;const z=front(px,py)+.02;
  for(const a of [-1,1])box([px,py,z+a*.012],[.24*k,.075*k,.035],a>0?'#F6C9A0':'#EDB98C',[0,0,a*.75]);box([px,py,z+.03],[.07*k,.06*k,.035],'#D99868',[0,0,.75]);
  if(by){ball([bx,by,bz],[.15*k,.17*k,.15*k],PINK,1);ball([bx,by+.12*k,bz+.03],.07*k,'#FFC1CB',1)}}

/* ---------- the twelve ---------- */
const foot=(x,z,col,s=1)=>ball([x,.13*s,z+.08],[.24*s,.16*s,.32*s],col,1);
const BUILDS={
golem([a,b,c,d]){
  for(const s of [-1,1]){spin([s*.42,0,0],[[.36,0],[.38,.3],[.28,.62]],c,6,{jit:.15});
    ball([s*1.02,1.72,0],[.46,.42,.44],a,1,.28);ball([s*1.24,1.08,.12],[.29,.36,.3],c,1,.25);ball([s*1.26,.55,.26],[.43,.42,.44],b,1,.28)}
  ball([0,1.32,0],[.98,.82,.68],b,1,.24);ball([0,2.02,.22],[.52,.44,.46],a,1,.14);
  ball([-.98,2.08,0],[.4,.13,.34],'#6DB955',1,.3);ball([.12,2.44,.12],[.38,.11,.32],'#6DB955',1,.3);
  tube([[.18,2.46,.1],[.2,2.68,.1],[.3,2.78,.12]],.03,'#3E8A45',4);ball([.33,2.82,.14],.1,d,0);
  eyes(0,2.06,.21,.15,b);mouth(0,1.79,.24,.07,[1,1,0,1]);
  const z=front(.3,1.3);for(const [x,y,r] of [[.2,1.42,.8],[.3,1.22,-.7],[.18,1.02,.7]])box([x,y,z],[.17,.028,.06],d,[0,0,r]);
  knocks(-.4,1.35,-.28,2.46,.2);return {fall:-1.25}},
ogre([a,b,c,d]){ /* on the bench, and staying there */
  box([0,.62,0],[1.42,.13,.42],'#C8434B');box([0,.47,0],[1.36,.05,.36],IRON);for(const s of [-1,1]){box([s*1.08,.24,0],[.07,.24,.07],STEEL);box([s*1.08,.05,0],[.09,.05,.46],IRON)}
  for(const s of [-1,1]){tube([[s*.4,.92,.1],[s*.56,.88,.72],[s*.56,.3,.76]],[.3,.18],b,7);foot(s*.58,.8,c,1.05);
    tube([[s*.82,1.76,0],[s*1.22,1.35,.16],[s*1.08,.92,.3]],[.3,.2],b,7);ball([s*1.06,.84,.32],.23,a,1)}
  ball([0,1.32,0],[.92,.72,.66],b,2,.05);ball([0,1.2,.16],[.74,.56,.6],BONE,1);
  ball([0,2.16,.12],[.6,.52,.5],a,2,.04);ball([0,1.96,.3],[.52,.27,.38],b,1);
  for(const s of [-1,1]){tube([[s*.42,2.48,.05],[s*.66,2.7,.05],[s*.64,2.94,.05]],[.15,.02],BONE,6);tube([[s*.56,2.2,0],[s*.92,2.32,-.06]],[.15,.03],a,5)}
  eyes(0,2.28,.21,.15,b);mouth(0,1.93,.34,.1);if(st!=='beaten')for(const s of [-1,1])tube([[s*.24,1.92,.68],[s*.26,2.17,.74]],[.075,.012],WHITE,5);
  tube([[-.5,1.3,.62],[-.58,1.72,.42],[-.5,1.96,-.06]],.13,WHITE,4,[WHITE,'#7FB4F2']);
  knocks(.3,1.42,.1,2.68,.12);return {fall:-1.2}},
beast([a,b,c,d]){
  for(const [x,z] of [[-.48,.34],[-.48,-.34],[.78,.32],[.78,-.32]]){tube([[x,.8,z],[x,.2,z]],[.28,.17],z>0?b:c,6);spin([x,0,z],[[.21,0],[.19,.2]],INK,6)}
  ball([.2,1.12,0],[1.02,.66,.62],b,2,.07);ball([-.4,1.42,0],[.64,.62,.6],c,1,.26);
  tube([[1.15,1.35,0],[1.5,1.62,0],[1.46,1.98,0]],[.09,.05],b,5);ball([1.46,2.06,0],[.15,.2,.15],c,1,.3);
  const o=T.length;ball([0,0,0],[.55,.52,.5],b,2,.05);ball([0,-.22,.36],[.38,.27,.34],a,1);
  for(const s of [-1,1]){tube([[s*.36,.3,0],[s*.86,.4,.05],[s*1.02,.84,.12]],[.19,.02],BONE,7);tube([[s*.42,.1,-.1],[s*.84,-.04,-.12]],[.15,.04],c,5);ball([s*.15,-.14,.68],[.07,.06,.05],INK,1)}
  tube(Array.from({length:9},(_,i)=>[cos(i/8*2*PI)*.14,-.34+sin(i/8*2*PI)*.14,.72]),.035,d,5);
  const add=T.splice(o),keep=T;T=add;eyes(0,.16,.24,.14,b);if(st)knocks(.26,.4,0,.54,.05);add.forEach(t=>{for(let i=0;i<9;i+=3){const p=put([t[i],t[i+1],t[i+2]],[-1.02,1.42,.3],[.1,-.35,0]);t[i]=p[0];t[i+1]=p[1];t[i+2]=p[2]}});T=keep;for(const t of add)T.push(t);
  return {yaw:-.38,fall:-2.5}},
wyrm([a,b,c,d]){ /* a gym cable with a title */
  const p=[];for(let i=0;i<=42;i++){const k=i/42,e=k*2*PI*2.5+2.2,r=.98-.4*k;p.push([cos(e)*r,.2+.78*k,sin(e)*r*.75])}
  const q=p[42];for(const v of [[.35,1.22,.12],[.42,1.62,-.05],[.12,1.92,-.02],[-.2,2.1,.12]])p.push([(q[0]*0)+v[0],v[1],v[2]]);
  tube(p,.2,b,7,[b,b,a,a]);
  tube([[p[0][0],.2,p[0][2]],[-.98,.22,.85],[-1.3,.3,.8]],[.12,.07],c,6);
  const h=[-1.46,.42,.78];tube([[h[0]-.22,h[1]-.2,h[2]],[h[0]+.12,h[1]-.12,h[2]],[h[0],h[1]+.22,h[2]],[h[0]-.32,h[1]+.12,h[2]],[h[0]-.22,h[1]-.2,h[2]]],.055,'#D5DAE4',5);
  ball([-.3,2.3,.24],[.5,.42,.5],a,2,.04);ball([-.36,2.15,.56],[.37,.25,.4],b,1);
  for(const s of [-1,1]){poly([[-.3+s*.38,2.36,.1],[-.3+s*1.02,2.72,-.1],[-.3+s*.92,2.3,-.12],[-.3+s*.96,1.92,-.1],[-.3+s*.36,2.02,.1]],c);poly([[-.3+s*.42,2.3,.12],[-.3+s*.88,2.54,-.05],[-.3+s*.84,2.12,-.05],[-.3+s*.4,2.1,.12]],PINK)}
  for(let i=-2;i<=2;i++)tube([[-.3+i*.15,2.62,.22],[-.3+i*.2,2.9+(2-Math.abs(i))*.1,.2]],[.085,.02],GOLD,4);ball([-.3,3.12,.2],.075,'#F4506E',1);
  eyes(-.3,2.4,.22,.16,c,'smug');if(st!=='beaten')for(const s of [-1,1])for(const j of [0,1])box([-.3+s*(.4+j*.05),2.5-j*.09,.62],[.09,.018,.02],INK,[0,0,s*(.5-j*.3)]);
  mouth(-.36,2.12,.23,.07,[],{smile:.9});if(!st)tube([[-.4,2.08,.92],[-.46,1.94,1.1],[-.56,1.88,1.14]],[.035,.02],'#F4506E',4);
  knocks(.38,1.45,-.02,2.68,.2,.9);return {fall:-1.15,yaw:-.36}},
knight([a,b,c,d]){ /* curls in the rack, both hands busy */
  poly([[-.62,1.8,-.3],[.62,1.8,-.3],[.98,.16,-.62],[.3,.26,-.6],[-.3,.14,-.6],[-.95,.24,-.6]],'#D8434B');
  for(const s of [-1,1]){tube([[s*.3,.85,0],[s*.34,.16,.02]],[.25,.19],c,7);foot(s*.36,.06,b,1.05);ball([s*.32,.52,.14],[.2,.18,.16],a,1);
    ball([s*.8,1.68,0],[.38,.34,.38],a,1);tube([[s*.88,1.52,.05],[s*.98,1.08,.24],[s*.72,1.36,.74]],[.21,.16],b,7);ball([s*.7,1.42,.78],.19,c,1)}
  spin([0,.72,0],[[.44,0],[.46,.24],[.7,.86],[.56,1.16]],b,8,{d:.7,cols:[c,b,a]});box([0,.88,.32],[.14,.1,.06],GOLD);
  bell([0,1.42,.88],1.08,.42,d);
  spin([0,1.8,.02],[[.42,0],[.5,.2],[.5,.62],[.36,.84],[.08,.92]],a,8,{off:.5,cols:[b,a,a,b]});
  box([0,2.2,.48],[.4,.085,.06],INK);box([0,2.02,.5],[.045,.22,.05],GOLD);box([0,2.36,.49],[.42,.04,.05],GOLD);
  if(st==='beaten')for(const s of [-1,1])for(const r of [-1,1])box([s*.2,2.2,.56],[.1,.024,.02],'#FFE08A',[0,0,r*.78]);
  else for(const s of [-1,1])box([s*.2-.04,2.2,.55],[st==='hurt'&&s>0?.05:.09,st==='hurt'&&s>0?.02:.045,.03],'#FFE08A',[0,0,st==='hurt'?-s*.35:s*.25]);
  if(st==='hurt')tube([[0,2.7,0],[.12,2.95,-.1],[.34,2.86,-.3]],[.09,.07],'#D8434B',5);
  else tube([[0,2.66,0],[.04,2.98,-.02],[.3,3.12,-.14],[.62,2.96,-.26],[.74,2.62,-.34]],[.12,.17],'#D8434B',6,['#D8434B','#FF7A6B']);
  knocks(.3,1.16,.34,2.62,.24,.85);return {fall:-1.2}},
blob([a,b,c,d]){ /* the bench is still in there somewhere */
  const flat=st==='beaten'?.42:st==='hurt'?.86:1,w=st==='beaten'?1.3:1;
  spin([0,0,0],[[1.18*w,0],[1.24*w,.16*flat],[1.12*w,.6*flat],[1.04*w,1.12*flat],[.85*w,1.56*flat],[.52*w,1.88*flat],[.18,2.04*flat]],b,13,{d:.8,jit:.09,cols:[c,b,b,a,a,a]});
  tube([[0,1.96*flat,0],[0,2.2*flat,0],[-.22,2.36*flat,.02]],[.24,.03],a,7);
  for(const [x,y,z,r] of [[-1.1,.14,.5,.24],[1.18,.13,.42,.27],[.45,.12,.95,.26],[-.5,.1,.92,.18]])ball([x*w,y,z],[r*1.2,r*.8,r],c,1);
  box([1.02*w,.95*flat,-.1],[.5,.1,.26],'#C8434B',[0,.2,.38]);box([1.36*w,.76*flat,-.1],[.05,.34*flat,.05],STEEL,[0,0,.38]);
  ball([-.42*w,1.62*flat,front(-.42*w,1.62*flat)],[.15,.2*flat,.05],WHITE,1);ball([-.6*w,1.32*flat,front(-.6*w,1.32*flat)],[.07,.08,.04],WHITE,1);
  eyes(-.05,1.2*flat,.32,.23,c,'smug',{r2:.18,brow:c});mouth(-.05,.72*flat,.44,.15*(flat<.5?.7:1),[.8,0,0,.8]);
  for(const [x,y] of [[-1.32,1.5],[1.2,1.95]])if(st!=='beaten'){ball([x,y,.2],[.1,.12,.1],a,1);tube([[x,y+.05,.2],[x,y+.26,.2]],[.085,.005],a,6)}
  if(st)knocks(.42*w,1.5*flat,0,0);return {fall:0,head:[0,1.15,0]}},
plates([a,b,c,d]){
  const tilt=-.07,ax=[0,0,PI/2+tilt];
  if(st!=='beaten'){tube([[-1.72,1.42,-.05],[1.72,1.2,-.05]],.06,'#E3E8F1',6);
    plate([1.28,1.22,-.05],.6,.1,b,ax);plate([1.5,1.2,-.05],.44,.08,'#4486E8',ax);plate([-1.28,1.4,-.05],.6,.1,d,ax);plate([-1.5,1.41,-.05],.4,.08,b,ax)}
  if(st!=='beaten')for(const s of [-1,1]){box([s*.42,.4,.1],[.1,.16,.1],IRON);for(const q of [-1,1])plate([s*.42+q*.17,.22,.16],.22,.09,IRON,SIDE)}
  ball([0,1.22,0],[.96,.9,.78],STEEL,2,.15);
  plate([-.04,2.08,-.02],.66,.1,IRON,[.12,0,.1]);plate([.1,2.3,0],.5,.09,b,[.14,0,-.09]);if(st!=='beaten')plate([st?.3:-.06,2.5,0],.33,.08,'#4486E8',[.16,0,st?-.5:.16]);
  eyes(-.02,1.46,.3,.25,'#66738C','angry',{r2:.19,brow:IRON});mouth(-.02,.94,.46,.18,[1,.8,1,.6,1],{gold:1});if(!st)for(const x of [-.24,0,.24])box([x,.84,front(x,.84)+.03],[.075,.055,.04],BONE);
  knocks(.5,1.12,0,0);
  if(st==='beaten'){ /* racked, at last, all over the floor */
    for(const t of T)for(let i=0;i<9;i+=3){const p=put([t[i],t[i+1],t[i+2]],[-.3,-.3,0],[0,0,-.3]);t[i]=p[0];t[i+1]=p[1];t[i+2]=p[2]}
    plate([1.1,.09,.75],.52,.09,b,[0,.3,0]);plate([-.95,.09,.75],.42,.08,d);plate([1.32,.5,-.2],.5,.08,'#4486E8',[1.25,-.3,0])}
  return {fall:0,head:[.25,2.6,0]}},
wraith([a,b,c,d]){
  const lie=st==='beaten',h=lie?.55:1;
  spin([0,.35*(lie?.1:1),0],[[lie?1.25:.86,0],[lie?1:.66,.5*h],[.62,1.15*h],[.64,1.65*h],[.5,2.05*h],[.2,2.3*h]],b,14,{d:.8,wave:lie?.05:.26,cols:[c,b,b,a,a],lo:INK});
  tube([[.02,.35+2.22*h,0],[.16,.35+2.45*h,-.05],[.4,.35+2.48*h,-.12]],[.2,.02],a,7);
  const y=.35+1.62*h;
  if(!lie){tube([[-.5,1.62,.12],[-.96,1.5,.4],[-1.14,1.42,.5]],[.24,.13],b,7);tube([[.5,1.66,.1],[.96,1.82,.24],[1.02,2.16,.3]],[.24,.1],b,7);for(const [x,q] of [[.92,2.28],[1.04,2.33],[1.15,2.26]])ball([x,q,.32],[.06,.11,.06],a,1)}
  const m=lie?[-1.2,.42,.62]:[-1.2,1.86,.56],r=lie?[1.3,0,.2]:[PI/2,.45,st?.35:.1];
  spin(m,[[.44,-.05],[.5,-.02],[.5,.04],[.4,.07]],GOLD,12,{rot:r,w:.82,hi:'#D6F1FF'});tube([put([0,0,.46],m,r),put([0,0,.86],m,r)],[.07,.09],GOLD,6);
  for(const [p,q] of [[-.12,.1],[.06,-.04]])tube([put([p-.12,.085,q+.16],m,r),put([p+.12,.085,q-.16],m,r)],.02,st?INK:WHITE,4);
  if(st)tube([put([.12,.085,.2],m,r),put([-.02,.085,.02],m,r),put([.08,.085,-.1],m,r)],.016,INK,4);
  eyes(-.04,y,.22,.17,c,'smug',{white:'#FFF3B8',brow:c});mouth(-.04,y-.38*(lie?.8:1),.13,.13,[]);
  knocks(.26,y-.52*h,0,0);return {fall:0,float:lie?0:.28,head:[0,1.7,0]}},
sage([a,b,c,d]){
  spin([0,0,0],[[.96,0],[.9,.1],[.62,1.02],[.46,1.62]],b,10,{d:.8,cols:[GOLD,b,b]});foot(-.34,.62,WOOD,.8);foot(.34,.62,WOOD,.8);
  tube([[.48,1.44,.05],[.92,1.12,.3],[.72,1.0,.66]],[.2,.24],b,7);ball([.66,1,.74],.14,SKIN,1);
  box([.5,1.04,.92],[.36,.46,.035],WOOD,[-.2,-.12,.1]);box([.5,1.02,.96],[.3,.39,.03],WHITE,[-.2,-.12,.1]);box([.46,1.45,.9],[.12,.05,.05],STEEL,[-.2,0,.1]);for(let i=0;i<4;i++)box([.5-(i===3?.08:0),1.24-i*.15,1.02-i*-.028],[i===3?.13:.22,.024,.02],'#6A7488',[-.2,-.12,.1]);
  tube([[-.46,1.46,.05],[-.98,1.36,.22],[-1.1,1.86,.36]],[.2,.25],b,7);ball([-1.12,2,.38],[.17,.17,.15],SKIN,1);tube([[-1.16,2.06,.4],[-1.18,2.46,.44]],[.075,.055],SKIN,6);tube([[-1.04,2.0,.48],[-.96,2.1,.5]],.05,SKIN,5);
  ball([0,1.96,.06],[.46,.45,.43],SKIN,2);
  spin([0,1.78,.24],[[.02,-1.02],[.24,-.62],[.44,-.1],[.42,.14]],WHITE,8,{d:.6,jit:.14,cols:['#D9DEE8',WHITE,WHITE]});
  for(const s of [-1,1])tube([[s*.03,1.86,.54],[s*.26,1.84,.54],[s*.46,1.7,.46]],[.1,.03],'#E9ECF2',5);
  ball([0,1.97,.56],[.13,.12,.13],'#F08C78',1);
  eyes(0,2.12,.2,.14,SKIN,'smug',{brow:'#E9ECF2'});if(st)mouth(0,1.7,.13,.08);
  const s=st?.22:0;spin([0,2.26,.02],[[.84,0],[.8,.07],[.46,.12],[.45,.24],[.32,.62],[.2,.92]],b,9,{rot:[-.08,0,-s*.7],cols:[c,b,GOLD,b,a]});
  tube([[s*.7,3.12,-.05],[.16+s,3.4,-.08],[.5+s,3.36-s,-.12]],[.21,.03],a,8);
  knocks(-.3,1.02,0,0);return {fall:-1.15}},
duke([a,b,c,d]){ /* a man, a duvet, a title */
  box([.04,2.04,-.36],[.92,.6,.2],WHITE,[-.08,0,.08]);box([.04,2.04,-.37],[.98,.12,.17],'#D5DAE4',[-.08,0,.08]);
  spin([0,0,0],[[.98,0],[1.12,.2],[1.04,.52],[1.12,.72],[1,1.06],[1.02,1.22],[.72,1.62]],b,12,{d:.82,cols:[c,b,c,a,b,a]});
  tube(Array.from({length:13},(_,i)=>[cos(i/12*2*PI)*.68,1.62+.05*sin(i*2.6),sin(i/12*2*PI)*.56]),.2,WHITE,6);
  for(const [x,y] of [[-.55,.86],[.12,.9],[.72,.82],[-.2,.36],[.46,.36]]){const z=front(x,y)+.02;poly([[x-.1,y,z],[x,y-.13,z+.02],[x+.1,y,z],[x,y+.13,z+.02]],d)}
  for(const s of [-1,1])ball([s*.3,1.58,.68],[.17,.13,.13],SKIN,1);foot(-.36,.76,SKIN,.8);foot(.36,.76,SKIN,.8);
  ball([0,2.12,.1],[.54,.5,.48],SKIN,2);ball([0,2.06,.62],[.15,.12,.13],'#F08C78',1);
  for(const s of [-1,1]){tube([[s*.02,1.92,.6],[s*.26,1.88,.6],[s*.5,2.02,.5]],[.1,.02],WOOD,5);ball([s*.53,2.12,.06],[.1,.14,.08],SKIN,1)}
  eyes(0,2.24,.21,.15,'#D6936B','sleepy',{brow:WOOD});if(st)mouth(0,1.78,.13,.08);else ball([0,1.8,.56],[.09,.08,.06],INK,1);
  spin([0,2.38,.06],[[.56,0],[.58,.18],[.5,.2],[.36,.5]],b,10,{d:.95,cols:[WHITE,WHITE,b],rot:[-.12,0,0]});tube([[0,2.78,0],[.2,3.08,0],[.62,3.02,.04],[.94,2.66,.1],[1,2.36,.14]],[.38,.07],b,8,[b,a]);ball([1,2.22,.16],.19,WHITE,1,.1);
  if(!st)for(const [x,y,k] of [[-.72,2.62,.11],[-.98,2.96,.15]]){box([x,y+k,.4],[k,k*.2,.04],WHITE);box([x,y,.4],[k*1.15,k*.18,.04],WHITE,[0,0,.78]);box([x,y-k,.4],[k,k*.2,.04],WHITE)}
  knocks(.42,1.24,0,0);return {fall:-1.2}},
mesa([a,b,c,d]){ /* flat, patient, extremely wide */
  spin([0,.16,0],[[1.62,0],[1.5,.36],[1.42,.4],[1.36,.72],[1.44,.78],[1.4,1.12],[1.3,1.16],[1.34,1.5]],b,11,{d:.62,jit:.07,cols:[c,b,b,a,a,b,a]});
  spin([0,1.64,0],[[1.42,-.06],[1.5,.03],[1.42,.14],[1.3,.17]],'#62B04E',13,{d:.64,jit:.08,cols:['#3E8A45','#62B04E','#8CD16B'],hi:'#8CD16B'});
  for(const [x,l] of [[-1.05,.24],[-.62,.13],[.2,.17],[.72,.3],[1.14,.15]]){const z=front(x,1.52);tube([[x,1.62,z],[x,1.6-l,z+.01]],[.11,.05],'#62B04E',5)}
  for(const s of [-1,1]){foot(s*.8,.7,c,1.15);tube([[s*1.38,1.04,.1],[s*1.7,.74,.34],[s*1.5,.56,.66]],[.2,.17],b,6);ball([s*1.44,.54,.72],.23,a,1,.15)}
  const e=st==='beaten'?.9:0;tube([[.82,1.78,-.05],[.82+e*.3,2.34-e*.2,-.05],[.82+e*.8,2.52-e*.4,-.05]],[.13,.09],'#3E8A45',7);tube([[.84,2.04,-.05],[1.1,2.06,-.05],[1.12,2.28,-.05]],.075,'#3E8A45',6);tube([[.8,1.96,-.05],[.58,1.98,-.05],[.56,2.16,-.05]],.07,'#3E8A45',6);ball([.82+e*.8,2.58-e*.4,-.05],.1,'#F4506E',0);
  ball([-.75,1.86,.1],[.24,.18,.2],STEEL,1,.2);
  eyes(-.08,1.2,.36,.22,c,'sleepy',{bald:!st});if(!st)box([-.08,1.44,front(-.08,1.4)+.08],[.66,.07,.1],c);
  if(st)mouth(-.08,.7,.32,.12);else box([-.08,.74,front(-.08,.74)],[.42,.045,.06],INK);
  if(st==='beaten'){tube([[-1.02,1.7,.1],[-1.14,2.72,.1]],.04,WOOD,5);poly([[-1.13,2.7,.1],[-1.62,2.58,.18],[-1.54,2.42,.08],[-1.56,2.22,.16],[-1.08,2.28,.1]],WHITE)}
  knocks(.72,.94,0,0,0,1.1);return {fall:st==='beaten'?-.16:0,yaw:-.3,head:[0,2.35,0]}},
orb([a,b,c,d]){
  const o=[0,1.5,0],tip=[.34,0,-.34],lie=st==='beaten';
  ball(o,1,b,2,.05);for(const [x,y,r] of [[.72,2.08,.16],[-.62,.98,.15],[.5,.86,.24],[-.3,2.3,.14],[.84,1.42,.1]]){const z=front(x,y);ball([x,y,z-.03],[r,r*.85,.07],c,1)}
  ball([-.42,2.02,.62],[.24,.14,.1],a,1,0,[0,0,.6]);
  for(const [q,w,h,col] of [[1.34,.12,.045,d],[1.56,.06,.035,a]]){const n=26,p=(i,r,y)=>put([cos(i/n*2*PI)*r,y,sin(i/n*2*PI)*r],o,tip);
    for(let i=0;i<n;i++){if(lie&&(i>3&&i<7||i===15))continue;for(const y of [-h,h])poly([p(i,q-w,y),p(i+1,q-w,y),p(i+1,q+w,y),p(i,q+w,y)],col);for(const r of [q-w,q+w])poly([p(i,r,-h),p(i+1,r,-h),p(i+1,r,h),p(i,r,h)],col)}}
  const m=put([1.5*cos(2.4),0,1.5*sin(2.4)],o,tip);
  if(!lie){bell(m,.24,.21,IRON,[0,.4,1.2]);ball([1.18,2.52,-.1],.21,'#D5DAE4',1,.16);ball([1.1,2.58,.08],.06,STEEL,0)}
  eyes(-.02,1.94,.33,.23,c,'angry',{brow:INK});if(st)mouth(-.04,1.44,.26,.09);else mouth(-.04,1.45,.3,.1,[],{smile:.8});
  if(st){for(const [x,y,r] of [[-.62,1.3,.9],[-.54,1.12,-.7],[-.62,.96,.8]])box([x,y,front(x,y)],[.13,.025,.05],INK,[0,.3,r])}
  knocks(.62,1.6,-.36,2.42,.2);return {fall:lie?-.5:0,float:lie?0:.32}}
};

/* ---------- camera, light and the depth buffer ---------- */
function star(x,y,z,r,a){const v=[],c=rgb('#FFD44F');for(let i=0;i<10;i++){const e=a+i*PI/5,q=i%2?r*.46:r;v.push([x+cos(e)*q,y+sin(e)*q,z])}for(let i=0;i<10;i++)fixed.push([x,y,z+r*.3,...v[i],...v[(i+1)%10],...c])}
function draw(build,skin,state,size){
  T=[];fixed=[];seed=7;st=state;
  const o=(BUILDS[build]||BUILDS.golem)(SKINS[skin])||{},down=st==='beaten',fall=down?o.fall:st==='hurt'?-.07:0,yaw=o.yaw==null?-.42:o.yaw;
  /* topple, then turn to face the hero and look down a little */
  const cy=cos(yaw),sy=sin(yaw),cp=cos(.15),sp=sin(.15),cf=cos(fall),sf=sin(fall);
  const view=(x,y,z)=>{const X=x*cf-y*sf,Y=x*sf+y*cf,A=X*cy+z*sy,B=z*cy-X*sy;return [A,Y*cp-B*sp,Y*sp+B*cp]};
  let top=[0,0,0];
  for(const t of T)for(let i=0;i<9;i+=3){const p=view(t[i],t[i+1],t[i+2]);t[i]=p[0];t[i+1]=p[1];t[i+2]=p[2]}
  let x0=9,x1=-9,y0=9,y1=-9;const grow=t=>{for(let i=0;i<9;i+=3){x0=Math.min(x0,t[i]);x1=Math.max(x1,t[i]);y0=Math.min(y0,t[i+1]);y1=Math.max(y1,t[i+1])}};
  T.forEach(grow);
  if(down){top=o.head&&o.fall>-.3?view(...o.head):[(x0+x1)/2+(x1-x0)*.14,y1-.05,.5];for(let i=0;i<3;i++)star(top[0]+(i-1)*.62,top[1]+.28+(i===1?.22:0),1.6,i===1?.24:.19,.3+i*.5);fixed.forEach(grow);T=T.concat(fixed)}
  const S=size*2,air=o.float||0,k=Math.min(S*.93/(x1-x0),S*.9/(y1-y0+air)),ox=S/2-(x0+x1)/2*k,oy=S*.955+(y0-air)*k;
  const px=new Uint32Array(S*S),depth=new Float32Array(S*S).fill(-99),L=unit([.5,.85,.62]),hgt=y1-y0;
  for(const t of T){
    const ax=t[0]*k+ox,ay=oy-t[1]*k,bx=t[3]*k+ox,by=oy-t[4]*k,cx=t[6]*k+ox,cy2=oy-t[7]*k,det=(by-cy2)*(ax-cx)+(cx-bx)*(ay-cy2);
    if(Math.abs(det)<.01)continue;
    let nx=(t[4]-t[1])*(t[8]-t[2])-(t[5]-t[2])*(t[7]-t[1]),ny=(t[5]-t[2])*(t[6]-t[0])-(t[3]-t[0])*(t[8]-t[2]),nz=(t[3]-t[0])*(t[7]-t[1])-(t[4]-t[1])*(t[6]-t[0]);
    const l=(Math.hypot(nx,ny,nz)||1)*(nz<0?-1:1);nx/=l;ny/=l;nz/=l;
    /* one key light from the upper right, a cool fill from the left, darker towards the floor */
    const key=Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]),fill=Math.max(0,-nx*.8+ny*.2)*.16,low=.84+.16*Math.min(1,((t[1]+t[4]+t[7])/3-y0)/hgt*1.6),f=(.42+.7*key+fill)*low,hot=Math.max(0,key-.86)*150;
    const col=(255<<24|Math.min(255,t[11]*f*1.02+fill*60+hot+6)<<16|Math.min(255,t[10]*f+fill*30+hot)<<8|Math.min(255,t[9]*f+hot))>>>0;
    const X0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),X1=Math.min(S-1,Math.floor(Math.max(ax,bx,cx)+.5)),Y0=Math.max(0,Math.ceil(Math.min(ay,by,cy2)-.5)),Y1=Math.min(S-1,Math.floor(Math.max(ay,by,cy2)+.5));
    const u1=(by-cy2)/det,u2=(cx-bx)/det,v1=(cy2-ay)/det,v2=(ax-cx)/det,za=t[2]-t[8],zb=t[5]-t[8];
    for(let y=Y0;y<=Y1;y++){let u=u1*(X0-cx)+u2*(y-cy2),v=v1*(X0-cx)+v2*(y-cy2),i=y*S+X0;
      for(let x=X0;x<=X1;x++,i++,u+=u1,v+=v1)if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001){const z=t[8]+u*za+v*zb;if(z>depth[i]){depth[i]=z;px[i]=col}}}
  }
  const make=n=>{const c=document.createElement('canvas');c.width=c.height=n;return [c,c.getContext('2d')]};
  const [big,g]=make(S),im=g.createImageData(S,S);new Uint32Array(im.data.buffer).set(px);g.putImageData(im,0,0);
  const [edge,e]=make(size);e.drawImage(big,0,0,size,size);e.globalCompositeOperation='source-in';e.fillStyle=INK;e.fillRect(0,0,size,size);
  const [out,q]=make(size),w=(x1-x0)*k/2,sh=air?.3:.43;
  q.fillStyle='rgba(12,14,22,.32)';q.beginPath();q.ellipse(size/2,size*.945,w*sh,size*.042,0,0,7);q.fill();
  /* a thin dark edge keeps every foe readable on any set */
  q.globalAlpha=.42;const r=size/200;for(const [x,y] of [[r,0],[-r,0],[0,r],[0,-r]])q.drawImage(edge,x,y);
  q.globalAlpha=1;q.imageSmoothingQuality='high';q.drawImage(big,0,0,size,size);
  T=fixed=null;return out.toDataURL('image/png')}

const cache={};
function url(build,colour=0,state='',size=360){
  try{
    const skin=((Math.floor(+colour)||0)%7+7)%7,s=state==='hurt'||state==='beaten'?state:'',n=Math.max(32,Math.min(720,Math.round(+size)||360)),k=[build,skin,s,n].join();
    if(k in cache)return cache[k];
    let u='';try{u=draw(Object.hasOwn(BUILDS,build)?build:'golem',skin,s,n)}catch{}
    return cache[k]=/^data:image\/png;base64,.{99}/.test(u)?u:''
  }catch{return ''}}
window.StageFoe={url};
})();
