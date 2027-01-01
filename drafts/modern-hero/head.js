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
    const J=H?1.16:1.03;
    e([0,102.6,-.8],[4.75,4.95,5.7],1);e([0,100.6,1.1],[4.3,4.5,3.7],2);
    co([3.25*J,97.15,-.5],[1.05*J,95.05,3.6],.92*J,.8*J,1.6);e([0,94.95,4.05],[1.25*J,.9*J,1.05],1.1);   /* jaw and chin */
    e([0,97.1,2.85],[2.2,2.1,1.95],1.8);e([1.9,98,2.15],[1.5,1.8,1.65],1.7);e([3,99.2,2.3],[1.3,.85,1.25],1.7);
    co([.7,101.85,4.3],[3.3,102.05,2.9],.5,.45,1.1);                                                      /* brow ridge */
    cut([1.9,100.75,6.1],[1.55,.75,1.5],1.5);                                                              /* socket */
    co([0,101.2,4.15],[0,98.9,4.75],.5,.75,.8);co([0,101.3,4.5],[0,99,5.5],.26,.4,.7);                       /* bridge */
    e([0,98.62,5.6],[.62,.55,.6],.55);e([.68,98.55,4.95],[.4,.43,.6],.4);                                 /* tip and wings */
    co([.28,96.88,4.86],[1.25,96.8,4.25],.24,.1,.4);co([0,96.13,4.92],[.8,96.33,4.5],.36,.2,.35);          /* lips */
    ear(4.6,99.9,-.7,1);
    eyes.push(L([1.98,100.6,3.22]),1.46*hc);
  }
  if(beard)co([3.3,97.2,.7],[.9,95,4],1.1,1.1,1.2);
  /* eyeball and eyelids at head-local x (already mirrored), y, z: returns [face distance, eyeball distance] */
  const eyesAt=(x,y,pz,d)=>{if(P)return[d,60];
    const r=Math.hypot(x-eyes[0][0],y-eyes[0][1],pz-eyes[0][2]),ball=r-eyes[1];
    /* closed lids over the ball; face.glsl draws the opening and the eye itself, so there is no separate eyeball */
    return[smin(d,ball-.06*hc,.45*hc),60]};
  return{head,eyesAt}};
})();
if(typeof module!=='undefined')module.exports=Head;
