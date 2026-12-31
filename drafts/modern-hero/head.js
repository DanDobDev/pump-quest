/* The skull and face. Anime and comic: clean planes, since eyes, brows and mouth are painted on in face.glsl. Real: the features are sculpted.
   look.face 'beard' also adds a little thickness, so a beard changes his outline. */
const Head=(()=>{
const S=typeof module!=='undefined'?require('./sculpt.js'):Sculpt,{Group,smin,smax,cl,nor,cross}=S;
return function(F0){
  const {A,H,look,hc,L,r3,st}=F0,C=st==='comic',P=A||C,beard=look.face==='beard';
  const head=new Group(),e=(c,r,k,x)=>head.ell(L(c),r3(r),k*hc,x),co=(a1,b1,r,t,k)=>head.cone(L(a1),L(b1),r*hc,t*hc,k*hc),cut=(c,r,k,x)=>head.cut(L(c),r3(r),k*hc,x);
  /* ear: a tilted shell that stands off the head, with a rim, a bowl and a lobe */
  const ear=(x,y,z,k)=>{const n=nor([.9,.05,.42]),up=nor([.12,.97,-.22]),u=cross(up,n),v=cross(n,u),ax=[u,v,n];
    const g=new Group(),p=(a,b,c)=>L([x+(u[0]*a+v[0]*b+n[0]*c)*k,y+(u[1]*a+v[1]*b+n[1]*c)*k,z+(u[2]*a+v[2]*b+n[2]*c)*k]),r=q=>r3(q.map(t=>t*k));
    g.ell(p(0,.25,0),r([1.12,1.55,.42]),.3*hc,ax).ell(p(.25,-1.35,.05),r([.55,.7,.36]),.5*hc,ax).cut(p(.12,.35,.5),r([.68,1.05,.42]),.25*hc,ax).ell(p(.72,-.1,.2),r([.26,.5,.26]),.25*hc,ax);
    head.one(g,L([x,y,z]),2.6*k*hc,.35*hc)};
  const eyes=[];
  if(P){ /* painted faces; the comic one has a heavier jaw and brow */
    const J=C?1.13:1;
    e([0,102.7,-.8],[5,5.3,5.8],1);e([0,100.3,1.1],[4.35,4.2,3.75],1.6);
    co([(C?3.42:3.2)*J,97.2,-.3],[.95*J,95.05,3.75],1.05*J,.8*J,1.5);e([0,95,4],[1.3*J,.95,1.05],1);                   /* jaw and chin */
    e([0,97.1,3],[2.1,1.9,2],1.6);e([3,98.7,2.3],[1.2,1,1.3],1.4);                                   /* mouth area, cheekbone */
    co([.5,101.5,4.3],[3.1,101.6,2.75],.5,.45,1.1);cut([2,99.8,6.1],[1.5,1.1,1.5],1);                /* brow, then a shallow dip for the eye */
    co([0,100.6,4],[0,98.5,4.75],.55,.6,.8);co([0,100.9,4.65],[0,98.3,5.85],.2,.2,.8);e([0,98.05,5.55],[.52,.3,.6],.45);                      /* nose */
    e([0,96.85,5],[.95,.24,.42],.45);e([0,96.15,4.85],[.8,.27,.42],.4);                              /* lips, for the side view */
    ear(4.75,99.75,-.75,1);
  }else{
    const J=H?1.16:1;
    e([0,102.8,-.8],[4.75,5.1,5.8],1);e([0,100.6,1.15],[4.3,4.5,3.75],2);
    co([3.2*J,97.3,-.4],[.95*J,95.1,3.6],.95*J,.8*J,1.6);e([0,95,4.05],[1.3*J,.95*J,1.1],1.2);
    e([0,97.1,2.85],[2.3,2.1,2.05],1.8);e([2.1,97.9,2.1],[1.8,2,1.8],1.8);e([2.95,99.2,2.4],[1.35,.8,1.25],1.5);
    co([.6,102.05,4.35],[3.3,102.15,2.9],.55,.5,1);
    e([2,99.05,2.95],[1.5,.95,1.25],1.6);cut([2,100.6,6.1],[1.5,.8,1.25],1.6);
    co([0,100.6,3.9],[0,98.6,4.6],.6,.65,.9);co([0,101.4,4.5],[0,98.9,5.65],.3,.36,.9);e([0,98.65,5.75],[.46,.42,.55],.6);e([.62,98.45,5.05],[.34,.34,.58],.45);
    co([.25,96.9,4.95],[1.35,97.05,4.2],.32,.12,.35);co([0,96.22,4.95],[1,96.5,4.4],.4,.16,.4);
    ear(4.7,100,-.7,1.05);
    eyes.push(L([1.98,100.6,3.22]),1.46*hc);
  }
  if(beard)co([3.3,97.2,.7],[.9,95,4],1.1,1.1,1.2);
  /* eyeball and eyelids at head-local x (already mirrored), y, z: returns [face distance, eyeball distance] */
  const eyesAt=(x,y,pz,d)=>{if(P)return[d,60];
    const ex=(x-eyes[0][0])/hc,ey=(y-eyes[0][1])/hc-ex*.1,r=Math.hypot(x-eyes[0][0],y-eyes[0][1],pz-eyes[0][2]),ball=r-eyes[1];
    /* almond opening: the top lid is fuller than the bottom one. Same curves as lid() in face.glsl */
    const t=1-(ex/1.3)**2,up=t<0?-.05:.68*Math.sqrt(t),dn=t<0?.05:-.5*t;
    const gap=Math.min(up-ey,ey-dn),lids=smax(ball-.2*hc,gap*hc*.9,.12*hc);
    return[smin(d,lids,.3*hc),ball]};
  return{head,eyesAt}};
})();
if(typeof module!=='undefined')module.exports=Head;
