/* From growth and gear to finished meshes. Used by build.js and by the worker in the browser.
   Each part: m = material, P points, N normals, X shading per point (corner shadow, light shadow, crease), I triangles */
const Make=(()=>{
const N=typeof module!=='undefined',S=N?require('./sculpt.js'):Sculpt,B=N?require('./body.js'):Body,now=()=>N?process.cpuUsage().user/1e3:performance.now();
/* the light the shadows are baked for */
const light=S.nor([-.55,.75,.62]);
/* pieces that come out from under each other when he moves (TOP, SLEEVE, SHEET, YOKE, STRAP) are made whole; the rest leaves out what other things cover */
const BARE=[4,5,6,7,9,11];
let keep=new Map(); /* the parts of the last hero built */
/* k = coarseness (2.2 = phone, 1.2 = very close up); only = build just these materials; hide and refine: see mesh() in sculpt.js */
function hero(z,st,gear={},look={},k=2.2,{only,hide=.4,refine=1}={}){
  const b=B.make(z,st,gear,look),I=b.info,hy=b.hy,T={},out=[],all=(x,y,z)=>{b.only(-1);I.want=-1;return b.d(x,y,z)};let t=now();
  const tick=n=>{const u=now();T[n]=(T[n]||0)+u-t;t=u};
  /* one look at everything first: some gear feels for the body once, on first use */
  all(0,100,0);all(0,60,0);all(0,5,0);
  const far=S.map(all,[-38,-1,-24],[38,hy+23,16],.7);tick('map');
  /* what he holds only shades itself */
  const hp=(I.gearParts||[]).filter(p=>p[4]===9),own=hp.length?S.map(I.heldAt,...[1,2].map(q=>[0,1,2].map(a=>Math[q<2?'min':'max'](...hp.map(p=>p[q][a]))+(q<2?-3:3))),.6):null;
  const part=(m,lo,hi,h,mirror=false,within,piece=0)=>{if(only&&!only.includes(m))return;
    /* reuse what growth cannot have changed: hair and headgear never depend on it, shoes only on the legs */
    const grown=lo[1]>hy-3&&m!==0?[]:hi[1]<30?['q','h','g','f']:['s','c','b','a','q','h','g','f'],key=JSON.stringify([m,piece,lo,hi,h,k,hide,refine,st,gear,look,grown.map(q=>z[q]||0)]),old=keep.get(key);
    if(old){next.set(key,old);if(old.I.length)out.push(old);return}
    const f=(x,y,z)=>{b.only(m);I.want=piece;return b.d(x,y,z)},M=S.mesh({f,far:piece===9?own:far,light,lo,hi,h:h*k,e:h*.05,mirror,hide:BARE.includes(piece)?0:hide,refine,within,crease:m===0});if(m===5&&b.strand)for(let i=0;i<M.P.length;i+=3)[M.X[i+2],M.X[i+1]]=b.strand(M.P[i],M.P[i+1],M.P[i+2]); /* hair: which strand this is, for the shine, and how far from the seam between two locks */
    if(piece)for(let i=2;i<M.X.length;i+=3)M.X[i]=piece/4; /* loot has no creases: that place says which piece it is (PIECE in gear.js), for rig.js */
    I.want=0;const p={m,...M};tick(m);next.set(key,p);if(M.I.length)out.push(p)},next=new Map();
  /* material, box low and high corner (roomy, empty space is almost free), cell size, same left and right */
  /* hands are small and close to the eye, so they get a finer mesh; the two overlap a little at the wrist */
  const w=I.wr,hand=o=>(x,y,z)=>y<w[1]+1+o&&Math.abs(x)>w[0]-8&&b.arms(x,y,z)>-o,arm=hand(0),fist=hand(2);
  part(0,[-38,2,-17],[38,hy-.6,15],.42,true,(x,y,z)=>!arm(x,y,z));part(0,[-w[0]-8,w[1]-15,w[2]-9],[w[0]+8,w[1]+4,w[2]+10],.24,true,fist);
  part(0,[-13,hy-2,-13],[13,hy+15*b.hc,13],.13);part(5,[-15,hy-1,-17],[15,hy+22*b.hc,15],.15);
  if(st!=='anime')part(6,[-5,hy+3,-2],[5,hy+10,8],.14);
  part(1,[-20,b.hem-3,-17],[20,I.beltY+2,14],.34,true);
  if(I.gearParts)for(const[m,lo,hi,h,piece]of I.gearParts)part(m,lo,hi,h*Math.min(1,1.6/k),false,undefined,piece); /* gear.js says where each piece is; thin cloth and studs tear on a coarser mesh */
  else{
    part(13,[-15,5,-9],[15,15,8],.25,true);part(3,[-17,-.5,-9],[17,12,15],.28,true);part(4,[-17,-.5,-11],[17,3,16],.28,true);
    if(gear.belt)part(12,[-18,I.beltY-3,-15],[18,I.beltY+3,14],.25,true);
    if(gear.belt)part(11,[-8,I.beltY-3,-8],[8,I.beltY+3,14],.22);if(gear.crown)part(11,[-9,hy+8,-9],[9,hy+18,11],.22);
    if(gear.cuffs)part(7,[-38,48,-9],[38,68,11],.25,true);if(gear.cape)part(8,[-21,11,-26],[21,92,9],.45)}
  keep=next;
  return{parts:out,times:T,info:{z,gear,look,sho:I.sh,elb:I.el,kne:I.kn,gz:['s','c','b','a','q','h','g','f'].map(k=>I[k]),st,belt:I.beltY,hem:b.hem,hc:b.hc,hy,turn:look.turn||0}}}
/* Everything in one small block of memory, ready for the graphics chip and for storing.
   16 bytes per point: place 3 x 16 bit, crease 16 bit, normal 3 x 10 bit, corner shadow, light shadow, material, spare. */
function pack(H){
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];let size=0;
  const parts=H.parts.map(p=>{const v=p.P.length/3,i=p.I.length,wide=v>65535;for(let q=0;q<v*3;q++){const x=p.P[q],a=q%3;if(x<lo[a])lo[a]=x;if(x>hi[a])hi[a]=x}
    const o={m:p.m,v,i,wide,vAt:size};size+=v*16;return o}),points=size;
  for(const o of parts){o.iAt=size;size+=o.i*(o.wide?4:2)+3&~3}
  const buf=new ArrayBuffer(size),D=new DataView(buf),span=hi.map((h,a)=>h-lo[a]),r=Math.round,s10=x=>r(x*511)&1023;
  H.parts.forEach((p,j)=>{const o=parts[j];
    for(let q=0;q<o.v;q++){const t=o.vAt+q*16,a=q*3;for(let c=0;c<3;c++)D.setUint16(t+c*2,r((p.P[a+c]-lo[c])/span[c]*65535),true);
      D.setInt16(t+6,r(S.cl(p.X[a+2]/4,-1,1)*32767),true);D.setUint32(t+8,(s10(p.N[a])|s10(p.N[a+1])<<10|s10(p.N[a+2])<<20)>>>0,true);
      D.setUint8(t+12,r(p.X[a]*255));D.setUint8(t+13,r(p.X[a+1]*255));D.setUint8(t+14,p.m)}
    (o.wide?new Uint32Array(buf,o.iAt,o.i):new Uint16Array(buf,o.iAt,o.i)).set(p.I)});
  return{meta:{...H.info,packed:1,points,lo,span,parts},buf}}
return{hero,pack,forget:()=>{keep=new Map()}};
})();
if(typeof module!=='undefined')module.exports=Make;
