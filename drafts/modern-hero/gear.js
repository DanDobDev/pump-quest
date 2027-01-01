/* Clothes and loot. gear is {slot: item id}, like Hero.outfit in hero.js. Each piece calls put(distance, material number).
   Everything is measured outward from the skin (core, am, skull), or hung clear of it (drape), so it grows with him and cannot cut in. */
const Gear=(()=>{
const S=typeof module!=='undefined'?require('./sculpt.js'):Sculpt,{Group,mix,cl,add,sub,nor,cross,lerp,dot,len,smin,smax}=S;
const M={steel:7,red:8,gold:11,black:12,sock:13,cream:14,slate:15,orange:16,green:17,leather:18,silk:19,dark:20,glow:21,ruby:22,bronze:23,plastic:24,rope:25,blue:26,navy:27,wrap:28,brass:29,ox:30};
/* 2D shapes for badges and prints */
const rect=(u,v,a,b,r=.3)=>{const x=Math.abs(u)-a+r,y=Math.abs(v)-b+r;return Math.hypot(Math.max(x,0),Math.max(y,0))+Math.min(Math.max(x,y),0)-r};
const line=(u,v,a,b,c,d,r)=>{const x=c-a,y=d-b,t=cl(((u-a)*x+(v-b)*y)/(x*x+y*y));return Math.hypot(u-a-x*t,v-b-y*t)-r};
const heart=(u,v,k)=>{u=Math.abs(u)/k;v=v/k+.45;return(u+v>1?Math.hypot(u-.25,v-.75)-.354:Math.min(Math.hypot(u,v-1),Math.hypot(u-Math.max(u+v,0)/2,v-Math.max(u+v,0)/2))*Math.sign(u-v))*k};
const saw=v=>v-Math.floor(v),lam=v=>{const f=saw(v);return f*cl((1-f)/.16)}, /* overlapping plates: a slow rise and a short soft step, which a mesh can follow */
  tri=v=>Math.abs(saw(v)*2-1);
/* a round plate at c facing ax */
const disc=(x,y,z,c,ax,R,t,k=.25)=>{const a=x-c[0],b=y-c[1],d=z-c[2],n=a*ax[0]+b*ax[1]+d*ax[2];return smax(Math.sqrt(Math.max(0,a*a+b*b+d*d-n*n))-R,Math.abs(n)-t,k)};
/* a flat tape through points; side is the way its width runs */
function tape(pts,w,t,side){const g=pts.slice(1).map((p,i)=>{const a=pts[i],u=nor(sub(p,a));return{a,ba:sub(p,a),l:dot(sub(p,a),sub(p,a)),v:nor(add(side,u,-dot(side,u)))}});
  return(x,y,z)=>{let d=60;for(const{a,ba,l,v}of g){const q=[x-a[0],y-a[1],z-a[2]],h=cl(dot(q,ba)/l),e=add(q,ba,-h),s=dot(e,v),r=Math.sqrt(Math.max(0,dot(e,e)-s*s));d=Math.min(d,smax(r-t,Math.abs(s)-w,.25))}return d}}
const ease=t=>{t=cl(t);return t*t*(3-2*t)};
const tube=(pts,r,k=.2,G=new Group())=>{for(let i=1;i<pts.length;i++)G.cone(pts[i-1],pts[i],r,r,k);return G};
/* Every piece of loot is meshed by itself and carries its number, so rig.js knows what each point belongs to without guessing from colour or place.
   F0.want: 0 = everything, otherwise only this piece. TOP is the part round the ribs, SLEEVE the part round the arm; they overlap under the armpit and come apart when he lifts his arms. */
const PIECE={HEAD:1,HANDS:2,WAIST:3,TOP:4,SLEEVE:5,SHEET:6,YOKE:7,FEET:8,HELD:9,CLASP:10,STRAP:11,BAG:12,TOWEL:13};
const TORSO={tshirt:.6,hoodie:1.05,tabard:.75,cuirass:1.05,aegis:1.15}; /* how far each top stands off the skin */
return function(F0){
  const {s,c,b,a,q,h,g,f,all,legs,A,H,R,cut,legCut,hipY,w,gear:raw,look,sh,el,wr,up,lo,wide,hj,kn,an,hc,hy,L,r3,beltY,hem}=F0;
  /* the old test keys still work */
  const W={...raw};if(raw.crown)W.head??='crown';if(raw.belt)W.waist??='belt';if(raw.cape)W.back??='mantle';
  /* his own kit, worn wherever he has no loot on: forearm wraps, a plain leather belt, one strap across the chest, lifting boots. It leaves every muscle bare */
  const sig=R&&!look.plain;if(sig){if(!raw.cuffs)W.hands??='wraps';W.waist??='plain';if(!W.body)W.back??='harness';W.feet??='lifters'}
  const top=TORSO[W.body]||0,skinny=W.body==='cuirass'?.75:top,wy=beltY-.7,hs=H?1.5:A?.94:1;
  const /* above 88 body.js has already joined the arms on */
    bodyD=(y,core,am)=>y>88?core:y>66?smin(core,am,1+cl((y-76)/5)*1.3):Math.min(core,am);
  /* ---- where each material needs a mesh: [material, low corner, high corner, step]; build.js reads F0.gearParts ---- */
  const parts=F0.gearParts=[];let cur=0;const is=n=>!F0.want||F0.want===n||F0.want<0&&n!==PIECE.HELD; /* -1 = all but what he holds, which is nowhere near this place once he moves */F0.want=0;
  const box=(m,lo2,hi,st)=>{for(let i=parts.length;i--;){const p=parts[i];if(p[0]===m&&p[4]===cur&&[0,1,2].every(k=>p[1][k]<hi[k]+1&&p[2][k]>lo2[k]-1)){lo2=lo2.map((v,k)=>Math.min(v,p[1][k]));hi=hi.map((v,k)=>Math.max(v,p[2][k]));st=Math.min(st,p[3]);parts.splice(i,1)}}parts.push([m,lo2,hi,st,cur])};
  const pair=(m,lo2,hi,st,only)=>{if(only!==-1)box(m,lo2,hi,st);if(only!==1)box(m,[-hi[0],lo2[1],lo2[2]],[-lo2[0],hi[1],hi[2]],st)};
  /* his grip: gz runs through the fist, gx points outward */
  const gz=nor(add([0,0,1],lo,-lo[2])),gx=cross(lo,gz),grip=add(add(wr,lo,(3.3+3.1)*hs),gx,-.35*hs);if(gx[0]<0)gx.forEach((v,i)=>gx[i]=-v);
  /* what he holds: bz runs along the hole his closed fingers make, by points up the hand, bx out of its back. The same sums as hand() in rig.js */
  const hold=(()=>{const d=nor(add(lo,[-.1,0,.02])),n=nor(sub([.8,0,.6],d.map(v=>v*dot(d,[.8,0,.6]))));let t=nor(cross(n,d));if(t[2]<0)t=t.map(v=>-v);
    const bz=nor(add(t,d,.25)),by=nor(add(d,bz,-dot(d,bz))).map(v=>-v);let bx=cross(by,bz);if(dot(bx,n)<0)bx=bx.map(v=>-v);return{bx,by,bz,at:add(add(add(wr,d,4.35*hs),t,.1*hs),n,-1.5*hs)}})();
  const HW=7.7*w+Math.max(q,h)*1.6+g*.5+4,TX=sh[0]+6+s*2;

  /* ---- things that need the finished body, worked out once ---- */
  let B=null;
  function setup(P){
    const {torso,arm,leg}=P,all3=(X,y,Z,arms=1)=>{const x=Math.abs(X);return Math.min(torso.d(x,y,Z,60),leg.d(x,y,Z,60),arms?arm.d(x,y,Z,60):60)};
    /* cloth hanging in front of (side 1) or behind (side -1) him: feel for the body, let the cloth fall straight from the widest point, then add folds that only go outward */
    const drape=(side,X0,X1,yT,yB,gap,flare,fold,arms=0)=>{
      const dx=1.5,dy=2,nx=Math.ceil((X1-X0)/dx)+3,ny=Math.ceil((yT-yB)/dy)+3,Z=[];
      for(let j=0;j<ny;j++){const y=yT+dy-j*dy,r=[];for(let i=0;i<nx;i++){const X=X0+(i-1)*dx;let z=26*side,d;for(let k=0;k<24&&z*side>2;k++){d=all3(X,y,z,arms)-gap;if(d<.12)break;z-=side*Math.max(.12,d*.85)}r.push(Math.max(2,z*side))}Z.push(r)}
      const wideZ=Z.map(r=>r.map((_,i)=>{let m=0;for(let k=-3;k<=3;k++)m=Math.max(m,(r[cl(i+k,0,nx-1)])-Math.abs(k)*.35);return m}));
      for(let j=1;j<ny;j++)for(let i=0;i<nx;i++)wideZ[j][i]=Math.max(wideZ[j][i],wideZ[j-1][i]+(flare-.02)*dy*cl(j/6));
      const at=(X,y)=>{const u=cl((X-X0)/dx+1,0,nx-1.001),v=cl((yT+dy-y)/dy,0,ny-1.001),i=u|0,j=v|0,p=u-i,t=v-j,S3=(a0,a1,a2,a3,t)=>((1-t)**3*a0+(3*t**3-6*t*t+4)*a1+(-3*t**3+3*t*t+3*t+1)*a2+t**3*a3)/6;
        const row=m=>{const r=wideZ[cl(m,0,ny-1)],e=k=>r[cl(k,0,nx-1)];return S3(e(i-1),e(i),e(i+1),e(i+2),p)};
        return side*(S3(row(j-1),row(j),row(j+1),row(j+2),t)+fold(X,cl((yT-y)/(yT-yB)),y)+.15)};
      /* kept on a fine grid so looking it up is quick */
      const st=.6,mx=Math.ceil((X1-X0)/st)+2,my=Math.ceil((yT-yB)/st)+2,V=new Float32Array(mx*my);for(let j=0;j<my;j++)for(let i=0;i<mx;i++)V[i+j*mx]=at(X0+i*st,yB+j*st);
      return(X,y)=>{const u=cl((X-X0)/st,0,mx-1.001),v=cl((y-yB)/st,0,my-1.001),i=u|0,j=v|0,p=u-i,t=v-j,k=i+j*mx,a0=V[k],a1=V[k+1],b0=V[k+mx],b1=V[k+mx+1];
        const gx2=mix(a1-a0,b1-b0,t)/st,gy=mix(b0-a0,b1-a1,p)/st;return[mix(mix(a0,a1,p),mix(b0,b1,p),t),1/Math.sqrt(1+gx2*gx2+gy*gy)]}};
    const hang=(D,X,y,Z,t)=>{const[z,k]=D(X,y);return(Math.abs(Z-z)-t)*k};
    /* the point where a line from o towards v first comes within gap of him */
    const feel=(o,v,gap,arms=1)=>{let t=0;for(let k=0;k<40;k++){const p=add(o,v,t),d=all3(p[0],p[1],p[2],arms)-gap;if(d<.05)return p;t+=Math.max(.1,d*.9)}return add(o,v,t)};
    B={drape,hang,feel,leg,torso,nape:feel([0,83,-30],[0,0,1],1.1,0)[2]};
    if(W.back==='cloak'||W.back==='mantle')capeSetup();
    if(W.back==='bag')bagSetup();
    if(W.back==='towel')B.towel=drape(1,-12.5,12.5,84,60,.45+top,.0,(X,t,y)=>.12*Math.sin(X*2.2)*t);
    if(W.body==='tabard'){const fl=(X,t)=>(.5+.5*Math.sin(X*1.05+.4))*(.15+t*1.1);B.tf=drape(1,-8,8,beltY+1,31,.85,.05,fl);B.tb=drape(-1,-8,8,beltY+1,31,.85,.05,fl)}
    if(W.waist==='sash')B.sash=drape(1,1.5,13,beltY,24,1.5+top,.05,(X,t)=>(.5+.5*Math.sin(X*1.9))*(.2+t*.9));
    if(W.feet==='sock'){const at=(a0,y,l)=>[an[0]+a0*.98+l*.199,y,an[2]-a0*.199+l*.98];B.sock=new Group(); /* a bare foot, turned out like the shoe beside it */
      B.sock.cone([an[0],an[1]+2.5,an[2]],at(0,2.2,-1.5),1.75,2.15,1.5).cone(at(0,3.8,.5),at(.2,1.5,5.6),1.9,1.5,2).cone(at(0,2.2,-1.5),at(.9,1.35,5.4),1.9,1.35,1.5).cone(at(-.6,1.4,5.2),at(-.5,1.2,7.6),1.45,1.15,1).cone(at(1,1.3,5.2),at(.8,1.1,7),1.25,1.05,1)}
  }

  /* ================= head ================= */
  const nearBand=(ly,y0,h2,k)=>cl(1-(Math.abs(ly-y0)-h2)/k);
  let topknot=null,tails=null,cable=null;
  if(W.head==='bobble'){topknot=new Group();const o=L([0,108.6,-2.4]);
    for(const[X,Y,Z,r]of[[0,117,-3.2,1.5],[3.6,115.4,-3,1.25],[-3.7,115.2,-2.4,1.25],[1.6,115.4,.4,1.15],[-1.5,115.2,-6,1.2],[2.6,113.6,-6.4,1.1]]){const m=L([X*.62,110.6+(Y-111)*.45,-2.4+(Z+2.4)*.6]);topknot.cone(o,m,1.1*hc,r*hc,.6*hc).cone(m,L([X,Y,Z]),r*hc,.12*hc,.2)}}
  if(W.head==='sweatband')tails=[tape([[.4,104,-6.5],[2.2,102.4,-8.4],[3,99.6,-9.4],[4.6,97.6,-11.4]].map(L),1*hc,.3*hc,[.3,1,.2]),tape([[-.4,104,-6.5],[-1.2,101.4,-8.2],[-.8,98.4,-9],[-1.8,95.6,-11]].map(L),1*hc,.3*hc,[1,.3,0])];
  if(W.head==='headphones')cable=tube([[6.9,97.6,.3],[7.3,96.4,.7],[7.5,95.3,1.3],[7.6,94.3,1.8],[7.8,93.4,2.2]].map(L),.3*hc,.1);
  const HB=(m,x0,y0,z0,st)=>box(m,[-x0*hc,hy+(y0[0]-94)*hc,-z0*hc],[x0*hc,hy+(y0[1]-94)*hc,z0*hc],st);
  cur=PIECE.HEAD;({bobble(){HB(M.ruby,5.5,[107,114],6,.2)},sweatband(){HB(M.red,8,[94,107.5],13,.2);HB(M.cream,8,[102,106],8,.2)},headphones(){HB(M.black,10,[92,112],7,.22);HB(M.cream,10,[95,111],5,.22);HB(M.red,10,[96,104],5,.22);HB(M.steel,10,[91,105],5,.2);HB(M.gold,10,[89.5,96],5,.17)},
    helm(){HB(M.steel,8.5,[94,112],9,.22);HB(M.gold,9.5,[94,112],10,.22);HB(M.red,9.5,[95,115],13,.24)},crown(){HB(M.gold,8.5,[102,113],9.5,.2);HB(M.ruby,8.5,[103,113],9.5,.18);HB(M.steel,8.5,[104,112],10,.18);HB(M.dark,8.5,[104,112],10,.18)}})[W.head]?.();
  /* headgear presses the hair flat where it sits; body.js runs the hair through this */
  function onHair(px,y,pz,skull,d){if(!W.head||d>8)return d;const ly=(y-hy)/hc+94,lz=(pz-.4)/hc;
    const press=(k,t)=>k<=0?d:mix(d,Math.max(d,skull-t*hc),k);
    if(W.head==='helm')return Math.max(d,skull-.85*hc);
    if(W.head==='crown'){const e=ly-104.6,lx=px/hc,room=5.75+Math.max(e,-1)*.09-.55-Math.hypot(lx,lz*.9+.45)+Math.max(0,-1.1-e)*2.2;return smax(press(nearBand(ly,104.6,1.2,1.2),.7),-room*hc,.5)} /* gathered inside the ring all the way up */
    if(W.head==='sweatband')return press(nearBand(ly,104,1.2,1),.45);
    if(W.head==='headphones')return press(ly>99?cl(1-(Math.abs(lz+.4)-1.3)/1):0,.9);
    if(W.head==='bobble')return smin(press(cl((ly-103)/2),1),topknot.d(px,y,pz,20),.4);
    return d}
  /* px,pz turn with the head; skull is the distance to the bare head */
  function onHead(px,y,pz,put,skull){const G=W.head;if(!G||y<hy-6||!is(PIECE.HEAD))return;
    const lx=px/hc,ly=(y-hy)/hc+94,lz=(pz-.4)/hc,ax=Math.abs(lx),K=hc;
    if(G==='bobble'){ /* a glossy two-ball bobble holding a palm tree of hair */
      const ring=Math.hypot(Math.hypot(lx,lz+2.5)-1.25,ly-109.7)-.5,ball=Math.hypot(ax-2.35,ly-110.3,lz+1.2)-1.45;put(smin(ring,ball,.3)*K,M.ruby)}
    if(G==='sweatband'){ /* towelling band, knotted at the back like someone with a plan */
      const e=ly-104+lz*.06,band=smax(skull-(1.0-.05*e*e)*K,(Math.abs(e)-1.35)*K,.5);
      let d=band;if(lz<-3)d=smin(d,Math.hypot(lx*.8,ly-104,(lz+7))*K-1.15*K,.4);for(const t of tails)d=Math.min(d,t(px,y,pz));put(d,M.red);
      put(smax(skull-1.1*K,(Math.abs(e)-.38)*K,.12),M.cream)}
    if(G==='headphones'){ /* big studio cups; the cable ends in mid-air */
      const r=Math.hypot(lx/6.75,(ly-101)/8.6),n=(r-1)*7,up2=100.6-ly;
      put(Math.min(smax(smax(Math.abs(n)-.42,Math.abs(lz+.4)-1.15,.3),up2+1.5,.3)*K,disc(ax,ly,lz,[6.7,99.9,-.1],[1,0,0],2.75,.95,.7)*K,cable.d(px,y,pz,30)),M.black);
      put(Math.min(disc(ax,ly,lz,[5.6,99.9,-.1],[1,0,0],2.5,.75,.6),smax(smax(Math.abs(n+.55)-.4,Math.abs(lz+.4)-.95,.3),105-ly,.3))*K,M.cream);
      put(smax(disc(ax,ly,lz,[7.6,99.9,-.1],[1,0,0],2.05,.35,.15),1.3-Math.hypot(ly-99.9,lz+.1),.1)*K,M.red);
      put(smax(smax(Math.abs(n)-.62,Math.abs(lz+.4)-.65,.2),Math.abs(ly-102.9)-1.5,.2)*K,M.steel);
      const j=L([7.8,92.6,2.25]);put(smin(Math.max(Math.hypot(px-j[0],pz-j[2])-.42*K,Math.abs(y-j[1])-.9*K),Math.max(Math.hypot(px-j[0],pz-j[2])-.24*K,Math.abs(y-j[1]+1.3*K)-.9*K),.1),M.gold)}
    if(G==='helm'){ /* open face, ear defenders, and a crest */
      const face=Math.max(ax-3.75+cl((99-ly)/5)*1.3,ly-102.9-ax*.12,1-lz),shell=smax(skull-1.1*K,Math.max(-face,96.2-ly+cl(-lz/4)*1-cl(lz/3)*.4)*K,.3);put(shell,M.steel);
      const rim=smax(skull-1.5*K,(Math.abs(face+.1)-.5)*K,.25);
      const an2=Math.atan2(lz+.7,ly-102.6),rd=Math.hypot(ly-102.6,lz+.7),nose=smax(skull-1.6*K,Math.max(ax-.62-.12*(ly-100),100-ly,ly-105,-lz)*K,.2);
      const keel=smax(skull-1.75*K,Math.max(ax-.75,-lz-9,Math.abs(an2+.35)-2,lz>0&&ly<103?9:-9)*K,.2);
      put(Math.min(smax(rim,(95.6-ly)*K,.2),nose,keel,disc(ax,ly,lz,[5.9,99.9,-.5],[1,0,0],2.35,.8,.4)*K),M.gold);
      const cr=cl((an2+2.5)/.5)*cl((1.05-an2)/.5),tall=6.6+3.9*Math.sqrt(cr)*(.93+.12*tri(an2*3.2+rd*.12));
      put(Math.min(smax(smax(rd-tall,ax-.8-(rd-6)*.16,.3),Math.max(an2-1.05,-2.5-an2)*5,.2)*.8,disc(ax,ly,lz,[6.8,99.9,-.5],[1,0,0],1.35,.5,.35))*K,M.red)}
    if(G==='crown'){ /* the front points are a squat rack with a tiny loaded bar on it */
      const e=ly-104.6,rr=Math.hypot(lx,lz*.9+.45)-(5.75+e*.09),ang=Math.atan2(lx,lz+.5)/Math.PI*4,z8=Math.round(ang-.5)+.5,off=Math.abs(ang-z8),front=Math.abs(z8)<1,hi=front?4.6:3.4;
      const tooth=1.1+hi*Math.max(0,1-off*2.15)**1.15,d=smax(Math.abs(rr)-.4,Math.max(-1.25-e,e-tooth)*.7,.25),an3=z8*Math.PI/4,cx=Math.sin(an3)*(5.8+.09*(1.1+hi)),cz=(Math.cos(an3)*(5.8+.09*(1.1+hi))-.45)/.9;
      const tip=Math.hypot(lx-cx,e-1.1-hi,lz-cz)-.58,rims=smax(Math.abs(rr)-.65,Math.abs(Math.abs(e+.1)-1)-.24,.2);
      let gold=Math.min(d,tip,rims);
      const bz=6.75,by=107.4;gold=Math.min(gold,60);const pl=Math.min(disc(ax,ly,lz,[3.7,by,bz],[1,0,0],1.75,.4,.2),disc(ax,ly,lz,[4.5,by,bz],[1,0,0],1.25,.3,.2));
      put(gold*K,M.gold);put(Math.min(Math.hypot(ly-by,lz-bz)-.3,60)>8?60:Math.max(Math.hypot(ly-by,lz-bz)-.3,ax-5.4)*K,M.steel);put(pl*K,M.dark);
      const g8=Math.round(ang),ga=g8*Math.PI/4,gd=Math.hypot(lx-Math.sin(ga)*6.05,(e+.1)*1.05,lz-(Math.cos(ga)*6.05-.45)/.9)-(g8===0?.95:.7);put(gd*K,M.ruby)}
  }

  /* ================= hands ================= */
  const hand=W.hands,HD=(m,t0,t1,r,st,only)=>{const p=add(wr,lo,t0),p2=add(wr,lo,t1);pair(m,p.map((v,i)=>Math.min(v,p2[i])-r),p.map((v,i)=>Math.max(v,p2[i])+r),st,only)},fr=3.2+a*1.1+(W.body==='hoodie'?1.5:0);
  cur=PIECE.HANDS;({wraps(){HD(M.wrap,-9.5,6.2*hs,fr+.6,.2)},gloves(){HD(M.slate,-2.5,8,3.4,.2,1);HD(M.orange,-5,8,3.4,.2,-1);HD(M.cream,-2.5,5,3.4,.2,1);HD(M.slate,-6,-1,fr+.6,.2,-1)},mitts(){HD(M.cream,-1,8.5,4.6,.24);HD(M.red,-5.5,0,fr,.22)},
    gauntlets(){HD(M.steel,-9,8.5,fr+2,.22);HD(M.gold,-10,5,fr+2.4,.2)},heron(){HD(M.dark,-8,8.5,fr+.8,.22);HD(M.gold,-9,5,fr+1.5,.2);HD(M.steel,-13,1,fr+4.4,.22);HD(M.glow,-2,5,3.6,.18)}})[hand]?.();
  if(raw.cuffs&&!hand){HD(M.steel,-5.5,0,fr,.22);HD(M.gold,-6,.6,fr+.5,.2)}
  function onHands(X,p,am,put){
    const o=sub(p,wr),t=dot(o,lo),u=dot(o,gx),v=dot(o,gz);if(t<-14||t>12*hs||Math.abs(u)>12||Math.abs(v)>12)return;
    if(it==='hoodie')am-=1.45*cl((.9-t)/.8); /* cuffs go over the sleeve */
    const span=(t0,t1)=>Math.max(t0-t,t-t1),wrap=(off,t0,t1,k=.25)=>smax(am-off,span(t0,t1),k);
    if(hand==='wraps'){ /* boxer's wraps, wound in a spiral from the knuckles to halfway up the forearm */
      const an=Math.atan2(v,u)/6.2832,q=t+an*1.9*Math.sign(X)+.25*Math.sin(u*1.1+v),off=.26+.24*lam(-q/1.9);put(wrap(off,-8.3+.5*Math.sin(an*6.28+1),4.9*hs,.15),M.wrap)}
    if(hand==='gloves'){
      if(X>0){put(wrap(.42,-1.8,5.6*hs),M.slate);put(Math.min(wrap(.72,-1.6,.3),smax(am-.68,Math.hypot(t-3*hs,v)-.8,.15)),M.cream)} /* fingerless gym glove */
      else{put(wrap(.5+.07*Math.sin(t*5),-3,12*hs),M.orange);put(wrap(.8+.12*Math.cos(Math.atan2(u,v)*12),-4.4,-1.6),M.slate)}} /* somebody's winter glove */
    if(hand==='mitts'){const c0=[.1*hs,4.1*hs,.1],e=Math.hypot((u-c0[0])/(2.9*hs),(t-c0[1])/(4.2*hs),(v-c0[2])/(3.3*hs)),dust=.09*Math.sin(u*2.3+t*1.7)*Math.sin(v*2.1+t);
      const th=Math.hypot(u+.7*hs,v-3.2*hs,(t-2.6*hs)*.6)-1.35*hs;put(smin(smin((e-1)*2.8*hs,smax(am-.55,-.9-t,.3),.8),th,.7)-dust,M.cream);
      put(Math.min(wrap(.75,-4.2,-.6,.3),smax(am-1.05,Math.max(rect(t+2.4,v,1.1,1.5,.3),-u),.15)),M.red)}
    if(hand==='gauntlets'){
      const fl=.55+Math.max(0,-t-1.5)*.2,cuff=smax(wrap(fl,-7.6,-.8,.2),t<-4.6?-(am-fl+.55):-9,.15),lame=t>5.2*hs?.5:.5+.34*lam(-t/1.9+.2),glove=wrap(t<.4?.75:lame,-1.3,12*hs,.2);
      const kn2=Math.min(...[1.45,.5,-.45,-1.35].map(z=>Math.hypot(u-1.35*hs,t-(4.9+(Math.abs(z)<.6?.3:0))*hs,v-z*hs*1.05)))-.82*hs;
      put(Math.min(cuff,glove,smax(am-(fl+.45),Math.max(Math.abs(v)-.45,span(-7.3,-1),-u),.2)),M.steel);
      put(Math.min(smax(smax(am-fl-.28,-(am-fl+.6),.1),span(-8.2,-7.2),.2),wrap(1,-1.4,-.4,.2),kn2),M.gold)}
    if(hand==='heron'){
      put(Math.min(wrap(.45,-1,7*hs),wrap(.6+.22*lam(-t/2.2),-7.2,-.5,.2)),M.dark);
      /* three feather blades swept back up the outside of the forearm */
      let bl=60;for(let i=-1;i<2;i++){const v0=i*1.5*(1+a*.25),l=cl((-t-1)/(9.5-Math.abs(i)*2.2)),out=u-(1.6+a*.45+l*(2.9+a*.9)-.55*Math.abs(i)),wd=(1.05+a*.12)*Math.sin(Math.PI*cl(l*.86+.14)**.8)+.08;bl=Math.min(bl,smax(smax(Math.abs(out)-.36,Math.abs(v-v0-i*l*1.6)-wd,.2),Math.max(t+1,-t-1-(9.5-Math.abs(i)*2.2)),.15)*.8)}put(bl,M.steel);
      /* the bird itself: a beak along the back of the hand, with an eye each side */
      const l=cl((t+.6)/6.2),beak=smax(Math.hypot(u-(2.1*hs-l*.15),v*(1+l*1.5))-mix(1.25,.35,l)*hs,Math.max(-1.6-t,t-5.8*hs),.3);put(Math.min(beak,wrap(.95,-7.9,-6.9,.2),wrap(.8,-1.6,-.7,.2)),M.gold);
      put(Math.hypot(u-2.5*hs,t-.3,Math.abs(v)-1*hs)-.42*hs,M.glow)}
    if(raw.cuffs&&!hand){put(wrap(.6+.12*tri(t/1.6),-4.6,-.6),M.steel);put(Math.min(wrap(.95,-5.2,-4.3),wrap(.95,-.9,0)),M.gold)}
  }

  /* ================= waist ================= */
  let bow=null;
  const WB=(m,y0,y1,st,z=12)=>box(m,[-HW,beltY+y0,-z-g*2],[HW,beltY+y1,z],st);
  cur=PIECE.WAIST;({plain(){WB(M.ox,-4,4,.24);WB(M.brass,-4,4,.18)},string(){WB(M.rope,-9.5,2,.2)},belt(){WB(M.black,-4,3,.24);WB(M.gold,-4,3,.2);WB(M.orange,-4,3,.2);WB(M.steel,-4,3,.2)},girdle(){WB(M.leather,-5,5,.24);WB(M.gold,-5,5,.2);WB(M.steel,-4,4,.18);WB(M.ruby,-3,3,.18)},
    sash(){box(M.silk,[-HW,beltY-34,-12-g*2],[HW+1,beltY+3,15+q*2],.26);box(M.gold,[-HW,beltY-36,-12],[HW+1,beltY+2,15+q*2],.22)}})[W.waist]?.();
  function onWaist(X,y,Z,x,core,put){const it=W.waist,e=y-wy;if(!it||e>5||e<-36)return;
    const o=skinny,ang=Math.atan2(X,Z),rad=Math.hypot(X,Z),band=(y0,h2,off,k=.25)=>smax(core-o-off,Math.abs(e-y0)-h2,k),on=(d2,off,front=1)=>smax(core-o-off,Math.max(d2,front*-Z+1),.18);
    if(it==='plain'&&e>-4){ /* one thick strap of old leather and a six-sided brass buckle */
      const hb=mix(1.55,2.35,cl((-Z+1)/6)),u=X-.3,hex=(r)=>Math.max(Math.abs(u)*.866+Math.abs(e)*.5,Math.abs(e))-r;put(Math.min(smax(core-o-.85,Math.abs(e)-hb,.35),on(Math.max(Math.abs(X-6.2)-.75,Math.abs(e)-1.8),1.25)),M.ox);
      put(Math.min(on(Math.max(hex(2.5),-hex(1.65)),1.6),on(rect(u,e,1.9,.3,.15),1.7),Z>0?on(Math.max(Math.abs(Math.abs(X-6.2)-.75)-.12,Math.abs(e)-1.85),1.4):60),M.brass)}
    if(it==='string'&&e>-9){ /* three turns of string and a proud bow */
      if(!bow){const z=B.feel([0,wy,24],[0,0,-1],1.15+o,0)[2],Q=(a0,b0,c0)=>[a0,wy+b0,z+c0];bow=new Group();
        for(const m of[-1,1])tube([Q(0,0,.1),Q(m*1.8,1.5,.7),Q(m*3.6,1.7,.5),Q(m*4.1,.2,.4),Q(m*3,-.9,.6),Q(0,0,.5)],.42,.15,bow);
        const low=(X0,y0)=>{const p=B.feel([X0,y0,24],[0,0,-1],1.1,0);return[X0,y0,Math.max(p[2],z-.6)]};tube([Q(0,0,.5),Q(-1,-1.6,.8),low(-1.7,wy-4.6),low(-1.4,wy-7.6)],.4,.15,bow);tube([Q(0,0,.5),Q(1.1,-1.5,.8),low(1.5,wy-3.6),low(2.4,wy-5.6)],.4,.15,bow);
        for(const k of[[-1.4,-7.7],[2.5,-5.7]]){const p=low(k[0],wy+k[1]);bow.ell(p,[.62,.75,.6],.2)}bow.ell(Q(0,0,.45),[.95,.85,.8],.2)}
      const tw=.07*Math.sin(ang*46+e*4);let d=60;for(const k of[-1.05,0,1.05])d=Math.min(d,Math.hypot(core-o-.65,e-k-.12*Math.sin(ang*3+k*2))-.52-tw);put(Math.min(d,bow.d(X,y,Z,30)),M.rope)}
    if(it==='belt'&&e>-5){ /* a proper lifting belt: tall at the back, two prongs, orange stitching (orange because rig.js tells loot apart by colour, and red is the cape) */
      const hb=mix(1.75,3,cl((-Z+1)/5)),d=smax(core-o-1.05,Math.abs(e)-hb,.4);put(Math.min(d,on(Math.max(Math.abs(X-5)-.8,Math.abs(e)-2.05),1.5)),M.black);
      put(smax(core-o-1.16,Math.abs(Math.abs(e)-hb+.62)-.17,.05),M.orange);
      const u=X+.2,fr2=Math.max(-rect(u,e,1.75,1.2,.35),rect(u,e,2.9,2.35,.6));put(Math.min(on(fr2,1.85),on(rect(u-.9,Math.abs(e)-.62,1.8,.26,.2),2)),M.gold);
      put(Z>0?on(Math.hypot(saw((X+8)/1.7)*1.7-.85,Math.abs(e)-.62)-.27+(x<3.6||X>4||X<-9?9:0),1.4):60,M.steel)}
    if(it==='girdle'&&e>-5.5){ /* a champion's belt: big middle plate, two side plates */
      const hb=2.7+.5*cl(-Z/3),d=smax(core-o-1,Math.abs(e)-hb,.4);put(d,M.leather);
      const pl=Math.hypot(X/4.5,e/3.5)-1,sd=Z>-6?rect((Math.abs(ang)-1.02)*rad,e,1.75,2.05,.6):9,back=rect(X,e,1.6,1.9,.5);
      put(Math.min(on(pl*3.5,1.75),on(Math.abs(pl+.16)*3.5-.32,2.1),smax(core-o-1.5,sd,.18),smax(core-o-1.8,Math.abs(sd+.4)-.22,.12),on(back,1.5,-1),smax(core-o-1.2,Math.abs(Math.abs(e)-hb+.35)-.24,.1)),M.gold);
      /* a dumbbell on the middle plate */
      put(on(Math.min(rect(X,e,1.5,.35,.1),rect(x-1.55,e,.42,1.35,.2),rect(x-2.3,e,.32,.95,.2)),2.2),M.steel);
      put(smax(core-o-1.95,Math.hypot((Math.abs(ang)-1.02)*rad,e)-.85,.25),M.ruby)}
    if(it==='sash'){ /* one plate became silk; the other eight hang from it */
      const w2=.95+.24*Math.sin(e*3.1+Math.sin(ang*2)*1.3),d=smax(core-o-w2,Math.abs(e+.1)-2.1-.3*Math.sin(ang*2+1),.4),kx=6.2*w+q*.7;let k=60,z=0;
      if(e>-34&&X>1){const zz=B.sash(X,y);z=zz[0];const t=cl(-e/30),sw=Math.sin(t*4)*.8;
        for(const[x0,len2,w3]of[[kx+.9,29,2],[kx-2.1,21,1.55]]){const D=smax(B.hang(B.sash,X,y,Z,.42),Math.max(Math.abs(X-x0-t*1.6-sw)-w3*(.55+.6*t),-e-len2+(X-x0)*.5,e)*.8,.25);k=Math.min(k,D);put(smax(D-.2,Math.abs(e+len2-.8-(X-x0)*.5)-.65,.12),M.gold)}
        const zk=B.sash(kx,wy)[0];k=Math.min(k,Math.hypot((X-kx)*.75,(e+.1)*.8,(Z-zk)*.9)-1.45+.12*Math.sin((X+y)*3))}
      put(smin(d,k,.4),M.silk);
      if(Z>0&&e>-4.5){const n=cl(Math.round((ang+.28)/.24),-4,3),u=(ang-n*.24+.28)*rad;put(smax(smax(core-o-1.5,Math.hypot(u,e+2.7)-.92,.15),.27-Math.hypot(u,e+2.7),.1),M.gold)}}
  }

  /* ================= body ================= */
  const cape=W.back==='cloak'||W.back==='mantle'; /* a cape takes the place of the aegis shoulder plates */
  cur=PIECE.TOP;const it=W.body,TB=(m,y0,y1,x1,st,z0=-13-b*1.5,z1=11+c*1.5)=>box(m,[-x1,y0,z0],[x1,y1,z1],st),AX=wr[0]+4+a,SL=(m,y0,x1,st)=>{cur=PIECE.SLEEVE;pair(m,[sh[0]-6,y0,-9-b-a],[x1,97,9+c+a],st);cur=PIECE.TOP};
  ({tshirt(){TB(M.cream,beltY-4,96,TX+2,.32);TB(M.slate,68,96,TX+3,.24);TB(M.red,66,82,8,.2,0);SL(M.cream,68,TX+3,.3);SL(M.slate,68,TX+3,.24)},hoodie(){TB(M.slate,50,97,AX,.32,-16-b*2);TB(M.cream,beltY,86,AX,.22);TB(M.navy,50,62,HW,.26,-16-b*2);SL(M.slate,50,AX,.3);SL(M.navy,50,AX,.24)},
    tabard(){TB(M.blue,29,96,10,.3,-20);TB(M.gold,29,96,10,.22,-20,14)},cuirass(){TB(M.steel,beltY-1,96,sh[0]+3,.28);TB(M.gold,beltY-1,96,sh[0]+3,.22);TB(M.leather,beltY-6,96,sh[0]+3,.24)},
    aegis(){TB(M.dark,beltY-4,96,TX+4,.28);TB(M.gold,beltY-4,96,TX+4,.22);TB(M.glow,beltY,86,TX+2,.18);if(!cape){SL(M.dark,66,TX+5,.28);SL(M.gold,66,TX+5,.22);SL(M.glow,66,TX+5,.18)}}})[it]?.();
  const pit=78.9-s*.65; /* the armpit: above it shirt and sleeve are one surface, cut between arm and ribs; rig.js uses the same height */
  const five=[[1.5,2.2,-.9,2.2],[-.9,2.2,-1.1,.3],[-1.1,.3,.6,.4],[.6,.4,1.4,-.6],[1.4,-.6,.7,-1.9],[.7,-1.9,-1.2,-2]],kay=[[0,2.2,0,-2],[2.2,2.2,.1,-.1],[.7,.5,2.3,-2]];
  /* nothing round the neck may climb past here: high behind, low in front. Positive = too high */
  const high=(y,Z,x)=>y-(90.6+b*.8-3.8*cl((Z+4)/7)+2.6*cl((x-5)/3)) /* the traps beside the neck may be higher */;
  /* a soft roll lying round the neck on whatever is under it: n0 = how far out, r = how fat */
  const roll=(x,Z,bd,o,n0,r)=>Math.hypot(neckR(x,Z)-n0,bd-o-r*.35)-r;
  /* a hood that is down: the roll, and the pouch hanging behind */
  const hoodDown=(x,y,Z,bd,o)=>{if(y<70)return 60;const bk=cl((1-Z)/7),n=neckR(x,Z),r1=y>80?smax(smax(roll(x,Z,bd,o,.8+bk*.8,1.1+bk*.5),83-y,1.2),high(y,Z,Math.min(x,5.8))-.8-bk*1.6,1.9):60,zb=B.nape-o,v=y-87,k=Math.hypot(x/(7.4+b*.7),v/(v>0?4.6:10.5),(Z-zb+.2)/(2.7+b*.1)); /* creased in U shapes round the neck, open at the top */
    const po=(k-1)*2.6+.24*Math.sin(Math.hypot(x*.85,y-92.5)*2.1)*cl(-v/2),mouth=(Math.hypot(x/(4.9+all),(y-91.8)/4.4,(Z-zb-.6)/2.3)-1)*2.2;return smin(r1,smax(smax(po,Z+1,.5),-mouth,.7),.8)};
  const neckR=(x,Z)=>Math.hypot(x,Z+.9)-(5.1+all*1.7); /* how far outside the neck */
  /* a shirt hangs straight where his waist goes in */
  const loose=(x,y,Z,d)=>y<84&&y>50?smin(d,Math.hypot(x/(7.5+b*1.2+c*.3),(y-70)/14,(Z-.3)/(5.2+c*.75))*5-4.9,3.2):d;
  function onTop(X,y,Z,x,p,am,core,put){
    if(!it||y<28||y>98)return;const bd=bodyD(y,core,am),ua=dot(sub(p,sh),up),o=top;
    const neck=(dip,x1=x,y=p[1],Z=p[2])=>{const x=Math.abs(x1),f2=cl((Z+2)/5),n=Math.hypot(x,(Z-.9)*(Z<.9?1.5:1))-mix(4.7+all*1.2+(cape?2.6:0),5.4+all*2.2+(cape?.6:0),f2)-dip*.35*f2;return smax(-smax(n,82.5-dip*f2-y+.6*(Z-4)*f2,1.5),high(y,Z,x)+.1,1)}; /* open round the neck, and never up on to the chin */
    /* the distance to an opening's edge measured along the skin, so a trim is equally wide where the opening runs along a slope */
    const along=fn=>{const v=fn(x,y,Z);if(Math.abs(v)>4||bd>4)return v;const h=.8,g=[0,0,0];for(let i=0;i<3;i++){const q=[x,y,Z],r=[x,y,Z];q[i]+=h;r[i]-=h;g[i]=(fn(...q)-fn(...r))/2}/* which way the chest faces, from a smooth barrel rather than from every muscle, so that the trim does not wobble */const k=nor([x/225,(y-72)/256,Z/64]),a=dot(g,k);return v/Math.max(.65,Math.hypot(g[0]-k[0]*a,g[1]-k[1]*a,g[2]-k[2]*a)/h)},neckBand=dip=>cape&&(Z<0||x>5+all*2)?-9:along((...q)=>neck(dip,...q));
    /* an armhole: an egg round the shoulder, seen from the side */
    const hole=(x,y,Z)=>smax((1-Math.hypot((y-sh[1]+3.2)/(y<sh[1]-3.2?7.6+s*.3:8),(Z+.9)/(4.9+a*.45+s*.3)))*5.5,x-sh[0]+2.4-5.5*ease((sh[1]-.5-y)/6.5),2);
    /* the sleeve's own cloth reaches a little further under the arm and into the shirt, so that only one of the two is ever seen there. Under the armpit the ribs and the arm each have their own cloth; over the shoulder it is one and the same */
    const T=is(PIECE.TOP),V=is(PIECE.SLEEVE)&&x>sh[0]-6,
      bdA=Math.min(am,smax(Math.max(bd,(am-core)*.5-.7+o),pit-y+o,.3)),bdT=Math.min(core,smax(Math.max(bd,(core-am)*.5-.1+o),pit+.9-y+o,.3));
    if(it==='tshirt'||it==='hoodie'){
      const hood=it==='hoodie',folds=(hood?.16:.11)*Math.sin(y*1.15+x*.8+Math.sin(Z*.8)*1.4)*cl((72-y)/8)+.1*Math.sin(ua*1.9+Z)*cl((core+1.5-am)/2)*cl((ua+1)/2);
      const sk=loose(x,y,Z,bdT);
      const sleeve=hood?dot(sub(p,wr),lo)+.8:ua-(7.6+s*.6),bot=beltY-2.5-y;
      hemUp=.22*cl(beltY+.5-y);
      const lo3=.55*cl((84.5-y)/3),arm1=V?smax(bdA-o-folds+lo3*cl((am-core)*.8),Math.max(sleeve,neck(hood?-3.4:1.8)),.35):60,main=T?smax(smax(sk-o-folds+lo3*cl((core-am)*.8)-hemUp+.22*cl(1.9-Math.abs(core-am)*.6)*cl((84-y)/3)*cl((y-70)/3),neck(hood?-3.4:1.8),.35),bot,.12):60;put(arm1,hood?M.slate:M.cream);if(!hood||cape)put(main,hood?M.slate:M.cream);
      if(hood){
        const pk=smax(sk-o-.45-folds,Math.max(rect(X,y-(beltY+5.6),5.6-Math.max(0,y-beltY-4)*.4,3.7,.6),-Z),.25);if(T)put(pk,M.slate);
        put(Math.min(T?smax(sk-o-folds-.42-.09*Math.cos(Math.atan2(Z,x)*26),Math.abs(y-beltY+1.3)-1.35,.25):60,V?smax(am-o-.42,Math.abs(sleeve+.9)-1.2,.2):60),M.navy);
        if(!cape&&T){ /* the hood, down */
          put(smin(main,hoodDown(x,y,Z,bd,o),.6),M.slate)}
        const sx=1.9+c*.15;put(Z>0&&T?Math.min(Math.max(Math.hypot(x-sx,sk-o-.35)-.34,Math.abs(y-79.5-(X>0?0:-1))-4.8),Math.hypot(x-sx,y-(X>0?74.4:73.4),sk-o-.4)-.62):60,M.cream)}
      else{
        put(Math.min(V?smax(bdA-o-.42+1.1*cl(am-core-.7)-folds,Math.abs(sleeve+.65)-.95,.35):60,T?smax(Math.min(bd,sk)-o-.32,Math.max(neck(1.8)-.35,-neckBand(1.8)-1.1),.3):60),M.slate);
        if(Z>0&&y<82&&T){const k=1.12+c*.1,u=X/k,v=(y-75.6)/k;let d=60;for(const l of five)d=Math.min(d,line(u+2.6,v,...l,.45));for(const l of kay)d=Math.min(d,line(u-.8,v,...l,.45));d=Math.min(d,rect(u-.1,v+3.6,4,.32,.2));put(smax(sk-o-folds-.2,d*k,.08),M.red)}}}
    if(it==='tabard'&&T){ /* a knight's tabard with a stripe for each set */
      const wd=5.7+c*.4+b*.2+(2.1+all*.8)*cl((y-77)/6)**1.5,bk=Math.abs(x-wd+.48)-.62,out=Math.max(neck(1.2),beltY-1-y);let main=smax(core-o,Math.max(x-wd,out),.3),trim=Math.min(smax(core-o-.3,Math.max(bk,out),.25),smax(core-o-.3,Math.max(Math.abs(neckBand(1.2)+.3)-.6,x-wd-.1),.25));
      if(y<beltY+1&&y>28){const D=Z>0?B.tf:B.tb,wf=wd+(beltY-y)*.035,tail=33-y+x*.55-(Z>0?0:-1),h2=B.hang(D,X,y,Z,.45);main=smin(main,smax(h2,Math.max(x-wf,tail)*.85,.3),.5);trim=Math.min(trim,smax(h2-.18,Math.max(Math.abs(Math.max(x-wf,tail*.85)+.5)-.64,y-beltY),.12));if(Z>0)trim=Math.min(trim,smax(h2-.22,Math.max(...[Math.min(rect(X,y-43,.5,2.6,.1),rect(x-1.7,y-43,.5,2.6,.1),rect(X,y-45.8,2.7,.42,.1),rect(X,y-40.2,2.7,.42,.1))]),.1))}
      put(main,M.blue);if(Z>0&&y>66)for(let i=0;i<3;i++)trim=Math.min(trim,smax(core-o-.28,Math.max(Math.abs(y-(77.8-i*3)+x*.45)-.62,x-3.4),.1));put(trim,M.gold)}
    if(it==='cuirass'&&T){ /* polished breastplate shaped by the muscle under it */
      const nk=neck(.6),bot=beltY+1.6-x*.12+(Z>0?-1.1*cl(1-x/3):0)-y,ridge=.4*Math.exp(-x*x/.7)*cl(Z),e=Math.max(hole(x,y,Z),nk,bot);
      put(smax(core-o-ridge,e,.3),M.steel);
      const e2=Math.max(along(hole),neckBand(.6),bot);let gold=smax(core-o-.38-ridge,Math.max(Math.abs(e2+.35)-.55,e-.15),.3);if(Z>0&&y<84){const v=y-76.8,th=Math.atan2(X,v),ar=Math.max(Math.abs(Math.hypot(X,v)-3.4)-.42,(Math.abs(th)-2.1)*3.4),hx=X-2.75,hv=v+1.95,hd=Math.max(Math.abs(hx*.8-hv*.6)*.9-(hx*.8+hv*.6)*.55-.75,(hx*.8+hv*.6)-.9);gold=Math.min(gold,smax(core-o-.55,Math.min(ar,hd),.12))} /* full range of motion: an arrow that goes all the way round */
      put(gold,M.gold);
      /* leather strips under the plate */
      const an4=Math.atan2(X,Z)*7/Math.PI*1.5,st=Math.abs(saw(an4)-.5);put(smax(Math.max(core-.95,-core-.1),Math.max((st-.4)*3,beltY-4.6-y+st*st*4,y-beltY-2.6),.2),M.leather)}
    if(it==='aegis'){ /* dark plate with a pause button for a heart */
      const nk=neck(.4),bot=beltY-1.7-x*.06-y,e=Math.max(hole(x,y,Z),nk,bot),step=.22*cl((Math.abs(y-(72.4+x*.35))-.2)*6)+.18*cl((y-72.4-x*.35)*3+.5);
      let dk=smax(core-o+.2-step,e,.3),gold=smax(core-o-.4,Math.max(Math.abs(Math.max(along(hole),neckBand(.4),bot)+.35)-.55,e-.15),.3),glow=60;
      if(Z>0){const v=y-77.6,dia=x*.9+Math.abs(v)*.78-3.9-(v<0?v*-.12:0);gold=Math.min(gold,smax(core-o-1.1,Math.max(dia,-dia-1.05),.2));dk=Math.min(dk,smax(core-o-.75,dia+.6,.2));glow=smax(core-o-1.15,rect(x-.85,v,.5,1.6,.15),.15);
        gold=Math.min(gold,smax(core-o-.45,Math.max(Math.abs(y-(72.4+x*.35))-.32,e+.2),.12));glow=Math.min(glow,smax(core-o-.2,Math.max(Math.abs(x-3.4+(y-66)*.12)-.24,Math.abs(y-66.2)-3),.1))}
      else{glow=Math.min(glow,smax(core-o-.35,Math.max(x-.35,Math.abs(y-72)-7),.1))}
      /* layered shoulder plates, flicked up at the edge */
      const L0=9+s*1.6,k=ua/L0,ps=ua/3.1,r2=1.15+.7*lam(ps)+(ua<2?.25:0),reg=Math.max(ua-L0+Math.abs(Z+.6)*.28,sh[0]-2.6-x+Math.max(0,ua)*.2,sh[0]+up[0]*ua-x-.4-s*.3); /* a guard over the outside of the arm, open towards his ribs */
      if(!T)dk=gold=glow=60;if(V&&!cape){dk=Math.min(dk,smax(am-r2,reg,.25));gold=Math.min(gold,smax(am-1.15-.7*cl(ua/3)-.35,Math.abs(reg+.35)-.5,.15));glow=Math.min(glow,smax(am-1.75,Math.max(Math.abs(ua-3.1)-.26,reg+.8),.1))}
      put(dk,M.dark);put(gold,M.gold);put(glow,M.glow)}
  }

  /* ================= back ================= */
  const CW=W.back==='mantle'?sh[0]+6.5+s:sh[0]+3.5+s*.8,cb=W.back==='mantle'?8.5:15;
  let furY=null,bag=null;const neckR0=5.1+all*1.7;
  if(cape){const m=W.back==='mantle'?M.red:M.green;cur=PIECE.SHEET;box(m,[-CW-6,cb-2,-34-g*2],[CW+6,89,6],.33);box(M.gold,[-CW-6,cb-2,-34-g*2],[CW+6,cb+22,0],.26);cur=PIECE.CLASP;box(M.gold,[-10,72,0],[10,92,14+c*2],.2);cur=PIECE.YOKE;if(W.back==='cloak')box(m,[-TX-5,64,-20-b*2],[TX+5,97,13+c*1.5],.3);else box(M.cream,[-sh[0]-1,74,-15-b*2],[sh[0]+1,97,13+c*1.5],.24)}
  if(W.back==='bag'){const z=-21-b*3;cur=PIECE.STRAP;box(M.green,[-20,56,-12-b*2],[20,96,12+c*1.5],.25);cur=PIECE.BAG;box(M.green,[-9,56,z],[9,96,-5],.27);box(M.cream,[-7,60,z-2],[7,78,-7],.2);box(M.rope,[-7,74,z],[8,96,-6],.24);}
  if(W.back==='harness'){cur=PIECE.STRAP;box(M.ox,[-14,beltY-1,-13-b*2],[17+s,97,11+c*2],.22);box(M.brass,[-8,60,2],[12,86,12+c*2],.17)}
  if(W.back==='towel'){cur=PIECE.TOWEL;box(M.cream,[-13,56,-10-b*1.5],[13,97,13+c*2],.28);box(M.blue,[-13,56,0],[13,76,13+c*2],.2)}
  function capeSetup(){
    const big=W.back==='mantle',fold=(X,t)=>{const u=X/(1+t*.28);return cl(t*3)*(.35+t*1.9)*(.5+.5*Math.cos(u*.98+.6*Math.sin(u*.31+1)))**1.4+cl(t*4)*.3*(.5+.5*Math.sin(u*2.1+2))};
    B.cape=B.drape(-1,-CW-6,CW+6,85,cb-2,1+top+(W.waist?.7:0),big?.13:.1,fold,1);
    { /* where his neck meets his shoulders, going round from the nape to the throat */
      furY=[];for(let i=0;i<=24;i++){const t=i/24*Math.PI,r=neckR0+.6;furY.push(Math.max(B.feel([Math.sin(t)*r,104,-.9-Math.cos(t)*r],[0,-1,0],.1)[1],87.6+b*.5-3.6*ease((t-1)/1.6)))}}
  }
  /* a compact fur collar. It is worked out flat: th round the neck from the nape, v outward from the neck, hh up from the cloth. Rows of pointed locks lie over each other on a padded roll, so there is never a hole.
     It ends short of the shoulder joint, so a lifted arm never meets it */
  const LOCKS=29,ROWS=6;
  function collar(x,y,Z,hh,plain){
    const rho=Math.hypot(x,Z+.9),th=Math.atan2(x,-Z-.9),q=th/Math.PI*24,i0=Math.min(23,q|0),y0=mix(furY[i0],furY[i0+1],q-i0),n=rho-neckR0,v=Math.hypot(Math.max(n,0),Math.max(0,y0-y))+Math.min(n,0),c2=Math.cos(th)**2,sd=sh[0]-3-neckR0,lim=mix(sd,th<1.57?10.4:7.6,c2*c2*.4+c2*.6),far=Math.max(hh-3.2,v-lim-1.5,-n-1);
    if(far>2)return far;
    const S=cl(v/lim),pad=k=>.5+.75*Math.sin(Math.PI*cl(k*.86+.1))**.8,end=(th-Math.PI+.36)*rho;
    hh-=.45*cl(1-th*.8);let d=smax(hh-pad(S),Math.max(v-lim+1.5,-n-.1,end),.6);if(plain)return smax(d,smax(-n-.3+.5*cl(hh-.3),y-Math.max(y0+.9,89.4+b*.6-4*ease((Z+4)/7)),.8),1.3);
    const dt=Math.PI/LOCKS,len2=lim*.33;
    for(let j=0;j<ROWS;j++){const o=j%2?.5:0,k0=Math.round(th/dt-o);
      for(let k=k0-1;k<=k0+1;k++){const t0=(k+o+.22*Math.sin(k*4.1+j*2.3))*dt;if(t0>Math.PI-.38||t0<-.3)continue;
        const vb=lim*((j+1)/ROWS)+.35*Math.sin(k*2.7+j*1.9)+(j===ROWS-1?.25:0),va=vb-len2-.5,t=cl((v-va)/(vb-va)),w0=dt*(neckR0+Math.max(1,v))*.62,w=w0*(t<.45?mix(.8,1,t/.45):Math.max(0,1-((t-.45)/.55)**1.35)**.8)*.95+.05,h0=pad(va/lim+t*len2/lim)-.32+.4*t;
        const du=(th-t0)*rho-.35*Math.sin(k*1.7+j)*t*t,dv=v>vb?v-vb:v<va?va-v:0;d=smin(d,(Math.hypot(du,(hh-h0)*1.35,dv)-w)*.72,.12)}}
    return smax(d,Math.max(-n-.3+.5*cl(hh-.3),y-Math.max(y0+1.2+2*cl(n-.8),89.6+b*.8-4*ease((Z+4)/7)+1.2*cl((x-5)/3))),.7)}
  function bagSetup(){const p=B.feel([0,70,-30],[0,0,1],.5+top,0)[2],p2=B.feel([3,76,-30],[0,0,1],.5+top,0)[2],z=Math.min(p,p2)-2.9;bag={z,bread:new Group().cone([-2.4,72,z],[-4.4,91,z-.6],1.75,1.45,.3),leek:new Group().cone([3,72,z],[3.6,84,z-.4],1.1,1.1,.4).cone([3.6,84,z-.4],[6.4,91.5,z-2],1,.3,.4).cone([3.6,84,z-.4],[3.6,93,z+.4],1,.25,.4).cone([3.6,84,z-.4],[1.6,90,z-2],.9,.25,.4)}}
  function onBack(X,y,Z,x,am,core,put,cw){const K=W.back;if(!K||y<5)return;
    const S1=is(PIECE.SHEET),Y1=is(PIECE.YOKE);if(cape){if(y>97||!(S1||Y1||is(PIECE.CLASP)))return;const big=K==='mantle',m=big?M.red:M.green;const bd=y>70?bodyD(y,core,am):60;let d=60,e=9;
      if(Z<2&&y<87){const t=cl((85-y)/(85-cb)),wd=mix(sh[0]-1.5,CW+(big?2.5:1.2),Math.sqrt(t))+.35*Math.sin(y*.35);e=Math.max(smax(x-wd,(y-86.5+(x-5.5)*.95-.04*Math.max(0,x-5.5)**2)*.75,3),cb+.5*Math.sin(X*.8)-y,y-84.5-b*.3);let up2=cl((y-74)/9);up2*=up2*(3-2*up2);d=smax(B.hang(B.cape,X,y,Z-1.5*up2*(1-.75*cl((x-4.5)/3)),.7-.3*up2),e,.35)}
      if(F0.want===PIECE.YOKE)d=60; /* the sheet hangs by itself from under the yoke, which lies on his shoulders and a little further out behind */
      if(y>72&&!big&&Y1)d=smin(collar(x,y,Z,bd-top,true),hoodDown(x,y,Z,bd,top+.3),1.8); /* a smooth shawl collar and the hood */
      if(S1||Y1)put(d,m);
      if(S1&&Z<0&&y<cb+22){const h2=B.hang(B.cape,X,y,Z,.7);let t=Math.abs(e+1.1)-.55+(y>cb+4?9:0);if(big)t=Math.abs(e+1)-.6+(y>cb+4?9:0);
        else{const v=y-cb-2.6,r=Math.hypot(X,v),a8=Math.atan2(X,v)/Math.PI*8;t=Math.min(t,Math.max(r-4.1,-v),Math.max(Math.abs(saw(a8+.5)-.5)*r*.39-.6*cl((10.4-r)/5),5.2-r,r-(Math.round(a8)%2?8.6:10.6),-v))} /* a sun coming up over the hem */
        put(smax(h2-.2,t,.12),M.gold)}
      if(big&&Y1&&y>72)put(collar(x,y,Z,bd-top),M.cream);
      if(Z>0&&y>70&&is(PIECE.CLASP)){const cy=big?79.4:80.4,cx=4.4+all*.8; /* clasps and a chain */
        const o=top,lift=big?1.3:.5,sg=big?1.9:.8,yc=cy+.6-sg*(1-(x/cx)**2);let k=smax(core-o-1.35-lift,Math.hypot(x-cx,y-cy-.6)-1.75,.25);k=Math.min(k,smax(core-o-1.7-lift,Math.abs(Math.hypot(x-cx,y-cy-.6)-1.2)-.3,.15));
        if(x<cx)k=Math.min(k,Math.hypot(core-o-.65-lift*(x/cx)**2,(y-yc)*.85)-.46-.16*Math.cos(X*5));put(k,M.gold)}}
    if(K==='bag'&&y>54&&y<96&&(is(PIECE.BAG)||is(PIECE.STRAP))){ /* a supermarket bag with ambitions: bread, a leek and a heart */
      const on1=top&&(it==='tshirt'||it==='hoodie')?loose(x,y,Z,cw):core,z=bag.z,v=y-68.5,wd=6.6+.5*Math.sin(v*.5)-cl(-v/9)*.4,q3=[x-wd+1,Math.abs(v)-8,Math.abs(Z-z)-2.7-.5*Math.cos(X*.4)],bx=Math.hypot(...q3.map(k=>Math.max(k+.6,0)))+Math.min(Math.max(...q3)+.6,0)-1+.09*Math.sin(X*1.3+v*.8);
      const hollow=smax(bx,-(Math.max(x-wd+1.2,Math.abs(Z-z)-1.6,74-y)),.3),s0=6.6+s*.4+b*.5,sx=Z>0?s0+Math.max(0,79-y)**2*.03:mix(s0,4.8,cl((86-y)/11)),st=smax(on1-top-.75,Math.max(Math.abs(x-sx)-1.05,(Z>0?69:73)-y,y-92.5,am<.9?.9-am:-9),.25);
      if(is(PIECE.STRAP))put(Math.min(st,smax(on1-(it==='tabard'?top*cl(8.5-x):top)-(on1===core?.45:.65)-.25*cl(8.5-x),Math.max(Math.abs(y-(70-x*.06))-.9,Z<0?5.3-x:sx-.9-x),.25)),M.green);if(!is(PIECE.BAG))return;put(hollow,M.green);
      put(Z<z?smax(bx-.22,heart(X,y-68.6,5.2),.1):60,M.cream);
      const br=bag.bread.d(X,y,Z,30);put(br+.22*cl(1-Math.abs(saw((y+X*1.2)/2.7)-.5)*7)*(Z<z?1:0),M.rope);put(bag.leek.d(X,y,Z,30),M.green)}
    if(K==='harness'){if(y<beltY||y>96||!is(PIECE.STRAP))return; /* one strap: over his left shoulder, down to his right hip, the same line front and back */
      const x0=7.6+s*.35+b*.35,y0=86,x1=-7.2*w,y1=beltY+1,dx=x1-x0,dy=y1-y0,ln=Math.hypot(dx,dy),bow=y>y0?x0-.9:0,sd=y>y0+1.5?X-x0+.35*(y-y0-1.5)*.6:((X-x0)*-dy+(y-y0)*dx)/ln*-1,t=((X-x0)*dx+(y-y0)*dy)/ln,bd=y>70?bodyD(y,core,core):core;
      const k=smax(bd-.52,Math.max(Math.abs(sd)-1.25,am<.7?.7-am:-9),.2);put(k,M.ox);put(smax(bd-.62,Math.abs(Math.abs(sd)-.95)-.12,.05),M.ox);
      if(Z>0){const r=Math.hypot(sd,t-11.5);put(Math.min(smax(bd-1.05,Math.abs(r-1.75)-.36,.2),smax(bd-.95,Math.max(Math.abs(t-15.2)-.45,Math.abs(sd)-1.5),.15)),M.brass)}}
    if(K==='towel'&&y>56&&y<96&&is(PIECE.TOWEL)){ /* round the neck, ends hanging clear of the chest */
      const n=neckR(x,Z),bd=bodyD(y,core,am),x0=6.3+all*1.7,wd=2.5+.12*Math.sin(y),fr=cl((Z+1)/3),v=mix((n-.8)*.8,x-x0,fr),yb=X>0?63.5:67; /* one strip: round the neck behind, straight down in front */
      let d=smax(bd-top-.8-(.35+.3*Math.cos(v*2.6))*(1-fr*.7),Math.max(Math.abs(v)-wd-.2*(1-fr),mix(83.9,82,fr)-y,high(y,Z,x+3)-.8*fr),.8);
      if(Z>0&&y<87){const h2=B.hang(B.towel,X,cl(y,60,84),Z,.62),e=Math.max(Math.abs(x-x0)-wd,yb-y);d=smin(d,smax(h2,Math.max(e,y-85.5),.35),1.6);put(smax(h2-.18,Math.max(e+.1,Math.min(Math.abs(y-yb-2.4)-.7,Math.abs(y-yb-4.3)-.35)),.1),M.blue)}
      put(d,M.cream)}
  }

  /* ================= feet ================= */
  cur=PIECE.FEET;const feet=W.feet,FB=(m,y0,y1,st,x1=5.5+f*.5,only)=>pair(m,[an[0]-x1,y0,-9.5-f*.6],[an[0]+x1,y1,13.5],st,only),bare=feet==='sock'?-1:0;
  if(feet==='lifters'){FB(M.ox,-.6,16,.24);FB(M.black,-.6,16,.22);FB(M.wrap,8,20,.22);FB(M.brass,3,16,.17)}else if(feet!=='greaves'&&feet!=='boots'){FB(M.sock,2.5,16,.25,undefined,bare);FB(4,-.6,10,.26,undefined,bare)}if(!feet||bare){FB(3,-.5,13,.28,undefined,bare);FB(2,1,10,.25,undefined,bare)}
  const sab=new Group();sab.cone([0,2.4,-1.3],[.1,2.3,5.5],2.75,2.55,1).cone([.1,2.2,5.3],[.2,1.5,9.8],2.45,1.35,1.5).cone([.2,1.5,9.6],[.2,1.9,12.2],1.2,.25,.6).cone([0,7,-.4],[.1,3.3,5],2.45,2.1,1.6);
  ({sock(){for(const m of[M.orange,M.blue,M.cream])FB(m,-.6,24,.24,undefined,1)},plimsolls(){FB(M.black,-.6,12,.24);FB(M.cream,-.6,12,.22)},flats(){FB(M.red,-.6,14,.24);FB(M.cream,-.6,14,.2);FB(M.gold,3,14,.2)},
    boots(){FB(M.leather,-.6,24,.26,6+f);FB(M.black,-.6,18,.24,6+f);FB(M.gold,3,24,.2,6+f);FB(M.rope,17,25,.24,6+f)},greaves(){const x1=7+q*.6+f*.4;FB(M.steel,-.6,38,.22,x1);FB(M.dark,-.6,3,.24,x1);FB(M.gold,-.6,38,.2,x1);FB(M.black,8,28,.24,x1);FB(M.glow,26,36,.18,x1)}})[feet]?.();
  function onFeet(X,y,Z,x,core,P,put){if(y>40||(y>18&&!feet))return;
    const sd=P.shoe.d(x,y,Z,60),so=P.sole(x,y,Z),sx=x-an[0],leg=core,odd=feet==='sock'&&X>0;
    const sock=(y1=13.4)=>put(smax(leg-.34,Math.max(y-y1,3.5-y),.2),M.sock);
    const upTo=(d,line2,k=.35)=>smax(d,y-line2,k),slope=Z>0?-cl(Z/2)*1.4:0;
    const laces=(m,off,z0,z1)=>{if(Z>z0-1&&Z<z1+1&&y>3)put(smax(sd-off,Math.max(Math.abs(sx-.2)-1.35,Math.abs(saw((Z-z0)/1.15)-.5)*1.15-.3,z0-Z,Z-z1),.12),m)};
    if(!feet||(feet==='sock'&&!odd)){put(sd,3);put(so,4);put(P.trim(x,y,Z),2);put(smax(leg-.34-.1*cl((y-11.2)*3),Math.max(y-12.8,5-y),.3),M.sock)}
    if(feet==='lifters'){ /* flat lifting boots: old leather, a dark sole, two straps, cloth wound round the ankle above */
      const h1=13.2+slope*.7,d=smin(sd-.12,smax(leg-.62,Math.max(y-h1,5-y),.25),1.3);put(d,M.ox);const q=y+Math.atan2(sx,Z-an[2])*.3;put(smax(leg-.26-.22*lam(q/1.5),Math.max(y-16.6,11-y),.2),M.wrap);
      const s1=(y-5.6)*.75+(Z-2.6)*.66,s2=y-10.6-slope*.4;put(Math.min(so-.12,smax(d-.3,Math.abs(s1)-.68,.15),smax(d-.3,Math.abs(s2)-.68,.15)),M.black);
      const oz=sx>0?1:-1;if(sx>0)put(Math.min(smax(d-.62,Math.max(rect(s1,Z-2.4,.95,.75,.2),-sx+.8),.1),smax(d-.62,Math.max(rect(s2,Z-1,.95,.75,.2),-sx+.8),.1)),M.brass)}
    if(odd){ /* one splendid sock, no shoe */
      const d=smin(smax(B.sock.d(x,y,Z,60),.12-y,.4),smax(leg-.55,Math.max(y-20,5-y),.3),1.6),v=y<9.5?(Z+6.2)*.9+y*.25:y+3.4,st=(Math.abs(saw(v/5.2)-.5)-.25)*5.2,cap=Math.min(5.2-Z,Math.max(Z+2.4,y-5))*.9;
      put(smax(d,Math.max(st,-cap),.06),M.orange);put(smax(d,Math.max(-st,-cap),.06),M.blue);put(Math.min(smax(d,cap,.06),smax(leg-.85,Math.abs(y-19.6)-1.1,.25)),M.cream)}
    if(feet==='plimsolls'){ /* school hall classics */
      sock(12);const rim=6.3+slope*.9;put(smin(smax(upTo(sd-.05,rim),Math.min(.85-leg,y-5.2-slope+1),.15),smax(Math.abs(leg-1.25)-.4,Math.abs(y-rim+1.4)-2.15,.4),.5),M.black);put(smax(sd-.22,Math.max(6.5-Z-Math.abs(sx)*.3,y-4.4,1.1-y),.2),M.cream);put(so,4);
      put(smax(sd-.25,Math.max(Math.abs(Z-2.4)-.9,Math.abs(sx)-2.6,3-y),.12),M.sock)}
    if(feet==='flats'){ /* low, wide and red, with one wide strap */
      sock(14.5);put(smax(upTo(sd-.12,9.6+slope),1.2-y,.2),M.red);put(so,M.cream);laces(M.cream,.42,4.1,6.6);
      const st=(Z-2.1+(y-5)*.45)*.91;put(Math.min(smax(sd-.5,Math.max(Math.abs(st)-.75,2-y),.2),smax(sd-.3,Math.abs(y-8.9-slope)-.4,.12)),M.cream);put(smax(sd-.85,Math.max(Math.abs(st)-1,Math.abs(y-4.6)-.75,1-sx),.15),M.gold)}
    if(feet==='boots'){ /* tall, buckled, on a heavy sole */
      const h1=20.5+cl(Z/4+.5),d=smin(sd-.35,smax(leg-1+.12*Math.sin(y*1.6+Z*.4)*cl((15-y)/5),Math.max(y-h1,5-y),.3),1.6);put(d,M.leather);
      put(Math.min(smax(leg-1.75-(y-h1+2.5)*.12,Math.abs(y-h1+1)-1.35,.4)),M.rope);
      put(Math.min(so-.25,smax(d-.35,Math.max(Math.abs(y-14.6)-.7),.15),smax(d-.35,Math.max(Math.abs((y-6.4)*.8+(Z-1)*.6)-.75),.15),smax(d-.25,Math.max(5.9-Z,y-3.8),.15)),M.black);
      const o=sx>0?1:-1,buck=(v,z0)=>{const r=rect(v,Z-z0,1.05,1.15,.25);return smax(d-.75,Math.max(r,-r-.42,-sx),.12)};put(Math.min(buck(y-14.6,.2),buck((y-6.4)*.9,1)),M.gold)}
    if(feet==='greaves'){ /* dragon-scaled shins and a winged knee, for legs that turn up */
      const v=(27.6-y)+Math.abs(sx-(kn[0]-an[0])*cl((y-6)/23))*.75,off=.75+.62*lam(v/4.3),fr3=-(Z+.2-(kn[2]-an[2])*cl((y-6)/23)*.4)+(y<12?-1.5:0);
      const shin=smax(leg-off,Math.max(fr3,y-26.6,6.5-y),.25);put(shin,M.steel);
      /* a knight's shoe: plates lying over each other down to a point, a dark sole, a gold tip and ankle ring */
      const pa=x-an[0],pr=Z-an[2],qa=pa*.98-pr*.199,ql=pa*.199+pr*.98,sa=sab.d(qa,y,ql,60),ramp=ql-y*.55,plate=smax(sa-.1-.42*lam((ramp+.6)/2.05)*cl((ramp+1)/1.2),.75-y,.25);
      put(Math.min(plate,smax(leg-.85,Math.max(y-9.5,5-y),.2)),M.steel);put(smax(sa-.28,Math.max(-.02-y,y-1.15),.3),M.dark);
      put(Math.min(smax(sa-.62,Math.max(10.1-ql,.8-y),.2),smax(sa-.5,Math.abs(y-7.7+ql*.25)-.5,.2),smax(sa-.45,Math.max(Math.abs(qa-.1)-.3,1.2-ramp,ql-10.4,1.6-y),.15)),M.gold);
      put(smax(leg-.75,Math.max(Math.min(Math.abs(y-22)-.8,Math.abs(y-14.5)-.7),fr3>0?-9:3),.2),M.black);
      const kd=[x-kn[0],y-kn[1]-.2,Z-kn[2]],kz=2.4+q*.5,sp=Math.abs(kd[0]),cop=smax(leg-1.35,Math.max(rect(kd[0]*(1+.05*kd[1]),kd[1],3.1+q*.35,3,1.4),-kd[2]+.4),.35);
      const wing=smax(leg-1.7-Math.max(0,kd[1])*.18,Math.max(Math.abs(kd[1]-1-sp*.75)-.95+sp*.12,-kd[2]+.5,sp-(kd[0]<0?3.3:4.7)-q*.35),.2);
      put(Math.min(cop,wing,smax(leg-.75-off*.6,Math.max(fr3,-fr3-.8,y-26,8-y),.15)),M.gold);put(smax(leg-1.85,Math.max(Math.abs(kd[0])*.9+Math.abs(kd[1]-.1)*.6-1.05,-kd[2]),.2),M.glow)}
  }

  /* ================= held ================= */
  cur=PIECE.HELD;const held=W.held,mitt=hand==='mitts'?1.5:hand?.4:0;
  /* a box round what reaches c0 to c1 along the fist, d0 to d1 down from it, and R to the sides */
  const hb=(m,c0,c1,d0,d1,R,st,both)=>{const P=[];for(const c of[c0,c1])for(const d of[d0,d1])P.push(add(add(hold.at,hold.bz,c),hold.by,-d));const lo2=[0,1,2].map(i=>Math.min(...P.map(p=>p[i]))-R),hi=[0,1,2].map(i=>Math.max(...P.map(p=>p[i]))+R);pair(m,lo2,hi,st,both?0:1)};
  ({bottle(){hb(M.plastic,0,0,3,23,4.5,.24);hb(M.blue,-2.7,2.7,0,8,2.5,.2);hb(M.cream,0,0,10,20,4.2,.2)},shaker(){hb(M.black,-2.7,2.7,0,9,3.2,.22);hb(M.cream,0,0,5,20,4.2,.24);hb(M.red,0,0,10,17,4.2,.2);hb(M.steel,0,0,6,10,4.2,.2)},
    clips(){hb(M.steel,-1,9,0,0,3.2,.15,1);hb(M.red,-5.5,4,0,0,2.8,.17,1)},drowned(){hb(M.bronze,-10,10,0,0,5.5,.24);hb(M.gold,-1,12,0,0,5.5,.2);hb(M.cream,3,11,0,0,7,.17);hb(M.green,-10,-4,0,0,6,.22)},
    hum(){hb(M.steel,-21,21,0,0,1.5,.2);hb(M.gold,-21,21,0,0,6.4,.22);hb(M.dark,-18,18,0,0,6,.24);hb(M.glow,-20,20,0,0,7.4,.18)}})[held]?.();
  const HR=held==='hum'?5.2:held==='drowned'?4.5:3.3;
  function onHeld(X,y,Z,x,put){if(!held)return;const e0=[x-hold.at[0],y-hold.at[1],Z-hold.at[2]];if(len(e0)>32)return;
    const u=dot(e0,hold.bx),v=dot(e0,hold.by),t=dot(e0,hold.bz),r=Math.hypot(u,v),R2=HR,o1=v+mitt,cyl=(c0,h2,rad,k=.3)=>smax(Math.hypot(u,t)-rad,Math.abs(o1-c0)-h2,k);
    /* a handle: a bar through his fist, and two arms down to the lid */
    const loop=(wd,y1,w1)=>Math.hypot(Math.min(line(t,v,-wd,0,wd,0,0),line(Math.abs(t),v,wd,0,w1,y1-mitt,0)),u)-.5;
    if(held==='bottle'){ /* a proper jug */
      put(smin(smin(loop(2.9,-4.4,1.7),cyl(-5.2,.9,R2*.66,.3),.4),cyl(-5.2,.3,R2*.78,.2),.15),M.blue);
      const rr=R2*(o1>-8.5?mix(.55,1,Math.sqrt(cl((-5.7-o1)/2.8))):1)-.18*cl(1-Math.abs(saw(o1/2.6)-.5)*6);put(cyl(-12.7,7,rr,.8),M.plastic);
      const th=Math.atan2(t,u);put(smax(Math.hypot(u,t)-R2-.12,Math.max(Math.abs(o1+13.3)-2.5,Math.abs(th-.5)-.85),.1),M.cream)}
    if(held==='shaker'){const rr=mix(R2*.74,R2,cl((o1+18)/12));put(Math.min(smin(loop(2.9,-4.8,2),cyl(-5.7,1.1,R2+.25,.35),.4),smax(Math.hypot(u-1.9,t)-.75,Math.abs(o1+4.5)-.8,.2)),M.black);
      put(cyl(-12.1,5.8,rr,.5),M.cream);put(smax(cyl(-12.1,5.8,rr+.16,.3),Math.abs(o1+12.9+.7*Math.sin(Math.atan2(u,t)*3))-.9,.12),M.red);
      put(cyl(-7.2,.3,R2+.12,.1),M.steel)}
    if(held==='clips'){ /* a sprung steel collar: he squeezes the two handles, the coil sits above his thumb */
      const c0=6.3-t,cy=c0*.77+v*.64,cv=v*.77-c0*.64,ring=Math.hypot(u,cy),turn=Math.atan2(u,-cy)/Math.PI;let coil=60,leg=60,grip2=60; /* one wire: handle, leg, two and a half open turns, leg, handle */
      for(const k of[-.5,.5])coil=Math.min(coil,Math.hypot(ring-1.95,cv-k-.47*turn)-.32);
      for(const e of[1,-1]){leg=Math.min(leg,line(u,t,e*1.75,5.3,e*.75,1.4,0)**2+(v-e*.7)**2);grip2=Math.min(grip2,Math.hypot(line(u,t,e*.72,3,e*1.5,-4.6,0),v-e*.45)-.62)}
      put(Math.min(coil,Math.sqrt(leg)-.33),M.steel);put(grip2,M.red)}
    if(held==='drowned'){const e=Math.abs(t),hex=Math.max(Math.abs(u),Math.abs(u)*.5+Math.abs(v)*.866),hexr=hex,bump2=.16*Math.sin(u*3.1+t)*Math.sin(v*2.7)*Math.sin(t*2.9+1);
      put(Math.min(smax(hexr-R2*.92-bump2,Math.abs(e-6.7)-2.3,.5),smax(r-.6,e-6,.2),smax(r-1.7,Math.abs(e-4)-.5,.2)),M.bronze);
      /* his crown, on the front end, and weed on the other */
      const cz=t-9.4,rr=r-(2.3+cz*.12),th=Math.atan2(u,v),pt=.7+1.7*tri(th/Math.PI*2.5);put(Math.min(smax(Math.abs(rr)-.38,Math.max(-.9-cz,cz-pt)*.75,.2),smax(hexr-R2*.92-.2,Math.abs(t-5.1)-.35,.15)),M.gold);
      /* a bony hand that will not let go: four fingers over the top edge, the palm on the outside */
      let bone=60;const on2=hexr-R2*.92-.3;for(let i=0;i<4;i++){const fz=5.5+i*.9,along2=Math.atan2(v,u)*R2,kn=.1*Math.cos(along2*2.6);bone=Math.min(bone,smax(Math.hypot(on2,t-fz)-.4-kn,Math.max(.3-v,-u-2.2-(i%3?.7:0)),.25))}
      const palm=smax(smax(Math.abs(u-R2*.92-.3)-.4,Math.abs(v+.5)-1.3,.3),Math.abs(t-6.85)-1.65,.4),stump=Math.min(...[-.5,.5].map(k=>Math.max(0,Math.hypot(u-R2*.92-.3,t-6.85-k,Math.max(0,Math.abs(v+2.3)-.9)))))-.36;bone=smin(bone,Math.min(palm,stump),.25);put(bone,M.cream);
      put(smax(hexr-R2*.92-.35+.1*Math.sin(t*4),Math.abs(t+6.6+Math.sin(v*2))-.55,.2),M.green)}
    if(held==='hum'){const e=Math.abs(t);put(smax(r-.6,e-20.5,.2),M.steel);
      put(Math.min(smax(r-1.4,Math.abs(e-10.4)-.7,.25),smax(r-1.25,Math.abs(e-18.6)-.8,.3),smax(Math.abs(r-R2+.45)-.55,Math.abs(e-12.8)-1.2,.25)),M.gold);
      put(Math.min(smax(r-R2+.4,Math.abs(e-12.8)-.85,.25),smax(r-R2*.78,Math.abs(e-15.4)-.85,.3)),M.dark);
      put(Math.min(smax(Math.abs(r-R2*.62)-.3,Math.abs(e-12.8)-1.15,.12),smax(Math.abs(r-R2*.5)-.26,Math.abs(e-15.4)-1.15,.12),Math.hypot(r-R2*1.05,e-16.9)-.28),M.glow)}
  }

  /* worn on the body: x is mirrored, X is not; arm and core are the distances to the skin; P has the parts */
  /* --- shorts start --- */
  /* a loose cloth shape of their own: a flat seat and front panel, and wide legs that hang from the fullest point of the butt and thigh */
  const shorts=(()=>{const cloth=new Group(),hang=t=>add(hj,sub(kn,hj),t),gz=-2.1-g*.95,big=Math.max(q*.95,h*.7);
  cloth.ell([0,hipY+2.4,-.3],[7.3*w+wide*.75,7,5.3],3).ell([0,hipY+.6,gz*.6],[4+g*.4,4.8,2.4+g*.75],2.5).ell([2.6,hipY-.5,1.2],[4.4+wide*.5,5.5,4+q*.35],3);
  cloth.cone([3.8*w+g*.4+wide*.45,hipY-.8,gz-g*.1],add(hang(.6),[0,0,-1-h*.55]),2.9+g*.8,3+big*.8,3).cone(add(hang(.08),[.5+q*.3,0,.6]),add(hang(.6),[.7+q*.25,0,.9+q*.1]),3.9+q*.8,4.2+q*1.05,2.5);
  const hx=hang(.4);
  return(x,y,Z,core)=>{
    const drop=cl((hipY+1-y)/(hipY+1-hem)),an2=Math.atan2(Z-hx[2],x-hx[0]);
    /* soft pleats that open toward the hem */
    const pleat=(Math.sin(an2*5+.4)*.34+Math.sin(an2*8-y*.15+2)*.12)*drop*drop;
    let d=smin(core-.42-drop*.2,cloth.d(x,y,Z,60)-.25-pleat,1.2);
    /* two pulled folds fanning out of the crotch */
    for(const[m,e]of[[.42,-2.2],[.95,-1.2]])d-=.3*Math.exp(-(((y-hipY-e-m*(x-3))/.75)**2))*cl((x-1.5)/2)*cl((9+wide-x)/4)*cl((Z-hx[2])/2);
    if(Z<0)d+=(.12+g*.1)*Math.exp(-((x/.55)**2))+g*.13*Math.exp(-(((y-hipY+4.6)/1.1)**2))*cl((-Z-3)/2); /* back seam, and the tuck under the butt */
    d-=.16*cl((y-beltY+2.1)*4); /* waistband */
    /* curved hem with a small side vent; the cloth is hollow underneath */
    const side=cl(1.2-Math.abs(an2+.12)/.4),edge=hem+(x-6)*-.05+side*side*(3-2*side)*1.1+cl(-d-.55)*1.3;
    return smax(d,Math.max(y-beltY,edge-y),.25)}})();
  /* --- shorts end --- */
  function onBody(X,y,Z,x,am,core,P,put){
    if(!B)setup(P);
    if(y<beltY+3&&y>hem-3&&!F0.want){
      put(shorts(x,y,Z,core),1);
    }
    const p=[x,y,Z];
    /* at the waist everything is measured from the shorts as well, so the waistband can never peep out (its little step is taken off again, or it would show through) */
    const cw=y<beltY+4&&y>beltY-9?smin(core,shorts(x,y,Z,core)+.16*cl((y-beltY+2.1)*4),.5):core;
    if(is(PIECE.WAIST))onWaist(X,y,Z,x,cw,put);if((hand||raw.cuffs)&&x>8&&is(PIECE.HANDS))onHands(X,p,am,put);if(held&&is(PIECE.HELD))onHeld(X,y,Z,held==='clips'?x:X,put);
    if(is(PIECE.TOP)||is(PIECE.SLEEVE))onTop(X,y,Z,x,p,am,cw,put);onBack(X,y,Z,x,am,core,put,cw);if(is(PIECE.FEET))onFeet(X,y,Z,x,core,P,put);
  }
  F0.heldAt=held&&((X,y,Z)=>{let m=60;onHeld(X,y,Z,held==='clips'?Math.abs(X):X,d=>{if(d<m)m=d});return m}); /* make.js: what he holds, by itself */
  return{onHead,onHair,onBody}};
})();
if(typeof module!=='undefined')module.exports=Gear;
