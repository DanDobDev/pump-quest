/* Brings the sculpted body to life: a skeleton, how strongly each point follows each bone, and the poses.
   Plain browser JavaScript, everything is a pure function of time:
     const sk=Rig.skeleton(F)                 F = Frame(z,style,gear,look), the same one the mesh was built from
     const w =Rig.weights(F,sk,P,X)           once per mesh part: {j,w,e} byte arrays, 4 values per point
     const po=Rig.pose(sk,Rig.at(t,{flexAt,cheerAt}))   each frame: {q: 8 numbers per bone, amt, lift} for the vertex shader
   Bones are dual quaternions, so bent joints keep their thickness. Upper arm and forearm have a second "twist" bone each, so a twist is spread along the limb instead of wringing one ring of points. */
const Rig=(()=>{
const N=typeof module!=='undefined',S=N?require('./sculpt.js'):Sculpt,{mix,cl,add,sub,nor,cross,dot,len}=S;
const part=n=>N?require('./'+n+'.js'):{torso:()=>Torso,arm:()=>Arm,leg:()=>Leg,head:()=>Head}[n]();
const ss=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)},D=Math.PI/180;
/* pelvis spine chest neck head | per side: collar, upper arm, its twist, forearm, its twist, hand, thigh, shin, foot | cape top, cape bottom | per hand: four fingers and a thumb, three joints each | what hangs from his left fist */
const PEL=0,SPI=1,CHE=2,NEC=3,HEA=4,L0=5,R0=14,CA=23,CB=24,LF=25,RF=40,HB=55,COUNT=56,COL=0,UA=1,UT=2,FA=3,FT=4,HAN=5,TH=6,SHI=7,FOO=8;

/* --- quaternions [x,y,z,w] --- */
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qa=(ax,r)=>{const s=Math.sin(r/2);return[ax[0]*s,ax[1]*s,ax[2]*s,Math.cos(r/2)]},qr=(q,v)=>{const t=cross(q,v).map(k=>k*2);return add(add(v,t,q[3]),cross(q,t))};
const qn=q=>{const l=Math.hypot(...q);return q.map(v=>v/l)},arc=(a,b)=>qn([...cross(a,b),1+dot(a,b)]);
/* pitch (nod forward), yaw (turn to his left), roll (lean to his right), in degrees */
const eu=(p,y,r)=>qm(qa([0,1,0],y*D),qm(qa([1,0,0],p*D),qa([0,0,1],r*D)));
/* the turn that takes direction a to a2 while keeping b as close as possible to b2 */
const align=(a,b,a2,b2)=>{const q=arc(a,a2),o=(v,k)=>nor(add(v,k,-dot(v,k))),u=o(qr(q,b),a2),v=o(b2,a2);return qm(qa(a2,Math.atan2(dot(cross(u,v),a2),dot(u,v))),q)};

/* finger joints as arm.js shapes them (index to little, then thumb): place along the hand, across to the thumb, out of its back; then lengths and angles */
const KN=[[4.85,1.62,.15],[5,.55,.3],[4.75,-.5,.2],[4.3,-1.45,-.05]],FI=[[1.9,1.25,.95,.13,.42,.66],[2.1,1.4,1,.2,.55,.85],[1.95,1.3,.95,.3,.7,1.02],[1.55,1,.85,.4,.82,1.15]],THUMB=[[1.1,1.3,-.6],[3.1,2.6,-1],[4.7,3,-1.3],[5.8,2.95,-1.6]];
function hand(F){const hs=F.H?1.35:1,flat=(a,b)=>nor(add(a,b,-dot(a,b))),d=nor(add(F.lo,[-.1,0,.02])),n=flat([.8,0,.6],d);let t=nor(cross(n,d));if(t[2]<0)t=t.map(v=>-v);
  const at=p=>add(add(add(F.wr,d,p[0]*hs),t,p[1]*hs),n,p[2]*hs);
  const line=FI.map(([l1,l2,l3,a1,a2,a3],i)=>{let p=[KN[i][0]-.35,KN[i][1],KN[i][2]-.1];const o=[p];for(const[l,w]of[[l1+.35,a1],[l2,a2],[l3,a3]])o.push(p=[p[0]+l*Math.cos(w),p[1]+(.8-i*.5)*.05*l,p[2]-l*Math.sin(w)]);return o});line.push(THUMB);
  const bz=nor(add(t,d,.25)); /* the hole his closed fingers make: where it is and which way it runs; gear.js puts what he holds there */
  return{grip:at([4.35,.1,-1.5]),bz,hang:nor(add(d,bz,-dot(d,bz))),hs,d,n,t,line,curl:nor(cross(d,n.map(v=>-v))),j:line.flatMap(l=>l.slice(0,3).map(at)),local:p=>{const v=sub(p,F.wr);return[dot(v,d)/hs,dot(v,t)/hs,dot(v,n)/hs]}}}

function skeleton(F){
  const j=[[0,F.hipY+1,-.6],[0,F.hipY+8,-1],[0,70.5,-1.4],[0,86.5,-1.6],[0,F.hy+2.2,-.4]],side=[[2.2,84.5,-.4],F.sh,F.sh,F.el,F.el,F.wr,F.hj,F.kn,F.an];
  for(const m of[1,-1])for(const p of side)j.push([p[0]*m,p[1],p[2]]);
  j.push([0,86,-6.5],[0,52,-8]);const hd=hand(F);for(const m of[1,-1])for(const p of hd.j)j.push([p[0]*m,p[1],p[2]]);j.push(hd.grip);
  return{j,F,hd,up:F.up,lo:F.lo,l1:len(sub(F.kn,F.hj)),l2:len(sub(F.an,F.kn)),turn:F.look.turn||0}}

/* --- loot. Every piece is meshed by itself and carries its number (PIECE in gear.js, in the fourth number per point), so nothing has to be guessed from colour or place.
   Cloth, straps and plates lying on him move exactly like the skin under them, but each only with its own part of him: TOP never with the arm, SLEEVE and HANDS never with the ribs.
   Only stiff or hanging things have a way of their own --- */
const PHEAD=1,HANDS=2,WAIST=3,TOP=4,SLEEVE=5,SHEET=6,YOKE=7,SHOES=8,HELD=9,CLASP=10,STRAP=11,BAG=12,TOWEL=13;

/* --- the shoulder of a lifted arm. Turning the bones alone leaves a flat shelf with a small knob on it, so the raised shoulder is modelled as it should look (one round cap that runs from the trap to the middle of the upper arm, chest in front and lat behind reaching into the arm),
   and every point of skin or cloth that the flex pose leaves inside that shape is given the push that brings it out. Gives u: the push, 1 = SWELL units, g: how the normal of skin leans, which is also the way it is pushed, and to: that way as a plain direction, for loot, whose edges and insides have normals of their own (marked by a 1 in the last number) --- */
const SWELL=5,LEAN=5,grow=x=>x*.86+.624*(x/1.95)**4;
function swell(F,sk){
  const po=pose(sk,at(0,{flex:1,calm:1})),Q=po.q,o=po.joints,ul=len(sub(F.el,F.sh)),s=grow(F.s),a=grow(F.a),c=grow(F.c),b=grow(F.b),K=1.3;
  const cone=(a,b,r0,r1)=>{const d=sub(b,a),l=dot(d,d);return p=>{const e=sub(p,a),t=cl(dot(e,d)/l);return len(add(e,d,-t))-mix(r0,r1,t)}};
  const side=[[L0,1],[R0,-1]].map(([B,m])=>{
    const J=o[B+UA],dir=nor(sub(o[B+FA],J)),qc=po.rot[CHE],fr=qr(qc,[0,0,1]),e3=nor(add(fr,dir,-dot(fr,dir))),e2=cross(e3,dir).map(v=>v*m),on=(t,u,f)=>add(add(add(J,dir,t*ul),e2,u),e3,f),ch=p=>add(o[CHE],qr(qc,sub([p[0]*m,p[1],p[2]],sk.j[CHE])));
    const D=s*1.1,sh=[cone(on(.26,.3+D*.74,-.1),on(.66,.5+a*.1,0),2.5+D*1.12,1.4+a*.62),
      cone(ch([5.2,86.9+b*.55,-2]),on(.04,.3+D*.68,-.3),1.7+b*.5,1.7+D*.9),
      cone(ch([7+c*.5,81.4,1.9+c*.45]),on(.36,-.3,.7+D*.34),2+c*.7,1.6+D*.5),
      cone(ch([8.3+b*1.1,76.5,-2.1]),on(.36,-1.2-a*.3,-.9-a*.2),1.9+b*.7,1.4+a*.5)];
    return{f:p=>sh.reduce((v,f)=>S.smin(v,f(p),3),60),dir}});
  return(i,p,n,h,v)=>{
    /* where the flex pose puts the point: the same sums as the shader */
    let r=[0,0,0,0],d=[0,0,0,0],b0=-1,w=0;for(let k=1;k<COUNT;k++)if(v[k]>w){w=v[k];b0=k*8}
    if(b0<0)return null;
    for(let k=1;k<COUNT;k++)if(v[k]>0){const b=k*8,t=v[k]*(Q[b]*Q[b0]+Q[b+1]*Q[b0+1]+Q[b+2]*Q[b0+2]+Q[b+3]*Q[b0+3]<0?-1:1);for(let c=0;c<4;c++){r[c]+=Q[b+c]*t;d[c]+=Q[b+4+c]*t}}
    const l=Math.hypot(...r);r=r.map(v=>v/l);d=d.map(v=>v/l);const x=add(qr(r,p),[0,1,2].map(k=>2*(r[3]*d[k]-d[3]*r[k]+cross(r,d)[k]))),{f,dir}=side[i],D=f(x),q=h-D;
    if(q<-K)return null;
    /* straight out from the arm rather than along it, or the skin would pile up in a fold where trap and shoulder meet */
    const e=.1,g0=nor([0,1,2].map(k=>{const y=[...x];y[k]+=e;return f(y)-D})),gr=nor(add(g0,dir,-.8*dot(g0,dir))),back=qr([-r[0],-r[1],-r[2],r[3]],gr),cs=dot(back,n),on=ss(-1,-.3,cs),far=q>K?q:(q+K)**2/(4*K);let u=far;for(let k=0;k<3;k++)u+=(h-q+far-f(add(x,gr,u)))/Math.max(.6,dot(g0,gr));u*=on;const lean=(q>K?1:(q+K)/(2*K))*on/Math.max(cs,.12);
    return{q,u:Math.min(1,u/SWELL),to:back,g:back.map(v=>-v*lean)}}}

/* --- who follows whom. Uses the same muscle shapes the body is made of, so "is this arm or lat?" is right at every size --- */
function weights(F,sk,P,X){
  const {torso}=part('torso')(F),{arm}=part('arm')(F),{leg}=part('leg')(F),{head}=part('head')(F),{sh,el,wr,up,lo,hj,kn,an,hy,hipY}=F;
  const n=P.length/3,J=new Uint8Array(n*4),W=new Uint8Array(n*4),E=new Uint8Array(n*4),G=new Uint8Array(n*4).fill(128),v=new Float64Array(COUNT),tb=[0,0,0,0],tv=[0,0,0,0];
  const ld=nor(sub(kn,hj)),sd=nor(sub(an,kn)),mid=nor(add(up,lo)),ul=len(sub(el,sh)),fl=len(sub(wr,el)),cs=Math.cos(sk.turn),sn=Math.sin(sk.turn);
  const big=F.s/1.95,HD=sk.hd,plate=!['tshirt','hoodie'].includes(F.gear?.body);
  /* the biceps when he flexes: a short, high ball on the front of the upper arm. 0 to 1 */
  const peak=(x,y,z)=>{const dx=x-sh[0],dy=y-sh[1],dz=z-sh[2],ta=dx*up[0]+dy*up[1]+dz*up[2],u=ta/ul,q=(u-.59)/(u<.59?.36:.3),f=dz-up[2]*ta,o=dx-up[0]*ta,l=Math.hypot(f,o)+.6;return q*q>=1?0:((1-q*q)**2*.55+(1-Math.sqrt(q*q+.03)/1.015)**1.4*.55)*ss(-.3,1,f/l)**1.5};
  const SW=swell(F,sk);
  for(let i=0;i<n;i++){
    const px=P[i*3],y=P[i*3+1],z=P[i*3+2],m=Math.round(X[i*4]),x=Math.abs(px),p=[x,y,z],B=px<0?R0:L0;v.fill(0);let bi=0,open=0,rib=0,de=0,hug=null;
    const own=m>1&&m!==5&&m!==6?Math.round(X[i*4+3]*4):0,hangs=own===WAIST&&y<F.beltY-1||own===TOP&&F.gear?.body==='tabard'&&y<F.beltY-1;
    if(m===5||m===6||own===PHEAD)v[HEA]=1;
    else if(m===2||m===3||m===4||own===SHOES&&y<12&&(F.gear?.feet==='plimsolls'||F.gear?.feet==='flats')&&m!==13)v[B+FOO]=1;
    else if(own===HELD)v[F.gear?.held==='clips'?B+HAN:HB]=1;
    else{
      const dT=y>hipY-16?torso.d(x,y,z,14):14,dL=y<hipY+14?leg.d(x,y,z,14):14,core=Math.min(dT,dL),dA=y>42?arm.d(x,y,z,14):14;
      const chest=own===YOKE?ss(86,81,y)*ss(0,-3,z)*ss(sh[0]-2,sh[0]-6,x):own===TOWEL?ss(83,77,y):own===SHEET||own===BAG||own===WAIST||hangs?1:0;
      /* arm: below the armpit a point is either arm or ribs, never both; over the shoulder the skin turns gradually, across a slanted line from the top of the shoulder to the armpit */
      const ta=dot(sub(p,sh),up),top=ss(77.5,84.5,y),jo=ss(77.9,80.4,y+F.s*.65),cloth=own===TOP||own===SLEEVE,any=ss(-mix(own===YOKE?3:cloth?1.6:.5,2.6,top),mix(own===YOKE?3:cloth?1.6:.5,cloth?1.6:1.2,top),core-dA),near=m===1||own===SHOES||own===CLASP||own===TOWEL?0:own===HANDS?1:own===SLEEVE?mix(1,any,jo):own===TOP||own===STRAP?any*(plate?ss(81.5,86,y):ss(79.4,81.4,y+F.s*.65)):any,cr=(x-sh[0])*.72-(y-sh[1])*.69,wd=mix(3.8,6.6,big)+ss(sh[1]-2,sh[1]+3.5,y)*mix(1.6,2.6,big),aw=near*(1-chest)*(own===HANDS?1:ss(-wd,wd,cr-.2-ss(sh[1]-3,sh[1]+3,y)*mix(.4,1.4,big)));let r=1-aw;
      if(own===SHEET||own===YOKE){const t=ss(84,60,y),u=ss(62,20,y);v[CHE]=chest*(1-t);v[CA]=chest*t*(1-u);v[CB]=chest*t*u;r=1-chest-aw}
      if(own===BAG||own===TOWEL){v[CHE]=chest;r=1-chest}
      if(aw>0){
        const f=ss(-2.6,2.6,dot(sub(p,el),mid)),t=dot(sub(p,el),lo)/fl,hd=ss(-1.3,1.3,dot(sub(p,wr),lo)),tw=ss(.1,.68,ta/ul),ft=cl((t-.08)/.8);
        v[B+UA]=aw*(1-f)*(1-tw);v[B+UT]=aw*(1-f)*tw;v[B+FA]=aw*f*(1-ft)*(1-hd);v[B+FT]=aw*f*ft*(1-hd);
        if(hd>0){const h=HD.local(p);let b=9,k=0,b2=9,k2=0;const loose=own===HANDS?(F.gear.hands==='mitts'?3:1):0;
          HD.line.forEach((l,i)=>{let bi2=9;for(let q=0;q<3;q++){const A=l[q],e=sub(l[q+1],A),g=sub(h,A),c=len(add(g,e,-cl(dot(g,e)/dot(e,e))));if(c<bi2)bi2=c}if(bi2<b){b2=b;k2=k;b=bi2;k=i}else if(bi2<b2){b2=bi2;k2=i}});
          /* a glove covers two fingers at once, so between them it follows both */
          const sh2=loose?.5*ss(loose,0,b2-b):0;for(const[k0,part]of sh2>0?[[k,1-sh2],[k2,sh2]]:[[k,1]]){const k=k0,W=aw*f*hd*part,l=HD.line[k],j0=(B===L0?LF:RF)+k*3,g=[0,1,2].map(q=>{const e=nor(sub(l[q+1],l[q])),e0=q?nor(sub(l[q],l[q-1])):k<4?[1,0,0]:e,c=dot(sub(h,l[q]),nor(add(e,e0))),w=(q?.38:k<4?.6:.9)*(1+loose*.4);return ss(-w,w,c)});
          v[B+HAN]+=W*(1-g[0]);v[j0]=W*g[0]*(1-g[1]);v[j0+1]=W*g[0]*g[1]*(1-g[2]);v[j0+2]=W*g[0]*g[1]*g[2]}}
        /* the biceps, with the way its height changes so that light follows the new shape; the dip on top of the shoulder fills up as the arm lifts */
        const o=sub(p,add(sh,up,ta)),ol=Math.hypot(...o)+.01;bi=aw*(1-f)*peak(x,y,z);
        if(bi>0){const e=.12,k=aw*(1-f)/e;G[i*4]=cl((peak(x+e,y,z)*k-bi/e)*(px<0?-1:1)*.5+.5)*255;G[i*4+1]=cl((peak(x,y+e,z)*k-bi/e)*.5+.5)*255;G[i*4+2]=cl((peak(x,y,z+e)*k-bi/e)*.5+.5)*255}
        }
      if(y>64&&x>2.5&&core>-3&&dA>-3){const g=(f,o)=>{const e=.15,c=f(...p);return o.map((_,k)=>{const q=[...p];q[k]+=e;return(f(...q)-c)/e})},near2=(a,b,c)=>S.smin(torso.d(a,b,c,14),arm.d(a,b,c,14),1.5),nn=g(near2,p);hug=[m?Math.max(0,S.smin(core,dA,2)):0,nor([px<0?-nn[0]:nn[0],nn[1],nn[2]]),m?ss(-1.4,-.2,Math.min(core,dA))*(1-ss(4,1.5,Math.max(core,dA))*ss(84,82,y+F.s*.65)):1-ss(3,.6,Math.abs(core-dA))*ss(82.6,80.4,y+F.s*.65)]} /* the vault of the armpit opens by itself */
      /* darkness that only comes from arm and body being close together fades when the arm lifts */
      G[i*4+3]=0;if(y>60&&(m<1||own===TOP||own===SLEEVE||own===YOKE||own===STRAP)){if(m<1)G[i*4+3]=2+ss(2.2,.3,Math.abs(core-dA))*ss(71,76,y)*ss(86,81.5,y)*253;open=ss(9+F.all*4,3.5+F.all*3,Math.max(core,dA))*ss(88,83,y)*ss(3,7,x)}
      const lt=dot(sub(p,hj),ld),lw=y<hipY+5?r*ss(-3.2,6.4,lt)*mix(1,ss(-1.4,3.2,x),ss(hipY-13,hipY-7,y)):0;
      if(hangs&&lw>0){const k=r*ss(-3.2,6.4,lt),u=ss(-5,5,px);v[L0+TH]=k*u;v[R0+TH]=k*(1-u);r-=k}else{
      if(lw>0){const k=ss(-3.4,3.4,dot(sub(p,kn),nor(add(ld,sd)))),a=ss(an[1]+5.2,an[1]+1.2,y);v[B+TH]=lw*(1-k);v[B+SHI]=lw*k*(1-a);v[B+FOO]=lw*k*a}
      r-=lw}
      if(r>0){
        const s1=ss(hipY+2.5,hipY+12.5,y),s2=ss(64,77,y),nk=ss(85,91.5,y)*ss(9.5,5,x)*(own?.4:1);let hw=0;
        if(y>hy-3&&!own){const hx=px*cs-z*sn,hz=px*sn+z*cs;hw=Math.max(ss(hy+1.5,hy+4.5,y),ss(-1,.9,dT-head.d(Math.abs(hx),y,hz,14))*ss(hy-3,hy-.5,y))}
        const col=ss(3.5,11.5,x)*ss(71,83,y);
        v[HEA]=r*hw;r*=1-hw;v[NEC]=r*nk;r*=1-nk;v[B+COL]=r*s2*col;v[CHE]+=r*s2*(1-col);v[SPI]=r*(1-s2)*s1;v[PEL]=r*(1-s2)*(1-s1);
        rib=(own===SHEET||own===YOKE?0:1-aw)*ss(64,73,y)*ss(87,80,y)*ss(-5,3,z)}
    }
    if(hug){const r=SW(px<0?1:0,[px,y,z],hug[1],hug[0],v);if(r&&m){de=r.u*hug[2]*ss(4.8,3.4,r.q); /* cloth deep inside the shape is tucked into the armpit: leave it there */if(de>.004){for(let q=0;q<3;q++)G[i*4+q]=128+r.to[q]*127;G[i*4+3]=1}}else if(r){const k=hug[2],A=.5+F.a*1.05;de=r.u*k;const sw=de*SWELL,sc=mix(A,LEAN,sw/(sw+bi*A+.02)),t=r.g.map((g,q)=>((G[i*4+q]-128)/127.5*A+g*k)/sc),m=Math.max(1,Math.hypot(...t));for(let q=0;q<3;q++)G[i*4+q]=128+t[q]/m*127}}
    /* keep the four strongest, as bytes that add up to 255 */
    let sum=0;for(let q=0;q<4;q++){let b=0;for(let k=1;k<COUNT;k++)if(v[k]>v[b])b=k;tb[q]=b;tv[q]=v[b];sum+=v[b];v[b]=-1}
    let left=255;for(let q=3;q>=0;q--){const w=q?Math.round(Math.max(0,tv[q])/sum*255):left;left-=w;J[i*4+q]=w?tb[q]:tb[0];W[i*4+q]=w}
    E[i*4]=bi*255;E[i*4+1]=open*255;E[i*4+2]=rib*255;E[i*4+3]=de*255}
  return{j:J,w:W,e:E,g:G}}

/* --- poses: plain numbers, so any two can be mixed. Angles in degrees. Arms are written for his left and mirrored.
   arm: out/down/front = where the upper arm points, ext = turned outward, bend = elbow, sup = palm turned to the front, cup = wrist curled in, fist = fingers closed
   hold = extra turn of the forearm when he holds something, so that it points forward instead of into his leg or face
   hip = moved from where it was sculpted; pel spi che nec hea = nod, turn, lean; heel = how far each heel lifts --- */
const arm=(o,d,f,ext,bend,sup,cup=0,shrug=0,fwd=0,fist=0,hold=0)=>({o,d,f,ext,bend,sup,cup,shrug,fwd,fist,hold});
const POSES={
  /* weight on his right leg: that hip rides high, the shoulders tilt the other way, the free knee softens */
  relaxed:{hip:[-3.1,.5,1.5],pel:[1,9,-6],spi:[-1,-2,4.5],che:[-2,-2,4.5],nec:[2,-3,-1.5],hea:[1,-4,-2.5],L:arm(.14,-1,-.03,4,3,-22,6,-2,1,.14,50),R:arm(.16,-1,-.1,2,9,-26,8,1,1,.2,50),heel:[0,0],bi:0},
  flex:{hip:[-1.8,.1,1.3],pel:[0,6,-3.5],spi:[-3,-2,2.5],che:[-6,-2,2],nec:[2,-6,0],hea:[3,-13,-1.5],L:arm(1,.27,.14,88,92,70,34,10,-2,1,55),R:arm(1,.33,.14,90,96,70,34,11,-2,1,55),heel:[0,0],bi:1},
  cheer:{hip:[1.4,-.6,1.3],pel:[2,-5,3.5],spi:[-3,3,-3],che:[-8,7,-3],nec:[-3,2,1],hea:[-6,5,2],L:arm(.42,-1,-.12,34,112,55,12,4,-2,1),R:arm(1,.66,.25,80,44,40,8,14,0,1),heel:[0,14],bi:.65}};
/* one stance for every pose, so his feet never slide: outward, forward, toes out. His left, his right */
const FEET=[[1.6,4.2,24],[-.4,-1.2,10]];
const blend=(a,b,t)=>typeof a==='number'?mix(a,b,t):Array.isArray(a)?a.map((v,i)=>mix(v,b[i],t)):Object.fromEntries(Object.keys(a).map(k=>[k,blend(a[k],b[k],t)]));
/* rises to 1 with a small overshoot, holds, then settles back */
const ease=(t,up,hold,down)=>{if(!(t>0)||t>up+hold+down)return 0;if(t<up){const u=ss(0,up,t)-1;return 1+2.4*u*u*u+1.4*u*u}if(t<up+hold)return 1;return ss(1,0,(t-up-hold)/down)};
/* how far each joint closes in a fist: knuckle, middle, tip, index to little; thumb: around the hand's length, across it and out of its back, then middle and tip */
const FIST=[[76,74,68,62],[88,84,80,76],[52,48,44,40]],TH1=[38,-22,-19,36,32];
const FLEX=[.6,1.5,.6],CHEER=[.6,1.7,.65];
/* what he does at time t (seconds). flexAt / cheerAt: when that move started. flex / cheer (0 to 1) hold it instead. calm: no idle movement */
function at(t,{flexAt=null,cheerAt=null,flex,cheer,calm}={}){
  const fx=flex??(flexAt===null?0:ease(t-flexAt,...FLEX)),ch=cheer??(cheerAt===null?0:ease(t-cheerAt,...CHEER)),live=calm?0:1;
  let p=blend(POSES.relaxed,POSES.flex,fx);p=blend(p,POSES.cheer,ch);
  /* breath in 3.6 s; slower sway and look-around so that it never visibly repeats */
  const br=(.5-.5*Math.cos(t*Math.PI*2/3.6))*live,sw=Math.sin(t*.83)*live,lk=Math.sin(t*.37+1)*live,k=1-cl(fx+ch);
  p.breath=br;p.hip=add(p.hip,[sw*.28*k,-br*.12,0]);p.che[0]-=br*1.5;p.spi[2]-=sw*.6*k;p.pel[2]+=sw*.5*k;p.hea[0]+=br*.9;p.hea[1]+=lk*3.5*k;p.nec[0]+=br*.4;
  for(const s of['L','R']){const a=p[s]={...p[s]};a.shrug+=br*1.8;a.o+=br*.018;a.bend+=(br*1.6+sw)*k}
  /* flexing: a small squeeze; cheering: the raised fist pumps and the knees give with it */
  if(live&&fx>.6){const q=Math.sin(t*9)*ss(.6,1,fx);p.L.bend+=q*1.3;p.R.bend-=q*1.3;p.bi+=q*.06}
  if(live&&ch>.5){const e=cheerAt===null?t:t-cheerAt,q=(.5-.5*Math.cos((e-CHEER[0])*Math.PI*2/.56))*ss(.5,1,ch);p.R.bend+=q*48;p.R.d-=q*.28;p.hip[1]-=q*1.1;p.L.bend+=q*7}
  p.sway=[Math.sin(t*1.1)*2.2*live+fx*2,Math.sin(t*1.1-.9)*3*live];return p}

function pose(sk,p){
  const {j,F}=sk,q=[],o=[],put=(b,r,pos)=>{q[b]=r;o[b]=pos},child=(b,par,r)=>put(b,qm(q[par],r),add(o[par],qr(q[par],sub(j[b],j[par]))));
  const feet=[[L0,1,0],[R0,-1,1]].map(([B,s,i])=>{const[x,z,yaw]=FEET[i],f={x,z,yaw,heel:p.heel[i]};const r=qm(qa([0,1,0],s*f.yaw*D),qa([1,0,0],f.heel*D)),J=j[B+FOO],ball=[J[0],.4,5];/* the heel lifts around the ball of the foot */
    return{B,s,f,r,pos:add(add(ball,[s*f.x,0,f.z]),qr(r,sub(J,ball)))}});
  /* hips: drop just enough that both feet reach the ground */
  const pr=eu(...p.pel);let hp=add(j[PEL],[p.hip[0]*F.an[0]/6.2,p.hip[1],p.hip[2]]);const reach=(sk.l1+sk.l2)*.9985;
  for(const f of feet){const h=add(hp,qr(pr,sub(j[f.B+TH],j[PEL]))),dx=h[0]-f.pos[0],dz=h[2]-f.pos[2],mx=f.pos[1]+Math.sqrt(Math.max(0,reach*reach-dx*dx-dz*dz));if(h[1]>mx)hp=add(hp,[0,mx-h[1],0])}
  put(PEL,pr,hp);child(SPI,PEL,eu(...p.spi));child(CHE,SPI,eu(...p.che));child(NEC,CHE,eu(...p.nec));child(HEA,NEC,qm(eu(...p.hea),qa([0,1,0],-sk.turn)));
  /* legs: two-bone reach, knees over toes */
  for(const{B,s,f,r,pos}of feet){
    const h=add(hp,qr(pr,sub(j[B+TH],j[PEL]))),v=sub(pos,h),L=Math.min(len(v),reach),d=nor(v),a=(sk.l1**2-sk.l2**2+L*L)/(2*L),fw=qr(qa([0,1,0],s*(f.yaw*.8)*D),[0,0,1]),pole=nor(add(fw,d,-dot(fw,d)));
    const k=add(add(h,d,a),pole,Math.sqrt(Math.max(0,sk.l1**2-a*a))),J=j;
    put(B+TH,align(nor(sub(J[B+SHI],J[B+TH])),[0,0,1],nor(sub(k,h)),fw),h);put(B+SHI,align(nor(sub(J[B+FOO],J[B+SHI])),[0,0,1],nor(sub(pos,k)),fw),k);put(B+FOO,r,pos)}
  /* arms; big lats and shoulders push a hanging arm further out */
  const big=F.b*.055+F.s*.02+F.a*.02;
  [[L0,1,p.L],[R0,-1,p.R]].forEach(([B,s,a])=>{
    /* fat arms meet sooner, so they bend a little less */
    let bend=a.bend*(a.bend>60?1-F.a*.045:1);
    /* fingers close round what he holds */
    if(F.gear?.hands==='mitts')a={...a,fist:Math.min(a.fist,.62)};
    if(F.gear?.held&&(s>0||F.gear.held==='clips')){const top=F.gear.hands==='mitts'?.6:.74;a={...a,fist:mix(top,a.fist,0),sup:a.sup+a.hold,cup:a.cup*.3};}
    /* a dumbbell in a lowered hand stays out of his ribs */
    if(s>0&&(F.gear?.held==='hum'||F.gear?.held==='drowned')){const k=ss(.1,-.6,a.d)*ss(40,90,bend);bend=mix(bend,42,k);a={...a,o:a.o+.5*k,f:a.f-.1*k}}
    const mv=v=>[v[0]*s,v[1],v[2]],mq=q=>s>0?q:[q[0],-q[1],-q[2],q[3]],up=sk.up,lo=sk.lo,hang=cl(-a.d),dir=nor([a.o+big*hang,a.d,a.f]);
    const swing=arc(up,dir),hinge=nor(cross(up,[0,0,1]));
    child(B+COL,CHE,mq(eu(0,-a.fwd,a.shrug)));const at=add(o[B+COL],qr(q[B+COL],sub(j[B+UA],j[B+COL])));
    const u=qm(q[CHE],mq(swing)),t=qm(u,mq(qa(up,-a.ext*D)));put(B+UA,u,at);put(B+UT,t,at);
    const e=add(at,qr(u,sub(j[B+FA],j[B+UA]))),f=qm(t,mq(qa(hinge,bend*D))),ft=qm(f,mq(qa(lo,-a.sup*D)));put(B+FA,f,e);put(B+FT,ft,e);
    const H=sk.hd,ha=qm(ft,mq(qa(H.curl,a.cup*D)));put(B+HAN,ha,add(e,qr(f,sub(j[B+HAN],j[B+FA]))));
    /* fingers roll up from the knuckles, the thumb folds over them */
    const f0=s>0?LF:RF,c=a.fist;
    for(let i=0;i<4;i++){let par=B+HAN;for(let k=0;k<3;k++){const b=f0+i*3+k;child(b,par,mq(qa(H.curl,c*FIST[k][i]*D)));par=b}}
    child(f0+12,B+HAN,mq(qm(qa(H.d,c*TH1[0]*D),qm(qa(H.t,c*TH1[1]*D),qa(H.n,c*TH1[2]*D)))));child(f0+13,f0+12,mq(qa(H.n,c*TH1[3]*D)));child(f0+14,f0+13,mq(qa(H.n,c*TH1[4]*D)))});
  /* a jug or shaker swings in his fist: straight down from a hanging arm, balanced upright on a raised one */
  {const b=L0+HAN,g=F.gear?.held;let r=q[b];if(g==='bottle'||g==='shaker'){const ax=qr(r,sk.hd.bz),h=qr(r,sk.hd.hang),want=nor([h[0]*.3,h[1]*2.5,h[2]*.3]),o=nor(add(want,ax,-dot(want,ax)));r=qm(qa(ax,cl(Math.atan2(dot(cross(h,o),ax),dot(h,o)),-.9,.9)),r)}
    put(HB,r,add(o[b],qr(q[b],sub(j[HB],j[b]))))}
  /* the cape hangs straight down from the shoulders, turned halfway between chest and hips */
  const fc=add(qr(q[CHE],[0,0,1]),qr(pr,[0,0,1])),cy=qa([0,1,0],Math.atan2(fc[0],fc[2])),sw=p.sway||[0,0];
  put(CA,qm(cy,eu(1.5+sw[0]*.5,0,sw[0]*.4)),add(o[CHE],qr(q[CHE],sub(j[CA],j[CHE]))));child(CB,CA,eu(sw[1]*.6,0,sw[1]*.5));
  const out=new Float32Array(COUNT*8);
  for(let b=0;b<COUNT;b++){const r=q[b],t=sub(o[b],qr(r,j[b]));out.set(r,b*8);out.set(qm([...t,0],r).map(v=>v*.5),b*8+4)}
  const lift=s=>cl(qr(q[(s>0?L0:R0)+UA],sk.up)[1]*1.06+.98);
  return{q:out,amt:[p.bi*(.5+F.a*1.05),(p.breath||0)*.38,SWELL],lift:[lift(1),lift(-1)],joints:o,rot:q}}
/* the pose he was sculpted in */
const rest=sk=>{const q=new Float32Array(COUNT*8);for(let b=0;b<COUNT;b++)q[b*8+3]=1;return{q,amt:[0,0,0],lift:[0,0],joints:sk.j}};

/* --- vertex shader: include GLSL, then call rig(). a_j bones, a_w weights, a_e where he swells / opens / breathes --- */
const GLSL=`in vec4 a_j,a_w,a_e,a_g;uniform vec4 B[${COUNT*2}];uniform vec3 amt;uniform vec2 lift;
float fold; /* 1 where armpit skin is pulled open: no ink line there */
void rig(inout vec3 p,inout vec3 n,inout float ao,inout float hollow){
 float up=p.x>0.?lift.x:lift.y,open=a_e.y*smoothstep(0.,.55,up);fold=open;
 float sw=a_e.w*amt.z;vec3 g=(a_g.xyz*255.-128.)/127.5*mix(amt.x,amt.z*${(LEAN/SWELL).toFixed(4)}*up,sw/(sw+a_e.x*amt.x+.02));vec3 n0=n;p+=n*(a_e.x*amt.x+a_e.z*amt.y);if(abs(a_g.w*255.-1.)<.5)p+=(a_g.xyz*255.-128.)/127.*sw*up;else{n=normalize(n-g+n0*dot(g,n0));p+=n*sw*up;}float pit=a_g.w*smoothstep(.15,.7,up);ao=mix(ao,max(ao,.94),open);hollow=mix(hollow,max(hollow,-.1),open);
 ivec4 j=ivec4(a_j+.5)*2;vec4 r0=B[j.x],r=r0*a_w.x,d=B[j.x+1]*a_w.x;
 for(int i=1;i<4;i++){float w=a_w[i]*(dot(r0,B[j[i]])<0.?-1.:1.);r+=B[j[i]]*w;d+=B[j[i]+1]*w;}
 float l=length(r);r/=l;d/=l;
 p+=2.*cross(r.xyz,cross(r.xyz,p)+r.w*p)+2.*(r.w*d.xyz-d.w*r.xyz+cross(r.xyz,d.xyz));
 n+=2.*cross(r.xyz,cross(r.xyz,n)+r.w*n);
 /* the stretched skin of an open armpit faces down and lies in soft shade */
 n=normalize(mix(n,vec3(0.,-.55,.83*clamp(a_p.z+.6,-1.,1.)),pit*.6));ao=max(ao,a_g.w*.72)*(1.-pit*.5)*(1.-.32*smoothstep(0.,.3,a_g.w)*up*smoothstep(-.1,-.6,n.y));}`;
return{skeleton,weights,at,pose,rest,POSES,GLSL,COUNT,FLEX,CHEER,LEAN};
})();
if(typeof module!=='undefined')module.exports=Rig;
