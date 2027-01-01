/* Hair. look.style picks the cut: short (default), buzz, long, curly, bun, bald. look.hair 'none' also means shaved.
   A cut is a thin cap that follows the skull inside a drawn hairline, plus a few big locks laid over it.
   Numbers are head-local: chin at y 94, ear at y 99.6, brow at 102, top of the bare skull at 108, front is +z, his left is +x.
   Hats: a band belongs at y 104.4 to 107. gear.crown (open top) and gear.hat (closed top) press the hair in to fit. */
const Hair=(()=>{
const S=typeof module!=='undefined'?require('./sculpt.js'):Sculpt,{Group,mix,cl,add,sub,nor,cross,dot,len,smax}=S;
/* One lock: root, bend, tip, half width, half depth. Flat like a leaf, fullest a third of the way along, ending in a point.
   ridge gives it a drawn centre line (anime); strands cuts fine grooves along it (real, comic). */
function lock(p0,p1,p2,w,d,ridge,strands){
  const A=add(sub(p0,p1),sub(p2,p1)),B=sub(p1,p0),out=sub(p1,add(p0,sub(p2,p0),.5)),ch=nor(sub(p2,p0));
  const side=nor(cross(ch,out)),at=t=>[0,1,2].map(i=>p0[i]+2*B[i]*t+A[i]*t*t),mid=at(.33),end=at(.67),seg=[p0,mid,end,p2].slice(0,3).map((a,i)=>{const b=[mid,end,p2][i],v=sub(b,a);return[a,v,dot(v,v)]});
  const thin=Math.min(w,d);
  /* which strand passes here: how far across the lock, in head units; hears of the answer from the last d() */
  let across=0;
  return{w,across:()=>across,d(x,y,z){
    let t=0,best=1e9;
    for(let i=0;i<3;i++){const[a,v,l]=seg[i],X=x-a[0],Y=y-a[1],Z=z-a[2],h=cl((X*v[0]+Y*v[1]+Z*v[2])/l),e=(X-v[0]*h)**2+(Y-v[1]*h)**2+(Z-v[2]*h)**2;if(e<best){best=e;t=(i+h)/3}}
    if(best>(w+2.5)**2)return Math.sqrt(best)-w; /* far off: a rough answer will do */
    let X,Y,Z,T0,T1,T2,tl;
    for(let i=0;i<2;i++){ /* slide to the true nearest point, so the lock has no kinks */
      X=p0[0]+2*B[0]*t+A[0]*t*t-x;Y=p0[1]+2*B[1]*t+A[1]*t*t-y;Z=p0[2]+2*B[2]*t+A[2]*t*t-z;T0=2*(B[0]+A[0]*t);T1=2*(B[1]+A[1]*t);T2=2*(B[2]+A[2]*t);tl=T0*T0+T1*T1+T2*T2;
      if(!i)t=cl(t-(X*T0+Y*T1+Z*T2)/Math.max(tl*.4,tl+2*(X*A[0]+Y*A[1]+Z*A[2])))}
    const g=t<.35?mix(.5,1,Math.sin(t/.35*1.5708)):ridge?1-((t-.35)/.65)**2.2:1-.78*((t-.35)/.65)**2.6,W=Math.max(ridge?.12:.15,w*g),D=Math.max(ridge?.12:.15,d*g);tl=Math.sqrt(tl)||1;T0/=tl;T1/=tl;T2/=tl;
    const a=-(X*side[0]+Y*side[1]+Z*side[2]),c=-(X*T0+Y*T1+Z*T2),b=Math.sqrt(Math.max(0,X*X+Y*Y+Z*Z-a*a-c*c)),th=Math.min(W,D),_=across=a/g,u=Math.abs(a)/W,v=b/D,q=Math.abs(c)/th;let k,m;
    if(ridge){const su=Math.sqrt(u),sv=Math.sqrt(v),sq=Math.sqrt(q);k=Math.cbrt(u*su+v*sv+q*sq);if(k<.05)return-th;k=k*k;m=Math.hypot(su/W,sv/D,sq/th)/Math.sqrt(k)}
    else{k=Math.hypot(u,v,q);if(k<.05)return-th;m=Math.hypot(u/W,v/D,q/th)/k}
    let e=(k-1)/m;if(strands&&e<.6)e+=strands*g*Math.cos(a/w*11+t*2)*.5;return e},c:at(.5),R:Math.max(len(sub(p0,at(.5))),len(sub(p2,at(.5))))+Math.max(w,d)}}

/* ---------- the cuts ---------- m:1 = the same on both sides, 2 = a loose strand, left off under a hat. mass: soft filling under the locks */
const CUTS={
/* a textured quiff: brushed up off the forehead and over to his right, sides and back clipped short and faded */
short:{cap:.4,mass:[[[-2.5,106.1,2.7],[1.9,1.5,2]],[[.2,105.7,.2],[3.9,2.5,4.1]],[[0,104.7,-1.9],[4.1,2.6,3.5]]],locks:[
 /* front: a few big pieces off a side parting, swept up and across to his right, one fallen forward */
 [[2.9,105,2.6],[3.8,108.2,3.4],[2.4,107.9,-.6],1.25,.55],[[2.2,105,3.2],[2.4,109.4,5.2],[-1.6,109,1.2],1.6,.7],[[.7,105.1,3.7],[.2,109.6,6],[-3.4,108.2,2.2],1.6,.75],[[-.9,105,3.7],[-2.2,108.6,5.9],[-4.1,106.8,1.9],1.4,.65],[[-2.2,104.9,3.1],[-3.5,106.9,4.1],[-4.05,105.1,.8],1.1,.45],
 [[3.3,105.5,1.3],[4.1,106.9,-.6],[3.5,104.5,-4],1.2,.4],[[2.6,106.3,1.2],[3.3,109.1,-.6],[2.2,105,-4.4],1.6,.65],[[.8,107,1.6],[.6,109.8,-.4],[.2,105.6,-4.8],1.7,.7],[[-1.2,107,1.4],[-2,109.4,-.6],[-1.9,105,-4.6],1.7,.7],[[-2.9,106,1],[-4.1,107.4,-.8],[-3.4,104.5,-3.8],1.25,.45],
 [[2.6,105.8,-2.4],[3.7,105.4,-5.2],[2.6,101.6,-4.2],1.5,.5],[[.9,106.5,-2.8],[1.3,106.8,-6.4],[.9,101.2,-5],1.6,.55],[[-.9,106.5,-2.8],[-1.2,106.8,-6.4],[-1,101.4,-5],1.6,.55],[[-2.6,105.8,-2.4],[-3.8,105.3,-5.2],[-2.8,101.7,-4.1],1.5,.5],
 /* one that has come loose and falls over his right temple */
 [[1.7,106.3,3.4],[-.8,107.1,6.9],[-3.5,104.1,2.7],.78,.4,2]]},
/* very short all over, squared off at the front */
buzz:{cap:.24},
/* swept back off the forehead, tucked behind the ears, down to the collar */
long:{cap:.6,mass:[[[0,106,-.4],[4.8,3.3,5.4]],[[0,102.2,-3.6],[4.9,5,3.9]]],locks:[
 [[3.5,104.8,2.2],[4.9,108.4,1.6],[4.4,102.6,-5.6],1.8,.7],[[2,105.1,3.2],[2.8,110.8,3.4],[3.1,105,-5],2,.8],[[.2,105.1,3.7],[.4,111.8,4.6],[.6,105.6,-5.4],2,.9],[[-1.6,105.1,3.4],[-2.6,111.2,4],[-2.5,105,-5],2,.8],[[-3.3,104.8,2.4],[-4.9,108.8,2],[-4.4,102.6,-5.6],1.8,.7],
 [[-1.6,105.4,3.6],[-4.6,107.6,6],[-5.2,99.4,2.9],.9,.5,2],
 [[4.3,103.4,.8],[5.8,103.4,-2.6],[4.6,95.2,-4],1.8,.7,1],[[3.8,104.4,-3],[5.6,101.2,-5.4],[3.9,94.3,-5.4],2.1,.9,1],[[1.8,106,-4],[3,102.6,-8.8],[2,94.1,-6.8],2.2,.9],[[-1.6,106,-4],[-2.8,103,-9],[-1.6,94.4,-7.4],2.2,.9],[[0,105,-5],[.2,100.4,-8.6],[.4,93.9,-6.2],2,.8]]},
curly:{cap:.6,mass:[[[0,106.4,-.2],[4.6,3.5,5]]],locks:curls(64)},
/* scraped back into a knot; the knot drops below a hat */
bun:{cap:.32,knot:[0,107.2,-6.3],locks:[
 [[3.4,104.8,2.4],[4.8,108.4,.4],[1.2,107.4,-6.4],1.6,.85],[[1.6,105.1,3.4],[2.4,110,1.6],[.5,108.4,-6.6],1.5,.85],[[-.2,105,3.7],[-.4,110.4,2],[-.2,108.8,-6.6],1.5,.85],[[-2,105.1,3.2],[-3,109.6,1.4],[-.7,108,-6.6],1.5,.85],[[-3.6,104.7,2.2],[-4.9,107.8,.2],[-1.2,107.2,-6.4],1.6,.85],
 [[4.5,102.6,.4],[5.9,105,-2.6],[1.4,106.4,-6],1.6,.5,1],[[3.4,99.6,-4.2],[4.6,103,-6.6],[.9,106,-6],1.7,.55,1],
 [[3.2,104.8,2.9],[4.9,104.6,4.6],[4.7,99.6,2.6],.6,.4,2]]},
bald:null};
/* curls: hooked locks spread evenly over the scalp, each turned its own way */
function curls(n){const out=[];
  for(let i=0;i<n;i++){const a=i*2.39996,h=1-(i+.5)/n*1.22,r=Math.sqrt(1-h*h),v=[Math.sin(a)*r,h,Math.cos(a)*r],top=cl(h+.35),p=[v[0]*(4.7+top*.5),102.6+v[1]*(5.3+top*1.2),v[2]*(5.4+top*.4)-.7];
    if(p[2]>1&&p[1]<105||p[2]>-1.8&&p[1]<102.4)continue; /* clear of the face and ears */
    const b=i*1.9,e=nor(cross(v,[Math.sin(b),.3,Math.cos(b)])),lift=1.1+top*1.5;const t=cross(v,e);out.push([add(p,e,-.9),add(add(p,v,lift*1.55),e,-.7),add(add(add(p,v,.9),e,1.7),t,.9),.98,.8])}
  return out}
return function(F0){
  const {A,hc,hy,L,r3,gear,look}=F0,style=look.style||'short',cut=look.hair==='none'?null:style in CUTS?CUTS[style]:CUTS.short;
  if(!cut)return{hairAt:()=>60};
  const laid=[],hair=new Group(),loose=new Group(),flip=p=>[-p[0],p[1],p[2]];
  /* anime hair stands proud; the other two lie closer to the head */
  const C=[0,102.6,-.65],r0=[4.8,5.2,5.45],vol=A?1:.62,near=p=>{const v=sub(p,C),k=Math.hypot(v[0]/r0[0],v[1]/r0[1],v[2]/r0[2]);return k>1?add(C,v,(1+(k-1)*vol)/k):p};
  for(const[p,r]of cut.mass||[])hair.ell(L(near(p)),r.map(v=>v*hc*(A?1:.93)),1.2);
  const hat=gear.crown||gear.hat,locks=[...cut.locks||[]];
  if(cut.knot){const k=cut.knot,o=hat?[0,-5.6,.4]:[0,0,0],c=add(k,o),at=(x,y,z)=>add(c,[x,y,z]);
    if(hat)for(let i=0;i<locks.length-1;i++)locks[i]=[...locks[i].slice(0,2),add(locks[i][2],o),...locks[i].slice(3)];
    hair.ell(L(c),r3([2.3,2.2,2]),.2);locks.push([at(-2,-.8,.2),at(-1.6,3.9,-.6),at(1.9,1.2,-1),1.3,.7],[at(2.1,.6,.2),at(2.4,-3.6,-1.4),at(-1.4,-1.6,-1.2),1.3,.7],[at(1.2,1.4,-.8),at(-.2,.6,-3.6),at(-1.7,-.6,-.6),1.2,.6])}
  for(const[p,q,r,w,d,m]of locks)if(m!==2||!hat)for(const s of m===1?[0,1]:[0]){const P=[p,q,r].map(v=>L((cut.knot?v=>v:near)(s?flip(v):v))),k=lock(...P,w*hc,d*hc,A,A?0:.1);laid.push(k);(m===2&&cut===CUTS.short&&!A?loose:hair).one(k,k.c,k.R,(cut.knot?.45:A?.12:.5)*hc)}
  const ease=(v,a,b)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)};
  /* lowest point of the hair going round the head: nape, behind the ear, over it, sideburn, temple, forehead */
  const line=(x,z)=>z<-1.6?mix(95.8,101.25,ease(z,-4.6,-1.6)):z<1.1?mix(101.25,99.5,ease(z,-.5,.3)):mix(mix(99.5,102.6,ease(z,.95,1.85)),104.9+.2*ease(x,.3,1.9)-1.5*ease(x,1.9,4.1),ease(z,1.6,2.9));
  /* the strand at a point of the finished hair, -2.6 to 2.6; 2.7 away from any lock. Then 0 in the seam between two locks, up to .6 well inside one; 1 on a loose one over the forehead */
  const strandAt=(x,y,z)=>{let best=1.2*hc,next=best,s=2.7;laid.forEach((k,i)=>{if(Math.hypot(x-k.c[0],y-k.c[1],z-k.c[2])>k.R+1.3)return;const d=k.d(x,y,z);if(d<best){next=best;best=d;s=cl(k.across()/hc+(i*.618%1-.5)*1.8,-2.6,2.6)}else if(d<next)next=d});return[s,Math.max(.6*(laid.length?ease(next-best,0,.5*hc):1),loose.p.length?ease(loose.d(x,y,z,9),.3*hc,.1*hc):0)]};
  /* px is not mirrored; skull is the distance to the bare head there */
  const hairAt=(px,y,pz,skull)=>{
    if(skull>10*hc)return skull-7*hc; /* no hair reaches this far, so skip the work */
    const lx=Math.abs(px)/hc,ly=(y-hy)/hc+94,z=(pz-.4)/hc;
    const ed=(ly-line(lx,z)),grow=cl(ed/(A?.8:3.5)),thick=A?cut.cap*hc*(.35+.65*Math.sqrt(grow)):(-.12+(cut.cap+.12)*Math.min(1,grow*mix(1,2.2,ease(z,1.4,2.6))))*hc; /* real: starts just under the skin, so there is no step */
    let d=A?smax(skull-thick,-ed*.6*hc,.1):Math.max(skull-thick,(-.5+.45*ease(z,1.6,2.6)-ed)*.6*hc);
    if(hair.p.length)d=hair.d(px,y,pz,Math.min(d,30));
    if(!A&&z>.8&&cut===CUTS.short){const in_=ease(z,-.4,1.7);d=smax(d,(skull/hc-.06-1.5*Math.max(ly-line(lx,z),-.3))*.55*hc*in_-(1-in_)*2,.3)} /* locks rise from the skin at the drawn hairline, like a wedge, so there is no step */
    if(loose.p.length)d=loose.d(px,y,pz,d);
    if(hat&&ly>101){ /* tight under the band, loose below it, spilling over the top of a crown */
      const room=5.1+Math.max(0,104.2-ly)*2+Math.max(0,ly-107.3)*.8;d=smax(d,(Math.hypot(px/hc,z*.86+.6)-room)*hc,.4);
      if(gear.hat)d=smax(d,skull-(.5+Math.max(0,104.2-ly)*1.3)*hc,.3)}
    return d};
  return{hairAt,strandAt}};
})();
if(typeof module!=='undefined')module.exports=Hair;
