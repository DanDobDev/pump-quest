/* Neck, chest, back, stomach and hips.
   Big shapes are soft blobs. Fine lines (abs, ribs, spine, lower back) are pressed into that smooth skin as shallow relief, so they stay clean and can fade in as he grows. */
const Torso=(()=>{
const S=typeof module!=='undefined'?require('./sculpt.js'):Sculpt,{Group,mix,cl}=S;
const grow=x=>x*.86+.624*(x/1.95)**4; /* the last steps count most: size 10 must look clearly bigger than size 8 */
const ss=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)}, /* 0 at a, 1 at b */
  bump=(t,w)=>Math.exp(-t*t/(w*w)),
  line=(t,w)=>bump(t,w)*.6+bump(t,w*2.2)*.4; /* a groove with pillowy sides */
return function(F0){
  const {A,H,hipY,w,all}=F0,[s,c,b,q,h,g]=['s','c','b','q','h','g'].map(k=>grow(F0[k])),top=ss(.72,1,all); /* top: the last fifth, when he gets really lean */
  const slim=1-cl((s+b)/1.6),body=new Group(),hipW=7.5*w+Math.max(q,h)*.44;
  /* ribcage, waist and hips: one hourglass */
  body.cone([0,72,-.4],[0,81,-.7],6.2+b*.4,5.8+b*.35,3).ell([0,77.5+b*.55,-.5],[9.2+b*.68+c*.35,11.5-b*.5,5.3+c*.3],4)
    .ell([0,65,-.2],[(7+all*.4)*w,12,4.7+all*.25],4).ell([0,hipY+2,-.4],[hipW,7.4,5.2],5)
    .cone([4.7*w+all*.45,68,-.1],[5*w+all*.55+Math.max(q,h)*.2,hipY+5.5,-.1],2.6,2.9+all*.25,4); /* the side muscles: a gentle bulge over the hip bone, then into the shorts */
  body.ell([2.6*w,hipY+4.8,-2.4-g*.4],[3.6,6,2.1+g*.3],4.5); /* small of the back, eases onto the glutes */
  /* neck, its two cords, and the pit between the collarbones */
  const nk=A?.9:1;
  if(A)body.cone([0,84,-1.5],[0,96,0],(3.2+all*.6)*nk,(2.95+all*.45)*nk,3).cone([3.1*nk,95,-.8],[1.1,87,2.3+c*.1],.45+all*.45,.35+all*.15,3.2-all*1.2);
  else body.cone([0,84,-1.5],[0,90,-.9],3.15+all*.6,2.75+all*.5,3).cone([0,90,-.9],[0,97,-.5],2.75+all*.5,2.55+all*.4,1.2).cone([2.5,96,-1.6],[1.1,87,2.3+c*.1],.5+all*.3,.35+all*.15,2.2-all*.6); /* slim under the jaw, wider towards the shoulders */
  /* collarbones: a long S, forward at the throat and back at the shoulder. Muscle buries them as he grows */
  const cv=.62-all*.14,cr=1.8+all*.9;
  body.cone([1.5,85.5,2.6+c*.1],[5.6,86,2.2+c*.12],cv+.05,cv,cr).cone([5.6,86,2.2+c*.12],[9.4+s*.3+b*.2,86.5+all*.4,.5],cv,cv,cr).cone([9.4+s*.3+b*.2,86.5+all*.4,.5],[12+s*.4+b*.35,85.6-s*.1-slim*.05,-1],cv,cv,cr+.6);
  /* upper traps: leave the neck low, fill the corner in a soft curve and tuck in behind the end of the collarbone */
  body.cone([1.6,90.8+b*.3,-2.2],[5.4,87.3+b*.55,-2.2],1.25+b*.33,1.45+b*.48,3.5).cone([5.4,87.3+b*.55,-2.2],[11.6+s*.55+b*.35,85.5+b*.05-slim*.5,-1.5],1.45+b*.5,1.25+s*.34+b*.14,4);
  /* chest: a fan from breastbone and collarbone to the arm, fullest low and outside */
  const ax=[[.97,.16,-.26],[-.17,.985,.03],[.26,.02,.965]],pec=new Group();
  pec.ell([5.3+c*.5,79.2-c*.2,3.1+c*.4],[4.9+c*.75,3.6+c*.4,1.6+c*1.12],2.6,ax).ell([5.4+c*.4,82.6,2.6+c*.3],[5.2+c*.6,3.2+c*.2,1.3+c*.82],3.5,ax).ell([4.6+c*.35,77.7-c*.3,3.4+c*.35],[3.8+c*.65,2.3+c*.35,1+c*1.08],2.6,ax)
   .cone([8+c*.55,81.2,2+c*.35],[12.6+s*.6+b*.3,83.2,.1],1.8+c*.55,1.5+c*.4,3.5);
  body.one(pec,[6,80.5,3],12,mix(2.6,1.05,cl(c/1.6)));
  /* lats: one sweep from armpit to waist, soft enough to stay part of the ribcage */
  body.cone([8.6+b*1.12,79.4,-1.7],[7.8+b*.78,74.5,-1.8],2+b*.72,2+b*.68,4.5).cone([7.8+b*.78,74.5,-1.8],[5.7*w+b*.1,62,-1.5],2+b*.66,1.5+b*.1,5.5);
  body.ell([5.4+b*.6,74,-3.2-b*.35],[3.6+b*.5,7.5,1.6+b*.7],4,[[.95,.3,0],[-.3,.95,0],[0,0,1]]);
  /* shoulder blades with the muscles that cover them */
  body.ell([6.6+b*.55,80.6,-4-b*.42],[3.7+b*.5,3+b*.2,1.1+b*.5],3,[[.93,.36,0],[-.36,.93,0],[0,0,1]]).ell([8+b*.7,77.4,-3.7-b*.42],[3.2+b*.45,1.9+b*.2,1+b*.5],3,[[.88,.47,0],[-.47,.88,0],[0,0,1]]);
  body.cone([0,88,-3],[0,76,-4.6-b*.42],2,2.2+b*.2,3).cone([0,76,-4.6-b*.42],[0,60,-3.3-b*.12],2.2+b*.2,2,3); /* fills the valley along the spine */
  /* the long diamond of the traps */
  const trap=new Group();
  trap.cone([1.4,90,-2.6],[2.5,82.5,-3.9-b*.34],1.5+b*.3,2+b*.5,3).cone([2.5,82.5,-3.9-b*.34],[1.1,71,-3.7-b*.15],2+b*.5,1.5+b*.1,4).cone([1.8,86,-3],[9.8+s*.6+b*.3,85.2+b*.1,-2.4],1.5+b*.4,1.1+b*.25,3.5);body.one(trap,[4,80,-4],14,mix(3.4,2.6,cl(b/1.4)));

  /* relief, in units pushed out (+) or pressed in (-). tone: how lean he looks; bk: the back's own detail */
  const tone=mix(.08,1,all**.85)+top*.12,bk=mix(.1,1,cl(b/1.95*.8+all*.2))+.3*cl(b-1.5)*(.4+.6*all),cc=cl(c/1.7)+.25*cl((c-1.6)/.7),R0=[72.2,68.7,65.1]; /* the lowest crease runs through the navel, which face.glsl paints at 65.1 */
  function front(x,y){
    /* six-pack: pads that swell between soft creases and sink gently into the flank, with no outline */
    let r=0;const half=(y>66?4.3:mix(3,4.3,ss(53,66,y)))*mix(1,w,.6)+all*.45,X=x/half,Y=y+.05*x*x-.12*x,V=ss(77.5,74.6,Y)*ss(50.5,58,y);
    let flat=1-(.58+.06*top)*line(x,mix(.9,.8,all))*ss(52,64,y);R0.forEach(c0=>{flat*=1-(.64+.04*top)*line(Y-c0,mix(.78,.68,all))*ss(1.25,.7,X)});
    r+=tone*V*(.8*ss(1.4,.45,X)*flat-.12);
    r-=tone*.2*bump(X-1.42,.3)*ss(52,57,y)*ss(76,72,y); /* the soft edge between stomach and side muscles */
    r-=.5*bump(x,.55)*bump(y-64.9,.75); /* navel */
    /* the arch where the ribs end */
    const e=y-(77-.95*x);r+=.24*tone*ss(-2,2,e)*ss(3.4,5.4,x)*ss(80,75,y)*ss(10,7,x);
    /* the line over the hip bone that runs into the shorts */
    const v=(y-(hipY+6.4-1.05*(7.4*w-x)))*.69;r+=mix(.12,.6,all)*(.7*ss(-1.1,1.8,v)*ss(7,1.5,v)*ss(3,5.8,x)-.4*bump(v,1)*ss(2.6,4.6,x)*ss(8,6,x));
    /* fold under the chest: deepest under the outer half, gone at the breastbone */
    const p=y-(75.4-c*.62)-.045*(x-4.6)**2;r-=mix(.06,.34,cc)*bump(p,.85)*ss(.8,4.5,x)*ss(13,9.5,x);
    r-=mix(.05,.28,cc)*(bump(x,.8)*.6+bump(x,1.8)*.5)*ss(73.5,78,y)*ss(86.5,81,y); /* breastbone */
    return r}
  function side(x,y,z){ /* ribs muscles: soft fingers between chest and lat, each lower one further forward */
    if(x<5.5||y<62||y>79)return 0;let r=0;
    for(let i=0;i<3;i++){const yy=y-(75-i*3)+.62*(z-1.5);r+=bump(yy,1.2)*ss(-1.8,.8,z)*ss(4.6-i*.6,2.2-i*.6,z)*(1-i*.2)}
    return r*tone*.17}
  /* collarbones: a ridge with a hollow above and below it, which the chest and shoulders press against */
  function collar(x,y){const X=cl(x,0,13),e=y-(85.7+.16*X-.011*X*X+all*.15),k=ss(1,2.6,x)*ss(12.5,9,x);return k*(.2*bump(e,.85)-mix(.08,.24,cl(c/2))*bump(e+1.5,1.25)*ss(2,6,x)-.16*bump(e-1.3,.8)*ss(8.5,5,x))}
  function rear(x,y){
    /* spine: one clean furrow, deepest in the small of the back, between two broad low swells */
    let r=-mix(.2,.42,bk)*(bump(x,.95)*.7+bump(x,1.9)*.3)*ss(55,60,y)*ss(90,84,y)*mix(1,.65,ss(74,82,y));
    r+=bk*.26*bump(x-2.9,2.1)*ss(73,65,y)*ss(53,58,y);
    /* lower edge of the lats: a V that points up at the spine */
    const u=(y-(69.5-1.25*x))*.62;
    r+=bk*(.3*ss(-1.3,1.3,u)*ss(7,1.5,u)-.2*bump(u+1.3,.9))*ss(9,6,x)*ss(57,61,y)*ss(1.8,3.8,x);
    /* the lower half of the trap diamond, down to a point on the spine */
    const t=x-Math.max(0,y-69.5)*.43;r+=bk*(.2*ss(1,-1,t)-.17*bump(t-1,.85))*ss(70,74,y)*ss(84.5,80,y);
    /* shoulder blade: its muscles swell, with the top edge of the lats below them */
    const m=y-(75+.33*(x-4)+b*.1);r+=bk*(.28*bump(m-2.9,2)*ss(4,6.4,x)*ss(13,10,x)-.32*bump(m,.95)*ss(3.6,6,x)*ss(13,10,x));
    return r}
  const torso={d(x,y,z,far){
    const x0=x;x=Math.sqrt(x*x+.8); /* rounds the seam where left meets right */
    const d=body.d(x,y,z,far),k=cl(1.6-Math.abs(d)/2.2);if(!k||y>93)return d;
    const fz=ss(.3,2.8,z),bz=ss(-.6,-2.8,z);let r=0;
    if(fz&&y<87)r+=fz*front(x0,y);if(y>82&&z>-2)r+=ss(-2,.4,z)*collar(x,y);if(z>-1.5)r+=side(x,y,z);if(bz)r+=bz*rear(x0,y);
    return d-r*k}};
  return{torso}};
})();
if(typeof module!=='undefined')module.exports=Torso;
