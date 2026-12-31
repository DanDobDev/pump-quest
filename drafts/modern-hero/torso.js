/* Neck, chest, back, stomach and hips.
   Big shapes are soft blobs. Fine lines (abs, ribs, spine, lower back) are pressed into that smooth skin as shallow relief, so they stay clean and can fade in as he grows. */
const Torso=(()=>{
const S=typeof module!=='undefined'?require('./sculpt.js'):Sculpt,{Group,mix,cl}=S;
const ss=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)}, /* 0 at a, 1 at b */
  bump=(t,w)=>Math.exp(-t*t/(w*w)),
  line=(t,w)=>bump(t,w)*.6+bump(t,w*2.3)*.4; /* a groove with pillowy sides */
return function(F0){
  const {s,c,b,q,h,g,all,A,H,cut,hipY,w}=F0;
  const body=new Group(),hipW=7.5*w+Math.max(q,h)*.55;
  /* ribcage, waist and hips: one hourglass */
  body.cone([0,72,-.4],[0,81,-.7],6.2+b*.45,5.8+b*.4,3).ell([0,77.5,-.5],[9.4+b*.9+c*.4,11.5,5.3+c*.3],4)
    .ell([0,65,-.2],[(6.9+all*.35)*w,12,4.7+all*.2],4).ell([0,hipY+2,-.4],[hipW,7.4,5.2],5)
    .cone([4.6*w+all*.3,67,-.1],[4.9*w+all*.25+Math.max(q,h)*.2,hipY+4.5,-.2],2.6,2.9,3.5); /* the side of the waist flows into the hips */
  body.ell([2.6*w,hipY+4.8,-2.5-g*.4],[3.2,5.5,2.2+g*.3],4); /* small of the back, eases onto the glutes */
  /* neck, its two cords, and the pit between the collarbones */
  const nk=A?.9:1;
  body.cone([0,85,-1.5],[0,96,.1],(3.1+all*.9)*nk,(2.9+all*.65)*nk,3);
  body.cone([3*nk,95,-.7],[.9,87,2.7+c*.1],.4+all*.5,.35+all*.15,3.4-all*1.8);
  body.cone([1.4,85.9,2.7],[6,86.5,2.1+c*.1],.55,.6,3).cone([6,86.5,2.1+c*.1],[11.3+s,86.8,0],.6,.5,3);
  /* upper traps: a low curve from neck to shoulder that fills up with back training */
  body.cone([1.4,92.4+b*.35,-1.8],[5.6,88.1+b*.75,-2],1.2+b*.4,1.35+b*.55,4).cone([5.6,88.1+b*.75,-2],[11.4+s*.8,85.7,-1.2],1.35+b*.55,1.25+s*.35,3.5);
  /* chest: two bundles a side so the lower edge is full */
  const ax=[[.95,.1,-.3],[-.1,.99,.04],[.3,-.01,.95]],pec=new Group();
  pec.ell([5+c*.6,79.4-c*.2,3.4+c*.45],[4.9+c*.9,3.5+c*.45,1.4+c*1.08],3,ax).ell([5.6+c*.5,82.4,3+c*.35],[5+c*.7,2.8+c*.2,1.3+c*1.05],3,ax).ell([3.9+c*.35,77.9-c*.35,3.6+c*.4],[3.2+c*.6,2.2+c*.4,1+c*.98],2.5,ax)
   .cone([8+c*.7,81.7,2.5+c*.4],[12.2+s*.8,84,.4],1.8+c*.7,1.4+c*.4,3);
  body.one(pec,[6,80.5,3],12,mix(2.4,.75,cl(c/1.4)));
  /* lats: one sweep from armpit to waist, soft enough to stay part of the ribcage */
  body.cone([8.6+b*1.5,79,-1.7],[7.9+b*1.15,74.5,-1.6],2+b*.75,2+b*.85,4.5).cone([7.9+b*1.15,74.5,-1.6],[5.7*w+b*.15,63,-1.5],2+b*.8,1.6+b*.25,5);
  body.ell([5.6+b*.6,74,-3.4-b*.35],[3.4+b*.5,6.5,1.6+b*.7],3.5,[[.95,.3,0],[-.3,.95,0],[0,0,1]]);
  /* shoulder blades with the muscles that cover them */
  body.ell([6.6+b*.6,80.8,-4.2-b*.45],[3.4+b*.55,2.6+b*.2,1.1+b*.55],2,[[.93,.36,0],[-.36,.93,0],[0,0,1]]).ell([8+b*.8,77.6,-3.9-b*.45],[3+b*.5,1.6+b*.2,1+b*.55],2,[[.88,.47,0],[-.47,.88,0],[0,0,1]]);
  /* the long diamond of the traps */
  const trap=new Group();
  trap.cone([1.4,90,-2.8],[2.2,82,-4.4-b*.4],1.4+b*.35,1.7+b*.6,3).cone([2.2,82,-4.4-b*.4],[.8,71,-4.3-b*.15],1.7+b*.55,.8,3).cone([1.8,86,-3.2],[9.4+s,85.8+b*.2,-2.4],1.4+b*.45,1.1+b*.3,3);body.one(trap,[4,80,-4],14,mix(2.6,1,cl(b/1.4)));

  /* relief, in units pushed out (+) or pressed in (-). tone: how lean he looks; bk: the back's own detail */
  const tone=mix(.09,1,all**.85),bk=mix(.12,1,cl(b/1.95*.8+all*.2)),R0=[72,68.5,65]; /* the lowest crease runs through the navel, which face.glsl paints at 65.1 */
 ;
  function front(x,y){
    let r=0;const half=(y>66?4.3:mix(2.3,4.3,ss(50,66,y)))*mix(1,w,.6)+all*.35,V=ss(76.3,74.6,y)*ss(51,57,y),inn=ss(.9,-.7,x-half);
    /* six-pack: a raised slab, split down the middle and across, with a line down each side */
    let flat=(1-.95*line(x,.75)*ss(56,65,y))*(1-.62*bump(x-half,.95)); /* multiplied, so crossings do not turn into pits */
    R0.forEach((c0,i)=>{flat*=1-.75*line(y-c0+(2-i)*.035*x*x,.75)*inn*ss(.0,.5,all+.1)});
    r+=tone*V*(.35*inn-.78*(1-flat));
    r-=.5*bump(x,.55)*bump(y-64.9,.75); /* navel */
    /* edge of the ribcage, then the line over the hip bone that runs into the shorts */
    const e=y-(76-1.35*x);r+=.3*tone*ss(-1.2,1.2,e*.6)*ss(3.2,5,x)*ss(80,75,y);
    const v=(y-(hipY+6.2-1.15*(7.2*w-x)))*.66;r+=mix(.15,.45,all)*(.5*ss(-.6,1.4,v)*ss(6,1,v)*ss(3,5.5,x)-.7*bump(v,.8)*ss(1.5,4,x)*ss(6,4.8,x));
    /* crisp fold under the chest */
    const p=y-(75.9-c*.62)-.05*(x-4)**2;r-=mix(.09,.45,cl(c/1.6))*bump(p,.78)*ss(.6,2.6,x)*ss(11,8.4,x);
    return r}
  function side(x,y,z){ /* ribs muscles: three soft fingers between chest and lat */
    if(x<5.5||y<63||y>79)return 0;let r=0;
    for(let i=0;i<3;i++){const yy=y-(75-i*2.7)+.6*(z-1.5);r+=bump(yy,.95)*ss(-1.5,.6,z)*ss(4.6-i*.9,2.4-i*.9,z)*(1-i*.12)}
    return r*tone*.5}
  function rear(x,y){
    const mid=ss(56,60,y)*ss(93,87,y);
    let r=-mix(.3,.85,bk)*line(x,.75)*mid;
    r+=bk*.75*bump(x-2,1.25)*ss(79,70,y)*ss(54,59,y); /* the two columns beside the spine */
    const t=y-(71-1.6*x),u=t*.53; /* lower edge of the lats: a V that points up at the spine */
    r+=bk*(.8*ss(-1.1,1.1,u)*ss(6,1.2,u)-.4*bump(u+1.9,.8)*ss(4.8,3,x))*ss(8,5.5,x)*ss(57,61,y);
    /* the trap diamond, then the shoulder blade's muscles, with the top edge of the lats below them */
    r+=bk*.55*ss(.75,-.75,x-(y-69.5)*.36)*ss(69,72,y)*ss(88,82,y);
    const m=y-(74.4+.06*x*x-.0022*x*x*x+b*.1);r+=bk*(.45*bump(m-3.1,2.1)*ss(3.4,5.2,x)*ss(12.5,9.5,x)-.5*bump(m,1.15)*ss(1.8,5.5,x)*ss(12.5,8.5,x));
    return r}
  const torso={d(x,y,z,far){
    const d=body.d(x,y,z,far),k=cl(1.6-Math.abs(d)/2.2);if(!k||y>93)return d;
    const fz=ss(.3,2.8,z),bz=ss(-.6,-2.8,z);let r=0;
    if(fz&&y<80)r+=fz*front(x,y);if(z>-1.5)r+=side(x,y,z);if(bz)r+=bz*rear(x,y);
    return d-r*k}};
  return{torso}};
})();
if(typeof module!=='undefined')module.exports=Torso;
